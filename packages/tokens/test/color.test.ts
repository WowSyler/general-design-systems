import { describe, expect, it } from "vitest";
import {
  hexToHsl,
  hexToHslTriplet,
  hexToRgb,
  hslToHex,
  isDark,
  rgbToHex,
  rotateHue,
} from "../src/index.js";

describe("dışa açık renk yardımcıları (hslToHex ve kardeşleri)", () => {
  it("hexToRgb / rgbToHex gidiş-dönüş; rgbToHex büyük harf ve sınırlı", () => {
    expect(hexToRgb("#7c3aed")).toEqual([124, 58, 237]);
    expect(hexToRgb("7C3AED")).toEqual([124, 58, 237]);
    expect(rgbToHex([124, 58, 237])).toBe("#7C3AED");
    expect(rgbToHex([300, -4, 12.6])).toBe("#FF000D");
    expect(() => hexToRgb("#abc")).toThrow(/Geçersiz hex/);
  });

  it("hslToHex: s ve l 0–1 kesir; uç değerler", () => {
    expect(hslToHex(0, 0, 0)).toBe("#000000");
    expect(hslToHex(0, 0, 1)).toBe("#FFFFFF");
    expect(hslToHex(0, 1, 0.5)).toBe("#FF0000");
    expect(hslToHex(120, 1, 0.5)).toBe("#00FF00");
    expect(hslToHex(240, 1, 0.5)).toBe("#0000FF");
    expect(hslToHex(0, 0, 0.5)).toBe("#808080");
  });

  it("hslToHex tonu 360'a göre sarar (negatif dahil)", () => {
    expect(hslToHex(360, 1, 0.5)).toBe(hslToHex(0, 1, 0.5));
    expect(hslToHex(-120, 1, 0.5)).toBe(hslToHex(240, 1, 0.5));
  });

  it("shadcn HSL üçlüsü → hex (Dolap köprüsü örneği)", () => {
    // "262.1 83.3% 57.8%" (Dolap --primary) ≈ #7C3AED
    const hex = hslToHex(262.1, 0.833, 0.578);
    const [r, g, b] = hexToRgb(hex);
    const [r2, g2, b2] = hexToRgb("#7C3AED");
    expect(Math.abs(r - r2)).toBeLessThanOrEqual(1);
    expect(Math.abs(g - g2)).toBeLessThanOrEqual(1);
    expect(Math.abs(b - b2)).toBeLessThanOrEqual(1);
  });

  it("hexToHsl ↔ hslToHex gidiş-dönüş tüm tema renklerinde ±1 kanal", () => {
    for (const hex of ["#0B5CFF", "#B34F82", "#047857", "#171717", "#FAFAFA", "#E11D48"]) {
      const [h, s, l] = hexToHsl(hex);
      const back = hexToRgb(hslToHex(h, s, l));
      const orig = hexToRgb(hex);
      for (let i = 0; i < 3; i++) expect(Math.abs(back[i]! - orig[i]!)).toBeLessThanOrEqual(1);
    }
  });

  it("hexToHslTriplet ile tutarlı (CSS üçlüsü)", () => {
    const [h, s, l] = hexToHsl("#0B5CFF");
    const [th, ts, tl] = hexToHslTriplet("#0B5CFF")
      .replace(/%/g, "")
      .split(" ")
      .map(Number) as [number, number, number];
    expect(Math.abs(th - h)).toBeLessThan(0.6);
    expect(Math.abs(ts - s * 100)).toBeLessThan(0.6);
    expect(Math.abs(tl - l * 100)).toBeLessThan(0.6);
  });

  it("rotateHue akromatik rengi değiştirmez, kromatik rengi döndürür", () => {
    expect(rotateHue("#808080", 90)).toBe("#808080");
    expect(rotateHue("#FF0000", 120)).toBe("#00FF00");
  });

  it("isDark zemine göre", () => {
    expect(isDark("#0A0A0A")).toBe(true);
    expect(isDark("#FFFFFF")).toBe(false);
  });
});
