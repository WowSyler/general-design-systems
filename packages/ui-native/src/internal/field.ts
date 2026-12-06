/**
 * Alan zemini (0.4.2) — Input/TextArea/Select/OTPInput/SearchBar ortak `fieldTone`.
 * Varsayılan görünüm değişmez; kart/sheet gibi `background` dışı yüzeylere
 * yerleşen formlar alan zeminini token ile seçer:
 * - "background": theme.colors.background (Input/TextArea/Select/OTPInput varsayılanı)
 * - "surface": theme.colors.card (kart/sayfa yüzeyi üstünde)
 * - "muted": theme.colors.muted (SearchBar varsayılanı)
 * Token dışı zemin gerekiyorsa `fieldStyle={{ backgroundColor }}` kullanılır
 * (alan kapsayıcısına en son uygulanır).
 */
import type { NativeTheme } from "@wowsyler/ds-tokens/native";

export type FieldTone = "background" | "surface" | "muted";

export function fieldBackground(theme: NativeTheme, tone: FieldTone): string {
  switch (tone) {
    case "surface":
      return theme.colors.card;
    case "muted":
      return theme.colors.muted;
    default:
      return theme.colors.background;
  }
}
