/**
 * Kaynak koruyucuları (native, Faz 6a) — kullanıcıya dönük sabit metin yasağı.
 *
 * `aria-label` / `accessibilityLabel` / `accessibilityHint` / `placeholder` / `title`
 * öz niteliklerine dilsel string literal ve `fooLabel = "…"` biçiminde metin varsayılan
 * parametresi yazılmaz → `prop ?? m.grup.anahtar` (docs/api-sozlesmesi.md "Metinler ve i18n").
 * Statik tarama; render gerektirmez.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const SRC_DIR = resolve(__dirname, "../src");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith(".tsx") ? [full] : [];
  });
}

const sources = walk(SRC_DIR).map((file) => ({
  file: relative(SRC_DIR, file).split(sep).join("/"),
  text: readFileSync(file, "utf8"),
}));

/** Bilinçli istisnalar (dosya → adet). Yalnızca AZALABİLİR; yenisi eklenmez. */
const ALLOWED_HARDCODED_TEXT: Record<string, number> = {};

const TEXT_ATTR =
  /(?:aria-label|accessibilityLabel|accessibilityHint|placeholder|title)=(?:"([^"]*)"|\{\s*"([^"]*)"\s*\}|\{\s*`([^`]*)`\s*\})/g;
const TEXT_DEFAULT_PARAM =
  /^\s+[a-z]\w*(?:Label|Placeholder|Message|Text|Title|Heading|Hint)\s*=\s*"([^"]*)",\s*$/gm;
const LINGUISTIC = /[A-Za-zÇĞİÖŞÜçğıöşü]{2,}/;

function countHardcodedText(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const { file, text } of sources) {
    let n = 0;
    // Yorumlar (JSDoc örnekleri) sayılmaz.
    const code = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const re of [TEXT_ATTR, TEXT_DEFAULT_PARAM]) {
      for (const match of code.matchAll(re)) {
        // Şablonlarda yalnızca `${…}` dışındaki sabit parçalar sayılır.
        const value = (match[1] ?? match[2] ?? match[3] ?? "").replace(/\$\{[^}]*\}/g, "");
        if (LINGUISTIC.test(value)) n += 1;
      }
    }
    if (n > 0) counts[file] = n;
  }
  return counts;
}

describe("native kaynak koruyucuları", () => {
  it("taranacak kaynak bulunur", () => {
    expect(sources.length).toBeGreaterThan(80);
  });

  it("kullanıcıya dönük metin öz nitelikleri sabit yazılmaz — sözlüğü kullanın", () => {
    const over = Object.entries(countHardcodedText())
      .filter(([file, n]) => n > (ALLOWED_HARDCODED_TEXT[file] ?? 0))
      .map(([file, n]) => `${file}: ${n} (izin: ${ALLOWED_HARDCODED_TEXT[file] ?? 0})`);
    expect(over).toEqual([]);
  });
});

describe("RN sürüm uyumu", () => {
  it("RN 0.86'da kaldırılan API'ler kullanılmaz", async () => {
    const { readFileSync, readdirSync, statSync } = await import("node:fs");
    const { join } = await import("node:path");
    const root = join(__dirname, "..", "src");
    const banned = [/StyleSheet\.absoluteFillObject/, /TextInputFocusEventData/];
    const hits: string[] = [];
    const walk = (d: string) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.tsx?$/.test(f)) {
          const src = readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
          for (const b of banned) if (b.test(src)) hits.push(`${p}: ${b}`);
        }
      }
    };
    walk(root);
    expect(hits).toEqual([]);
  });
});
