"use client"

import * as React from "react"

/**
 * Genel klavye kısayolu dinleyicisi (`window` üzerinde).
 *
 * Kısayol söz dizimi (büyük/küçük harf duyarsız): `"?"`, `"/"`, `"mod+k"`, `"Ctrl+Shift+P"`,
 * `"Alt+ArrowUp"`, `"escape"`, `"shift+?"`, `"ctrl++"`.
 * - `mod` → macOS/iOS'ta ⌘ (metaKey), diğer platformlarda Ctrl (ctrlKey).
 * - Kısaltmalar: `esc`, `space`, `return`, `up`/`down`/`left`/`right`.
 * - Eşleşme `event.key` iledir: Türkçe Q klavyede `?` farklı bir tuştadır, karakter yine `?` gelir.
 *   Latin olmayan düzenlerde (ör. Kiril) harf kısayolları fiziksel tuşa (`event.code` `KeyK`) düşer;
 *   yedek yalnızca `event.key` ASCII harf DEĞİLSE kullanılır (AZERTY/QWERTZ'de basılan harf geçerli).
 * - Harf dışı tek karakterlerde (`?`, `/`, `+`) Shift belirtilmemişse yok sayılır (o karakteri
 *   üretmek için zaten gerekebilir); harflerde ve adlandırılmış tuşlarda Shift birebir eşleşmelidir.
 *   Belirtilmeyen Ctrl/Meta/Alt basılıysa eşleşmez.
 * - Varsayılan olarak yazı alanlarında (input, textarea, select, contenteditable) ve IME bileşimi
 *   sırasında tetiklenmez; `mod+…` kombinasyonları yazı alanında da tetiklenir.
 */
export interface UseHotkeyOptions {
  /** `false` iken dinleyici hiç bağlanmaz. Varsayılan `true`. */
  enabled?: boolean
  /** Yazı alanlarında da tetikle (`mod+…` her zaman tetiklenir). Varsayılan `false`. */
  allowInInputs?: boolean
  /** Eşleşmede `preventDefault()`. Varsayılan `true`. */
  preventDefault?: boolean
  /** Dinlenen olay. Varsayılan `"keydown"`. */
  event?: "keydown" | "keyup"
  /** Platform zorlaması (test/SSR); verilmezse `navigator`'dan algılanır. */
  platform?: HotkeyPlatform
}

export type HotkeyPlatform = "mac" | "other"

/** Çalışma ortamının platformu (⌘ mı Ctrl mi). SSR'da `"other"`. */
export function detectHotkeyPlatform(): HotkeyPlatform {
  if (typeof navigator === "undefined") return "other"
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const source = nav.userAgentData?.platform || nav.platform || nav.userAgent || ""
  return /mac|iphone|ipad|ipod/i.test(source) ? "mac" : "other"
}

const MODIFIERS = new Set(["mod", "ctrl", "control", "meta", "cmd", "command", "alt", "option", "shift"])

const ALIASES: Record<string, string> = {
  esc: "escape",
  space: " ",
  spacebar: " ",
  return: "enter",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
}

const ASCII_LETTER = /^[a-z]$/

/** Olay hedefi bir yazı alanı mı? (checkbox/radio/button gibi metin girmeyen input'lar hariç) */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) return false
  const el = target as HTMLElement
  if (el.isContentEditable) return true
  const field = el.closest("input, textarea, select")
  if (field) {
    if (field.tagName !== "INPUT") return true
    const type = ((field as HTMLInputElement).type || "text").toLowerCase()
    return !["button", "checkbox", "radio", "range", "reset", "submit", "color", "file", "image"].includes(type)
  }
  const ce = el.closest("[contenteditable]")
  return !!ce && ce.getAttribute("contenteditable")?.toLowerCase() !== "false"
}

interface ParsedHotkey {
  key: string
  mod: boolean
  ctrl: boolean
  meta: boolean
  alt: boolean
  shift: boolean
}

