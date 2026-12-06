import * as React from "react"

/**
 * Genel klavye kısayolu dinleyicisi.
 *
 * Kısayol söz dizimi: `"?"`, `"Mod+K"`, `"Ctrl+Shift+P"`, `"Alt+ArrowUp"`, `"Escape"`.
 * - `Mod` → macOS/iOS'ta ⌘ (metaKey), diğer platformlarda Ctrl (ctrlKey).
 * - Eşleşme `event.key` iledir (fiziksel `code` değil): Türkçe Q klavyede `?`
 *   farklı bir tuştadır, karakter yine `?` gelir.
 * - Harf dışı tek karakterlerde (`?`, `/`, `+`) Shift belirtilmemişse yok sayılır
 *   (çünkü o karakteri üretmek için zaten gerekir); harflerde ve adlandırılmış
 *   tuşlarda Shift birebir eşleşmelidir. Belirtilmeyen Ctrl/Meta/Alt basılıysa eşleşmez.
 * - Varsayılan olarak yazı alanlarında (input, textarea, select, contenteditable)
 *   ve IME bileşimi sırasında tetiklenmez.
 */
export interface UseHotkeyOptions {
  /** `false` iken dinleyici devre dışı. Varsayılan `true`. */
  enabled?: boolean
  /** Yazı alanlarında da tetikle. Varsayılan `false`. */
  enableOnFormFields?: boolean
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

/** Olay hedefi bir yazı alanı mı? */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) return false
  const el = target as HTMLElement
  if (el.isContentEditable) return true
  const tag = el.tagName
  if (tag === "TEXTAREA" || tag === "SELECT") return true
  if (tag === "INPUT") {
    const type = ((el as HTMLInputElement).type || "text").toLowerCase()
    return !["button", "checkbox", "radio", "range", "reset", "submit", "color", "file", "image"].includes(type)
  }
  return el.closest("[contenteditable=''],[contenteditable='true']") !== null
}

/** Tek bir kısayol tanımını olayla karşılaştırır. */
export function matchesHotkey(
  event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">,
  hotkey: string,
  platform: HotkeyPlatform = "other"
): boolean {
  const parts = hotkey === "+" ? ["+"] : hotkey.split("+").map((p) => p.trim()).filter(Boolean)
  if (hotkey.endsWith("++")) parts.push("+")
  const key = parts.filter((p) => !MODIFIERS.has(p.toLowerCase())).pop()
  if (!key) return false
  const mods = new Set(parts.map((p) => p.toLowerCase()).filter((p) => MODIFIERS.has(p)))
  let ctrl = mods.has("ctrl") || mods.has("control")
  let meta = mods.has("meta") || mods.has("cmd") || mods.has("command")
  if (mods.has("mod")) {
    if (platform === "mac") meta = true
    else ctrl = true
  }
  const alt = mods.has("alt") || mods.has("option")
  const shift = mods.has("shift")

  if (event.ctrlKey !== ctrl || event.metaKey !== meta || event.altKey !== alt) return false
  const isSymbol = key.length === 1 && key.toLowerCase() === key.toUpperCase()
  if (!isSymbol && event.shiftKey !== shift) return false
  if (isSymbol && shift && !event.shiftKey) return false

  const eventKey = event.key === " " ? "Space" : event.key
  return eventKey.toLowerCase() === key.toLowerCase()
}

/**
 * `document` üzerinde kısayol dinler. `hotkey` tek bir tanım ya da diziden
 * herhangi biri olabilir. İşleyici her render'da güncel tutulur.
 */
export function useHotkey(
  hotkey: string | string[],
  handler: (event: KeyboardEvent) => void,
  options: UseHotkeyOptions = {}
): void {
  const {
    enabled = true,
    enableOnFormFields = false,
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
    if (!enabled || typeof document === "undefined") return
    const list = keys.split("\u0000")
    const resolvedPlatform = platform ?? detectHotkeyPlatform()
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing || event.defaultPrevented) return
      if (!enableOnFormFields && isEditableTarget(event.target)) return
      if (!list.some((k) => matchesHotkey(event, k, resolvedPlatform))) return
      if (preventDefault) event.preventDefault()
      handlerRef.current(event)
    }
    document.addEventListener(eventName, onKey)
    return () => document.removeEventListener(eventName, onKey)
  }, [keys, enabled, enableOnFormFields, preventDefault, eventName, platform])
}
