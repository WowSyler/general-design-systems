import * as React from "react";
import { Text as RNText } from "react-native";
import { screen } from "@testing-library/react";

import { Icon, IconProvider } from "../src/components/Icon";
import { PasswordInput } from "../src/components/PasswordInput";
import { QuantityStepper } from "../src/components/QuantityStepper";
import { Spinner } from "../src/components/Spinner";
import { DsLocaleProvider, useDsMessages } from "../src/i18n/DsLocaleProvider";
import { en, tr } from "../src/i18n/messages";
import { ar } from "../src/locales/ar";
import { de } from "../src/locales/de";
import { pl } from "../src/locales/pl";
import { ptBR } from "../src/locales/pt-BR";
import { es } from "../src/locales/es";
import { fr } from "../src/locales/fr";
import { it as itMessages } from "../src/locales/it";
import { nl } from "../src/locales/nl";
import { pt } from "../src/locales/pt";

import { renderWithTheme } from "./utils";

const render = (name: string, o: { size: number; color: string }) =>
  name === "close" ? <RNText testID="glyph">{`${name}:${o.size}:${o.color}`}</RNText> : null;

describe("Icon (RN)", () => {
  it("sağlayıcı yoksa hiçbir şey çizmez", () => {
    renderWithTheme(<Icon name="close" testID="ikon" />);
    expect(screen.queryByTestId("ikon")).toBeNull();
  });

  it("render fonksiyonuna token boyutu ve tema rengi geçer; varsayılan dekoratif", () => {
    renderWithTheme(
      <IconProvider render={render}>
        <Icon name="close" size="lg" tone="primary" testID="ikon" />
      </IconProvider>,
    );
    const glyph = screen.getByTestId("glyph");
    expect(glyph.textContent).toMatch(/^close:24:#/);
    expect(screen.getByTestId("ikon")).toHaveAttribute("aria-hidden", "true");
  });

  it("label verilince role=img + aria-label; bilinmeyen ad çizilmez", () => {
    renderWithTheme(
      <IconProvider render={render}>
        <Icon name="close" size={18} label="Kapat" />
        <Icon name="bilinmeyen" testID="yok" />
      </IconProvider>,
    );
    expect(screen.getByRole("img", { name: "Kapat" })).toBeInTheDocument();
    expect(screen.getByTestId("glyph").textContent).toMatch(/^close:18:/);
    expect(screen.queryByTestId("yok")).toBeNull();
  });
});

describe("DsLocaleProvider (RN)", () => {
  it("sağlayıcı yokken Türkçe metinler (bugünkü davranış)", () => {
    let seen: unknown;
    function Probe() {
      seen = useDsMessages();
      return null;
    }
    renderWithTheme(
      <>
        <Probe />
        <QuantityStepper value={1} onValueChange={() => {}} />
      </>,
    );
    expect(seen).toBe(tr);
    expect(screen.getByRole("button", { name: "Artır" })).toBeInTheDocument();
  });

  it("en sözlüğü ve messages override'ı uygulanır; açık etiket önce gelir", () => {
    renderWithTheme(
      <DsLocaleProvider locale="en" messages={{ quantity: { increment: "Plus one" } }}>
        <QuantityStepper value={1} onValueChange={() => {}} />
        <PasswordInput />
        <Spinner accessibilityLabel="Kaydediliyor" />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Decrease" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Plus one" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show password" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Kaydediliyor" })).toBeInTheDocument();
  });

  // 0.4.2: 11 dilin tamamı aynı anahtarlara (ve yaprak türlerine: metin / fonksiyon) sahip.
  const keys = (o: object): string[] =>
    Object.entries(o)
      .flatMap(([k, v]) => (v && typeof v === "object" ? keys(v).map((x) => `${k}.${x}`) : [`${k}:${typeof v}`]))
      .sort();
  it.each(Object.entries({ en, de, fr, es, it: itMessages, pt, "pt-BR": ptBR, nl, pl, ar }))("%s sözlüğü tr ile aynı anahtarlara sahip", (_code, dict) => {
    expect(keys(dict)).toEqual(keys(tr));
  });
});
