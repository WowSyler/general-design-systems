/**
 * Renk yardımcıları — yalnızca tema tokenlarından türetilen tonlar için.
 * Ham renk üretmez; "#rrggbb" / "#rgb" token değerine alfa ekler.
 */

/** Hex değerini rgba() dizgesine çevirir; çözülemezse değeri aynen döndürür. */
export function withAlpha(hex: string, alpha: number): string {
  let value = hex.replace("#", "");
  if (value.length === 3) {
    value = value
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return hex;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Scrim (arka plan karartması) — tasarım kuralındaki tek rgba istisnası. */
export const SCRIM = "rgba(0, 0, 0, 0.4)";

type Rgb = [number, number, number];

function toRgb(hex: string): Rgb | null {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.replace(/./g, "$&$&") : value;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb;
}

/** WCAG göreli parlaklık (0–1). */
function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Altında bulanıklık olan yüzeyin opaklığı. */
const BLURRED_SURFACE_ALPHA = 0.86;
/** Bulanıklık yokken: alttan geçen yazı ikonların arkasında okunmaz, yalnız sezilir. */
export const PLAIN_SURFACE_ALPHA = 0.96;

/**
 * İçeriğin üstünde yüzen yarı saydam yüzey rengi. Altından siyah ya da beyaz geçerken bile
 * `foregrounds` renklerinin yüzeye karşıtlığı en az 3:1 olacak kadar opaktır (paket temalarında
 * `minAlpha` yeter; uygulamanın kendi renkleri daha opak bir yüzey gerektirebilir).
 */
export function translucentSurface(
  surface: string,
  foregrounds: readonly string[],
  minAlpha = BLURRED_SURFACE_ALPHA,
): string {
  const base = toRgb(surface);
  if (base === null) return surface;
  const inks = foregrounds.map(toRgb).filter((c): c is Rgb => c !== null).map(luminance);
  const readable = (alpha: number) =>
    [0, 255].every((under) => {
      const bg = luminance(base.map((v) => v * alpha + under * (1 - alpha)) as Rgb);
      return inks.every((ink) => (Math.max(ink, bg) + 0.05) / (Math.min(ink, bg) + 0.05) >= 3);
    });
  let alpha = minAlpha;
  while (alpha < 1 && !readable(alpha)) alpha = Math.min(1, alpha + 0.02);
  return withAlpha(surface, Number(alpha.toFixed(2)));
}
