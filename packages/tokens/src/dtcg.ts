import { resolveColors } from "./derive.js";
import { scales } from "./scales.js";
import type { ThemeDefinition } from "./types.js";

/**
 * W3C Design Tokens Community Group (DTCG) formatı — Tokens Studio / Figma
 * Variables / Style Dictionary bu JSON'u doğrudan okuyabilir.
 * Çıktı: dist/tokens/<tema>.json  →  { color: { light, dark }, radius, font, ... }
 */

type Token = { $value: unknown; $type: string; $description?: string };
type Group = { [k: string]: Token | Group };

const colorGroup = (c: object): Group =>
  Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { $value: v, $type: "color" }]));

const dimension = (px: number): Token => ({ $value: `${px}px`, $type: "dimension" });

export function themeToDtcg(theme: ThemeDefinition): Group {
  const r = theme.radius.base;
  return {
    $description: { $value: `${theme.label} — @wowsyler/ds-tokens`, $type: "string" } as unknown as Token,
    color: {
      light: colorGroup(resolveColors(theme, "light")),
      dark: colorGroup(resolveColors(theme, "dark")),
    },
    radius: { sm: dimension(Math.max(2, r - 4)), md: dimension(Math.max(4, r - 2)), lg: dimension(r), xl: dimension(r + 4), "2xl": dimension(r + 8) },
    font: Object.fromEntries(
      Object.entries(theme.typography).map(([k, v]) => [k, { $value: v, $type: "fontFamily" }]),
    ),
    spacing: Object.fromEntries(Object.entries(scales.spacing).map(([k, px]) => [k, dimension(px)])),
    fontSize: Object.fromEntries(Object.entries(scales.fontSize).map(([k, px]) => [k, dimension(px)])),
    fontWeight: Object.fromEntries(
      Object.entries(scales.fontWeight).map(([k, w]) => [k, { $value: w, $type: "fontWeight" }]),
    ),
    typography: Object.fromEntries(
      Object.entries(scales.textStyles).map(([k, t]) => [
        k,
        {
          $type: "typography",
          $value: {
            fontFamily: `{font.font${t.family[0]!.toUpperCase()}${t.family.slice(1)}}`,
            fontSize: `${t.fontSize}px`,
            fontWeight: t.fontWeight,
            lineHeight: t.lineHeight,
            letterSpacing: `${t.letterSpacing}em`,
          },
        },
      ]),
    ),
    duration: Object.fromEntries(
      Object.entries(scales.motion.duration).map(([k, ms]) => [k, { $value: `${ms}ms`, $type: "duration" }]),
    ),
    easing: Object.fromEntries(
      Object.entries(scales.motion.easing)
        .filter(([, e]) => e.startsWith("cubic-bezier"))
        .map(([k, e]) => [
          k,
          { $value: e.replace(/cubic-bezier\(|\)/g, "").split(",").map(Number), $type: "cubicBezier" },
        ]),
    ),
    zIndex: Object.fromEntries(Object.entries(scales.zIndex).map(([k, z]) => [k, { $value: z, $type: "number" }])),
    opacity: Object.fromEntries(Object.entries(scales.opacity).map(([k, o]) => [k, { $value: o, $type: "number" }])),
  };
}
