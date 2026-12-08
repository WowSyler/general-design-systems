/**
 * 0.7 — QR kodlayıcı (`lib/qr-encode`) ve `QrCode scannable`.
 *
 * Altın matrisler bir kez başvuru kodlayıcıyla (node-qrcode 1.5, bayt kipi segment, otomatik maske)
 * üretildi ve buraya sabitlendi; test o pakete bağlı değildir. Ayrıca jsQR ile çözme doğrulaması
 * yapıldı (bkz. docs/migration-0.2.md § 0.7.0). Burada: altın matrisler, yapısal değişmezler
 * (bulma/zamanlama/koyu modül, biçim ve sürüm bilgisi BCH), sığma sınırları, bileşen çıktısı.
 */
import { render } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { encodeQr, utf8Bytes, type QrErrorCorrection } from "@/lib/qr-encode";
import { QrCode } from "@/components/ui-extras/qr-code";

interface Golden {
  text: string;
  ecc: QrErrorCorrection;
  version: number;
  mask: number;
  rows: string[];
}

const GOLDEN: Golden[] = [
  {
    text: "HELLO WORLD",
    ecc: "M",
    version: 1,
    mask: 4,
    rows: [
      "111111101100101111111",
      "100000100001001000001",
      "101110100101001011101",
      "101110101001001011101",
      "101110101110101011101",
      "100000101001001000001",
      "111111101010101111111",
      "000000001001100000000",
      "100010111111011111001",
      "000100001011100001111",
      "001111110011011010010",
      "111110001100010000000",
      "111110101010101100110",
      "000000001010111101011",
      "111111101110101011010",
      "100000100101110110011",
      "101110101101011000110",
      "101110100100100011011",
      "101110100111000111000",
      "100000100001010000000",
      "111111101111111110101",
    ],
  },
  {
    text: "https://example.com/path?x=1",
    ecc: "M",
    version: 3,
    mask: 2,
    rows: [
      "11111110001001110001101111111",
      "10000010001101111000101000001",
      "10111010111011010010001011101",
      "10111010110010110100001011101",
      "10111010110100011111101011101",
      "10000010110010000010001000001",
      "11111110101010101010101111111",
      "00000000111000101010000000000",
      "10111110000000001110101111100",
      "01110001010111110101101110001",
      "11010111100111111100110110000",
      "01110001101011010001110101010",
      "10010110000110110101000001100",
      "01110001110000011101011110001",
      "00011011001000000010101111100",
      "01100000100110101010110010010",
      "10000111101100001111000001100",
      "10110100101001110101111110101",
      "10100010011101111000100010100",
      "10110001000001010001100000010",
      "10100110110110110111111110111",
      "00000000101100011000100011111",
      "11111110011000000011101011100",
      "10000010101100101001100010010",
      "10111010111000001010111110101",
      "10111010111101110111110101100",
      "10111010100110011100011111110",
      "10000010010110010110101111010",
      "11111110101001110001011110100",
    ],
  },
  {
    text: "Çağrı İğdır ŞÜÖ",
    ecc: "Q",
    version: 3,
    mask: 7,
    rows: [
      "11111110101000000010001111111",
      "10000010010001010101001000001",
      "10111010100110101011101011101",
      "10111010111010110110101011101",
      "10111010001010101010101011101",
      "10000010100101001000101000001",
      "11111110101010101010101111111",
      "00000000100000110110100000000",
      "01010111101101111110111101101",
      "01000101010011101111010011010",
      "11001011110001100001000011101",
      "10101001001101000101111110001",
      "00101010010111111010110100101",
      "01100101011110000010111001010",
      "10001010110110101001001001101",
      "00000101101111011001001010011",
      "00111110110111101001101111000",
      "00101000110101110101000010110",
      "10011011000100000101111101110",
      "00001001001010111111111100111",
      "10010010100101000001111111000",
      "00000000101000100101100011001",
      "11111110100010110010101010110",
      "10000010101110111011100010000",
      "10111010010111101010111110101",
      "10111010111100110111010001101",
      "10111010001010111100010100101",
      "10000010110101101001000100110",
      "11111110011111010001101111110",
    ],
  },
  {
    text: "https://example.com/" + "a".repeat(100),
    ecc: "M",
    version: 7,
    mask: 1,
    rows: [
      "111111101010011001001111001010111100101111111",
      "100000100011100000010101001000111101001000001",
      "101110101001010010111010111101110101001011101",
      "101110100111111101001010010101010101101011101",
      "101110100011111101001111101010101011101011101",
      "100000101111011111101000101000100000001000001",
      "111111101010101010101010101010101010101111111",
      "000000000111101100111000111010001100000000000",
      "101000110010001010011111100110101011000100101",
      "110010011011110010000000110101010101000110011",
      "001100100101000001111010110001011000100110101",
      "001110011010001101000101000010001000000011000",
      "111101101110001100101101101010101011001011010",
      "110010011100110000100000110101010101010100001",
      "000110100001110101110010110111011100110110101",
      "000011010100010101010101000011001000000011010",
      "101011111100000010101101101010101011001011011",
      "000101011100111000100000110100000101010100001",
      "001001110001110101110010110111011100010110101",
      "010101011100001001010101000010001001100011010",
      "010111111101000100101111101010101011111111011",
      "111010001101011010101000110101010101100011001",
      "110010101110010011111010110111011100101011101",
      "111010001001111001001000100010001010100011010",
      "010111111111000101111111101010101110111110011",
      "111000011011001011011010010111010100010100001",
      "110001101001110011010111010001011101101010101",
      "111001000110011000100101000010001001101001000",
      "010010101001100000111010101010101011010001010",
      "110000011000101010011010010101010100001100001",
      "101001110000100011110111010111011101111110101",
      "101101011011010100100101000011111001101001010",
      "100011101001101010011010101011001011011101011",
      "110110011010110011111010010101010100010100001",
      "000010110000100101110111010111000101101010101",
      "011110011011010100100101000010001001001001010",
      "100110111000101110011111101010101011111111011",
      "000000001011110111101000110101010101100011001",
      "111111101001010111101010110111011100101011101",
      "100000100110100101011000100010001001100011010",
      "101110100010010111111111101010101010111110011",
      "101110100100010111110101010111010100100010011",
      "101110101010010110111101110111011100101010101",
      "100000100000000101101000100010001001010101000",
      "111111101110110111101010101010101011110111001",
    ],
  },
];

