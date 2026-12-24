/**
 * Pakete yeni `sm:` / `md:` / `lg:`… sınıfı girmesini engeller.
 *
 * Tailwind v4 tüketicisinde DS'in varyantlı sınıfları uygulamanın utility'lerinin ÜSTÜNDEDİR
 * (`docs/kurulum.md` §6, "Bilinen kalıntı"). DS `lg:gap-8` üretmeye başladığı anda uygulamanın
 * `lg:gap-8 xl:gap-12` yazdığı sayfalar 1280px'te sessizce 8'e düşer: yeni bir bileşen, ona hiç
 * dokunmamış ürünlerin mevcut sayfalarını bozar.
 *
 * Yeni bileşende (ve story'lerde) listedeki bir sınıfı kullanın ya da adı uygulamayla çakışmayan
 * biçimi yazın: `min-[1024px]:flex-row`. Listeye yalnız böyle bir çakışma göze alınıyorsa ekleyin.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const DIST = resolve(__dirname, "../dist/styles.css");
const BASELINE = resolve(__dirname, "fixtures/ekran-siniflari.txt");

function screenClasses(css: string): string[] {
  const found = css.matchAll(/\.((?:max-)?(?:sm|md|lg|xl|\\32\s?xl)\\:(?:\\.|[\w-])+)/g);
  return [
    ...new Set(
      Array.from(found, ([, name = ""]) => name.replace(/\\32\s?xl/, "2xl").replace(/\\(.)/g, "$1")),
    ),
  ];
}

describe("ekran varyantlı sınıflar", () => {
  it("seçiciden sınıf adını çözer", () => {
    expect(screenClasses(".sm\\:flex-row{}.\\32xl\\:gap-8{}.max-sm\\:hidden{}.hover\\:x{}.min-\\[640px\\]\\:mx-0{}")).toEqual([
      "sm:flex-row",
      "2xl:gap-8",
      "max-sm:hidden",
    ]);
  });

  it.skipIf(!existsSync(DIST))("0.10.1'den beri yeni ekran sınıfı eklenmedi", () => {
    const allowed = new Set(readFileSync(BASELINE, "utf8").split("\n").filter(Boolean));
    const classes = screenClasses(readFileSync(DIST, "utf8"));
    expect(classes.length).toBeGreaterThan(100);
    expect(classes.filter((name) => !allowed.has(name))).toEqual([]);
  });
});