function parseHotkey(hotkey: string): ParsedHotkey | null {
  const parts = hotkey === "+" ? ["+"] : hotkey.split("+").map((p) => p.trim()).filter(Boolean)
  if (hotkey.length > 1 && hotkey.endsWith("++")) parts.push("+")
  const raw = parts.filter((p) => !MODIFIERS.has(p.toLowerCase())).pop()
  if (!raw) return null
  const mods = new Set(parts.map((p) => p.toLowerCase()).filter((p) => MODIFIERS.has(p)))
  const lower = raw.toLowerCase()
  return {
    key: ALIASES[lower] ?? lower,
    mod: mods.has("mod"),
    ctrl: mods.has("ctrl") || mods.has("control"),
    meta: mods.has("meta") || mods.has("cmd") || mods.has("command"),
    alt: mods.has("alt") || mods.has("option"),
    shift: mods.has("shift"),
  }
}

type HotkeyEvent = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey"> &
  Partial<Pick<KeyboardEvent, "code">>

function keyMatches(event: HotkeyEvent, key: string): boolean {
  const eventKey = (event.key ?? "").toLowerCase()
  if (eventKey === key) return true
  // Latin olmayan düzen yedeği: Ctrl+K Kiril'de key "л", code "KeyK" verir.
  return ASCII_LETTER.test(key) && !ASCII_LETTER.test(eventKey) && event.code === `Key${key.toUpperCase()}`
}

function matchesParsed(event: HotkeyEvent, h: ParsedHotkey, platform: HotkeyPlatform): boolean {
  if (!keyMatches(event, h.key)) return false
  const meta = h.meta || (h.mod && platform === "mac")
  const ctrl = h.ctrl || (h.mod && platform !== "mac")
  if (event.ctrlKey !== ctrl || event.metaKey !== meta || event.altKey !== h.alt) return false
  const isSymbol = h.key.length === 1 && h.key.toLowerCase() === h.key.toUpperCase() && h.key !== " "
  if (isSymbol) return !h.shift || event.shiftKey
  return event.shiftKey === h.shift
}

/** Tek bir kısayol tanımını olayla karşılaştırır. */
export function matchesHotkey(event: HotkeyEvent, hotkey: string, platform: HotkeyPlatform = "other"): boolean {
  const parsed = parseHotkey(hotkey)
  return parsed ? matchesParsed(event, parsed, platform) : false
}

/**
 * `window` üzerinde kısayol dinler. `hotkey` tek bir tanım ya da diziden herhangi biri olabilir.
 * İşleyici her render'da güncel tutulur (yeniden bağlanmaz).
 */
export function useHotkey(
  hotkey: string | string[],
  handler: (event: KeyboardEvent) => void,
  options: UseHotkeyOptions = {}
): void {
  const {
    enabled = true,
    allowInInputs = false,
    preventDefault = true,
    event: eventName = "keydown",
    platform,
  } = options
  const handlerRef = React.useRef(handler)
  React.useEffect(() => {
    handlerRef.current = handler
  })
  const keys = Array.isArray(hotkey) ? hotkey.join("\u0000") : hotkey

  React.useEffect(() => {
    if (!enabled || typeof window === "undefined" || keys === "") return
    const list = keys
      .split("\u0000")
      .map(parseHotkey)
      .filter((h): h is ParsedHotkey => h !== null)
    const resolvedPlatform = platform ?? detectHotkeyPlatform()
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing) return
      for (const h of list) {
        if (!matchesParsed(event, h, resolvedPlatform)) continue
        if (!allowInInputs && !h.mod && isEditableTarget(event.target)) continue
        if (preventDefault) event.preventDefault()
        handlerRef.current(event)
        return
      }
    }
    window.addEventListener(eventName, onKey)
    return () => window.removeEventListener(eventName, onKey)
  }, [keys, enabled, allowInInputs, preventDefault, eventName, platform])
}
