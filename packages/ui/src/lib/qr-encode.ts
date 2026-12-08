/**
 * qr-encode — bağımlılıksız QR kod kodlayıcı (ISO/IEC 18004), 0.7.0.
 *
 * - Yalnız bayt kipi: metin UTF-8 baytlarına çevrilir (ECI başlığı yazılmaz; okuyucular
 *   UTF-8'i tanır). Hata düzeltme L / M / Q / H, sürüm 1–40 (en küçük sığan sürüm seçilir).
 * - Reed–Solomon (GF(256), indirgeme polinomu 0x11D), blok serpiştirme, bulma/ayırıcı/zamanlama/
 *   hizalama desenleri, koyu modül, biçim bilgisi (BCH, 0x5412 maskesi), sürüm ≥ 7 için sürüm bilgisi.
 * - Maske: 8 desenin her biri biçim bilgisiyle birlikte uygulanır, standarttaki N1–N4 cezaları
 *   (ardışık modül, 2×2 blok, 1:1:3:1:1 bulma benzeri desen, koyu oran) toplanır; en düşük seçilir.
 *
 * Saf fonksiyonlardır (yan etki yok). Doğrulama: `test/qr-encode.test.ts` (altın matrisler).
 */

export type QrErrorCorrection = "L" | "M" | "Q" | "H";

export interface QrEncodeOptions {
  /** Hata düzeltme düzeyi. Varsayılan "M" (~%15 kurtarma). */
  ecc?: QrErrorCorrection;
  /** En küçük sürüm (1–40). Varsayılan 1. */
  minVersion?: number;
  /** En büyük sürüm (1–40). Varsayılan 40. */
  maxVersion?: number;
  /** Maskeyi zorla (0–7). Verilmezse en düşük cezalı maske seçilir. */
  mask?: number;
}

export interface QrMatrix {
  /** Sürüm (1–40). */
  version: number;
  /** Kenar modül sayısı (17 + 4 × sürüm); sessiz bölge hariç. */
  size: number;
  ecc: QrErrorCorrection;
  /** Uygulanan maske (0–7). */
  mask: number;
  /** `modules[satır][sütun]` — true koyu modüldür. */
  modules: boolean[][];
}

const ECC_ORDER: Record<QrErrorCorrection, number> = { L: 0, M: 1, Q: 2, H: 3 };
/** Biçim bilgisindeki 2 bitlik düzey kodu. */
const ECC_FORMAT_BITS: Record<QrErrorCorrection, number> = { L: 1, M: 0, Q: 3, H: 2 };

// Blok başına hata düzeltme kod sözcüğü ve blok sayısı (dizin: sürüm; 0 kullanılmaz).
const ECC_CODEWORDS_PER_BLOCK: readonly (readonly number[])[] = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
];
const NUM_ERROR_CORRECTION_BLOCKS: readonly (readonly number[])[] = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
];

/** Fonksiyon desenleri dışındaki (veri + ECC) modül sayısı. */
function rawDataModules(version: number): number {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}

function dataCodewords(version: number, ecc: QrErrorCorrection): number {
  const e = ECC_ORDER[ecc];
  return (
    Math.floor(rawDataModules(version) / 8) -
    ECC_CODEWORDS_PER_BLOCK[e]![version]! * NUM_ERROR_CORRECTION_BLOCKS[e]![version]!
  );
}

/** Metni UTF-8 baytlarına çevirir (TextEncoder yoksa elle). */
export function utf8Bytes(text: string): number[] {
  if (typeof TextEncoder !== "undefined") return Array.from(new TextEncoder().encode(text));
  const out: number[] = [];
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (cp < 0x80) out.push(cp);
    else if (cp < 0x800) out.push(0xc0 | (cp >> 6), 0x80 | (cp & 63));
    else if (cp < 0x10000) out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    else out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
  }
  return out;
}

/* ------------------------------- Reed–Solomon ------------------------------ */

function gfMultiply(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsDivisor(degree: number): number[] {
  const result: number[] = new Array<number>(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gfMultiply(result[j]!, root);
      if (j + 1 < result.length) result[j] = result[j]! ^ result[j + 1]!;
    }
    root = gfMultiply(root, 0x02);
  }
  return result;
}

function rsRemainder(data: readonly number[], divisor: readonly number[]): number[] {
  const result: number[] = divisor.map(() => 0);
  for (const b of data) {
    const factor = b ^ result.shift()!;
    result.push(0);
    divisor.forEach((coef, i) => {
      result[i] = result[i]! ^ gfMultiply(coef, factor);
    });
  }
  return result;
}

