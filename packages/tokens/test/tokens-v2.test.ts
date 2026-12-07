import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  dsPreset,
  ensureContrast,
  mix,
  resolveColors,
  scales,
  scalesToCss,
  themeToDtcg,
  themes,
  type ResolvedColorTokens,
} from "../src/index.js";
import { resolveNativeTheme } from "../src/native/index.js";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const MODES = ["light", "dark"] as const;
const TONES = ["primary", "success", "warning", "destructive", "info"] as const;
type K = Exclude<keyof ResolvedColorTokens, "cta" | "ctaForeground">;

function each(fn: (id: string, c: ResolvedColorTokens) => void) {
  for (const t of themes) for (const m of MODES) fn(`${t.name}/${m}`, resolveColors(t, m));
}

describe("renk yardımcıları", () => {
  it("mix uç değerleri", () => {
    expect(mix("#FFFFFF", "#000000", 1)).toBe("#FFFFFF");
    expect(mix("#FFFFFF", "#000000", 0)).toBe("#000000");
  });
  it("ensureContrast yeterli rengi değiştirmez, yetersizi eşiğe taşır", () => {
    expect(ensureContrast("#000000", "#FFFFFF", 4.5)).toBe("#000000");
    const c = ensureContrast("#F59E0B", "#FFFFFF", 3);
    expect(contrastRatio(c, "#FFFFFF")).toBeGreaterThanOrEqual(3);
  });
});

describe("türetilmiş tokenlar — WCAG", () => {
  const text: [K, K][] = [
    ...TONES.map((t) => [`${t}SubtleForeground`, `${t}Subtle`] as [K, K]),
    ["placeholder", "background"],
    ["link", "background"],
  ];
  const nonText: [K, K][] = [
    ["borderStrong", "background"],
    ["focusRing", "background"],
    ...(["chart1", "chart2", "chart3", "chart4", "chart5", "chart6", "chart7", "chart8"] as K[]).map(
      (k) => [k, "background"] as [K, K],
    ),
  ];
  const cases = (pairs: [K, K][]) => {
    const out: [string, number][] = [];
    each((id, c) => pairs.forEach(([fg, bg]) => out.push([`${id}: ${fg}/${bg}`, contrastRatio(c[fg], c[bg])])));
    return out;
  };
  it.each(cases(text))("metin ≥ 4.5 — %s", (_id, r) => expect(Number(r.toFixed(2))).toBeGreaterThanOrEqual(4.5));
  it.each(cases(nonText))("metin dışı ≥ 3 — %s", (_id, r) => expect(Number(r.toFixed(2))).toBeGreaterThanOrEqual(3));

  it("yüzey katmanları birbirinden ayırt edilebilir (dark dahil)", () => {
    each((id, c) => {
      expect(c.surface2, id).not.toBe(c.surface1);
      expect(c.surface3, id).not.toBe(c.surface2);
      expect(contrastRatio(c.surface3, c.surface1), id).toBeGreaterThan(1.04);
    });
  });

  it("8'li kategorik palet renkleri benzersiz", () => {
    each((id, c) => {
      const p = [c.chart1, c.chart2, c.chart3, c.chart4, c.chart5, c.chart6, c.chart7, c.chart8];
      expect(new Set(p).size, id).toBe(8);
    });
  });

  it("tema `extended` ezmesi türetilmiş değeri değiştirir", () => {
    const t = { ...themes[0]!, extended: { light: { link: "#123456" } } };
    expect(resolveColors(t, "light").link).toBe("#123456");
    expect(resolveColors(t, "dark").link).not.toBe("#123456");
  });
});

describe("ölçekler", () => {
  it("z-index katmanları sıralı", () => {
    const z = scales.zIndex;
    const order = [z.base, z.raised, z.dropdown, z.sticky, z.overlay, z.modal, z.popover, z.toast, z.tooltip];
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
  it("motion süreleri artan, easing'ler geçerli", () => {
    const d = scales.motion.duration;
    expect(d.instant < d.fast && d.fast < d.base && d.base < d.slow && d.slow < d.slower).toBe(true);
    for (const e of Object.values(scales.motion.easing)) expect(e).toMatch(/^(linear|cubic-bezier\(.+\))$/);
  });
  it("tek yükselti ölçeği preset gölgelerini besler", () => {
    const bs = dsPreset.theme.extend.boxShadow;
    expect(bs.sm).toBe(scales.elevation["1"].web);
    expect(bs.DEFAULT).toBe(scales.elevation["2"].web);
    expect(bs.xl).toBe(scales.elevation["5"].web);
  });
  it("tip ölçeği 2xs=11 ile başlar ve kompozit stiller tutarlı", () => {
    expect(scales.fontSize["2xs"]).toBe(11);
    for (const s of Object.values(scales.textStyles)) {
      expect(s.fontSize).toBeGreaterThanOrEqual(11);
      expect(s.lineHeight).toBeGreaterThanOrEqual(1);
    }
  });
  it("scales.css tüm ölçek değişkenlerini içerir", () => {
    const css = scalesToCss();
    for (const k of Object.keys(scales.motion.duration)) expect(css).toContain(`--duration-${k}:`);
    for (const k of Object.keys(scales.zIndex)) expect(css).toContain(`--z-${k}:`);
    expect(css).toContain("--opacity-scrim: 0.6;");
    expect(css).toContain("--elevation-3:");
  });
  it("preset zIndex/duration/easing anahtarları", () => {
    const ex = dsPreset.theme.extend;
    expect(ex.zIndex.modal).toBe("300");
    expect(ex.transitionDuration.base).toBe("200ms");
    expect(ex.transitionTimingFunction.standard).toContain("cubic-bezier");
  });
});

describe("native ve DTCG çıktıları", () => {
  it("native tema türetilmiş renkleri ve yeni ölçekleri taşır", () => {
    const nt = resolveNativeTheme(themes[0]!, "dark");
    expect(nt.colors.primarySubtle).toMatch(/^#[0-9A-F]{6}$/);
    expect(nt.lineHeight.normal).toBe(1.5);
    expect(nt.elevation["3"].native.elevation).toBe(6);
    expect(nt.motion.duration.base).toBe(200);
  });
  it.each(themes.map((t) => [t.name, t] as const))("%s DTCG JSON geçerli", (_n, t) => {
    const j = themeToDtcg(t) as Record<string, Record<string, Record<string, { $value: string; $type: string }>>>;
    expect(j.color!.light!.primary!.$type).toBe("color");
    expect(j.color!.dark!.primarySubtle!.$value).toMatch(/^#[0-9A-F]{6}$/i);
    expect(Object.keys(j)).toEqual(expect.arrayContaining(["radius", "font", "typography", "duration", "zIndex"]));
  });
  it.runIf(existsSync(join(dist, "tokens")))("dist/tokens ve scales.css üretildi", () => {
    for (const t of themes) expect(existsSync(join(dist, "tokens", `${t.name}.json`))).toBe(true);
    expect(readFileSync(join(dist, "css", "themes.css"), "utf8")).toContain('@import "./scales.css";');
    const v4 = readFileSync(join(dist, "css", "v4-bridge.css"), "utf8");
    expect(v4).toContain("--font-display: var(--font-display);");
    expect(v4).toContain("--color-chart-1:");
    expect(v4).toContain("--shadow-md:");
  });
});
