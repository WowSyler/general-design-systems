/**
 * Kaynak koruyucuları — bileşen kaynaklarında token sözleşmesini delen
 * kalıpları yakalar (statik tarama; render gerektirmez).
 *
 * - `z-[…]` keyfi z-index yasak → semantik katmanlar: z-dropdown/sticky/overlay/modal/popover/toast/tooltip
 * - `text-[11px]` yasak → `text-2xs` (birebir aynı çıktı)
 * - Tailwind ham palet renkleri (bg-red-500 vb.) yasak → semantik renk token'ları
 * - `text-[9px]` / `text-[10px]` yalnızca aşağıdaki sayılı izin listesi kadar; artarsa test düşer
 *   (azalırsa listeyi de düşürün).
 * - Kullanıcıya dönük sabit metin (Faz 6a): `aria-label` / `placeholder` / `title` / `alt` /
 *   `aria-roledescription` / `aria-valuetext` öz niteliklerine dilsel string literal
 *   ve `fooLabel = "…"` biçiminde metin varsayılan parametresi yazılmaz →
 *   `prop ?? m.grup.anahtar` (docs/api-sozlesmesi.md "Metinler ve i18n").
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";

const COMPONENTS_DIR = resolve(__dirname, "../src/components");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith(".tsx") ? [full] : [];
  });
}

const sources = walk(COMPONENTS_DIR).map((file) => ({
  file: relative(COMPONENTS_DIR, file).split(sep).join("/"),
  text: readFileSync(file, "utf8"),
}));

function countMatches(pattern: RegExp): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const { file, text } of sources) {
    const n = text.match(new RegExp(pattern.source, "g"))?.length ?? 0;
    if (n > 0) counts[file] = n;
  }
  return counts;
}

/**
 * Henüz geçişi yapılmamış (başka bir çalışma kolunda düzenlenen) dosyalar için
 * geçici, yalnızca AZALABİLEN izin. Dosya düzeltildiğinde buradan silin.
 */
const PENDING_TEXT_11PX: Record<string, number> = {};

/** text-[9px] / text-[10px] — mevcut kullanım (2026-12). Yeni ekleme yapmayın; text-2xs kullanın. */
const ALLOWED_MICRO_TEXT: Record<string, number> = {
  "commerce/payment-method-card.tsx": 2,
  "commerce/price-tag.tsx": 2,
  "commerce/receipt-card.tsx": 1,
  "composite/adaptive-navigation.tsx": 1,
  "composite/avatar-status.tsx": 1,
  "composite/browser-matrix.tsx": 2,
  "composite/deployment-row.tsx": 1,
  "composite/feature-flag-list.tsx": 1,
  "composite/log-viewer.tsx": 2,
  "composite/member-role-row.tsx": 1,
  "composite/mini-cart-badge.tsx": 2,
  "composite/notification-bell.tsx": 1,
  "composite/stack-trace.tsx": 1,
  "composite/stepper.tsx": 1,
  "composite/user-account-menu.tsx": 1,
  "data/grouped-bar-chart.tsx": 1,
  "data/heat-calendar.tsx": 1,
  "data/pie-chart.tsx": 1,
  "data/stacked-bar-chart.tsx": 1,
  "data/waterfall-chart.tsx": 1,
  "iconic/countdown-timer.tsx": 1,
  "theme/theme-showcase.tsx": 1,
  "ui-extras/code-block.tsx": 1,
  "ui-extras/count-badge.tsx": 1,
  "ui-extras/kbd.tsx": 1,
};
const ALLOWED_MICRO_TEXT_TOTAL = 30;

/**
 * Dilsel olmayan (çevrilmeyen) öz nitelik değerleri — ör. telefon/HEX biçim örnekleri.
 * Yalnızca harf içermeyen ya da gerçekten dil dışı değerleri ekleyin.
 */
const NON_LINGUISTIC_VALUES = new Set<string>([]);

/** Bilinçli istisnalar (dosya → adet). Yalnızca AZALABİLİR; yenisi eklenmez. */
const ALLOWED_HARDCODED_TEXT: Record<string, number> = {};

