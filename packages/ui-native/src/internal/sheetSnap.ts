/**
 * Sheet snap noktası hesapları (saf fonksiyonlar — testlenebilir).
 * Snap noktası: piksel yükseklik (number) ya da kap yüksekliğinin yüzdesi ("40%").
 */

export type SnapPoint = number | `${number}%`;

/** Snap noktalarını piksel yüksekliğe çevirir; [0, max] aralığına sıkıştırır. */
export function resolveSnapPoints(points: ReadonlyArray<SnapPoint>, containerHeight: number, maxHeight = containerHeight): number[] {
  return points.map((p) => {
    let px: number;
    if (typeof p === "number") px = p;
    else {
      const pct = parseFloat(p);
      px = Number.isFinite(pct) ? (pct / 100) * containerHeight : 0;
    }
    return Math.round(Math.max(0, Math.min(maxHeight, px)));
  });
}

/** Geçerli bir snap indeksine sıkıştırır. */
export function clampSnapIndex(index: number | undefined, count: number): number {
  if (count <= 0) return 0;
  const i = Math.round(index ?? 0);
  return Math.max(0, Math.min(count - 1, i));
}

export interface SnapReleaseInput {
  /** Çözümlenmiş snap yükseklikleri (px). */
  heights: ReadonlyArray<number>;
  /** Bırakıldığı andaki görünür yükseklik (px). */
  height: number;
  /** Dikey hız (px/ms) — pozitif: aşağı (küçülme). */
  velocityY: number;
  /** Aşağı sürükleyerek kapatılabilir mi. */
  dismissable: boolean;
}

export type SnapReleaseResult = { type: "snap"; index: number } | { type: "dismiss" };

/** Hızın hedef yüksekliğe etkisi (ms ileri projeksiyon). */
const PROJECTION_MS = 180;

/**
 * Bırakınca hedef: hız ile ileri projekte edilen yüksekliğe en yakın snap.
 * En küçük snap'in yarısının altına inerse (ya da en küçüğün altındayken hızlı
 * aşağı fırlatılırsa) ve `dismissable` ise kapatılır.
 */
export function resolveSnapRelease({ heights, height, velocityY, dismissable }: SnapReleaseInput): SnapReleaseResult {
  if (heights.length === 0) return dismissable ? { type: "dismiss" } : { type: "snap", index: 0 };
  const projected = height - velocityY * PROJECTION_MS;
  const smallest = Math.min(...heights);
  if (dismissable && (projected < smallest * 0.5 || (height < smallest && velocityY > 1.2))) {
    return { type: "dismiss" };
  }
  let best = 0;
  let bestDist = Infinity;
  heights.forEach((h, i) => {
    const d = Math.abs(h - projected);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return { type: "snap", index: best };
}
