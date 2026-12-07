/**
 * Ağaç sallama (tree-shaking) için derleme sonrası dönüşüm — 0.5.2.
 *
 * shadcn kalıbındaki modül seviyesi
 *
 *   const X = React.forwardRef(...);
 *   X.displayName = "X";
 *
 * tüketici bundler'ına iki yan etki gibi görünür (çağrı + özellik ataması); bu yüzden
 * `import { DropdownMenu, DropdownMenuItem }` aynı dosyadaki kullanılmayan tüm alt
 * bileşenleri de pakete taşır. Dönüşüm çıktıyı şu hale getirir:
 *
 *   const X = /* @__PURE__ *\/ Object.assign(/* @__PURE__ *\/ React.forwardRef(...), { displayName: "X" });
 *
 * (özellik zinciri değerleri `{ displayName: /* @__PURE__ *\/ (() => P.Item.displayName)() }` olarak).
 *
 * - Davranış aynıdır: aynı nesneye aynı `displayName` yazılır; yalnız atama, bildirim anında yapılır.
 * - Yalnız güvenli durumlar dönüştürülür: hedef, dosyanın üst seviyesinde DAHA ÖNCE `const` ile
 *   bildirilmiş bir değişkendir ve değer ifadesi string/şablon literal ya da kökü import edilmiş
 *   (veya hedeften önce bildirilmiş) bir özellik zinciridir (`Primitive.Item.displayName`).
 *   Diğerleri olduğu gibi kalır (fonksiyon bildirimleri vb.).
 * - Üst seviye `const X = forwardRef(...) | memo(...) | createContext(...) | cva(...)` çağrıları
 *   `/* @__PURE__ *\/` ile işaretlenir.
 * - Satır sayısı korunur (silinen atamanın yerine aynı sayıda satır sonu) — kaynak haritası
 *   satırları kaymaz.
 */
import ts from "typescript";

const PURE = "/* @__PURE__ */ ";
const PURE_CALLEES = new Set([
  "React.forwardRef",
  "forwardRef",
  "React.memo",
  "memo",
  "React.createContext",
  "createContext",
  "cva",
]);

export interface PureAnnotateResult {
  code: string;
  /** Object.assign'a katlanan displayName ataması */
  folded: number;
  /** Dönüştürülemeyip bırakılan üst seviye displayName ataması */
  skipped: number;
  /** @__PURE__ eklenen üst seviye çağrı */
  annotated: number;
}

function hasPureComment(text: string, pos: number): boolean {
  return /\/\*\s*[@#]__PURE__\s*\*\/\s*$/.test(text.slice(Math.max(0, pos - 40), pos));
}

function rootIdentifier(expr: ts.Expression): string | null {
  let e: ts.Expression = expr;
  while (ts.isPropertyAccessExpression(e)) e = e.expression;
  return ts.isIdentifier(e) ? e.text : null;
}

export function pureAnnotate(code: string, fileName = "module.js"): PureAnnotateResult {
  const sf = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const imported = new Set<string>();
  /** üst seviye const adı → { bildirim sırası, initializer } */
  const consts = new Map<string, { order: number; init: ts.Expression }>();
  const declOrder = new Map<string, number>();
  type Edit = { start: number; end: number; text: string };
  const edits: Edit[] = [];
  const wrap = new Map<string, string[]>(); // const adı → displayName ifadeleri (metin)
  let skipped = 0;
  let annotated = 0;

  sf.statements.forEach((st, order) => {
    if (ts.isImportDeclaration(st) && st.importClause) {
      const c = st.importClause;
      if (c.name) imported.add(c.name.text);
      const nb = c.namedBindings;
      if (nb && ts.isNamespaceImport(nb)) imported.add(nb.name.text);
      if (nb && ts.isNamedImports(nb)) nb.elements.forEach((el) => imported.add(el.name.text));
      return;
    }
    if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        if (!ts.isIdentifier(d.name)) continue;
        declOrder.set(d.name.text, order);
        if ((st.declarationList.flags & ts.NodeFlags.Const) !== 0 && d.initializer) {
          consts.set(d.name.text, { order, init: d.initializer });
        }
      }
      return;
    }
    if (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) {
      if (st.name) declOrder.set(st.name.text, order);
      return;
    }
    if (
      ts.isExpressionStatement(st) &&
      ts.isBinaryExpression(st.expression) &&
      st.expression.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(st.expression.left) &&
      st.expression.left.name.text === "displayName" &&
      ts.isIdentifier(st.expression.left.expression)
    ) {
      const target = st.expression.left.expression.text;
      const value = st.expression.right;
      const decl = consts.get(target);
      let safe = false;
      if (decl) {
        if (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) safe = true;
        else if (ts.isPropertyAccessExpression(value) || ts.isIdentifier(value)) {
          const root = rootIdentifier(value);
          if (root && root !== target) {
            const rootOrder = declOrder.get(root);
            safe = imported.has(root) || (rootOrder !== undefined && rootOrder < decl.order);
          }
        }
      }
      if (!safe) {
        skipped++;
        return;
      }
      const list = wrap.get(target) ?? [];
      // Özellik zinciri (`Primitive.Item.displayName`) bundler'a göre yan etkili olabilir
      // (getter / undefined erişimi); saf işaretli IIFE ile sarılır ki kullanılmayınca düşsün.
      const text = value.getText(sf);
      list.push(ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value) ? text : `${PURE}(() => ${text})()`);
      wrap.set(target, list);
      const removed = code.slice(st.getStart(sf), st.end);
      edits.push({ start: st.getStart(sf), end: st.end, text: "\n".repeat((removed.match(/\n/g) ?? []).length) });
    }
  });

  for (const [name, { init }] of consts) {
    const values = wrap.get(name);
    const start = init.getStart(sf);
    let isPureCall = false;
    if (ts.isCallExpression(init) && PURE_CALLEES.has(init.expression.getText(sf))) {
      isPureCall = true;
    }
    const needPure = isPureCall && !hasPureComment(code, start);
    if (values) {
      // Son atama geçerli olur (Object.assign sırası korunur)
      const props = values.map((v) => `{ displayName: ${v} }`).join(", ");
      edits.push({ start, end: start, text: `${PURE}Object.assign(${needPure ? PURE : ""}` });
      edits.push({ start: init.end, end: init.end, text: `, ${props})` });
      if (needPure) annotated++;
    } else if (needPure) {
      edits.push({ start, end: start, text: PURE });
      annotated++;
    }
  }

  edits.sort((a, b) => b.start - a.start || b.end - a.end);
  let out = code;
  for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  const folded = [...wrap.values()].reduce((n, v) => n + v.length, 0);
  return { code: out, folded, skipped, annotated };
}
