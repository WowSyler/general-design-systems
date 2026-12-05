/**
 * Grafik ölçek yardımcıları — grafik bileşenlerinde tekrar eden ölçek/tik
 * matematiğinin ortak (saf, DOM'suz) hâli.
 *
 * - `linearScale(domain, range)`: değer → koordinat doğrusal eşleme (ters eşleme `invert`).
 *   Alan genişliği 0 ise aralığın ortası döner (grafiklerin "tek değer" durumu).
 * - `linearTicks(start, end, count)`: `start`tan `end`e eşit aralıklı `count + 1` tik.
 *   `start + (end - start) * i / count` — grafiklerin elle yazdığı formülle birebir.
 * - `niceCeil(value)`: değeri 1·2·5×10ⁿ biçimine yukarı yuvarlar (ızgara üst sınırı).
 * - `niceTicks(min, max, count)`: "güzel" adımlı tikler (Heckbert); eksen etiketleri için.
 * - `bandScale(count, options)`: kategori bantları (sütun/grup) konum + genişlik.
 * - `extent(values)`: boş diziye dayanıklı min/max.
 */

export interface LinearScale {
  (value: number): number;
  domain: readonly [number, number];
  range: readonly [number, number];
  /** Koordinattan değere ters eşleme. */
  invert: (coordinate: number) => number;
}

/** Doğrusal ölçek. Alan genişliği 0 ise aralığın ortasını döndürür. */
export function linearScale(
  domain: readonly [number, number],
  range: readonly [number, number],
): LinearScale {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0;
  const scale = ((value: number) =>
    span !== 0 ? r0 + ((value - d0) / span) * (r1 - r0) : (r0 + r1) / 2) as LinearScale;
  scale.domain = domain;
  scale.range = range;
  scale.invert = (coordinate: number) =>
    r1 !== r0 ? d0 + ((coordinate - r0) / (r1 - r0)) * span : d0;
  return scale;
}

/** `start`tan `end`e (dahil) eşit aralıklı `count + 1` tik değeri. */
export function linearTicks(start: number, end: number, count: number): number[] {
  const n = Math.max(1, Math.round(count));
  return Array.from({ length: n + 1 }, (_, i) => start + ((end - start) * i) / n);
}

/** Pozitif değeri 1/2/5 × 10ⁿ biçimine yukarı yuvarlar; ≤ 0 için 0. */
export function niceCeil(value: number): number {
  if (!(value > 0)) return 0;
  const exponent = Math.floor(Math.log10(value));
  const base = Math.pow(10, exponent);
  const fraction = value / base;
  const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return niceFraction * base;
}

/** Heckbert "nice number": aralığı 1/2/5/10 × 10ⁿ'e yuvarlar. */
function niceNumber(range: number, round: boolean): number {
  const exponent = Math.floor(Math.log10(range));
  const fraction = range / Math.pow(10, exponent);
  let nice: number;
  if (round) nice = fraction < 1.5 ? 1 : fraction < 3 ? 2 : fraction < 7 ? 5 : 10;
  else nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * Math.pow(10, exponent);
}

export interface NiceTicks {
  /** Yuvarlanmış alt sınır (≤ min). */
  min: number;
  /** Yuvarlanmış üst sınır (≥ max). */
  max: number;
  /** Tik adımı. */
  step: number;
  /** Artan sıralı tik değerleri (min ve max dahil). */
  ticks: number[];
}

/**
 * Yaklaşık `count` aralıklı "güzel" tikler. min = max ise tek değerin
 * çevresinde ±1'lik (ya da değerin %10'u) bir alan üretir.
 */
export function niceTicks(min: number, max: number, count = 5): NiceTicks {
  let lo = Math.min(min, max);
  let hi = Math.max(min, max);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return { min: 0, max: 0, step: 0, ticks: [0] };
  if (lo === hi) {
    const pad = lo === 0 ? 1 : Math.abs(lo) * 0.1;
    lo -= pad;
    hi += pad;
  }
  const intervals = Math.max(1, Math.round(count));
  const range = niceNumber(hi - lo, false);
  const step = niceNumber(range / intervals, true);
  const niceMin = Math.floor(lo / step) * step;
  const niceMax = Math.ceil(hi / step) * step;
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  const ticks: number[] = [];
  for (let v = niceMin; v <= niceMax + step / 2; v += step) {
    ticks.push(Number(v.toFixed(decimals)));
  }
  return { min: niceMin, max: niceMax, step, ticks };
}

export interface BandScaleOptions {
  /** Bantların başladığı koordinat. Varsayılan 0. */
  start?: number;
  /** Her bandın adımı (bant + boşluk). `width` ile birlikte verilmez. */
  step?: number;
  /** Toplam genişlik; verilirse adım = width / count. */
  width?: number;
  /** Bant içindeki çizim payı (0–1); bant genişliği = adım × fraction. Varsayılan 1. */
  fraction?: number;
}

export interface BandScale {
  count: number;
  /** Bant adımı. */
  step: number;
  /** Çizilen bant genişliği (adım × fraction). */
  bandwidth: number;
  /** i. adımın başlangıcı. */
  start: (index: number) => number;
  /** i. bandın (ortalanmış) çizim başlangıcı. */
  position: (index: number) => number;
  /** i. bandın merkezi. */
  center: (index: number) => number;
}

/** Kategori bant ölçeği: `count` eşit adım, her adımda ortalanmış bir bant. */
export function bandScale(count: number, options: BandScaleOptions = {}): BandScale {
  const n = Math.max(count, 1);
  const origin = options.start ?? 0;
  const step = options.step ?? (options.width !== undefined ? options.width / n : 1);
  const fraction = options.fraction ?? 1;
  const bandwidth = step * fraction;
  const start = (index: number) => origin + index * step;
  return {
    count,
    step,
    bandwidth,
    start,
    position: (index) => start(index) + (step - bandwidth) / 2,
    center: (index) => start(index) + step / 2,
  };
}

/** Boş diziye dayanıklı [min, max]; boşsa `fallback`. */
export function extent(values: readonly number[], fallback: [number, number] = [0, 0]): [number, number] {
  if (values.length === 0) return fallback;
  return [Math.min(...values), Math.max(...values)];
}
