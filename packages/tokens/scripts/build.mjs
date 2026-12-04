/**
 * Token CSS üretimi — tsc çıktısındaki temaları okuyup dist/css/ altına yazar.
 * Çalıştırma sırası önemli: önce `tsc`, sonra bu script (package.json "build").
 *
 * Çıktılar:
 *   dist/css/<tema>.css        — tema başına CSS custom property blokları
 *   dist/css/themes.css        — tüm temaları import eden toplayıcı
 *   dist/css/base.css          — global reset-üstü temel stiller (body bg/fg, font)
 *   dist/css/v4-bridge.css     — Tailwind v4 @theme inline köprüsü (Randevu admin gibi
 *                                v4 projeleri utility adlarını CSS değişkenlerine bağlar)
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "..", "dist");
const cssDir = join(dist, "css");

const { themes } = await import(join(dist, "themes", "index.js"));
const { themeToCss, scalesToCss } = await import(join(dist, "css.js"));
const { themeToDtcg } = await import(join(dist, "dtcg.js"));
const { resolveColors } = await import(join(dist, "derive.js"));
const { scales } = await import(join(dist, "scales.js"));

await mkdir(cssDir, { recursive: true });

for (const theme of themes) {
  await writeFile(join(cssDir, `${theme.name}.css`), themeToCss(theme), "utf8");
}

await writeFile(join(cssDir, "scales.css"), scalesToCss(), "utf8");

// DTCG (W3C) token JSON'ları — Figma/Tokens Studio/Style Dictionary için
const tokensDir = join(dist, "tokens");
await mkdir(tokensDir, { recursive: true });
for (const theme of themes) {
  await writeFile(join(tokensDir, `${theme.name}.json`), JSON.stringify(themeToDtcg(theme), null, 2) + "\n", "utf8");
}

const imports = ['@import "./scales.css";', ...themes.map((t) => `@import "./${t.name}.css";`)].join("\n");
const rootFallbacks = `
/* Kök fallback'ler: tema sınıfı dışında kalan portallar (Radix dialog/dropdown)
   asla tarayıcı serif'ine düşmesin. Tema sınıfları bunları her zaman ezer. */
:root {
  --font-sans: ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-serif: ui-serif, Georgia, serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
  --font-display: ui-sans-serif, system-ui, -apple-system, sans-serif;
}
`;
await writeFile(join(cssDir, "themes.css"), imports + "\n" + rootFallbacks, "utf8");

const base = `/* @wowsyler/ds-tokens taban stilleri — tema sınıfıyla birlikte kullanılır */
body {
  background-color: hsl(var(--background));
  color: hsl(var(--foreground));
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}
`;
await writeFile(join(cssDir, "base.css"), base, "utf8");

// Tailwind v4 projeleri için: utility adlarını (@theme inline) DS değişkenlerine bağlar.
const colorKeys = Object.keys(resolveColors(themes[0], "light"));
const kebab = (s) => s.replace(/([A-Z])/g, "-$1").toLowerCase();
const v4Lines = colorKeys
  .map((k) => `  --color-${kebab(k)}: hsl(var(--${kebab(k)}));`)
  .join("\n");
const chartAliases = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `  --color-chart-${i}: hsl(var(--chart${i}));`).join("\n");
const shadowMap = { "shadow-sm": "1", shadow: "2", "shadow-md": "3", "shadow-lg": "4", "shadow-xl": "5" };
const v4Scales = [
  ...Object.entries(shadowMap).map(([k, lvl]) => `  --${k}: ${scales.elevation[lvl].web};`),
  ...Object.entries(scales.motion.easing).map(([k, e]) => `  --ease-${k}: ${e};`),
  `  --text-2xs: ${scales.fontSize["2xs"] / 16}rem;`,
].join("\n");
const v4 = `/* Tailwind v4 köprüsü: @import "tailwindcss"; sonrasında import edin */
@theme inline {
${v4Lines}
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --radius-2xl: calc(var(--radius) + 8px);
  --font-sans: var(--font-sans);
  --font-serif: var(--font-serif);
  --font-mono: var(--font-mono);
  --font-display: var(--font-display);
${chartAliases}
${v4Scales}
}
`;
await writeFile(join(cssDir, "v4-bridge.css"), v4, "utf8");

console.log(
  `✓ ${themes.length} tema CSS'i üretildi: ${themes.map((t) => t.name).join(", ")}`,
);
