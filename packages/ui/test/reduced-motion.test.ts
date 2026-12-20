// @vitest-environment node
/**
 * Azaltılmış hareket kuralı Tailwind v3 preset'iyle de gelir. Önceden yalnız `styles.css`'teydi: kendi
 * Tailwind'ini derleyen uygulamada Button, Dialog, Switch, menüler `prefers-reduced-motion`'ı yok sayıyordu.
 * Kuralın tek metni yoktur (styles.css'i globals.css üretir); ikisinin aynı kaldığı burada denetlenir.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import postcss, { type AtRule, type Root } from "postcss";
import tailwindcss, { type Config } from "tailwindcss";
import { describe, expect, it } from "vitest";

const QUERY = "(prefers-reduced-motion: reduce)";

/** Sorgudaki kurallar: seçici → bildirimler. `motion-reduce:` utility'leri hariç. */
function reducedMotion(root: Root): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  root.walkAtRules("media", (media: AtRule) => {
    if (media.params !== QUERY) return;
    media.walkRules((rule) => {
      if (rule.selector.includes("motion-reduce")) return;
      const declarations: string[] = [];
      rule.walkDecls((d) => void declarations.push(`${d.prop}: ${d.value}${d.important ? " !important" : ""}`));
      out[rule.selector.replace(/\s+/g, " ")] = declarations;
    });
  });
  return out;
}

async function consumerCss(): Promise<Root> {
  const { dsUiPreset } = (await import(
    /* @vite-ignore */ pathToFileURL(resolve(__dirname, "../tailwind-preset.js")).href
  )) as { dsUiPreset: Partial<Config> };
  const config: Config = { presets: [dsUiPreset], content: [{ raw: '<a class="transition-colors duration-200">' }] };
  const result = await postcss([tailwindcss(config)]).process("@tailwind base;\n@tailwind utilities;", { from: undefined });
  return result.root as Root;
}

describe("prefers-reduced-motion, Tailwind v3 preset'i", () => {
  it("geçiş ve animasyonlar kapanır; durum bildiren .animate-spin muaf", async () => {
    const rules = reducedMotion(await consumerCss());
    const all = Object.entries(rules).find(([selector]) => selector.includes("*:not(.animate-spin)"));
    expect(all, "genel kural").toBeDefined();
    expect(all![1]).toEqual(expect.arrayContaining(["transition-duration: 0.01ms !important", "animation-duration: 0.01ms !important"]));
  });

  it("styles.css'in kuralıyla aynı", async () => {
    const globals = postcss.parse(readFileSync(resolve(__dirname, "../src/styles/globals.css"), "utf8"));
    const expected = reducedMotion(globals);
    expect(Object.keys(expected)).toHaveLength(2);
    expect(reducedMotion(await consumerCss())).toEqual(expected);
  });

  it("tercihi olmayan kullanıcı için kural eklenmez", async () => {
    const outside: string[] = [];
    (await consumerCss()).walkDecls((d) => {
      if (!d.value.includes("0.01ms")) return;
      const media = d.parent?.parent as AtRule | undefined;
      if (media?.type !== "atrule" || media.params !== QUERY) outside.push(d.toString());
    });
    expect(outside).toEqual([]);
  });
});