/** Veri kod sözcüklerine ECC ekler ve blokları serpiştirir. */
function addEccAndInterleave(data: readonly number[], version: number, ecc: QrErrorCorrection): number[] {
  const e = ECC_ORDER[ecc];
  const numBlocks = NUM_ERROR_CORRECTION_BLOCKS[e]![version]!;
  const blockEccLen = ECC_CODEWORDS_PER_BLOCK[e]![version]!;
  const rawCodewords = Math.floor(rawDataModules(version) / 8);
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks);
  const shortBlockLen = Math.floor(rawCodewords / numBlocks);

  const blocks: number[][] = [];
  const divisor = rsDivisor(blockEccLen);
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const dataLen = shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1);
    const dat = data.slice(k, k + dataLen);
    k += dataLen;
    const block = dat.concat(rsRemainder(dat, divisor));
    // Kısa bloklar serpiştirme için bir boşlukla hizalanır (aşağıda atlanır).
    if (i < numShortBlocks) block.splice(dataLen, 0, -1);
    blocks.push(block);
  }

  const result: number[] = [];
  for (let i = 0; i < blocks[0]!.length; i++) {
    for (const block of blocks) {
      if (block[i] !== -1) result.push(block[i]!);
    }
  }
  return result;
}

/* --------------------------------- Matris --------------------------------- */

function alignmentPositions(version: number): number[] {
  if (version === 1) return [];
  const numAlign = Math.floor(version / 7) + 2;
  const size = version * 4 + 17;
  const step = Math.floor((version * 8 + numAlign * 3 + 5) / (numAlign * 4 - 4)) * 2;
  const result = [6];
  for (let pos = size - 7; result.length < numAlign; pos -= step) result.splice(1, 0, pos);
  return result;
}

function maskBit(mask: number, row: number, col: number): boolean {
  switch (mask) {
    case 0: return (row + col) % 2 === 0;
    case 1: return row % 2 === 0;
    case 2: return col % 3 === 0;
    case 3: return (row + col) % 3 === 0;
    case 4: return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5: return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6: return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    default: return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
  }
}

class Grid {
  readonly modules: boolean[][];
  readonly isFunction: boolean[][];
  constructor(readonly size: number) {
    this.modules = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
    this.isFunction = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  }
  setFunction(col: number, row: number, dark: boolean): void {
    this.modules[row]![col] = dark;
    this.isFunction[row]![col] = true;
  }
}

function drawFinder(g: Grid, cx: number, cy: number): void {
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      const x = cx + dx;
      const y = cy + dy;
      if (x >= 0 && x < g.size && y >= 0 && y < g.size) g.setFunction(x, y, dist !== 2 && dist !== 4);
    }
  }
}

function drawFormatBits(g: Grid, ecc: QrErrorCorrection, mask: number): void {
  const data = (ECC_FORMAT_BITS[ecc] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const bit = (i: number) => ((bits >>> i) & 1) !== 0;
  const size = g.size;
  for (let i = 0; i <= 5; i++) g.setFunction(8, i, bit(i));
  g.setFunction(8, 7, bit(6));
  g.setFunction(8, 8, bit(7));
  g.setFunction(7, 8, bit(8));
  for (let i = 9; i < 15; i++) g.setFunction(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) g.setFunction(size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) g.setFunction(8, size - 15 + i, bit(i));
  g.setFunction(8, size - 8, true); // koyu modül
}

function drawVersion(g: Grid, version: number): void {
  if (version < 7) return;
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  const bits = (version << 12) | rem;
  for (let i = 0; i < 18; i++) {
    const dark = ((bits >>> i) & 1) !== 0;
    const a = g.size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    g.setFunction(a, b, dark);
    g.setFunction(b, a, dark);
  }
}

function drawFunctionPatterns(g: Grid, version: number, ecc: QrErrorCorrection): void {
  const size = g.size;
  for (let i = 0; i < size; i++) {
    g.setFunction(6, i, i % 2 === 0);
    g.setFunction(i, 6, i % 2 === 0);
  }
  drawFinder(g, 3, 3);
  drawFinder(g, size - 4, 3);
  drawFinder(g, 3, size - 4);
  const pos = alignmentPositions(version);
  const n = pos.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          g.setFunction(pos[i]! + dx, pos[j]! + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }
  drawFormatBits(g, ecc, 0); // yer ayırma; maske seçilince yeniden yazılır
  drawVersion(g, version);
}

function drawCodewords(g: Grid, codewords: readonly number[]): void {
  const size = g.size;
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!g.isFunction[y]![x] && i < codewords.length * 8) {
          g.modules[y]![x] = ((codewords[i >>> 3]! >>> (7 - (i & 7))) & 1) !== 0;
          i++;
        }
      }
    }
  }
}