const toRows = (modules: boolean[][]) => modules.map((r) => r.map((b) => (b ? "1" : "0")).join(""));

/** Biçim bilgisini (15 bit) matristen ilk kopyadan okur ve maskesini çözer. */
function readFormat(m: boolean[][]): number {
  const bits: boolean[] = [];
  for (let i = 0; i <= 5; i++) bits.push(m[i]![8]!);
  bits.push(m[7]![8]!, m[8]![8]!, m[8]![7]!);
  for (let i = 9; i < 15; i++) bits.push(m[8]![14 - i]!);
  return bits.reduce((acc, b, i) => acc | ((b ? 1 : 0) << i), 0) ^ 0x5412;
}

describe("encodeQr — altın matrisler (başvuru kodlayıcıyla birebir)", () => {
  for (const g of GOLDEN) {
    it(`${JSON.stringify(g.text.slice(0, 32))} ${g.ecc} → sürüm ${g.version}, maske ${g.mask}`, () => {
      const qr = encodeQr(g.text, { ecc: g.ecc })!;
      expect(qr.version).toBe(g.version);
      expect(qr.mask).toBe(g.mask);
      expect(qr.size).toBe(17 + 4 * g.version);
      expect(toRows(qr.modules)).toEqual(g.rows);
    });
  }
});

describe("encodeQr — yapı", () => {
  it("bulma desenleri, zamanlama ve koyu modül her sürümde yerinde", () => {
    for (const len of [1, 30, 200, 900, 2000]) {
      const qr = encodeQr("x".repeat(len), { ecc: "L" })!;
      const m = qr.modules;
      const n = qr.size;
      for (const [r0, c0] of [
        [0, 0],
        [0, n - 7],
        [n - 7, 0],
      ] as const) {
        for (let r = 0; r < 7; r++) {
          for (let c = 0; c < 7; c++) {
            const d = Math.max(Math.abs(r - 3), Math.abs(c - 3));
            expect(m[r0 + r]![c0 + c]).toBe(d !== 2);
          }
        }
      }
      for (let i = 8; i < n - 8; i++) {
        expect(m[6]![i]).toBe(i % 2 === 0);
        expect(m[i]![6]).toBe(i % 2 === 0);
      }
      expect(m[n - 8]![8]).toBe(true);
    }
  });

  it("biçim bilgisi düzeyi ve maskeyi taşır (BCH geçerli)", () => {
    const codes: Record<QrErrorCorrection, number> = { L: 1, M: 0, Q: 3, H: 2 };
    for (const ecc of ["L", "M", "Q", "H"] as const) {
      for (let mask = 0; mask < 8; mask++) {
        const qr = encodeQr("DS 0.7", { ecc, mask })!;
        expect(qr.mask).toBe(mask);
        const format = readFormat(qr.modules);
        expect(format >>> 10).toBe((codes[ecc] << 3) | mask);
        // BCH(15,5): 0x537 ile bölüm kalanı sıfır
        let rem = format;
        for (let i = 14; i >= 10; i--) if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
        expect(rem).toBe(0);
      }
    }
  });

  it("sürüm ≥ 7: sürüm bilgisi (18 bit) iki köşede", () => {
    const qr = encodeQr("https://example.com/" + "a".repeat(100), { ecc: "M" })!;
    expect(qr.version).toBe(7);
    const n = qr.size;
    let a = 0;
    let b = 0;
    for (let i = 0; i < 18; i++) {
      const row = Math.floor(i / 3);
      const col = n - 11 + (i % 3);
      a |= (qr.modules[row]![col] ? 1 : 0) << i;
      b |= (qr.modules[col]![row] ? 1 : 0) << i;
    }
    expect(a).toBe(0x07c94); // standart tablo: sürüm 7
    expect(b).toBe(a);
  });

  it("en küçük sığan sürüm; sığmayınca null", () => {
    // Bayt kipi kapasitesi: 1-M 14, 2-M 26; 40-L 2953, 40-H 1273
    expect(encodeQr("a".repeat(14), { ecc: "M" })!.version).toBe(1);
    expect(encodeQr("a".repeat(15), { ecc: "M" })!.version).toBe(2);
    expect(encodeQr("a".repeat(2953), { ecc: "L" })!.version).toBe(40);
    expect(encodeQr("a".repeat(2954), { ecc: "L" })).toBeNull();
    expect(encodeQr("a".repeat(1274), { ecc: "H" })).toBeNull();
    expect(encodeQr("a".repeat(100), { ecc: "M", maxVersion: 3 })).toBeNull();
    expect(encodeQr("a", { minVersion: 5 })!.version).toBe(5);
    expect(encodeQr("")!.version).toBe(1);
  });

  it("varsayılan düzey M; metin UTF-8 baytları olarak kodlanır", () => {
    expect(encodeQr("abc")!.ecc).toBe("M");
    expect(utf8Bytes("Çğ€😀")).toEqual([0xc3, 0x87, 0xc4, 0x9f, 0xe2, 0x82, 0xac, 0xf0, 0x9f, 0x98, 0x80]);
  });
});

