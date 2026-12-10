import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { themes, getTheme, resolveColors, type ColorTokens } from "../src/index.js";

/** types.ts'teki ColorTokens sözleşmesinin çalışma zamanı kopyası — yeni token eklenince burası da güncellenmeli */
const REQUIRED_COLOR_TOKENS: (keyof ColorTokens)[] = [
  "background", "foreground", "card", "cardForeground", "popover", "popoverForeground",
  "primary", "primaryForeground", "secondary", "secondaryForeground", "muted", "mutedForeground",
  "accent", "accentForeground", "destructive", "destructiveForeground", "success", "successForeground",
  "warning", "warningForeground", "info", "infoForeground", "border", "input", "ring",
  "chart1", "chart2", "chart3", "chart4", "chart5",
  "sidebar", "sidebarForeground", "sidebarPrimary", "sidebarPrimaryForeground", "sidebarAccent",
  "sidebarAccentForeground", "sidebarBorder", "sidebarRing", "gradientFrom", "gradientTo", "shadowColor",
];

/** İsteğe bağlı çekirdek token'lar (verilmezse resolveColors geri düşer). */
const OPTIONAL_COLOR_TOKENS: (keyof ColorTokens)[] = ["cta", "ctaForeground"];

const HEX = /^#[0-9a-f]{6}$/i;

describe("tema kayıt defteri", () => {
  it("src/themes altındaki her tema dosyası kayıt defterinde (otomatik keşif)", () => {
    const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "themes");
    const files = readdirSync(dir)
      .filter((f) => f.endsWith(".ts") && f !== "index.ts")
      .map((f) => f.replace(/\.ts$/, ""));
    expect([...themes.map((t) => t.name)].sort()).toEqual(files.sort());
    expect(themes.length).toBeGreaterThanOrEqual(7);
  });

  it("7 proje temasını içerir (sıra korunur)", () => {
    expect(themes.map((t) => t.name)).toEqual(["deploylens", "dolap", "randevu", "glowscan", "fisly", "textmanipulator", "inspectrelease", "seoloader"]);
  });

  it("tema adları benzersiz ve kebab-case", () => {
    const names = themes.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) expect(n).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it("getTheme bilinmeyen temada açıklayıcı hata fırlatır", () => {
    expect(getTheme("dolap").label).toBe("Dolap");
    expect(() => getTheme("yok")).toThrow(/Bilinmeyen tema/);
  });
});

describe.each(themes.map((t) => [t.name, t] as const))("%s teması", (_name, theme) => {
  it.each(["light", "dark"] as const)("%s modunda tüm semantik renk tokenları geçerli hex", (mode) => {
    const colors = theme.colors[mode];
    const keys = Object.keys(colors)
      .filter((k) => !OPTIONAL_COLOR_TOKENS.includes(k as keyof ColorTokens))
      .sort();
    expect(keys).toEqual([...REQUIRED_COLOR_TOKENS].sort());
    for (const k of REQUIRED_COLOR_TOKENS) expect(colors[k], `${mode}.${k}`).toMatch(HEX);
    for (const k of OPTIONAL_COLOR_TOKENS) {
      if (colors[k] !== undefined) expect(colors[k], `${mode}.${k}`).toMatch(HEX);
    }
  });

  it("light ve dark modları gerçekten farklı (dark modu kopyalanmamış)", () => {
    expect(theme.colors.dark.background.toLowerCase()).not.toBe(theme.colors.light.background.toLowerCase());
    expect(theme.colors.dark.foreground.toLowerCase()).not.toBe(theme.colors.light.foreground.toLowerCase());
  });

  it("tipografi ve yarıçap tanımlı", () => {
    for (const k of ["fontSans", "fontSerif", "fontMono", "fontDisplay"] as const) {
      expect(theme.typography[k].trim().length, k).toBeGreaterThan(0);
    }
    expect(theme.radius.base).toBeGreaterThanOrEqual(0);
    expect(theme.radius.base).toBeLessThanOrEqual(32);
  });
});

describe("cta token'ı (0.5.1)", () => {
  it("yalnız glowscan tanımlar; diğer temalar accent çiftine düşer", () => {
    for (const t of themes) {
      for (const mode of ["light", "dark"] as const) {
        const core = t.colors[mode];
        const resolved = resolveColors(t, mode);
        if (t.name === "glowscan") continue;
        expect(core.cta, `${t.name}/${mode}`).toBeUndefined();
        expect(resolved.cta).toBe(core.accent);
        expect(resolved.ctaForeground).toBe(core.accentForeground);
      }
    }
  });

  it("glowscan: açık mod mevcut accent çifti, koyu mod NovaDermIQ CTA'sı", () => {
    const g = getTheme("glowscan");
    expect(g.colors.light.cta).toBe(g.colors.light.accent);
    expect(g.colors.light.ctaForeground).toBe(g.colors.light.accentForeground);
    expect(g.colors.dark.cta).toBe("#E39A8C");
    expect(g.colors.dark.ctaForeground).toBe("#241012");
  });

  it("extended ezmesi cta'yı da ezebilir", () => {
    const g = getTheme("dolap");
    const r = resolveColors({ ...g, extended: { light: { cta: "#123456" } as never } }, "light");
    expect(r.cta).toBe("#123456");
  });
});