const TEXT_ATTR =
  /(?:aria-label|placeholder|title|alt|aria-roledescription|aria-valuetext)=(?:"([^"]*)"|\{\s*"([^"]*)"\s*\}|\{\s*`([^`]*)`\s*\})/g;
const TEXT_DEFAULT_PARAM =
  /^\s+[a-z]\w*(?:Label|Placeholder|Message|Text|Title|Heading|Caption|Hint)\s*=\s*"([^"]*)",\s*$/gm;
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
        if (LINGUISTIC.test(value) && !NON_LINGUISTIC_VALUES.has(value)) n += 1;
      }
    }
    if (n > 0) counts[file] = n;
  }
  return counts;
}

function overBudget(actual: Record<string, number>, allowed: Record<string, number>) {
  return Object.entries(actual)
    .filter(([file, n]) => n > (allowed[file] ?? 0))
    .map(([file, n]) => `${file}: ${n} (izin: ${allowed[file] ?? 0})`);
}

describe("bileşen kaynak koruyucuları", () => {
  it("taranacak bileşen kaynağı bulunur", () => {
    expect(sources.length).toBeGreaterThan(100);
  });

  it("keyfi z-index (z-[…]) kullanılmaz — semantik z katmanlarını kullanın", () => {
    expect(countMatches(/(?<![\w-])z-\[/)).toEqual({});
  });

  it("text-[11px] kullanılmaz — text-2xs kullanın", () => {
    expect(overBudget(countMatches(/text-\[11px\]/), PENDING_TEXT_11PX)).toEqual([]);
  });

  it("Tailwind ham palet renkleri kullanılmaz — semantik token'ları kullanın", () => {
    const palette =
      /\b(?:bg|text|border|ring|fill|stroke)-(?:red|blue|green|gray|slate|zinc|neutral|stone|amber|yellow|orange|emerald|teal|cyan|sky|indigo|violet|purple|fuchsia|pink|rose|lime)-\d{2,3}\b/;
    expect(countMatches(palette)).toEqual({});
  });

  it("text-[9px] / text-[10px] izin listesini aşmaz", () => {
    const actual = countMatches(/text-\[(?:9|10)px\]/);
    expect(overBudget(actual, ALLOWED_MICRO_TEXT)).toEqual([]);
    const total = Object.values(actual).reduce((a, b) => a + b, 0);
    expect(total).toBeLessThanOrEqual(ALLOWED_MICRO_TEXT_TOTAL);
  });

  it("kullanıcıya dönük metin öz nitelikleri sabit yazılmaz — sözlüğü kullanın", () => {
    expect(overBudget(countHardcodedText(), ALLOWED_HARDCODED_TEXT)).toEqual([]);
  });
});

/**
 * 0.7.4 — `text-destructive` preset'te metin-güvenli `--destructive-text`'e bağlıdır; ham
 * `--destructive` dolgusunu metin rengi olarak keyfi değerle yazmak bu düzeltmeyi atlar.
 */
describe("destructive metin rengi (0.7.4)", () => {
  it("text-[…destructive…] / [color:…destructive…] keyfi değerleri kullanılmaz — text-destructive kullanın", () => {
    expect(countMatches(/(?:text-\[|\[color:)[^\]]*--destructive\)/)).toEqual({});
  });

  const css = resolve(__dirname, "../dist/styles.css");
  it.runIf(existsSync(css))("derlenmiş styles.css: text-destructive → --destructive-text, dolgular → --destructive", () => {
    const out = readFileSync(css, "utf8");
    expect(out).toContain(".text-destructive{color:hsl(var(--destructive-text))}");
    expect(out).toContain(".focus\\:text-destructive:focus{color:hsl(var(--destructive-text))}");
    expect(out).toContain(".bg-destructive{background-color:hsl(var(--destructive))}");
    expect(out).toContain(".border-destructive{border-color:hsl(var(--destructive))}");
    expect(out).toContain(".text-destructive-foreground{color:hsl(var(--destructive-foreground))}");
    expect(out).not.toMatch(/\.text-destructive\{color:hsl\(var\(--destructive\)\)/);
  });
});
