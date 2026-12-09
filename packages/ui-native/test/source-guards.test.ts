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

/**
 * 0.4.2 — JSX metin düğümü ve birleştirilmiş erişilebilirlik metni taraması.
 * (1) `<DsText>Kaydet</DsText>` gibi kapanış etiketinden önceki çıplak metin,
 * (2) `aria-label={required ? `${label}, zorunlu` : label}` gibi a11y ifadelerindeki
 *     dize/şablon parçalarında `${…}` dışında kalan dilsel kelimeler,
 * (3) satır içi yapı bozumunda (`{ otherLabel = "Diğer" }`) metin varsayılanı.
 * Geliştiriciye dönük `throw new Error("…")` iletileri JSX/a11y dışında olduğundan sayılmaz.
 */
const A11Y_EXPR_START = /(?:aria-label|accessibilityLabel|accessibilityHint|aria-valuetext)(?:=\{|"\s*:\s*|\s*:\s*)/g;
const JSX_TEXT = /[\w"'}\]]>([^<>{}\n]*?[A-Za-zÇĞİÖŞÜçğıöşü]{2,}[^<>{}\n]*?)<\//g;
/** Prettier'ın böldüğü çok satırlı metin: `>` ile biten satır, yalnız metin satırı, `</` ile başlayan satır. */
const JSX_TEXT_MULTILINE = /(?<!=)>[ \t]*\n[ \t]*([^<>{}\n]*[A-Za-zÇĞİÖŞÜçğıöşü]{2,}[^<>{}\n]*?)[ \t]*\n[ \t]*<\//g;
/** Dize sabiti çocuk: `<DsText>{"Kaydet"}</DsText>`. */
const JSX_STRING_CHILD = />\s*\{\s*(["'`])((?:(?!\1)[^\\$]|\\.)*?[A-Za-zÇĞİÖŞÜçğıöşü]{2,}(?:(?!\1)[^\\$]|\\.)*?)\1\s*\}\s*</g;
const INLINE_TEXT_DEFAULT =
  /[{,]\s*[a-z]\w*(?:Label|Placeholder|Message|Text|Title|Heading|Hint)\s*=\s*"([^"]*[A-Za-zÇĞİÖŞÜçğıöşü]{2,}[^"]*)"/g;

/** `start`tan itibaren dengeli ifadeyi döndürür (üst düzey `,` `}` `)` ya da satır sonunda biter). */
function readExpression(code: string, start: number): string {
  let depth = 0;
  let i = start;
  for (; i < code.length; i += 1) {
    const ch = code[i]!;
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      i += 1;
      while (i < code.length && code[i] !== q) {
        if (code[i] === "\\") i += 1;
        else if (q === "`" && code[i] === "$" && code[i + 1] === "{") {
          let d = 0;
          for (; i < code.length; i += 1) {
            if (code[i] === "{") d += 1;
            else if (code[i] === "}" && --d === 0) break;
          }
        }
        i += 1;
      }
      continue;
    }
    if (ch === "{" || ch === "(" || ch === "[") depth += 1;
    else if (ch === "}" || ch === ")" || ch === "]") {
      if (depth === 0) break;
      depth -= 1;
    } else if ((ch === "," || ch === "\n") && depth === 0) break;
  }
  return code.slice(start, i);
}

/** İfadedeki dize/şablon parçalarının `${…}` dışındaki sabit metinleri (iç içe şablonlar dahil). */
function literalParts(expr: string): string[] {
  const out: string[] = [];
  let i = 0;
  const readInterpolation = (): string => {
    // `${` sonrasından dengeli `}`'e kadar; iç dizeler atlanır.
    const start = i;
    let depth = 1;
    while (i < expr.length && depth > 0) {
      const ch = expr[i]!;
      if (ch === '"' || ch === "'" || ch === "`") {
        skipString();
        continue;
      }
      if (ch === "{") depth += 1;
      else if (ch === "}") depth -= 1;
      i += 1;
    }
    return expr.slice(start, i - 1);
  };
  const skipString = (): void => {
    const q = expr[i]!;
    i += 1;
    while (i < expr.length && expr[i] !== q) {
      if (expr[i] === "\\") i += 1;
      else if (q === "`" && expr[i] === "$" && expr[i + 1] === "{") {
        i += 2;
        readInterpolation();
        continue;
      }
      i += 1;
    }
    i += 1;
  };
  while (i < expr.length) {
    const ch = expr[i]!;
    if (ch === '"' || ch === "'") {
      const start = i + 1;
      skipString();
      out.push(expr.slice(start, i - 1));
    } else if (ch === "`") {
      i += 1;
      let lit = "";
      while (i < expr.length && expr[i] !== "`") {
        if (expr[i] === "\\") {
          lit += expr[i + 1] ?? "";
          i += 2;
        } else if (expr[i] === "$" && expr[i + 1] === "{") {
          i += 2;
          out.push(...literalParts(readInterpolation()));
          lit += " ";
        } else {
          lit += expr[i];
          i += 1;
        }
      }
      i += 1;
      out.push(lit);
    } else i += 1;
  }
  return out;
}

function findLiteralUiText(code: string): string[] {
  const hits: string[] = [];
  for (const m of code.matchAll(A11Y_EXPR_START)) {
    const expr = readExpression(code, m.index! + m[0].length);
    for (const part of literalParts(expr)) if (LINGUISTIC.test(part)) hits.push(`a11y: ${part.trim()}`);
  }
  for (const m of code.matchAll(JSX_TEXT)) hits.push(`jsx: ${m[1]!.trim()}`);
  for (const m of code.matchAll(JSX_TEXT_MULTILINE)) hits.push(`jsx: ${m[1]!.trim()}`);
  for (const m of code.matchAll(JSX_STRING_CHILD)) hits.push(`jsx: ${m[2]!.trim()}`);
  for (const m of code.matchAll(INLINE_TEXT_DEFAULT)) hits.push(`varsayılan: ${m[1]}`);
  return hits;
}

const stripComments = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");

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

describe("native kaynak koruyucuları — JSX metni ve birleştirilmiş a11y metni (0.4.2)", () => {
  it("dedektör örnekleri yakalar, dinamik ifadeleri yok sayar", () => {
    expect(findLiteralUiText("aria-label={required ? `${label}, zorunlu` : label}")).toEqual(["a11y: , zorunlu"]);
    expect(findLiteralUiText('<DsText style={s}>Kaydet</DsText>')).toEqual(["jsx: Kaydet"]);
    expect(findLiteralUiText('<DsText\n  style={s}\n>\n  Bir şeyler ters gitti\n</DsText>')).toEqual(["jsx: Bir şeyler ters gitti"]);
    expect(findLiteralUiText('<DsText>{"Kaydet"}</DsText>')).toEqual(["jsx: Kaydet"]);
    expect(findLiteralUiText("<DsText>{'Tamam'}</DsText>")).toEqual(["jsx: Tamam"]);
    expect(findLiteralUiText('<DsText>\n  {label}\n</DsText>')).toEqual([]);
    expect(findLiteralUiText('<DsText>{`${n}`}</DsText>')).toEqual([]);
    expect(findLiteralUiText("const f = () =>\n  value\n</X>")).toEqual([]);
    expect(findLiteralUiText('{ sort = "none", otherLabel = "Diğer" }')).toEqual(["varsayılan: Diğer"]);
    expect(findLiteralUiText('"aria-label": `${i + 1}. ${step.label}${step.optional ? ` (${optional})` : ""}, ${s}`,')).toEqual([]);
    expect(findLiteralUiText("aria-label={`${a}${b ? ` hazır` : \"\"}`}")).toEqual(["a11y: hazır"]);
    expect(findLiteralUiText("aria-label={m.formField.required(label)}")).toEqual([]);
    expect(findLiteralUiText("<DsText>{label}</DsText>")).toEqual([]);
    expect(findLiteralUiText('aria-label={`${label}: ${a} / ${b}, ${pct}`}')).toEqual([]);
  });

  it("bileşen kaynaklarında sabit kullanıcı metni yok — sözlüğü kullanın", () => {
    const hits = sources.flatMap(({ file, text }) => findLiteralUiText(stripComments(text)).map((h) => `${file} → ${h}`));
    expect(hits).toEqual([]);
  });
});

/**
 * 0.7.4 — `colors.destructive` bir DOLGU rengidir (zemin/kenarlık/çubuk); koyu modda metin
 * olarak AA'nın altında kalabilir (dolap/dark 3.07:1). Metin ve ikon rengi
 * `colors.destructiveText` kullanır. `color:` / `color={…}` içinde ham destructive yasak.
 */
const DESTRUCTIVE_AS_TEXT = /\bcolor(?::|=\{)\s*[^,}\n]*\bcolors\.destructive\b(?!Text|Foreground|Subtle|Border)/g;
/** Bilinçli istisnalar: metin olmayan `color` alanları (dosya → adet). Yalnızca AZALABİLİR. */
const ALLOWED_DESTRUCTIVE_COLOR: Record<string, number> = {
  // Badge variantColors: `color` zemin rengidir; soft metin `softText: destructiveText`.
  "components/Badge.tsx": 1,
};

describe("native kaynak koruyucuları — destructive metin rengi (0.7.4)", () => {
  it("dedektör örnekleri yakalar, metin-güvenli tokenları yok sayar", () => {
    const hits = (s: string) => [...s.matchAll(DESTRUCTIVE_AS_TEXT)].length;
    expect(hits("style={{ color: theme.colors.destructive, fontSize: 12 }}")).toBe(1);
    expect(hits("color: err ? theme.colors.destructive : theme.colors.foreground")).toBe(1);
    expect(hits("<Icon color={theme.colors.destructive} />")).toBe(1);
    expect(hits("color: theme.colors.destructiveText")).toBe(0);
    expect(hits("color: theme.colors.destructiveForeground")).toBe(0);
    expect(hits("color: c.destructiveSubtleForeground")).toBe(0);
    expect(hits("backgroundColor: theme.colors.destructive")).toBe(0);
    expect(hits("borderColor: theme.colors.destructive")).toBe(0);
  });

  it("bileşenler metin/ikon için colors.destructiveText kullanır", () => {
    const counts: Record<string, number> = {};
    for (const { file, text } of sources) {
      const n = [...text.matchAll(DESTRUCTIVE_AS_TEXT)].length;
      if (n > 0) counts[file] = n;
    }
    expect(counts).toEqual(ALLOWED_DESTRUCTIVE_COLOR);
  });
});
