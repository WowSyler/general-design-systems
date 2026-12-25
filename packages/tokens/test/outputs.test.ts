import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { themes, themeToCss, tokenToCssVarName, hexToHslTriplet, dsPreset, scales, resolveColors } from "../src/index.js";
import { resolveNativeTheme, MIN_TOUCH_TARGET } from "../src/native/index.js";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
/** Çekirdek + türetilmiş tüm renk tokenları */
const colorKeys = Object.keys(resolveColors(themes[0]!, "light"));

describe("yardımcılar", () => {
  it("hexToHslTriplet shadcn formatı üretir", () => {
    expect(hexToHslTriplet("#FFFFFF")).toBe("0 0% 100%");
    expect(hexToHslTriplet("#000000")).toBe("0 0% 0%");
    expect(hexToHslTriplet("#7C3AED")).toMatch(/^\d+(\.\d)? \d+(\.\d)?% \d+(\.\d)?%$/);
    expect(() => hexToHslTriplet("#FFF")).toThrow();
  });

  it("tokenToCssVarName camelCase → kebab", () => {
    expect(tokenToCssVarName("cardForeground")).toBe("--card-foreground");
    expect(tokenToCssVarName("chart1")).toBe("--chart1");
  });
});

describe("CSS çıktısı", () => {
  it.each(themes.map((t) => [t.name, t] as const))("%s: tüm tokenlar light+dark bloklarında", (_n, theme) => {
    const css = themeToCss(theme);
    expect(css).toContain(`.theme-${theme.name}`);
    expect(css).toContain(`[data-theme="${theme.name}"]`);
    expect(css).toContain(`.theme-${theme.name}.dark`);
    for (const k of colorKeys) {
      const name = tokenToCssVarName(k);
      const count = css.split(`${name}:`).length - 1;
      expect(count, name).toBe(2);
    }
    expect(css).toMatch(/--radius: \d+px;/);
    expect(css).toContain("--font-sans:");
  });

  const built = existsSync(join(dist, "css", "themes.css"));
  it.runIf(built)("dist/css güncel (kaynakla birebir) ve toplayıcı tüm temaları içerir", () => {
    for (const theme of themes) {
      expect(readFileSync(join(dist, "css", `${theme.name}.css`), "utf8")).toBe(themeToCss(theme));
    }
    const agg = readFileSync(join(dist, "css", "themes.css"), "utf8");
    for (const theme of themes) expect(agg).toContain(`@import "./${theme.name}.css";`);
    expect(existsSync(join(dist, "css", "base.css"))).toBe(true);
  });

  it.runIf(built)("themes.css yalnızca @import içerir; :root font yedeği ilk import olan fonts-fallback.css'te", () => {
    const agg = readFileSync(join(dist, "css", "themes.css"), "utf8");
    // Yorumlar atılınca geriye yalnızca @import satırları kalmalı (kural yok).
    const statements = agg
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    expect(statements.length).toBeGreaterThan(0);
    for (const s of statements) expect(s, s).toMatch(/^@import "\.\/[a-z0-9-]+\.css";$/);
    expect(agg).not.toContain(":root");
    // İlk import yedek: tema kuralları ondan SONRA gelir ve aynı özgüllükte kazanır.
    expect(statements[0]).toBe('@import "./fonts-fallback.css";');

    const fallback = readFileSync(join(dist, "css", "fonts-fallback.css"), "utf8");
    expect(fallback).toMatch(/:root\s*\{/);
    for (const v of ["--font-sans", "--font-serif", "--font-mono", "--font-display"]) {
      expect(fallback).toContain(`${v}:`);
    }
    expect(fallback).not.toContain("@import");
  });

  it.runIf(built)("Tailwind v4 köprüsü her renk tokenını bağlar", () => {
    const v4 = readFileSync(join(dist, "css", "v4-bridge.css"), "utf8");
    for (const k of colorKeys) {
      const kebab = tokenToCssVarName(k).slice(2);
      expect(v4).toContain(`--color-${kebab}: hsl(var(--${kebab}));`);
    }
  });
});

describe("Tailwind preset", () => {
  it("renkler yalnızca CSS değişkenlerine bağlı (ham renk yok)", () => {
    const flat = JSON.stringify(dsPreset.theme.extend.colors);
    expect(flat).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    const vars = [...flat.matchAll(/var\(--([a-z0-9-]+)\)/g)].map((m) => m[1]);
    const known = new Set(colorKeys.map((k) => tokenToCssVarName(k).slice(2)));
    for (const v of vars) expect(known.has(v!), `--${v}`).toBe(true);
  });

  it("varsayılan kenar rengi --border token'ı (gray-200 değil)", () => {
    expect(dsPreset.theme.extend.borderColor.DEFAULT).toBe("hsl(var(--border))");
  });

  it("darkMode class ve giriş-cihazı variant eklentisi mevcut", () => {
    expect(dsPreset.darkMode).toBe("class");
    const variants: string[] = [];
    for (const plugin of dsPreset.plugins as unknown as ((api: unknown) => void)[]) {
      plugin({ addVariant: (n: string) => variants.push(n), addUtilities: () => {}, matchUtilities: () => {}, addComponents: () => {}, addBase: () => {}, theme: () => ({}) });
    }
    expect(variants).toEqual(expect.arrayContaining(["pointer-coarse", "pointer-fine", "hover-none"]));
  });
});

describe("React Native teması", () => {
  it.each(themes.flatMap((t) => (["light", "dark"] as const).map((m) => [t.name, m, t] as const)))(
    "%s/%s çözümlenir",
    (_n, mode, theme) => {
      const nt = resolveNativeTheme(theme, mode);
      expect(nt.mode).toBe(mode);
      expect(Object.keys(nt.colors).sort()).toEqual([...colorKeys].sort());
      expect(nt.radius.sm).toBeLessThanOrEqual(nt.radius.md);
      expect(nt.radius.md).toBeLessThanOrEqual(nt.radius.lg);
      expect(nt.radius.lg).toBeLessThan(nt.radius.xl);
    },
  );

  it("dokunma hedefi ve kırılımlar", () => {
    expect(MIN_TOUCH_TARGET).toBe(44);
    expect(scales.breakpoints).toMatchObject({ sm: 640, md: 768, lg: 1024, xl: 1280 });
  });
});

describe("destructive metin/dolgu ayrımı (0.7.4)", () => {
  it("v3 preset: text-destructive metin-güvenli --destructive-text'e, dolgu --destructive'e bağlı", () => {
    const ext = dsPreset.theme.extend as unknown as {
      colors: Record<string, unknown>;
      textColor: Record<string, unknown>;
    };
    expect(ext.textColor.destructive).toEqual({
      DEFAULT: "hsl(var(--destructive-text))",
      foreground: "hsl(var(--destructive-foreground))",
    });
    // bg-/border-/ring-/fill-destructive değişmez
    expect(ext.colors.destructive).toEqual({
      DEFAULT: "hsl(var(--destructive))",
      foreground: "hsl(var(--destructive-foreground))",
    });
    const vars = [...JSON.stringify(ext.textColor).matchAll(/var\(--([a-z0-9-]+)/g)].map((m) => m[1]);
    const known = new Set(colorKeys.map((k) => tokenToCssVarName(k).slice(2)));
    for (const v of vars) expect(known.has(v!), `--${v}`).toBe(true);
  });

  it("her temanın CSS'i iki modda da --destructive-text tanımlar", () => {
    for (const t of themes) expect(themeToCss(t).split("--destructive-text:").length - 1, t.name).toBe(2);
  });

  it("native tema destructiveText'i hex olarak taşır", () => {
    for (const t of themes) {
      for (const m of ["light", "dark"] as const) {
        expect(resolveNativeTheme(t, m).colors.destructiveText, `${t.name}/${m}`).toMatch(/^#[0-9A-F]{6}$/);
      }
    }
  });

  const built = existsSync(join(dist, "css", "v4-bridge.css"));
  it.runIf(built)("v4 köprüsü --color-destructive-text'i ayrı yardımcı olarak sunar, --color-destructive dolgu kalır", () => {
    const v4 = readFileSync(join(dist, "css", "v4-bridge.css"), "utf8");
    expect(v4).toContain("--color-destructive-text: hsl(var(--destructive-text));");
    expect(v4).toContain("--color-destructive: hsl(var(--destructive));");
  });

  // Tailwind 4 metin rengini önce `--text-color-*`'dan okur: yalnız köprü kullanan uygulamada da `text-destructive`
  // yukarıdaki kontrast testinin (bütün temalar, açık + koyu) koruduğu tokendır.
  it.runIf(built)("v4 köprüsünde text-destructive metin-güvenli --destructive-text'tir", () => {
    const v4 = readFileSync(join(dist, "css", "v4-bridge.css"), "utf8");
    expect(v4).toContain("--text-color-destructive: hsl(var(--destructive-text));");
  });
});

describe("cta çıktıları (0.5.1)", () => {
  it("her temanın CSS'i iki modda da --cta ve --cta-foreground tanımlar", () => {
    for (const t of themes) {
      const css = themeToCss(t);
      expect(css.split("--cta:").length - 1, t.name).toBe(2);
      expect(css.split("--cta-foreground:").length - 1, t.name).toBe(2);
    }
  });

  it("v3 preset cta rengi eski themes.css için accent'e düşer", () => {
    const colors = dsPreset.theme.extend.colors as Record<string, unknown>;
    expect(colors.cta).toEqual({
      DEFAULT: "hsl(var(--cta, var(--accent)))",
      foreground: "hsl(var(--cta-foreground, var(--accent-foreground)))",
    });
  });
});
