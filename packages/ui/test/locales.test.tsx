/**
 * 0.4.2 — dil sözlükleri ayrı giriş noktası (paket boyutu).
 *
 * - Gömülü yalnız `tr` (varsayılan) ve `en` (geriye uyum); de/fr/es/it/pt/nl
 *   `@wowsyler/ds-ui/locales/<dil>` alt girişinden import edilir ve `messages` ile verilir.
 * - Kök barrel ve `lib/messages` dil dosyalarını import ETMEZ (tree-shaking'e güvenilmez).
 * - Her dil package.json `exports` / `typesVersions` alanında tanımlıdır.
 */
import { render, screen } from "@testing-library/react";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { describe, expect, it } from "vitest";

import * as root from "../src";
import { DS_LOCALES, DsLocaleProvider, isRtlLocale, plural, resolveDsLocale, useDsLocale, useDsMessages } from "../src";
import { intlLocale } from "../src/lib/locale";
import { de } from "../src/locales/de";
import { fr } from "../src/locales/fr";

const SRC = resolve(__dirname, "../src");
const LOCALES = ["de", "fr", "es", "it", "pt", "pt-BR", "nl", "pl", "ar", "zh", "ja"];
const pkg = JSON.parse(readFileSync(resolve(__dirname, "../package.json"), "utf8")) as {
  exports: Record<string, { types: string; import: string }>;
  typesVersions: { "*": Record<string, string[]> };
};

describe("dil giriş noktaları", () => {
  it("src/locales yalnızca 11 ek dili içerir", () => {
    expect(readdirSync(resolve(SRC, "locales")).map((f) => f.replace(/\.ts$/, "")).sort()).toEqual([...LOCALES].sort());
  });

  it.each(LOCALES)("%s package.json exports + typesVersions'ta", (code) => {
    expect(pkg.exports[`./locales/${code}`]).toEqual({
      types: `./dist/locales/${code}.d.ts`,
      import: `./dist/locales/${code}.js`,
      default: `./dist/locales/${code}.js`,
    });
    expect(pkg.typesVersions["*"][`locales/${code}`]).toEqual([`./dist/locales/${code}.d.ts`]);
  });

  it("kök barrel ve lib/messages dil dosyalarını import etmez", () => {
    for (const file of ["index.ts", "lib/messages.ts", "lib/i18n.tsx", "lib/i18n-core.tsx", "lib/locale.ts"]) {
      const text = readFileSync(resolve(SRC, file), "utf8");
      expect(text).not.toMatch(/from\s+["'][^"']*locales\//);
    }
    expect(Object.keys(root).filter((k) => /^dsMessages(De|Fr|Es|It|Pt|Nl)$/.test(k))).toEqual([]);
  });

  it("dil dosyaları yalnız tip + plural import eder (döngüsel çalışma zamanı bağımlılığı yok)", () => {
    for (const code of LOCALES) {
      const imports = [...readFileSync(resolve(SRC, `locales/${code}.ts`), "utf8").matchAll(/^import .*$/gm)].map((m) => m[0]);
      expect(imports).toEqual([
        'import type { DsMessages } from "../lib/messages";',
        'import { plural } from "../lib/locale";',
      ]);
    }
  });
});

describe("DsLocaleProvider dil çözümleme", () => {
  function Probe() {
    const m = useDsMessages();
    return <span data-testid="probe">{`${useDsLocale()}|${m.spinner.label}`}</span>;
  }

  it("messages ile verilen dil sözlüğü uygulanır; locale Intl için korunur", () => {
    render(
      <DsLocaleProvider locale="de" messages={de}>
        <Probe />
      </DsLocaleProvider>,
    );
    expect(screen.getByTestId("probe")).toHaveTextContent(`de|${de.spinner.label}`);
  });

  it("sözlüğü verilmeyen dil ve bilinmeyen kod en'e düşer; bölgeli kod çözülür", () => {
    render(
      <>
        <DsLocaleProvider locale="fr-CA">
          <Probe />
        </DsLocaleProvider>
        <DsLocaleProvider locale="ko">
          <Probe />
        </DsLocaleProvider>
      </>,
    );
    const [a, b] = screen.getAllByTestId("probe");
    expect(a).toHaveTextContent("fr|Loading");
    expect(b).toHaveTextContent("en|Loading");
  });

  it("yardımcılar", () => {
    expect(DS_LOCALES).toHaveLength(13);
    expect(resolveDsLocale("pt-BR")).toBe("pt-BR");
    expect(resolveDsLocale("pt-PT")).toBe("pt");
    expect(resolveDsLocale("ar-SA")).toBe("ar");
    expect(isRtlLocale("ar-EG")).toBe(true);
    expect(isRtlLocale("de")).toBe(false);
    // ar ve pl çoğul kategorileri
    const f = { zero: "0", one: "1", two: "2", few: "few", many: "many", other: "other" };
    expect([0, 1, 2, 3, 11, 100].map((n) => plural("ar", n, f))).toEqual(["0", "1", "2", "few", "many", "other"]);
    expect([1, 2, 5, 22, 25].map((n) => plural("pl", n, f))).toEqual(["1", "few", "many", "few", "many"]);
    expect(resolveDsLocale("NL-be")).toBe("nl");
    expect(intlLocale("pt")).toBe("pt-PT");
    expect(plural("fr", 0, { one: "a", other: "b" })).toBe("a");
    expect(fr.spinner.label).not.toBe("Loading");
    // Önceden biçimlenmiş sayı metni: yalnız rakam → sayı; gruplu/kısaltılmış → çoğul
    expect(plural("de", "1", { one: "a", other: "b" })).toBe("a");
    expect(plural("de", "1.234", { one: "a", other: "b" })).toBe("b");
    expect(plural("de", "9+", { one: "a", other: "b" })).toBe("b");
    expect(de.sellerProfileHeader.ratingCount("1")).toBe("1 Bewertung");
  });
});
