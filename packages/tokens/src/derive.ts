import { ensureContrast, ensureContrastOnAll, isDark, mix, rotateHue } from "./color.js";
import type { ColorTokens, ExtendedColorTokens, ResolvedColorTokens, ThemeDefinition } from "./types.js";

/**
 * Türetilmiş semantik token'lar — tema dosyaları yalnızca çekirdek `ColorTokens`'ı
 * yazar; tonlu yüzeyler, güçlü kenarlık, link, yüzey katmanları ve grafik rampaları
 * buradan deterministik olarak üretilir ve kontrast testine girer.
 * Bir tema bir değeri elle belirlemek isterse `extended` alanında ezebilir.
 *
 * Böylece 6. bir tema eklemek için yalnızca çekirdek renkler yeterli olur.
 */

const TONES = ["primary", "success", "warning", "destructive", "info"] as const;
export type Tone = (typeof TONES)[number];

/**
 * 0.7.4 — `text-destructive` (hata metni) yüzeyleri. Bileşenler bu metni düz yüzeylerin
 * yanında `bg-destructive/10` ve `/15` tint'li chip/rozet/menü öğelerinde de çizer;
 * `destructiveText` bunlarda, düz `muted`'da ve `destructiveSubtle`'da ≥ 4.5:1 olacak şekilde türetilir (bkz. test/contrast.test.ts).
 */
export const DESTRUCTIVE_TEXT_SURFACES = ["background", "card", "popover"] as const;
/** Düz yüzey (0) + bileşenlerde metinle birlikte kullanılan en yüksek tint'ler (/10, /15) */
export const DESTRUCTIVE_TEXT_TINTS = [0, 0.1, 0.15] as const;

export function deriveExtendedColors(c: ColorTokens): ExtendedColorTokens {
  const dark = isDark(c.background);
  const subtleAmount = dark ? 0.18 : 0.1;
  const borderAmount = dark ? 0.45 : 0.35;

  const tones = {} as Record<string, string>;
  for (const t of TONES) {
    const base = c[t];
    const subtle = mix(base, c.background, subtleAmount);
    tones[`${t}Subtle`] = subtle;
    tones[`${t}SubtleForeground`] = ensureContrast(base, subtle, 4.5);
    tones[`${t}Border`] = mix(base, c.background, borderAmount);
  }

  // Hata metni (0.7.4): `destructive` bir DOLGU rengidir; koyu modda sayfa zemininde
  // metin olarak AA'yı tutmayabilir (ör. dolap/dark 3.07:1). Tüm metin yüzeylerinde ve
  // destructive tint'lerinde ≥ 4.5 olana dek zeminin tersine itilir; zaten yetiyorsa aynı kalır.
  const destructiveText = ensureContrastOnAll(
    c.destructive,
    [
      ...DESTRUCTIVE_TEXT_SURFACES.flatMap((s) => DESTRUCTIVE_TEXT_TINTS.map((a) => mix(c.destructive, c[s], a))),
      c.muted,
      tones.destructiveSubtle!,
    ],
    4.5,
  );

  // Yüzey katmanları: 1 = kart, 2 = yükseltilmiş (hover/raised), 3 = overlay/popover vurgusu
  const surface2 = mix(c.foreground, c.card, dark ? 0.06 : 0.035);
  const surface3 = mix(c.foreground, c.card, dark ? 0.11 : 0.07);

  // Grafik: 5 çekirdek renge 3 ton-döndürülmüş renk eklenir (8'li kategorik palet)
  const chart6 = ensureContrast(rotateHue(c.chart1, 150), c.background, 3);
  const chart7 = ensureContrast(rotateHue(c.chart2, 200), c.background, 3);
  const chart8 = ensureContrast(rotateHue(c.chart3, 110), c.background, 3);

  // Sıralı rampa: zeminden primary'ye 5 adım; ıraksak: destructive ↔ nötr ↔ primary
  const seq = [0.2, 0.4, 0.6, 0.8, 1].map((a) => mix(c.primary, c.background, a));
  const neutral = mix(c.mutedForeground, c.background, 0.35);
  const div = [
    c.destructive,
    mix(c.destructive, neutral, 0.5),
    neutral,
    mix(c.primary, neutral, 0.5),
    c.primary,
  ];

  return {
    ...(tones as Pick<ExtendedColorTokens, `${Tone}${"Subtle" | "SubtleForeground" | "Border"}`>),
    destructiveText,
    borderStrong: ensureContrast(c.input, c.background, 3),
    placeholder: ensureContrast(c.mutedForeground, c.background, 4.5),
    disabled: mix(c.foreground, c.background, dark ? 0.4 : 0.38),
    disabledSurface: mix(c.foreground, c.background, dark ? 0.1 : 0.06),
    link: ensureContrast(c.primary, c.background, 4.5),
    focusRing: c.ring,
    scrim: "#000000",
    onMedia: "#FFFFFF",
    surface1: c.card,
    surface2,
    surface3,
    chart6,
    chart7,
    chart8,
    chartGrid: c.border,
    chartAxis: c.mutedForeground,
    chartSeq1: seq[0]!,
    chartSeq2: seq[1]!,
    chartSeq3: seq[2]!,
    chartSeq4: seq[3]!,
    chartSeq5: seq[4]!,
    chartDiv1: div[0]!,
    chartDiv2: div[1]!,
    chartDiv3: div[2]!,
    chartDiv4: div[3]!,
    chartDiv5: div[4]!,
  };
}

/** Çekirdek + türetilmiş (+ tema ezmeleri) — tüm çıktılar (CSS/native/DTCG) bunu kullanır */
export function resolveColors(theme: ThemeDefinition, mode: "light" | "dark"): ResolvedColorTokens {
  const core = theme.colors[mode];
  return {
    ...core,
    // cta isteğe bağlıdır: tanımlamayan temada accent çiftine düşer (her çıktıda anahtar bulunur).
    cta: core.cta ?? core.accent,
    ctaForeground: core.ctaForeground ?? core.accentForeground,
    ...deriveExtendedColors(core),
    ...(theme.extended?.[mode] ?? {}),
  };
}
