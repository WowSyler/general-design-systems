/**
 * 0.5.3 — styles.layered.css iki katman (@layer ds + @layer ds-variants) ve tailwind-merge birleştirmesi.
 *
 * Katman sırasının tarayıcıdaki etkisi (Tailwind v4 tüketicisi, Sidebar `hidden md:block`, tüketicinin kendi
 * `flex-col lg:flex-row` öğeleri) jsdom'da ölçülemez (`@layer` kaskadı yok): `pnpm smoke:consumer` (v4 tüketicisi,
 * Chromium) doğrular. Burada bölme kuralı ve tüketici `className`'inin DS sınıfını gerçekten sildiği denetlenir —
 * katmanlı modda tüketicinin `className` ile verdiği sınıfın kazanması buna dayanır.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

import {
  LAYER_ORDER,
  LEGACY_LAYER_ORDER,
  buildLayeredCss,
  isVariantClass,
  isVariantSelector,
} from "../scripts/layered-css.mjs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sidebar, SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

describe("styles.layered.css bölme kuralı", () => {
  it("varyantı köşeli parantez dışındaki ':' ile tanır", () => {
    expect(isVariantClass("md:block")).toBe(true);
    expect(isVariantClass("hover:bg-accent")).toBe(true);
    expect(isVariantClass("data-[state=open]:animate-in")).toBe(true);
    expect(isVariantClass("[&>button]:hidden")).toBe(true);
    expect(isVariantClass("lg:[grid-template-columns:var(--x)]")).toBe(true);
    expect(isVariantClass("[mask-type:luminance]")).toBe(false);
    expect(isVariantClass("w-[calc(100%-1rem)]")).toBe(false);
    expect(isVariantClass("hidden")).toBe(false);
  });

  it("seçicideki kaçışları çözer; grup/peer işaretleri varyant sayılmaz", () => {
    expect(isVariantSelector(".md\\:block")).toBe(true);
    expect(isVariantSelector(".group:hover .group-hover\\:opacity-100")).toBe(true);
    expect(isVariantSelector(".peer:checked~.peer-checked\\:bg-primary")).toBe(true);
    expect(isVariantSelector(".\\[\\&\\>button\\]\\:hidden>button")).toBe(true);
    expect(isVariantSelector(".\\32xl\\:block")).toBe(true);
    expect(isVariantSelector(".\\[mask-type\\:luminance\\]")).toBe(false);
    expect(isVariantSelector(".theme-dolap.dark")).toBe(false);
    expect(isVariantSelector("*,:after,:before")).toBe(false);
    expect(isVariantSelector(".hidden")).toBe(false);
  });

  it("kaynak sırasını korur, @media'yı böler, @keyframes'i ds'te bırakır", () => {
    const { css } = buildLayeredCss(
      ".hidden{display:none}.flex{display:flex}@keyframes spin{to{transform:rotate(1turn)}}" +
        ".hover\\:bg-accent:hover{color:red}@media (min-width:768px){.md\\:w-64{width:16rem}.md\\:block{display:block}}",
    );
    expect(css.indexOf(LAYER_ORDER)).toBeGreaterThan(0);
    const [ds, variants] = css.split("@layer ds-variants {");
    expect(ds).toContain(".hidden{display:none}.flex{display:flex}@keyframes spin");
    expect(ds).not.toContain("md\\:");
    expect(variants).toContain(".hover\\:bg-accent:hover{color:red}@media (min-width:768px){.md\\:w-64{width:16rem}.md\\:block{display:block}}");
    expect(variants).not.toContain(".hidden");
  });

  it("eski (0.5.2) sıra satırı ds-variants'ı utilities'in altına koyar", () => {
    const order = (line: string) => line.replace(/^@layer |;$/g, "").split(", ");
    const legacy = order(LEGACY_LAYER_ORDER);
    expect(legacy.indexOf("ds-variants")).toBeLessThan(legacy.indexOf("utilities"));
    const current = order(LAYER_ORDER);
    expect(current.indexOf("ds")).toBeLessThan(current.indexOf("utilities"));
    expect(current.indexOf("ds-variants")).toBeGreaterThan(current.indexOf("utilities"));
  });

  const layeredPath = resolve(__dirname, "../dist/styles.layered.css");
  it.skipIf(!existsSync(layeredPath))("dist/styles.layered.css: ds'te varyant yok, ds-variants'ta varyantsız kural yok", () => {
    const root = postcss.parse(readFileSync(layeredPath, "utf8"));
    const layers = root.nodes.filter((n): n is postcss.AtRule => n.type === "atrule" && n.name === "layer" && !!n.nodes);
    expect(layers.map((l) => l.params)).toEqual(["ds", "ds-variants"]);
    const selectors = (layer: postcss.AtRule) => {
      const out: string[] = [];
      layer.walkRules((r) => {
        if (r.parent?.type === "atrule" && /keyframes/.test((r.parent as postcss.AtRule).name)) return;
        out.push(...r.selectors);
      });
      return out;
    };
    const ds = selectors(layers[0]!);
    const variants = selectors(layers[1]!);
    expect(ds.filter(isVariantSelector)).toEqual([]);
    expect(variants.filter((s) => !isVariantSelector(s))).toEqual([]);
    // Sidebar'ın çifti: .hidden ds'te, .md\:block ds-variants'ta
    expect(ds).toContain(".hidden");
    expect(variants).toContain(".md\\:block");
    expect(ds.length + variants.length).toBeGreaterThan(2000);
  });
});

describe("katmanlı modda tüketici className'i: tailwind-merge DS sınıfını siler", () => {
  const classesOf = (el: Element | null) => (el?.getAttribute("class") ?? "").split(/\s+/);

  it("Button: renk, yükseklik, dolgu, yarıçap", () => {
    const { getByRole } = render(<Button className="bg-destructive h-12 px-8 rounded-full">Sil</Button>);
    const c = classesOf(getByRole("button"));
    expect(c).toEqual(expect.arrayContaining(["bg-destructive", "h-12", "px-8", "rounded-full", "bg-sheen"]));
    for (const gone of ["bg-primary", "h-9", "px-4", "rounded-md"]) expect(c).not.toContain(gone);
  });

  it("Button: aynı varyantlı sınıf DS'inkini siler (hover:)", () => {
    const { getByRole } = render(
      <Button variant="outline" className="hover:bg-destructive">
        Sil
      </Button>,
    );
    const c = classesOf(getByRole("button"));
    expect(c).toContain("hover:bg-destructive");
    expect(c).not.toContain("hover:bg-accent");
  });

  it("Card: yarıçap, gölge, kenarlık rengi, arka plan", () => {
    const { container } = render(<Card className="rounded-none shadow-none border-primary bg-muted" />);
    const c = classesOf(container.firstElementChild);
    expect(c).toEqual(expect.arrayContaining(["rounded-none", "shadow-none", "border-primary", "bg-muted", "border"]));
    for (const gone of ["rounded-xl", "shadow", "bg-card"]) expect(c).not.toContain(gone);
  });

  it("Sidebar: panel genişliği ve aynı kırılımdaki görünürlük; SidebarProvider / SidebarInset", () => {
    const { container } = render(
      <SidebarProvider className="min-h-0">
        <Sidebar className="w-72 md:hidden" />
        <SidebarInset className="bg-muted flex-row" />
      </SidebarProvider>,
    );
    const provider = classesOf(container.firstElementChild);
    expect(provider).toContain("min-h-0");
    expect(provider).not.toContain("min-h-svh");
    const panel = classesOf(container.querySelector("[data-sidebar='sidebar']")?.parentElement ?? null);
    expect(panel).toEqual(expect.arrayContaining(["w-72", "md:hidden", "hidden"]));
    expect(panel).not.toContain("w-[--sidebar-width]");
    expect(panel).not.toContain("md:flex");
    const inset = classesOf(container.querySelector("main"));
    expect(inset).toEqual(expect.arrayContaining(["bg-muted", "flex-row"]));
    expect(inset).not.toContain("bg-background");
    expect(inset).not.toContain("flex-col");
  });

  it("farklı kırılımdaki sınıf birleşmez (belgelenen kalıntı: lg:hidden + DS md:flex ikisi de kalır)", () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar className="lg:hidden" />
      </SidebarProvider>,
    );
    const panel = classesOf(container.querySelector("[data-sidebar='sidebar']")?.parentElement ?? null);
    expect(panel).toEqual(expect.arrayContaining(["md:flex", "lg:hidden"]));
  });
});
