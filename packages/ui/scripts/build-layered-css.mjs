// @wowsyler/ds-ui — dist/styles.css'i katmanlara böler → dist/styles.layered.css.
// Tailwind v4 (veya Tailwind'siz) tüketiciler için. 0.5.3'ten itibaren iki katman (ayrıntı: scripts/layered-css.mjs):
//   @layer ds           → tema, preflight, base, varyantsız utility'ler — uygulamanın base'i ve utility'leri bunları ezer
//   @layer ds-variants  → varyantlı utility'ler (md:, hover:, data-[…]:) — uygulamanın varyantsız utility'leri bunları ezemez
// Katman sırası dosyanın başında da bildirilir; Tailwind'den SONRA yüklenecekse tüketici aynı `@layer …;` satırını kendi
// CSS'inin en başına yazmalıdır (docs/kurulum.md §6). 0.5.2'nin beş katmanlı satırını yazan tüketicide de `ds-variants`
// ilk kez burada görüldüğü için sona eklenir (utilities'in üstü) — o satırı değiştirmek gerekmez.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildLayeredCss } from "./layered-css.mjs";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const css = readFileSync(join(dist, "styles.css"), "utf8");
if (/@import|@charset/.test(css)) {
  throw new Error("dist/styles.css @import/@charset içeriyor; @layer sarmalaması geçersiz olur");
}
const { css: layered, counts } = buildLayeredCss(css);
writeFileSync(join(dist, "styles.layered.css"), layered);
console.log(`✓ dist/styles.layered.css (@layer ds: ${counts.base} kural, @layer ds-variants: ${counts.variants} kural)`);
