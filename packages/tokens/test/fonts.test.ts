import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getTheme, themeToCss } from "../src/index.js";

const FALLBACK = "Plus Jakarta Sans Fallback";
const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "fonts", "fonts.css"), "utf8").replace(/\r\n/g, "\n");

/** fonts.css'teki her @font-face'in tanımlayıcıları (ad → değer). */
const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) =>
  Object.fromEntries(
    m[1]!
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split(";")
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => {
        const at = d.indexOf(":");
        return [d.slice(0, at).trim(), d.slice(at + 1).trim().replace(/^'([^']*)'$/, "$1")];
      }),
  ),
);

const ranges = (value: string) => value.split(",").map((r) => r.trim());
/** "U+0100-02BA" → [0x100, 0x2ba] */
const bounds = (range: string): [number, number] => {
  const [from, to] = range.slice(2).split("-");
  return [parseInt(from!, 16), parseInt(to ?? from!, 16)];
};

describe("Plus Jakarta Sans yedeği — ölçüleri eşlenmiş yerel Arial", () => {
  const fallback = faces.filter((f) => f["font-family"] === FALLBACK);
  const face = fallback[0] ?? {};
  const real = faces.filter((f) => f["font-family"] === "Plus Jakarta Sans" && f["font-weight"] === "400");

  it("tek yüz: yerel Arial, indirme yok", () => {
    expect(fallback).toHaveLength(1);
    expect(face.src).toBe("local('Arial')");
  });

  it("ölçüler plus-jakarta-sans-400-latin.woff2'den (Next'in yedek yazı tipi algoritması)", () => {
    expect(face["size-adjust"]).toBe("105.75%");
    expect(face["ascent-override"]).toBe("98.16%");
    expect(face["descent-override"]).toBe("20.99%");
    expect(face["line-gap-override"]).toBe("0%");
  });

  it("unicode-range, gerçek yazı tipinin latin + latin-ext aralıklarının birleşimi", () => {
    expect(real).toHaveLength(2);
    const union = new Set(real.flatMap((f) => ranges(f["unicode-range"]!)));
    expect(new Set(ranges(face["unicode-range"] ?? ""))).toEqual(union);
  });

  it("Kiril, Devanagari ve CJK yedek yüzü atlar (sistem yazı tipinde kalır)", () => {
    const own = ranges(face["unicode-range"] ?? "").map(bounds);
    for (const [name, from, to] of [
      ["Kiril", 0x0400, 0x04ff],
      ["Devanagari", 0x0900, 0x097f],
      ["CJK", 0x4e00, 0x9fff],
      ["CJK noktalama", 0x3000, 0x303f],
    ] as const) {
      expect(own.filter(([a, b]) => a <= to && b >= from), name).toEqual([]);
    }
    // Türkçe harfler kapsamda.
    for (const ch of "ğüşıöçĞÜŞİÖÇ") {
      const cp = ch.codePointAt(0)!;
      expect(own.some(([a, b]) => a <= cp && cp <= b), ch).toBe(true);
    }
  });

  it("textmanipulator zincirinde gerçek yazı tipinin hemen ardından gelir", () => {
    const { typography } = getTheme("textmanipulator");
    for (const k of ["fontSans", "fontSerif", "fontDisplay"] as const) {
      expect(typography[k], k).toMatch(/^"Plus Jakarta Sans", "Plus Jakarta Sans Fallback", system-ui, /);
    }
    expect(typography.fontMono).not.toContain(FALLBACK);
    const out = themeToCss(getTheme("textmanipulator"));
    for (const v of ["--font-sans", "--font-serif", "--font-display"]) {
      expect(out).toContain(`${v}: "Plus Jakarta Sans", "Plus Jakarta Sans Fallback", system-ui`);
    }
  });
});
