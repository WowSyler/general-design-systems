/**
 * Renk matematiği — token türetme ve kontrast doğrulaması için.
 * Tüm girdiler/çıktılar #rrggbb hex. Bağımlılıksız; hem web hem RN build'inde çalışır.
 */

type Rgb = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m || !m[1]) throw new Error(`Geçersiz hex renk: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
  const c = (v: number) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

/** WCAG 2.x göreli parlaklık */
export function luminance(hex: string): number {
  const ch = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** WCAG 2.x kontrast oranı (1–21) */
export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

/** `a` rengini `b` üzerine `amount` (0–1) oranında karıştırır: 0 → b, 1 → a */
export function mix(a: string, b: string, amount: number): string {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  return rgbToHex([0, 1, 2].map((i) => rb[i]! + (ra[i]! - rb[i]!) * amount) as Rgb);
}

/** Zemine göre açık mı? (koyu zemin → açık metin gerekir) */
export function isDark(hex: string): boolean {
  return luminance(hex) < 0.18;
}

/**
 * `color`'ı `against` üzerinde en az `min` kontrasta ulaşana dek, zeminin
 * tersi yönde (koyu zeminde beyaza, açık zeminde siyaha) adım adım iter.
 * Zaten yeterliyse rengi değiştirmeden döndürür (ton korunur).
 */
export function ensureContrast(color: string, against: string, min: number): string {
  if (contrastRatio(color, against) >= min) return color.toUpperCase();
  const target = isDark(against) ? "#FFFFFF" : "#000000";
  for (let t = 0.02; t <= 1.0001; t += 0.02) {
    const c = mix(target, color, t);
    if (contrastRatio(c, against) >= min) return c;
  }
  return target;
}

/**
 * `ensureContrast`'ın çok-zeminli hâli: `color`'ı verilen TÜM zeminlerde en az `min`
 * kontrasta ulaşana dek zeminlerin tersi yönde iter (ilk zemin koyuysa beyaza, açıksa
 * siyaha). Zeminler aynı açıklık sınıfında olmalıdır (ör. bir modun tüm yüzeyleri).
 * Tüm zeminlerde zaten yeterliyse rengi değiştirmeden döndürür.
 */
export function ensureContrastOnAll(color: string, against: readonly string[], min: number): string {
  if (against.length === 0) throw new Error("ensureContrastOnAll: en az bir zemin gerekir");
  const ok = (c: string) => against.every((bg) => contrastRatio(c, bg) >= min);
  if (ok(color)) return color.toUpperCase();
  const target = isDark(against[0]!) ? "#FFFFFF" : "#000000";
  for (let t = 0.02; t <= 1.0001; t += 0.02) {
    const c = mix(target, color, t);
    if (ok(c)) return c;
  }
  return target;
}

/** HSL dönüşümleri — ton döndürme (chart genişletme) için */
export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255) as Rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s, l];
}

/**
 * HSL → `#RRGGBB`. `h` derece (herhangi bir değer; 360'a göre sarılır), `s` ve `l`
 * **0–1 kesir** (yüzde değil). shadcn üçlüsü `"262.1 83.3% 57.8%"` →
 * `hslToHex(262.1, 0.833, 0.578)`. Ters yönü: `hexToHsl` (aynı birimler) ya da CSS
 * üçlüsü için `hexToHslTriplet`.
 */
export function hslToHex(h: number, s: number, l: number): string {
  const hue = (((h % 360) + 360) % 360) / 360;
  if (s === 0) return rgbToHex([l * 255, l * 255, l * 255]);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t: number) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return rgbToHex([f(hue + 1 / 3) * 255, f(hue) * 255, f(hue - 1 / 3) * 255]);
}

export function rotateHue(hex: string, degrees: number): string {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h + degrees, s, l);
}
