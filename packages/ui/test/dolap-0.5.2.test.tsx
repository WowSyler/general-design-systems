/**
 * 0.5.2 — Dolap entegrasyonu geri bildirimi (web):
 *  1. Sözlükler ad alanı başına (`lib/dict/*`); sağlayıcı/bileşen tüm tr+en'i çekmez.
 *  2. `dsUiContentFor` — yalnız kullanılan modüllerin content dosyaları.
 *  3. CardDescription `as` (p | div); CardTitle varsayılanı `div` kalır.
 *  4. Dialog/AlertDialog/Sheet footer'ı `gap-2` (mobil sütunda da aralık, RTL güvenli).
 *  5. zh / ja; Intl biçimlendirmesi sözlük düşse de istenen dilde.
 *  6. Ağaç sallama: üst seviye forwardRef/displayName saf işaretli (scripts/pure-annotate.ts).
 *
 * dist + esbuild metafile ölçümleri ve `dsUiContentFor`: test/tree-shaking.test.ts (node ortamı).
 */
import { render, screen } from "@testing-library/react";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import * as React from "react";
import { describe, expect, it } from "vitest";

import { pureAnnotate } from "../scripts/pure-annotate";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogTitle,
  Card,
  CardDescription,
  CardTitle,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DS_LOCALES,
  DsLocaleProvider,
  MonthYearPicker,
  QuotaBadge,
  resolveDsIntlLocale,
  resolveDsLocale,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetTitle,
  useDsIntlLocale,
  useDsLocale,
  useDsMessages,
  dsMessagesEn,
  dsMessagesTr,
} from "../src";
import { dialogMessages } from "../src/lib/dict/dialog";
import { useDsMessagesFor } from "../src/lib/i18n-core";
import { plural } from "../src/lib/locale";
import { ja } from "../src/locales/ja";
import { zh } from "../src/locales/zh";