describe("QrCode scannable", () => {
  /** SVG yolundaki 1×1 kare modülleri matrise geri çevirir. */
  function pathModules(d: string, quiet: number, n: number): string[] {
    const grid = Array.from({ length: n }, () => new Array<string>(n).fill("0"));
    for (const match of d.matchAll(/M(\d+) (\d+)h1v1h-1z/g)) {
      grid[Number(match[2]) - quiet]![Number(match[1]) - quiet] = "1";
    }
    return grid.map((r) => r.join(""));
  }

  it("varsayılan dekoratif kalır (yol yok, rect modüller, sessiz bölge 3)", () => {
    const { container } = render(<QrCode value="HELLO WORLD" showActions={false} />);
    const svg = container.querySelector("svg")!;
    expect(svg.querySelector("path")).toBeNull();
    expect(svg.getAttribute("viewBox")).toBe("0 0 35 35"); // 29 + 2×3
    expect(svg.getAttribute("data-qr-version")).toBeNull();
  });

  it("SVG matrisle birebir; sessiz bölge varsayılan 4", () => {
    const { container } = render(<QrCode value="HELLO WORLD" scannable showActions={false} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("role")).toBe("img");
    expect(svg.getAttribute("aria-label")).toBe("QR kod");
    expect(svg.getAttribute("viewBox")).toBe("0 0 29 29");
    expect(svg.getAttribute("data-qr-version")).toBe("1");
    expect(svg.getAttribute("data-qr-ecc")).toBe("M");
    const d = svg.querySelector("path")!.getAttribute("d")!;
    expect(pathModules(d, 4, 21)).toEqual(GOLDEN[0]!.rows);
  });

  it("errorCorrection ve quietZone", () => {
    const { container } = render(
      <QrCode value="https://example.com/path?x=1" scannable errorCorrection="H" quietZone={6} showActions={false} />,
    );
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("data-qr-ecc")).toBe("H");
    const n = 17 + 4 * Number(svg.getAttribute("data-qr-version"));
    expect(svg.getAttribute("viewBox")).toBe(`0 0 ${n + 12} ${n + 12}`);
  });

  it("logo: düzey H'ye çıkar, yalnız merkez (~%20) boş kalır", () => {
    const value = "https://example.com/path?x=1";
    const { container } = render(<QrCode value={value} scannable logo={<span>L</span>} showActions={false} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("data-qr-ecc")).toBe("H");
    const qr = encodeQr(value, { ecc: "H" })!;
    const drawn = pathModules(svg.querySelector("path")!.getAttribute("d")!, 4, qr.size);
    const span = 7; // round(33 × 0,2) = 7
    const from = (qr.size - span) / 2;
    toRows(qr.modules).forEach((row, r) =>
      [...row].forEach((v, c) => {
        const inClear = r >= from && r < from + span && c >= from && c < from + span;
        expect(drawn[r]![c]).toBe(inClear ? "0" : v);
      }),
    );
  });

  it("sığmayan değer: kod çizilmez, data-qr-error + uyarı", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = render(<QrCode value={"a".repeat(3000)} scannable showActions={false} />);
    expect(container.firstElementChild!.getAttribute("data-qr-error")).toBe("too-long");
    expect(container.querySelector("svg")).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
