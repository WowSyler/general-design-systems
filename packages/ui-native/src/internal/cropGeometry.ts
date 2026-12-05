/**
 * Kırpma geometrisi (CropRotateEditor) — saf fonksiyonlar. Tüm değerler 0–1
 * aralığında ve DÖNDÜRÜLMÜŞ görselin çerçevesine göredir. Web paketindeki
 * CropRotateEditor ile aynı formüller.
 */
export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export type CropRotation = 0 | 90 | 180 | 270;
export type CropCorner = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";

export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const r4 = (v: number) => Math.round(v * 10000) / 10000;

export function roundRect(c: CropRect): CropRect {
  return { x: r4(c.x), y: r4(c.y), width: r4(c.width), height: r4(c.height) };
}

/** Saat yönünde 90°: (x, y, w, h) → (1 − y − h, x, h, w). */
export function rotateRectCw(c: CropRect): CropRect {
  return { x: 1 - c.y - c.height, y: c.x, width: c.height, height: c.width };
}

/** Saat yönünün tersine 90°: (x, y, w, h) → (y, 1 − x − w, h, w). */
export function rotateRectCcw(c: CropRect): CropRect {
  return { x: c.y, y: 1 - c.x - c.width, width: c.height, height: c.width };
}

export function moveRect(c: CropRect, dx: number, dy: number): CropRect {
  return { ...c, x: clamp(c.x + dx, 0, 1 - c.width), y: clamp(c.y + dy, 0, 1 - c.height) };
}

/** Köşeyi taşır (karşı köşe sabit). `ratio` normalize w/h; null = serbest. */
export function resizeRect(
  c: CropRect,
  corner: CropCorner,
  dx: number,
  dy: number,
  ratio: number | null,
  min: number,
): CropRect {
  const left = corner === "topLeft" || corner === "bottomLeft";
  const top = corner === "topLeft" || corner === "topRight";
  const ax = left ? c.x + c.width : c.x;
  const ay = top ? c.y + c.height : c.y;
  const maxW = left ? ax : 1 - ax;
  const maxH = top ? ay : 1 - ay;
  let w = clamp(c.width + (left ? -dx : dx), min, maxW);
  let h = clamp(c.height + (top ? -dy : dy), min, maxH);
  if (ratio) {
    if (Math.abs(dx) * c.height >= Math.abs(dy) * c.width) h = w / ratio;
    else w = h * ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    if (w > maxW) {
      w = maxW;
      h = w / ratio;
    }
  }
  return { x: left ? ax - w : ax, y: top ? ay - h : ay, width: w, height: h };
}

/** Merkezden eşit büyütme/küçültme (ekran okuyucu eylemi). */
export function scaleRect(c: CropRect, delta: number, ratio: number | null, min: number): CropRect {
  const cx = c.x + c.width / 2;
  const cy = c.y + c.height / 2;
  let w = clamp(c.width + delta, min, 1);
  let h = ratio ? w / ratio : clamp(c.height + delta, min, 1);
  if (h > 1) {
    h = 1;
    w = ratio ? h * ratio : w;
  }
  return {
    x: clamp(cx - w / 2, 0, 1 - w),
    y: clamp(cy - h / 2, 0, 1 - h),
    width: w,
    height: h,
  };
}

/** Verilen normalize oranla en büyük ortalanmış dikdörtgen. */
export function fitRect(ratio: number): CropRect {
  let w = 1;
  let h = 1 / ratio;
  if (h > 1) {
    h = 1;
    w = ratio;
  }
  return { x: (1 - w) / 2, y: (1 - h) / 2, width: w, height: h };
}
