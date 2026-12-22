import { contrastRatio } from "./color.js";
import type { ColorTokens, ThemeDefinition } from "./types.js";

/** Zorunlu çekirdek token adları (isteğe bağlı cta/ctaForeground ayrı denetlenir). */
export type ContrastTokenKey = Exclude<keyof ColorTokens, "cta" | "ctaForeground">;
export type ContrastPair = readonly [fg: ContrastTokenKey, bg: ContrastTokenKey];

/**
 * WCAG 2.1 AA — normal boyutlu metin (1.4.3): ≥ 4.5:1.
 * Bu çiftler bileşenlerde gövde/buton/rozet metni olarak kullanılır
 * (text-sm/text-xs dahil), bu yüzden büyük-metin istisnası uygulanmaz.
 */
export const TEXT_PAIRS: readonly ContrastPair[] = [
  ["foreground", "background"],
  ["cardForeground", "card"],
  ["popoverForeground", "popover"],
  ["primaryForeground", "primary"],
  ["secondaryForeground", "secondary"],
  ["mutedForeground", "muted"],
  ["mutedForeground", "background"],
  ["mutedForeground", "card"],
  ["accentForeground", "accent"],
  ["destructiveForeground", "destructive"],
  ["successForeground", "success"],
  ["warningForeground", "warning"],
  ["infoForeground", "info"],
  ["sidebarForeground", "sidebar"],
  ["sidebarPrimaryForeground", "sidebarPrimary"],
  ["sidebarAccentForeground", "sidebarAccent"],
];

/**
 * WCAG 2.1 AA — metin dışı kontrast (1.4.11) ve büyük metin: ≥ 3:1.
 * Odak halkası, dolu buton/rozet yüzeyi, durum ikonları ve büyük rakamlar
 * zemin üzerinde ayırt edilebilir olmalı.
 */
export const NON_TEXT_PAIRS: readonly ContrastPair[] = [
  ["ring", "background"],
  ["primary", "background"],
  ["destructive", "background"],
  ["success", "background"],
  ["warning", "background"],
  ["info", "background"],
  ["sidebarRing", "sidebar"],
];

export interface ContrastViolation {
  mode: "light" | "dark";
  foreground: ContrastTokenKey;
  background: ContrastTokenKey;
  /** Ölçülen oran (iki ondalık). */
  ratio: number;
  /** Gereken en düşük oran. */
  required: number;
}

/**
 * Temanın iki modunu WCAG AA çiftleriyle denetler; boş dizi = temiz.
 * Temasını kendi reposunda tutan uygulama bunu kendi testinde çağırır.
 */
export function checkThemeContrast(theme: Pick<ThemeDefinition, "colors">): ContrastViolation[] {
  const rules = [
    { pairs: TEXT_PAIRS, required: 4.5 },
    { pairs: NON_TEXT_PAIRS, required: 3 },
  ];
  return (["light", "dark"] as const).flatMap((mode) =>
    rules.flatMap(({ pairs, required }) =>
      pairs.flatMap(([foreground, background]) => {
        const colors = theme.colors[mode];
        const ratio = Number(contrastRatio(colors[foreground], colors[background]).toFixed(2));
        return ratio < required ? [{ mode, foreground, background, ratio, required }] : [];
      }),
    ),
  );
}