const ROOT = resolve(__dirname, "..");
const SRC = resolve(ROOT, "src");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("1 · ad alanı sözlükleri", () => {
  it("bileşenler tam sözlüğü (useDsMessages / lib/messages değerleri) import etmez", () => {
    const offenders = walk(resolve(SRC, "components"))
      .filter((f) => /\.tsx?$/.test(f))
      .filter((f) => {
        const text = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
        return (
          /from\s+["']@\/lib\/i18n["']/.test(text) ||
          /import\s+\{[^}]*\}\s+from\s+["']@\/lib\/messages["']/.test(text.replace(/import type[^;]*;/g, ""))
        );
      })
      .map((f) => relative(SRC, f));
    expect(offenders).toEqual([]);
  });

  it("i18n-core ve merge-messages sözlük modülü import etmez (yalnız tip)", () => {
    for (const file of ["lib/i18n-core.tsx", "lib/merge-messages.ts", "lib/locale.ts"]) {
      const text = readFileSync(resolve(SRC, file), "utf8");
      expect(text, file).not.toMatch(/^import\s+(?!type)[^;]*from\s+["']\.\/(messages|dict\/)/m);
    }
  });

  it("birleştirilmiş tr/en ad alanı modülleriyle birebir", () => {
    expect(dsMessagesTr.dialog).toBe(dialogMessages.tr);
    expect(dsMessagesEn.dialog).toBe(dialogMessages.en);
    expect(Object.keys(dsMessagesTr)).toEqual(Object.keys(dsMessagesEn));
    const dictFiles = readdirSync(resolve(SRC, "lib/dict")).map((f) => f.replace(/\.ts$/, ""));
    expect(dictFiles.sort()).toEqual(Object.keys(dsMessagesTr).sort());
  });

  function Probe() {
    const m = useDsMessagesFor({ dialog: dialogMessages });
    const full = useDsMessages();
    return <span data-testid="p">{`${m.dialog.close}|${full.dialog.close}|${full.spinner.label}`}</span>;
  }

  it("sağlayıcısız tr; locale=en otomatik; messages override ad alanına uygulanır", () => {
    const { unmount } = render(<Probe />);
    expect(screen.getByTestId("p")).toHaveTextContent("Kapat|Kapat|Yükleniyor");
    unmount();
    const r2 = render(
      <DsLocaleProvider locale="en">
        <Probe />
      </DsLocaleProvider>,
    );
    expect(screen.getByTestId("p")).toHaveTextContent("Close|Close|Loading");
    r2.unmount();
    render(
      <DsLocaleProvider locale="en" messages={{ dialog: { close: "Dismiss" } }}>
        <Probe />
      </DsLocaleProvider>,
    );
    expect(screen.getByTestId("p")).toHaveTextContent("Dismiss|Dismiss|Loading");
  });

  it("Dialog kapatma düğmesi etkin dilde", () => {
    render(
      <DsLocaleProvider locale="en">
        <Dialog open>
          <DialogContent>
            <DialogTitle>T</DialogTitle>
          </DialogContent>
        </Dialog>
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });
});

describe("6 · pureAnnotate dönüşümü", () => {
  it("forwardRef + displayName → saf Object.assign; satır sayısı korunur", () => {
    const src = [
      'import * as React from "react";',
      'import * as P from "@radix-ui/react-x";',
      "const A = React.forwardRef((p, ref) => null);",
      'A.displayName = "A";',
      "const B = React.forwardRef((p, ref) => null);",
      "B.displayName = P.Item.displayName;",
      "const v = cva(\"x\");",
      "function F() { return null; }",
      'F.displayName = "F";',
      "export { A, B, v, F };",
    ].join("\n");
    const out = pureAnnotate(src);
    expect(out.folded).toBe(2);
    expect(out.skipped).toBe(1); // fonksiyon bildirimi olduğu gibi
    expect(out.code.split("\n")).toHaveLength(src.split("\n").length);
    expect(out.code).toContain('const A = /* @__PURE__ */ Object.assign(/* @__PURE__ */ React.forwardRef((p, ref) => null), { displayName: "A" });');
    expect(out.code).toContain("{ displayName: /* @__PURE__ */ (() => P.Item.displayName)() }");
    expect(out.code).toContain('const v = /* @__PURE__ */ cva("x");');
    expect(out.code).toContain('F.displayName = "F";');
    expect(out.code).not.toMatch(/^A\.displayName/m);
  });

  it("sonra bildirilen değişkene dayanan atama katlanmaz (TDZ güvenliği)", () => {
    const src = ["const A = React.forwardRef(() => null);", "const N = \"x\";", "A.displayName = N;"].join("\n");
    const out = pureAnnotate(src);
    expect(out.folded).toBe(0);
    expect(out.skipped).toBe(1);
    expect(out.code).toContain("A.displayName = N;");
  });
});

describe("3 · Card başlık/açıklama öğesi", () => {
  it("CardTitle varsayılanı div; CardDescription as=p | div", () => {
    render(
      <Card>
        <CardTitle data-testid="t">Başlık</CardTitle>
        <CardDescription data-testid="d">Açıklama</CardDescription>
        <CardDescription as="p" data-testid="p">Paragraf</CardDescription>
      </Card>,
    );
    expect(screen.getByTestId("t").tagName).toBe("DIV");
    expect(screen.getByTestId("d").tagName).toBe("DIV");
    expect(screen.getByTestId("p").tagName).toBe("P");
    expect(screen.getByTestId("p")).toHaveClass("text-sm", "text-muted-foreground");
  });
});

describe("4 · footer aralığı gap-2", () => {
  it("Dialog / AlertDialog / Sheet footer'ı gap-2, space-x yok", () => {
    render(
      <>
        <Dialog open>
          <DialogContent>
            <DialogTitle>D</DialogTitle>
            <DialogFooter data-testid="df" />
          </DialogContent>
        </Dialog>
        <AlertDialog open>
          <AlertDialogContent>
            <AlertDialogTitle>A</AlertDialogTitle>
            <AlertDialogFooter data-testid="af" />
          </AlertDialogContent>
        </AlertDialog>
        <Sheet open>
          <SheetContent>
            <SheetTitle>S</SheetTitle>
            <SheetFooter data-testid="sf" />
          </SheetContent>
        </Sheet>
      </>,
    );
    for (const id of ["df", "af", "sf"]) {
      const el = screen.getByTestId(id);
      expect(el).toHaveClass("flex", "flex-col-reverse", "gap-2", "sm:flex-row", "sm:justify-end");
      expect(el.className).not.toMatch(/space-x/);
    }
  });
});

describe("5 · zh / ja ve Intl dili", () => {
  it("13 dil; zh*/ja* çözülür; sözlükler çevrilmiş", () => {
    expect(DS_LOCALES).toHaveLength(13);
    expect(resolveDsLocale("zh-Hans-CN")).toBe("zh");
    expect(resolveDsLocale("zh_TW")).toBe("zh");
    expect(resolveDsLocale("ja-JP")).toBe("ja");
    expect(zh.dialog.close).not.toBe(dsMessagesEn.dialog.close);
    expect(ja.dialog.close).not.toBe(dsMessagesEn.dialog.close);
    expect(zh.monthYearPicker.months).toHaveLength(12);
    expect(ja.monthYearPicker.months).toHaveLength(12);
    expect(plural("zh", 1, { one: "a", other: "b" })).toBe("b");
  });

  it("Intl etiketi istenen dil", () => {
    expect(resolveDsIntlLocale(undefined)).toBe("tr-TR");
    expect(resolveDsIntlLocale("zh")).toBe("zh-CN");
    expect(resolveDsIntlLocale("zh-TW")).toBe("zh-TW");
    expect(resolveDsIntlLocale("ja")).toBe("ja-JP");
    expect(resolveDsIntlLocale("ko")).toBe("ko");
    expect(resolveDsIntlLocale("de_AT")).toBe("de-AT");
    expect(resolveDsIntlLocale("pt")).toBe("pt-PT");
    expect(resolveDsIntlLocale("!!")).toBe("en-US");
  });

  function Probe() {
    return <span data-testid="probe">{`${useDsLocale()}|${useDsIntlLocale()}`}</span>;
  }

  it("desteklenmeyen dil: metin en, sayı biçimi kendi dilinde (fa rakamları)", () => {
    render(
      <DsLocaleProvider locale="fa-IR">
        <Probe />
        <QuotaBadge used={1234} limit={5000} data-testid="q" />
      </DsLocaleProvider>,
    );
    expect(screen.getByTestId("probe")).toHaveTextContent("en|fa-IR");
    const expected = (1234).toLocaleString("fa-IR", { maximumFractionDigits: 0 });
    expect(expected).not.toBe("1,234");
    expect(screen.getByTestId("q").textContent).toContain(expected);
  });

  it("MonthYearPicker: sözlük en'e düşünce ay adları Intl'den istenen dilde; yerleşik dillerde sözlükten", () => {
    const value = { year: 2026, month: 0 };
    const koJan = new Intl.DateTimeFormat("ko", { month: "long" }).format(new Date(2024, 0, 1));
    const { unmount } = render(
      <DsLocaleProvider locale="ko">
        <MonthYearPicker value={value} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button")).toHaveTextContent(koJan);
    unmount();
    const r2 = render(
      <DsLocaleProvider locale="en">
        <MonthYearPicker value={value} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button")).toHaveTextContent("January");
    r2.unmount();
    const r3 = render(<MonthYearPicker value={value} />);
    expect(screen.getByRole("button")).toHaveTextContent("Ocak");
    r3.unmount();
    // Tüketicinin verdiği ay adları korunur
    const custom = ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11", "M12"];
    render(
      <DsLocaleProvider locale="ko" messages={{ monthYearPicker: { months: custom, monthsShort: custom } }}>
        <MonthYearPicker value={value} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button")).toHaveTextContent("M1");
  });

  it("zh sözlüğü + zh-TW Intl", () => {
    render(
      <DsLocaleProvider locale="zh-TW" messages={zh}>
        <Probe />
      </DsLocaleProvider>,
    );
    expect(screen.getByTestId("probe")).toHaveTextContent("zh|zh-TW");
  });
});
