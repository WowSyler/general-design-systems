import { describe, expect, it } from "vitest";
import {
  checkThemeContrast,
  ensureContrastOnAll,
  mix,
  NON_TEXT_PAIRS,
  resolveColors,
  TEXT_PAIRS,
  themes,
  type ContrastPair as Pair,
} from "../src/index.js";
import { hexToHsl, hslToHex } from "../src/color.js";
import { hexToHslTriplet } from "../src/css.js";
import { DESTRUCTIVE_TEXT_SURFACES, DESTRUCTIVE_TEXT_TINTS, destructiveTextBackdrops } from "../src/derive.js";
import { contrastRatio } from "./contrast.js";

const MODES = ["light", "dark"] as const;

function cases(pairs: readonly Pair[]) {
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
  const hoverRows = MODES.flatMap((mode) =>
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
 * tint'lerinde (chip/rozet/menü odağı), iç içe tint'lerde, uyarı/başarı kutusunda, `muted`'da ve
 * `destructiveSubtle`'da ≥ 4.5 olmalı.
 */
describe("destructiveText (0.7.4) — hata metni her yüzeyde ≥ 4.5", () => {
  const combos = themes.flatMap((t) => MODES.map((mode) => ({ id: `${t.name}/${mode}`, c: resolveColors(t, mode) })));
  const rows = combos.flatMap(({ id, c }) =>
    destructiveTextBackdrops(c, c.destructiveSubtle).map(
      ([name, bg]) => [`${id}: destructiveText / ${name}`, contrastRatio(c.destructiveText, bg)] as const,
    ),
  );

  it("her tema × mod × zemin için satır var", () => {
    expect(themes.length).toBeGreaterThanOrEqual(7);
    expect(rows.length).toBe(themes.length * 2 * (DESTRUCTIVE_TEXT_SURFACES.length * (DESTRUCTIVE_TEXT_TINTS.length + 6) + 3));
    expect(DESTRUCTIVE_TEXT_SURFACES).toEqual(expect.arrayContaining(["background", "card", "popover"]));
    expect(DESTRUCTIVE_TEXT_TINTS).toEqual(expect.arrayContaining([0, 0.1, 0.15]));
  });

  it.each(rows)("metin yuvarlamasız ≥ 4.5 — %s", (_id, ratio) => {
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  /**
   * Bileşenlerin sınıflarından elle yazılmış katmanlar (alttan üste). Türetme listesinden bağımsızdır:
   * listeden bir zemin çıkarılırsa buradaki bileşen satırı kırmızıya döner.
   */
  type Layer = readonly [token: "destructive" | "muted" | "primary" | "foreground" | "warning" | "success", alpha: number];
  const COMPONENT_LAYERS: readonly (readonly [string, readonly Layer[]])[] = [
    ["StackTrace başlık ikonu", [["destructive", 0.1], ["destructive", 0.15]]],
    ["IncomeExpenseSummary gider ikonu", [["destructive", 0.05], ["destructive", 0.15]]],
    ["NotificationList okunmamış satır", [["primary", 0.05], ["destructive", 0.15]]],
    ["NotificationList satır hover", [["muted", 0.6], ["destructive", 0.15]]],
    ["TransactionRow satır hover", [["muted", 0.5], ["destructive", 0.15]]],
    ["Kanban sütun sayacı, Meter satır hover", [["muted", 0.4], ["destructive", 0.15]]],
    ["LogViewer hata satırı hover", [["muted", 0.5], ["foreground", 0.04], ["destructive", 0.1]]],
    ["RN basılı satırda rozet", [["muted", 1], ["destructive", 0.15]]],
    ["Alert warning", [["warning", 0.1]]],
    ["Alert success", [["success", 0.1]]],
  ];
  it.each(
    combos.flatMap(({ id, c }) =>
      COMPONENT_LAYERS.flatMap(([name, layers]) =>
        DESTRUCTIVE_TEXT_SURFACES.map((s) => {
          const bg = layers.reduce((under, [token, alpha]) => mix(c[token], under, alpha), c[s]);
          return [`${id}: ${name} (${s})`, contrastRatio(c.destructiveText, bg)] as const;
        }),
      ),
    ),
  )("bileşen zemini ≥ 4.5 — %s", (_id, ratio) => {
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it.each(combos)("CSS'e yazılan yuvarlanmış HSL değeri de ≥ 4.5 — $id", ({ c }) => {
    const [h, s, l] = hexToHslTriplet(c.destructiveText).match(/[\d.]+/g)!.map(Number) as [number, number, number];
    const css = hslToHex(h, s / 100, l / 100);
    for (const [name, bg] of destructiveTextBackdrops(c, c.destructiveSubtle)) {
      expect(contrastRatio(css, bg), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(combos)("ton dolgu rengiyle aynı kalır, yalnız açıklık değişir — $id", ({ c }) => {
    const diff = Math.abs(hexToHsl(c.destructiveText)[0] - hexToHsl(c.destructive)[0]);
    expect(Math.min(diff, 360 - diff)).toBeLessThan(1);
  });

  it("tema başına değer sabittir (light, dark): bir temanın düzeltmesi diğerlerini kaydırmaz", () => {
    expect(Object.fromEntries(themes.map((t) => [t.name, MODES.map((m) => resolveColors(t, m).destructiveText)]))).toEqual({
      deploylens: ["#B60F0F", "#E87070"],
      dolap: ["#B60F0F", "#D57777"],
      randevu: ["#B41F1F", "#EE6D6D"],
      glowscan: ["#B00008", "#F06663"],
      fisly: ["#B01E1E", "#F37171"],
      textmanipulator: ["#B21B1B", "#F87171"],
      inspectrelease: ["#B51010", "#EA697F"],
      seoloader: ["#B41F1F", "#F87A7A"],
    });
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

describe("checkThemeContrast", () => {
  it.each(themes.map((t) => [t.name, t] as const))("paketteki tema temiz — %s", (_name, theme) => {
    expect(checkThemeContrast(theme)).toEqual([]);
  });

  it("ihlali mod, çift, oran ve eşikle bildirir", () => {
    const base = themes[0]!;
    const broken = {
      ...base,
      colors: { ...base.colors, light: { ...base.colors.light, foreground: base.colors.light.background } },
    };
    expect(checkThemeContrast(broken)).toContainEqual({
      mode: "light",
      foreground: "foreground",
      background: "background",
      ratio: 1,
      required: 4.5,
    });
  });
});
