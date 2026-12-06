import { render, screen } from "@testing-library/react";
import { Search } from "lucide-react";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { ar } from "../src/locales/ar";
import { de } from "../src/locales/de";
import { pl } from "../src/locales/pl";
import { ptBR } from "../src/locales/pt-BR";
import { es } from "../src/locales/es";
import { fr } from "../src/locales/fr";
import { it as itMessages } from "../src/locales/it";
import { nl } from "../src/locales/nl";
import { pt } from "../src/locales/pt";
import {
  CursorPagination,
  DataTable,
  DsLocaleProvider,
  Icon,
  IconProvider,
  PasswordInput,
  StateView,
  Tag,
  dsMessagesEn,
  dsMessagesTr,
  mergeMessages,
  useDsMessages,
} from "../src";

describe("Icon", () => {
  it("varsayılan dekoratiftir: aria-hidden, rol yok, token boyutu", () => {
    const { container } = render(<Icon as={Search} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg).not.toHaveAttribute("role");
    expect(svg.getAttribute("class")).toContain("size-icon-sm");
  });

  it("label verilince role=img + aria-label olur", () => {
    render(<Icon as={Search} label="Ara" size="lg" tone="primary" />);
    const img = screen.getByRole("img", { name: "Ara" });
    expect(img).not.toHaveAttribute("aria-hidden");
    expect(img.getAttribute("class")).toContain("size-icon-lg");
    expect(img.getAttribute("class")).toContain("text-primary");
  });

  it("name varsayılan lucide haritasından çözülür; bilinmeyen ad hiçbir şey çizmez", () => {
    const { container } = render(
      <>
        <Icon name="close" label="Kapat" />
        <Icon name="yok-boyle-ikon" />
      </>,
    );
    expect(screen.getByRole("img", { name: "Kapat" })).toBeInTheDocument();
    expect(container.querySelectorAll("svg")).toHaveLength(1);
  });

  it("IconProvider ikon setini değiştirir", () => {
    const Custom = (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="ozel" {...props} />;
    render(
      <IconProvider icons={{ close: Custom }}>
        <Icon name="close" />
        <Icon name="check" label="Tamam" />
      </IconProvider>,
    );
    expect(screen.getByTestId("ozel")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("img", { name: "Tamam" })).toBeInTheDocument();
  });
});

describe("DsLocaleProvider", () => {
  it("sağlayıcı yokken Türkçe sözlük döner (bugünkü metinler)", () => {
    let seen: unknown;
    function Probe() {
      seen = useDsMessages();
      return null;
    }
    render(<Probe />);
    expect(seen).toBe(dsMessagesTr);
    render(<Tag label="React" onRemove={() => {}} />);
    expect(screen.getByRole("button", { name: "Kaldır" })).toBeInTheDocument();
  });

  it("en: birden çok bileşenin varsayılan metinlerini İngilizce yapar", () => {
    render(
      <DsLocaleProvider locale="en">
        <PasswordInput aria-label="Parola" />
        <CursorPagination onPrevious={() => {}} onNext={() => {}} />
        <DataTable columns={[{ key: "a", header: "A" }]} data={[]} rowKey={() => "x"} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Show password" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Cursor pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeInTheDocument();
    expect(screen.getByText("No records found")).toBeInTheDocument();
  });

  it("en: StateView preset metinleri ve aksiyonları çevrilir; ref Icon'a iletilir", () => {
    const ref = React.createRef<SVGSVGElement>();
    render(
      <DsLocaleProvider locale="en">
        <StateView preset="404" />
        <Icon as={Search} ref={ref} />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("Page not found")).toBeInTheDocument();
    expect(screen.getByText("Error 404")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go back" })).toBeInTheDocument();
    expect(ref.current).toBeInstanceOf(SVGSVGElement);
  });

  it("messages kısmi override'ı sözlüğün üstüne birleşir", () => {
    render(
      <DsLocaleProvider locale="en" messages={{ tag: { remove: "Sil" } }}>
        <Tag label="A" onRemove={() => {}} />
        <PasswordInput aria-label="P" />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Sil" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show password" })).toBeInTheDocument();
  });

  it("açık prop sözlükten önce gelir", () => {
    render(
      <DsLocaleProvider locale="en">
        <Tag label="A" onRemove={() => {}} removeLabel="A etiketini kaldır" />
        <PasswordInput aria-label="P" showLabel="Parolayı göster" />
        <CursorPagination onPrevious={() => {}} onNext={() => {}} pageSize={10} pageSizeLabel="Satır" />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "A etiketini kaldır" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Parolayı göster" })).toBeInTheDocument();
    expect(screen.getByText("Satır")).toBeInTheDocument();
  });

  // 0.4.2: 11 dilin tamamı (tr/en gömülü + ayrı giriş noktalı de/fr/es/it/pt/pt-BR/nl/pl/ar) aynı şekilde.
  const shape = (o: object): unknown =>
    Object.fromEntries(
      Object.entries(o)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, v && typeof v === "object" ? shape(v) : typeof v]),
    );
  it.each(Object.entries({ en: dsMessagesEn, de, fr, es, it: itMessages, pt, "pt-BR": ptBR, nl, pl, ar }))(
    "%s sözlüğü tr ile aynı anahtar şekline sahip",
    (_code, dict) => {
      expect(shape(dict)).toEqual(shape(dsMessagesTr));
    },
  );

  it("mergeMessages fonksiyonları yaprak sayar", () => {
    const merged = mergeMessages(dsMessagesTr, { carousel: { goTo: (n: number) => `#${n}` } });
    expect(merged.carousel.goTo(2)).toBe("#2");
    expect(merged.carousel.label).toBe("Karusel");
    expect(dsMessagesTr.carousel.goTo(2)).toBe("2. konuma git");
  });
});