function applyMask(g: Grid, mask: number): void {
  for (let row = 0; row < g.size; row++) {
    for (let col = 0; col < g.size; col++) {
      if (!g.isFunction[row]![col] && maskBit(mask, row, col)) g.modules[row]![col] = !g.modules[row]![col];
    }
  }
}

/** Standart N1–N4 maske cezası (ISO/IEC 18004 §7.8.3). */
function penalty(m: readonly (readonly boolean[])[]): number {
  const size = m.length;
  let points = 0;
  // N1: satır/sütunda ≥ 5 aynı renk → 3 + (uzunluk − 5)
  for (let a = 0; a < size; a++) {
    let runRow = 0;
    let runCol = 0;
    let lastRow: boolean | null = null;
    let lastCol: boolean | null = null;
    for (let b = 0; b < size; b++) {
      const r = m[a]![b]!;
      if (r === lastRow) runRow++;
      else {
        if (runRow >= 5) points += 3 + (runRow - 5);
        lastRow = r;
        runRow = 1;
      }
      const c = m[b]![a]!;
      if (c === lastCol) runCol++;
      else {
        if (runCol >= 5) points += 3 + (runCol - 5);
        lastCol = c;
        runCol = 1;
      }
    }
    if (runRow >= 5) points += 3 + (runRow - 5);
    if (runCol >= 5) points += 3 + (runCol - 5);
  }
  // N2: aynı renkli 2×2 bloklar
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = m[r]![c]!;
      if (v === m[r]![c + 1] && v === m[r + 1]![c] && v === m[r + 1]![c + 1]) points += 3;
    }
  }
  // N3: 1:1:3:1:1 bulma benzeri desen + 4 açık modül (10111010000 / 00001011101)
  for (let a = 0; a < size; a++) {
    let bitsRow = 0;
    let bitsCol = 0;
    for (let b = 0; b < size; b++) {
      bitsRow = ((bitsRow << 1) & 0x7ff) | (m[a]![b] ? 1 : 0);
      if (b >= 10 && (bitsRow === 0x5d0 || bitsRow === 0x05d)) points += 40;
      bitsCol = ((bitsCol << 1) & 0x7ff) | (m[b]![a] ? 1 : 0);
      if (b >= 10 && (bitsCol === 0x5d0 || bitsCol === 0x05d)) points += 40;
    }
  }
  // N4: koyu oranın %50'den sapması (her %5 için 10)
  let dark = 0;
  for (const row of m) for (const v of row) if (v) dark++;
  const k = Math.abs(Math.ceil((dark * 100) / (size * size) / 5) - 10);
  points += k * 10;
  return points;
}

/**
 * Metni QR kod modül matrisine kodlar (bayt kipi). Metin seçilen düzeyde `maxVersion`'a
 * sığmıyorsa `null` döner.
 */
export function encodeQr(text: string, options: QrEncodeOptions = {}): QrMatrix | null {
  const ecc = options.ecc ?? "M";
  const minVersion = Math.max(1, Math.min(40, Math.floor(options.minVersion ?? 1)));
  const maxVersion = Math.max(minVersion, Math.min(40, Math.floor(options.maxVersion ?? 40)));
  const bytes = utf8Bytes(text);

  let version = -1;
  for (let v = minVersion; v <= maxVersion; v++) {
    const countBits = v <= 9 ? 8 : 16;
    if (bytes.length >= 1 << countBits) continue;
    const needed = 4 + countBits + bytes.length * 8;
    if (needed <= dataCodewords(v, ecc) * 8) {
      version = v;
      break;
    }
  }
  if (version < 0) return null;

  // Bit akışı: kip (0100) + uzunluk + baytlar + sonlandırıcı + bayt hizası + dolgu.
  const capacityBits = dataCodewords(version, ecc) * 8;
  const bits: number[] = [];
  const put = (value: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  put(0b0100, 4);
  put(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) put(b, 8);
  put(0, Math.min(4, capacityBits - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capacityBits; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j]!;
    data.push(byte);
  }

  const size = version * 4 + 17;
  const g = new Grid(size);
  drawFunctionPatterns(g, version, ecc);
  drawCodewords(g, addEccAndInterleave(data, version, ecc));

  let mask = options.mask !== undefined && options.mask >= 0 && options.mask <= 7 ? Math.floor(options.mask) : -1;
  if (mask < 0) {
    let best = Infinity;
    for (let candidate = 0; candidate < 8; candidate++) {
      drawFormatBits(g, ecc, candidate);
      applyMask(g, candidate);
      const score = penalty(g.modules);
      applyMask(g, candidate); // geri al (XOR)
      if (score < best) {
        best = score;
        mask = candidate;
      }
    }
  }
  drawFormatBits(g, ecc, mask);
  applyMask(g, mask);

  return { version, size, ecc, mask, modules: g.modules };
}
