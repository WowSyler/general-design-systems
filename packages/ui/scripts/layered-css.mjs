// @wowsyler/ds-ui — styles.css → styles.layered.css bölme mantığı (0.5.3).
//
// Neden iki katman? DS stilleri ile tüketicinin Tailwind v4 çıktısı iki AYRI derlemedir ve aynı sınıf adlarını
// (`hidden`, `flex-col`, `md:block` …) üretir. Tek bir katman sırası iki yönü birden doğru yapamaz:
//   - DS tek katmanda utilities'in ALTINDA (0.5.2): tüketicinin `.hidden`'ı DS Sidebar'ının `md:block`'unu ezer
//     → masaüstü kenar çubuğu kaybolur.
//   - DS tek katmanda utilities'in ÜSTÜNDE (ya da katmansız `styles.css`): DS'in `.flex-col`'u tüketicinin
//     kendi `flex-col lg:flex-row` öğesindeki `lg:flex-row`'u ezer → uygulama düzeni bozulur.
// Tailwind'in kendi sıralaması "varyantsız < varyantlı"dır. Bu yüzden DS çıktısı ikiye bölünür:
//   @layer ds           → tema değişkenleri, preflight, base, @keyframes ve VARYANTSIZ utility'ler (utilities'in altında)
//   @layer ds-variants  → varyantlı utility'ler (`md:`, `hover:`, `data-[…]:`, `group-*:`, `[&>x]:` …; utilities'in üstünde)
// Böylece her varyantlı kural (hangi derlemeden gelirse gelsin) her varyantsız kuralın üstünde kalır.
import postcss from "postcss";

/** Katman sırası — styles.layered.css başında da bildirilir. */
export const LAYER_ORDER = "@layer theme, base, ds, components, utilities, ds-variants;";
/** 0.5.2 davranışı: tüm DS stilleri utilities'in altında (tüketici bu satırı kendi CSS'inin en başına yazar). */
export const LEGACY_LAYER_ORDER = "@layer theme, base, ds, ds-variants, components, utilities;";

/** CSS kaçışlarını çözer: `md\:block` → `md:block`, `\31 0` → `10`. */
function unescapeIdent(s) {
  return s.replace(/\\([0-9a-fA-F]{1,6}\s?|.)/g, (_, c) =>
    /^[0-9a-fA-F]{1,6}\s?$/.test(c) ? String.fromCodePoint(parseInt(c, 16)) : c,
  );
}

/** Bir sınıf adı Tailwind varyantı taşıyor mu? `:` köşeli parantez DIŞINDA olmalı (`[mask-type:luminance]` değil). */
export function isVariantClass(name) {
  let depth = 0;
  for (const ch of name) {
    if (ch === "[") depth++;
    else if (ch === "]") depth = Math.max(0, depth - 1);
    else if (ch === ":" && depth === 0) return true;
  }
  return false;
}

/** Seçicideki sınıf adlarını (kaçışı çözülmüş) döndürür. */
export function classNamesOf(selector) {
  return [...selector.matchAll(/\.((?:\\[0-9a-fA-F]{1,6}\s?|\\.|[\w-])+)/g)].map((m) => unescapeIdent(m[1]));
}

/** Tek bir seçici varyantlı bir utility'ye mi ait? (`.group:hover .group-hover\:x`, `.md\:block`, `.\[\&\>button\]\:hidden>button`) */
export function isVariantSelector(selector) {
  return classNamesOf(selector).some(isVariantClass);
}

/** Bir kuralın seçici listesini varyantsız / varyantlı olarak ikiye ayırır. */
function splitRule(rule) {
  const early = [];
  const late = [];
  for (const sel of rule.selectors) (isVariantSelector(sel) ? late : early).push(sel);
  return {
    early: early.length ? rule.clone({ selectors: early }) : null,
    late: late.length ? rule.clone({ selectors: late }) : null,
  };
}

/** Kapsayıcı at-rule (`@media`, `@supports`, `@container`) içini özyinelemeli böler. */
function splitContainer(node) {
  if (node.type === "rule") return splitRule(node);
  if (node.type === "atrule" && node.nodes && /^(media|supports|container)$/i.test(node.name)) {
    const early = node.clone({ nodes: [] });
    const late = node.clone({ nodes: [] });
    for (const child of node.nodes) {
      const part = splitContainer(child);
      if (part.early) early.append(part.early);
      if (part.late) late.append(part.late);
    }
    return { early: early.nodes.length ? early : null, late: late.nodes.length ? late : null };
  }
  // @keyframes, @font-face, @property, yorumlar … varyantsız katmanda kalır
  return { early: node.clone(), late: null };
}

/**
 * Derlenmiş (minify) styles.css'i iki parçaya böler. Kaynak sırası her parçada korunur; Tailwind v3 varyantlı
 * kuralları zaten varyantsızlardan sonra yazdığı için DS'in kendi iç sıralaması değişmez.
 * @param {string} css
 * @returns {{ base: string, variants: string, counts: { base: number, variants: number } }}
 */
export function splitDsCss(css) {
  const root = postcss.parse(css);
  const base = postcss.root();
  const variants = postcss.root();
  for (const node of root.nodes) {
    const part = splitContainer(node);
    if (part.early) base.append(part.early);
    if (part.late) variants.append(part.late);
  }
  const count = (r) => {
    let n = 0;
    r.walkRules(() => {
      n++;
    });
    return n;
  };
  const stringify = (r) => {
    r.raws.after = "";
    r.each((n) => {
      n.raws.before = "";
    });
    return r.toString();
  };
  return { base: stringify(base), variants: stringify(variants), counts: { base: count(base), variants: count(variants) } };
}

/** styles.layered.css içeriğini üretir. */
export function buildLayeredCss(css) {
  const { base, variants, counts } = splitDsCss(css);
  const out =
    `/* @wowsyler/ds-ui — styles.css split into @layer ds (theme, preflight, base, non-variant utilities) and ` +
    `@layer ds-variants (md:, hover:, data-[…]: … utilities) — generated by scripts/build-layered-css.mjs. ` +
    `Declare the layer order FIRST in your CSS: ${LAYER_ORDER} (see docs/kurulum.md §6) */\n` +
    `${LAYER_ORDER}\n@layer ds {\n${base}\n}\n@layer ds-variants {\n${variants}\n}\n`;
  return { css: out, counts };
}
