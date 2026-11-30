"use client";

import * as React from "react";

export interface UseHotkeyOptions {
  /** false iken dinleyici hiç bağlanmaz. Varsayılan: true */
  enabled?: boolean;
  /** input/textarea/select/contenteditable içindeyken de tetikle. Varsayılan: false (`mod+` kombinasyonları hariç) */
  allowInInputs?: boolean;
  /** Eşleşmede `preventDefault()` çağır. Varsayılan: true */
  preventDefault?: boolean;
}

interface ParsedCombo {
  key: string;
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
}

const ALIASES: Record<string, string> = {
  esc: "escape",
  space: " ",
  spacebar: " ",
  return: "enter",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
};

function parseCombo(combo: string): ParsedCombo {
  const parts = combo.toLowerCase().split("+");
  // "ctrl++" gibi durumlar için: son parça boşsa tuş "+" dır.
  let key = parts.pop() ?? "";
  if (key === "" && parts.length > 0) key = "+";
  const mods = new Set(parts);
  return {
    key: ALIASES[key] ?? key,
    mod: mods.has("mod"),
    ctrl: mods.has("ctrl") || mods.has("control"),
    meta: mods.has("meta") || mods.has("cmd") || mods.has("command"),
    alt: mods.has("alt") || mods.has("option"),
    shift: mods.has("shift"),
  };
}

function isMac(): boolean {
  if (typeof navigator === "undefined") return false;
  return /mac|iphone|ipad|ipod/i.test(navigator.platform || "");
}

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest("input, textarea, select")) return true;
  const ce = target.closest("[contenteditable]");
  return !!ce && ce.getAttribute("contenteditable")?.toLowerCase() !== "false";
}

const ASCII_LETTER = /^[a-z]$/;

/**
 * Tuş eşleşmesi. Latin olmayan düzenlerde (ör. Kiril) Ctrl+K `e.key` olarak
 * "л" verir; harf combo'larında o zaman fiziksel tuşa (`e.code` "KeyK") düşülür.
 * Yedek yalnızca `e.key` bir ASCII harf DEĞİLSE kullanılır; böylece AZERTY/QWERTZ
 * gibi Latin düzenlerde basılan harf geçerli kalır (QWERTZ'de "z" → `KeyY`
 * "mod+y" ile eşleşmez).
 */
function keyMatches(e: KeyboardEvent, c: ParsedCombo): boolean {
  const key = (e.key ?? "").toLowerCase();
  if (key === c.key) return true;
  return (
    ASCII_LETTER.test(c.key) &&
    !ASCII_LETTER.test(key) &&
    e.code === `Key${c.key.toUpperCase()}`
  );
}

function matches(e: KeyboardEvent, c: ParsedCombo, mac: boolean): boolean {
  if (!keyMatches(e, c)) return false;
  const wantMeta = c.meta || (c.mod && mac);
  const wantCtrl = c.ctrl || (c.mod && !mac);
  if (e.metaKey !== wantMeta || e.ctrlKey !== wantCtrl || e.altKey !== c.alt) {
    return false;
  }
  // Shift yalnızca combo'da istenmişse zorunlu; istenmemişse serbest
  // ("/" bazı düzenlerde Shift ile üretilir).
  return !c.shift || e.shiftKey;
}

/**
 * window üzerinde klavye kısayolu dinler.
 *
 * combo: "mod+k" (macOS'ta Meta, diğerlerinde Ctrl), "/", "escape", "shift+?".
 * Varsayılan olarak metin alanlarında tetiklenmez; `mod+` kombinasyonları istisnadır.
 */
export function useHotkey(
  combo: string | string[],
  handler: (e: KeyboardEvent) => void,
  options: UseHotkeyOptions = {},
): void {
  const { enabled = true, allowInInputs = false, preventDefault = true } = options;
  const handlerRef = React.useRef(handler);
  React.useEffect(() => {
    handlerRef.current = handler;
  });

  const comboKey = Array.isArray(combo) ? combo.join("\n") : combo;

  React.useEffect(() => {
    if (!enabled) return;
    const combos = comboKey.split("\n").map(parseCombo);
    const mac = isMac();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      for (const c of combos) {
        if (!matches(e, c, mac)) continue;
        if (!allowInInputs && !c.mod && isEditable(e.target)) continue;
        if (preventDefault) e.preventDefault();
        handlerRef.current(e);
        return;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [comboKey, enabled, allowInInputs, preventDefault]);
}
