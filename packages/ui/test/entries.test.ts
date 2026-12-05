/**
 * Alt giriş (subpath entry) sözleşmesi — Faz 4.
 *
 * - Her alan (domain) girişinin export'ları kök barrel'ın alt kümesidir (1.0'a kadar
 *   kök geriye dönük uyumlu kalır). `form` istisnadır: kökte bilerek YOKTUR.
 * - Hiçbir bileşen dosyası iki alan girişinden birden export edilmez.
 * - Her giriş package.json `exports` / `typesVersions` alanında tanımlıdır.
 */
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as root from "../src";
import * as charts from "../src/entries/charts";
import * as commerce from "../src/entries/commerce";
import * as devtools from "../src/entries/devtools";
import * as finance from "../src/entries/finance";
import * as form from "../src/entries/form";
import * as iconic from "../src/entries/iconic";
import * as marketing from "../src/entries/marketing";
import * as wellness from "../src/entries/wellness";

const ENTRIES_DIR = resolve(__dirname, "../src/entries");
const pkg = JSON.parse(readFileSync(resolve(__dirname, "../package.json"), "utf8")) as {
  exports: Record<string, unknown>;
  typesVersions: { "*": Record<string, string[]> };
};

const modules: Record<string, Record<string, unknown>> = {
  charts, commerce, devtools, finance, form, iconic, marketing, wellness,
};
const entryNames = readdirSync(ENTRIES_DIR)
  .filter((f) => f.endsWith(".ts"))
  .map((f) => f.replace(/\.ts$/, ""))
  .sort();
const DOMAIN = entryNames.filter((n) => n !== "form");

const reexports = (name: string) =>
  [...readFileSync(resolve(ENTRIES_DIR, `${name}.ts`), "utf8").matchAll(/export \* from "([^"]+)"/g)].map(
    (m) => m[1]!,
  );

describe("alt girişler", () => {
  it("beklenen girişler mevcut", () => {
    expect(entryNames).toEqual(
      ["charts", "commerce", "devtools", "finance", "form", "iconic", "marketing", "wellness"].sort(),
    );
  });

  it.each(DOMAIN)("%s export'ları kök barrel'ın alt kümesi", (name) => {
    const mod = modules[name]!;
    const keys = Object.keys(mod);
    expect(keys.length).toBeGreaterThan(0);
    const missing = keys.filter((k) => !(k in root));
    expect(missing).toEqual([]);
    for (const k of keys) expect(mod[k]).toBe((root as Record<string, unknown>)[k]);
  });

  it("alan girişleri yalnızca bileşen dosyalarını yeniden export eder", () => {
    for (const name of DOMAIN) {
      const src = readFileSync(resolve(ENTRIES_DIR, `${name}.ts`), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      const statements = src.split("\n").filter((l) => l.trim());
      expect(statements.every((l) => /^export \* from "\.\.\/components\/[\w/-]+";$/.test(l))).toBe(true);
    }
  });

  it("hiçbir bileşen dosyası iki alan girişinden export edilmez", () => {
    const owner = new Map<string, string>();
    const dupes: string[] = [];
    for (const name of DOMAIN) {
      for (const file of reexports(name)) {
        const prev = owner.get(file);
        if (prev) dupes.push(`${file}: ${prev} + ${name}`);
        else owner.set(file, name);
      }
    }
    expect(dupes).toEqual([]);
  });

  it("form kökte değil, /form girişinde", () => {
    for (const k of ["Form", "FormField", "FormItem", "FormControl", "useForm", "zodResolver"]) {
      expect((form as Record<string, unknown>)[k]).toBeDefined();
      expect(k in root).toBe(false);
    }
  });

  it.each(entryNames)("%s package.json exports + typesVersions'ta tanımlı", (name) => {
    expect(pkg.exports[`./${name}`]).toEqual({
      types: `./dist/entries/${name}.d.ts`,
      import: `./dist/entries/${name}.js`,
      default: `./dist/entries/${name}.js`,
    });
    expect(pkg.typesVersions["*"][name]).toEqual([`./dist/entries/${name}.d.ts`]);
  });
});
