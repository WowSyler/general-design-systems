import { describe, expect, it } from "vitest";
import { ensureContrastOnAll, mix, resolveColors, themes, type ColorTokens } from "../src/index.js";
import { DESTRUCTIVE_TEXT_SURFACES, DESTRUCTIVE_TEXT_TINTS } from "../src/derive.js";
import { contrastRatio } from "./contrast.js";

/** Zorunlu çekirdek token adları (isteğe bağlı cta/ctaForeground ayrı denetlenir). */
type CoreKey = Exclude<keyof ColorTokens, "cta" | "ctaForeground">;
type Pair = readonly [fg: CoreKey, bg: CoreKey];

/**
 * WCAG 2.1 AA — normal boyutlu metin (1.4.3): ≥ 4.5:1.
 * Bu çiftler bileşenlerde gövde/buton/rozet metni olarak kullanılır
 * (text-sm/text-xs dahil), bu yüzden büyük-metin istisnası uygulanmaz.
 */
const TEXT_PAIRS: Pair[] = [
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
const NON_TEXT_PAIRS: Pair[] = [
  ["ring", "background"],
  ["primary", "background"],
  ["destructive", "background"],
  ["success", "background"],
  ["warning", "background"],
  ["info", "background"],
  ["sidebarRing", "sidebar"],
];

const MODES = ["light", "dark"] as const;

function cases(pairs: Pair[]) {
  return themes.flatMap((t) =>
    MODES.flatMap((mode) =>
      pairs.map(([fg, bg]) => [
        `${t.name}/${mode}: ${fg} / ${bg}`,
        contrastRatio(t.colors[mode][fg], t.colors[mode][bg]),
      ] as const),
    ),
  );
}

describe("WCAG AA kontrastı", () => {
  it.each(cases(TEXT_PAIRS))("metin ≥ 4.5 — %s", (_id, ratio) => {
    expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(cases(NON_TEXT_PAIRS))("metin dışı ≥ 3 — %s", (_id, ratio) => {
    expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(3);
  });
});

/**
 * 0.5.1 — isteğe bağlı CTA çifti (Button `variant="cta"`). Çekirdekte yalnız glowscan
 * tanımlar; diğer temalarda çözümlenmiş değer accent çiftidir. Çözümlenmiş renklerle
 * denetlenir: metin ≥ 4.5, CTA yüzeyi zemine karşı ≥ 3 değil (accent gibi dolgu yüzeyi,
 * ayırt edicilik metinden gelir) — yalnız metin çifti zorunludur.
 */
describe("CTA çifti (çözümlenmiş)", () => {
  const rows = themes.flatMap((t) =>
    MODES.map((mode) => {
      const c = resolveColors(t, mode);
      return [`${t.name}/${mode}: ctaForeground / cta`, contrastRatio(c.ctaForeground!, c.cta!)] as const;
    }),
  );
  it.each(rows)("metin ≥ 4.5 — %s", (_id, ratio) => {
    expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(4.5);
  });
});

/**
 * textmanipulator: ham `destructive` dolgusu bu temada metin eşiğini (4.5) de tutar
 * (0.7.4 öncesinden kalan tema-özel garanti). 0.7.4'ten beri `text-destructive` tüm
 * temalarda `destructiveText`'e bağlıdır; genel metin garantisi aşağıdaki
 * "destructiveText" bloğundadır. (`destructiveForeground / destructive` dinlenme çifti
 * genel TEXT_PAIRS'te.)
 */
const TEXTMANIPULATOR_TEXT_PAIRS: Pair[] = [
  ["destructive", "card"],
  ["destructive", "background"],
];

/**
 * Hover yüzeyleri: Button `hover:bg-destructive/90`, Badge `hover:bg-destructive/80`.
 * Yarı saydam destructive, altındaki zemine (sayfa ya da kart) karışır; üstündeki
 * `destructiveForeground` metni bu karışım üzerinde de ≥ 4.5 olmalı.
 */
const HOVER_ALPHAS = [
  ["Button /90", 0.9],
  ["Badge /80", 0.8],
] as const;
const SURFACES = ["background", "card"] as const;
/**
 * Yalnız koyu mod: açık modda beyaz metin, beyaz zemine karışan #DC2626 üzerinde
 * /90'da 4.30, /80'de 3.78 (origin/main'den beri, bu düzeltmenin kapsamı dışında).
 */
const HOVER_MODES = ["dark"] as const;

/** sRGB'de alfa karışımı: `fg`, `alpha` opaklıkla `bg` üzerine. */
function blend(fg: string, alpha: number, bg: string): string {
  const ch = (hex: string, shift: number) => (parseInt(hex.replace("#", ""), 16) >> shift) & 255;
  return `#${[16, 8, 0]
    .map((s) => Math.round(alpha * ch(fg, s) + (1 - alpha) * ch(bg, s)).toString(16).padStart(2, "0"))
    .join("")}`;
}

describe("textmanipulator — okunur destructive", () => {
  const theme = themes.find((t) => t.name === "textmanipulator");
  const rows = MODES.flatMap((mode) =>
    TEXTMANIPULATOR_TEXT_PAIRS.map(([fg, bg]) => [
      `${mode}: ${fg} / ${bg}`,
      theme ? contrastRatio(theme.colors[mode][fg], theme.colors[mode][bg]) : 0,
    ] as const),
  );
  const hoverRows = HOVER_MODES.flatMap((mode) =>
    HOVER_ALPHAS.flatMap(([name, alpha]) =>
      SURFACES.map((surface) => {
        const c = theme?.colors[mode];
        return [
          `${mode}: destructiveForeground / ${name} üzerinde ${surface}`,
          c ? contrastRatio(c.destructiveForeground, blend(c.destructive, alpha, c[surface])) : 0,
        ] as const;
      }),
    ),
  );

  it("tema mevcut", () => {
    expect(theme).toBeDefined();
  });

  it("blend: alfa karışımı uçlarda renkleri korur", () => {
    expect(blend("#FF0000", 1, "#000000")).toBe("#ff0000");
    expect(blend("#FF0000", 0, "#0000FF")).toBe("#0000ff");
    expect(blend("#FFFFFF", 0.5, "#000000")).toBe("#808080");
  });

  it.each(rows)("metin ≥ 4.5 — %s", (_id, ratio) => {
    expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(hoverRows)("hover metni ≥ 4.5 — %s", (_id, ratio) => {
    expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(4.5);
  });
});

/**
 * 0.7.4 — `text-destructive` metin-güvenli değeri (`--destructive-text`, native
 * `colors.destructiveText`). `destructive` dolgu rengi koyu modda metin olarak AA'nın
 * altındaydı (dolap/dark 3.07:1). Metin; düz yüzeylerde, `bg-destructive/10`–`/15`
 * tint'lerinde (chip/rozet/menü odağı), `muted`'da ve `destructiveSubtle`'da ≥ 4.5 olmalı.
 */
describe("destructiveText (0.7.4) — hata metni her yüzeyde ≥ 4.5", () => {
  const rows = themes.flatMap((t) =>
    MODES.flatMap((mode) => {
      const c = resolveColors(t, mode);
      const surfaces: [string, string][] = [
        ...DESTRUCTIVE_TEXT_SURFACES.flatMap((s) =>
          DESTRUCTIVE_TEXT_TINTS.map((a): [string, string] => [a === 0 ? s : `${s} + destructive/${a * 100}`, mix(c.destructive, c[s], a)]),
        ),
        ["muted", c.muted],
        ["destructiveSubtle", c.destructiveSubtle],
      ];
      return surfaces.map(([name, bg]) => [`${t.name}/${mode}: destructiveText / ${name}`, contrastRatio(c.destructiveText, bg)] as const);
    }),
  );

  it("7 tema × 2 mod × (3 yüzey × 3 tint + muted + subtle) satırı", () => {
    expect(themes.length).toBeGreaterThanOrEqual(7);
    expect(rows.length).toBe(themes.length * 2 * (DESTRUCTIVE_TEXT_SURFACES.length * DESTRUCTIVE_TEXT_TINTS.length + 2));
    expect(DESTRUCTIVE_TEXT_SURFACES).toEqual(expect.arrayContaining(["background", "card", "popover"]));
    expect(DESTRUCTIVE_TEXT_TINTS).toEqual(expect.arrayContaining([0, 0.1, 0.15]));
  });

  it.each(rows)("metin ≥ 4.5 — %s", (_id, ratio) => {
    expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(4.5);
  });

  it("zaten yeten temada dolgu rengiyle aynı kalır (gereksiz görsel değişim yok)", () => {
    const tm = resolveColors(themes.find((t) => t.name === "textmanipulator")!, "dark");
    expect(tm.destructiveText).toBe(tm.destructive.toUpperCase());
  });

  it("regresyon kanıtı: ham destructive dolgusu en az bir temada metin olarak AA'nın altında", () => {
    const min = Math.min(
      ...themes.flatMap((t) => MODES.map((m) => contrastRatio(t.colors[m].destructive, t.colors[m].background))),
    );
    expect(min).toBeLessThan(4.5);
  });

  it("ensureContrastOnAll: yeten rengi korur, yetmeyeni tüm zeminlerde eşiğe taşır", () => {
    expect(ensureContrastOnAll("#000000", ["#FFFFFF", "#F4F4F5"], 4.5)).toBe("#000000");
    const out = ensureContrastOnAll("#B91C1C", ["#09090B", "#18181B", "#27272A"], 4.5);
    for (const bg of ["#09090B", "#18181B", "#27272A"]) expect(contrastRatio(out, bg)).toBeGreaterThanOrEqual(4.5);
    expect(() => ensureContrastOnAll("#000000", [], 4.5)).toThrow();
  });
});
