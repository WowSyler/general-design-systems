/**
 * RSC sınırı koruyucusu — React hook'u çağıran her kaynak modül "use client"
 * yönergesiyle başlamalı.
 *
 * Neden: Next.js App Router'da yönergesiz bir modül server component olarak
 * çalışır; içinde `useDsMessages()` / `useState()` / `useControllableState()` …
 * çağrısı prerender'da "Attempted to call useX() from the server" hatası verir.
 * tsup'ın otomatik algılaması (tsup.config.ts CLIENT_SIGNALS) yalnızca React'in
 * yerleşik hook'larını tanır; özel hook'lar (useDsMessages, useControllableState…)
 * için yönerge KAYNAKTA açıkça yazılır ve bu test bunu zorunlu kılar.
 *
 * Ek olarak paket derlenmişse (dist/ mevcutsa) kaynakta yönergesi olan her
 * modülün dist çıktısının da "use client" ile başladığı doğrulanır.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = resolve(__dirname, "../src");
const DIST = resolve(__dirname, "../dist");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return [full];
  });
}

const isSourceModule = (p: string) =>
  /\.(ts|tsx)$/.test(p) && !/\.d\.ts$/.test(p) && !/\.(test|spec|stories)\.tsx?$/.test(p);

/** Dosya başında (yorumlardan sonra) "use client" yönergesi */
const HAS_DIRECTIVE = /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*["']use client["']/;

/** Yorumları çıkarır — JSDoc içindeki `useX()` örnekleri sayılmasın */
const stripComments = (s: string) =>
  s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");

/**
 * Hook ÇAĞRISI: `useX(`, `React.useX(`, `useX<T>(`. Tanım (`function useX(`)
 * çağrı sayılmaz — ama tanımlayan modül de içeride hook çağırıyorsa yakalanır.
 */
const HOOK_CALL = /(?<!function\s+)\b(?:React\.)?use[A-Z]\w*\s*(?:<[^()]*?>)?\s*\(/;

const sources = walk(SRC)
  .filter(isSourceModule)
  .map((file) => ({
    file,
    rel: relative(SRC, file).split(sep).join("/"),
    text: readFileSync(file, "utf8"),
  }));

describe('"use client" yönergesi (RSC sınırı)', () => {
  it("taranacak kaynak bulunur", () => {
    expect(sources.length).toBeGreaterThan(100);
  });

  it("hook çağıran her modül \"use client\" ile başlar", () => {
    const missing = sources
      .filter(({ text }) => !HAS_DIRECTIVE.test(text))
      .filter(({ text }) => HOOK_CALL.test(stripComments(text)))
      .map(({ rel, text }) => `${rel} (${stripComments(text).match(HOOK_CALL)?.[0]})`);
    expect(missing).toEqual([]);
  });

  it("dedektör hook çağrısını yakalar, tanımı ve yorumu yok sayar", () => {
    expect(HOOK_CALL.test(stripComments("const m = useDsMessages();"))).toBe(true);
    expect(HOOK_CALL.test(stripComments("const [v] = React.useState<number>(0);"))).toBe(true);
    expect(HOOK_CALL.test(stripComments("useControllableState<string | undefined>({})"))).toBe(true);
    expect(HOOK_CALL.test(stripComments("export function useThing(a: number) { return a; }"))).toBe(false);
    expect(HOOK_CALL.test(stripComments("/** `useDsMessages()` ile */\nconst a = 1;"))).toBe(false);
  });

  it.skipIf(!existsSync(DIST))("dist çıktısı kaynaktaki \"use client\" yönergesini korur", () => {
    const lost = sources
      .filter(({ text }) => HAS_DIRECTIVE.test(text))
      .map(({ rel }) => rel.replace(/\.tsx?$/, ".js"))
      .filter((rel) => existsSync(join(DIST, rel)))
      .filter((rel) => !/^["']use client["']/.test(readFileSync(join(DIST, rel), "utf8")));
    expect(lost).toEqual([]);
  });
});
