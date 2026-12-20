/**
 * @wowsyler/ds-ui Tailwind v3 preset'i — kendi Tailwind derlemesini yapan tüketiciler için.
 *
 * `@wowsyler/ds-tokens` preset'ini (renk/yarıçap/font/animasyon + pointer-coarse,
 * hover-none, rtl… variant'ları) `tailwindcss-animate` eklentisi ve Radix
 * accordion animasyonlarıyla birleştirir. Bileşen sınıflarının üretilmesi için
 * `content` dizisine paket çıktısını da ekleyin:
 *
 *   import dsUiPreset, { dsUiContent } from "@wowsyler/ds-ui/tailwind-preset";
 *   export default {
 *     presets: [dsUiPreset],
 *     content: ["./src/**\/*.{ts,tsx}", dsUiContent],
 *   };
 *
 * Yalnız kullandığınız bileşenlerin sınıflarını üretmek için (0.5.2) `dsUiContentFor`:
 *
 *   content: ["./src/**\/*.{ts,tsx}", ...dsUiContentFor(["button", "card", "dialog"])],
 *
 * Kendi Tailwind derlemeniz yoksa bunun yerine `@wowsyler/ds-ui/styles.css` import edin
 * (ikisini birlikte kullanmayın — preflight iki kez yüklenir).
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve, sep } from "node:path";
import { dsPreset } from "@wowsyler/ds-tokens/tailwind-preset";
import animate from "tailwindcss-animate";

const require = createRequire(import.meta.url);

/** Paketin derlenmiş bileşenlerini kapsayan mutlak content glob'u */
export const dsUiContent = join(
  dirname(require.resolve("./package.json")),
  "dist/**/*.js",
);

const DIST = join(dirname(require.resolve("./package.json")), "dist");
/** Taranacak modül kökleri (giriş barrel'ları `index.js` / `entries/` hariç) */
const MODULE_ROOTS = ["components", "lib", "hooks"];

function walkJs(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkJs(p, out);
    else if (name.endsWith(".js")) out.push(p);
  }
  return out;
}

let moduleIndex;
/** ad → dist dosyaları ("dialog", "ui/dialog", "components/ui/dialog" hepsi aynı dosyaya) */
function getModuleIndex() {
  if (moduleIndex) return moduleIndex;
  moduleIndex = new Map();
  const add = (key, file) => {
    const list = moduleIndex.get(key) ?? [];
    if (!list.includes(file)) list.push(file);
    moduleIndex.set(key, list);
  };
  for (const root of MODULE_ROOTS) {
    for (const file of walkJs(join(DIST, root))) {
      const rel = relative(DIST, file).split(sep).join("/").replace(/\.js$/, "");
      const parts = rel.split("/");
      add(rel, file); // components/ui/dialog, lib/utils
      if (root !== "components") continue; // kısa adlar yalnız bileşenler için
      add(parts.slice(1).join("/"), file); // ui/dialog
      add(parts[parts.length - 1], file); // dialog
    }
  }
  return moduleIndex;
}

/** "DropdownMenu" → "dropdown-menu"; "ui/Dialog" → "ui/dialog" */
function normalizeModuleName(name) {
  return name
    .trim()
    .replace(/\.js$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();
}

const IMPORT_RE = /(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.{1,2}\/[^"']+)["']/g;

/**
 * Yalnız verilen bileşen modüllerini (ve onların paket içi bağımlılıklarını — ör. Dialog →
 * `lib/utils`, AlertDialog → `ui/button`) kapsayan mutlak content dosya listesi. Tüketici
 * Tailwind derlemesi böylece yalnız kullanılan bileşenlerin sınıflarını üretir
 * (`dsUiContent` tüm `dist`'i tarar).
 *
 * Adlar: dosya adı (`"dialog"`, `"dropdown-menu"`), klasörlü (`"ui/dialog"`,
 * `"composite/data-table"`) ya da bileşen adı (`"DropdownMenu"` → `dropdown-menu`).
 * Bilinmeyen ad hata fırlatır (yazım hatası sessizce stilsiz bileşen üretmesin).
 *
 * @param {readonly string[]} modules
 * @returns {string[]}
 */
export function dsUiContentFor(modules) {
  const index = getModuleIndex();
  const seen = new Set();
  const queue = [];
  for (const raw of modules) {
    const key = normalizeModuleName(raw);
    const files = index.get(key);
    if (!files) {
      throw new Error(
        `dsUiContentFor: "${raw}" adlı @wowsyler/ds-ui modülü bulunamadı. ` +
          `Dosya adını kullanın (ör. "dialog", "dropdown-menu", "ui/card").`,
      );
    }
    if (files.length > 1) {
      throw new Error(
        `dsUiContentFor: "${raw}" birden çok modüle uyuyor (${files
          .map((f) => relative(DIST, f).replace(/\.js$/, ""))
          .join(", ")}); klasörlü adı kullanın.`,
      );
    }
    queue.push(files[0]);
  }
  while (queue.length > 0) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const code = readFileSync(file, "utf8");
    for (const match of code.matchAll(IMPORT_RE)) {
      const target = resolve(dirname(file), match[1]);
      if (target.endsWith(".js") && existsSync(target) && !seen.has(target)) queue.push(target);
    }
  }
  return [...seen].sort();
}

const REDUCED = "0.01ms !important";
/**
 * Azaltılmış hareket: styles.css'teki kural (src/styles/globals.css), preset'i kullanan
 * uygulamaya da gelir; `@tailwind base` ile eklenir. İkisinin aynı kaldığını
 * test/reduced-motion.test.ts denetler. Tercihi olmayan kullanıcıda hiçbir şey değişmez.
 */
const reducedMotion = ({ addBase }) =>
  addBase({
    "@media (prefers-reduced-motion: reduce)": {
      "html:focus-within": { "scroll-behavior": "auto" },
      "*:not(.animate-spin), *::before, *::after": {
        "animation-duration": REDUCED,
        "animation-iteration-count": "1 !important",
        "transition-duration": REDUCED,
        "scroll-behavior": "auto !important",
      },
    },
  });

const dsUiPreset = {
  presets: [dsPreset],
  darkMode: ["class"],
  plugins: [animate, reducedMotion],
  theme: {
    extend: {
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
};

export { dsUiPreset };
export default dsUiPreset;
