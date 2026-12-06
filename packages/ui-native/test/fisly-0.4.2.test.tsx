/**
 * 0.4.2 — Fisly entegrasyon geri bildirimi (RN): alan zemini (`fieldTone`/`fieldStyle`),
 * EmptyState `iconTone`/`iconBackground`/`actionLayout`, sağlayıcısız hook'lar,
 * etiket sorgusu (aria-label), ar/pl/pt-BR sözlükleri ve RTL.
 */
import * as React from "react";
import { render, screen } from "@testing-library/react";
import { Text } from "react-native";

import { getTheme, resolveNativeTheme } from "@wowsyler/ds-tokens/native";

import {
  DsLocaleProvider,
  EmptyState,
  ErrorState,
  Input,
  NativeThemeProvider,
  OTPInput,
  SearchBar,
  Select,
  TextArea,
  isRtlLocale,
  useDsLocale,
  useDsMessages,
  useHaptics,
  useIsRTL,
} from "../src/index";
import { ar } from "../src/locales/ar";
import { pl } from "../src/locales/pl";
import { ptBR } from "../src/locales/pt-BR";
import { renderWithTheme } from "./utils";

// Fisly: zemin (#F8FAFC) ≠ kart (#FFFFFF) — alan kart üstünde "surface" ister.
const theme = resolveNativeTheme(getTheme("fisly"), "light");
const r = (ui: React.ReactElement) => renderWithTheme(ui, { theme: "fisly" });

/** RNW renkleri `rgb(r, g, b)` olarak yazar. */
function rgb(hex: string): string {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

function withBg(root: HTMLElement, hex: string): HTMLElement[] {
  const want = rgb(hex);
  return Array.from(root.querySelectorAll<HTMLElement>("*")).filter((el) => el.style.backgroundColor === want);
}

describe("fieldTone / fieldStyle (f)", () => {
  it("ön koşul: fisly'de card ≠ background", () => {
    expect(theme.colors.card.toLowerCase()).not.toBe(theme.colors.background.toLowerCase());
  });

  it("Input: varsayılan background; surface → card; fieldStyle en son uygulanır", () => {
    const { rerender } = r(<Input label="Tutar" />);
    const field = () => screen.getByLabelText("Tutar").parentElement as HTMLElement;
    expect(field()).toHaveStyle({ backgroundColor: rgb(theme.colors.background) });
    rerender(<Input label="Tutar" fieldTone="surface" />);
    expect(field()).toHaveStyle({ backgroundColor: rgb(theme.colors.card) });
    rerender(<Input label="Tutar" fieldTone="surface" fieldStyle={{ backgroundColor: "#123456" }} />);
    expect(field()).toHaveStyle({ backgroundColor: "rgb(18, 52, 86)" });
  });

  it("Select tetiği fieldTone alır", () => {
    r(
      <Select label="Kategori" options={[{ value: "a", label: "A" }]} onValueChange={() => undefined} fieldTone="surface" />,
    );
    expect(screen.getByLabelText("Kategori")).toHaveStyle({ backgroundColor: rgb(theme.colors.card) });
  });

  it("TextArea fieldTone + fieldStyle alır", () => {
    const { container, rerender } = r(<TextArea label="Not" fieldTone="surface" />);
    expect(withBg(container, theme.colors.card)).toHaveLength(1);
    rerender(<TextArea label="Not" fieldTone="surface" fieldStyle={{ backgroundColor: "#123456" }} />);
    expect(withBg(container, "#123456")).toHaveLength(1);
    expect(withBg(container, theme.colors.card)).toHaveLength(0);
  });

  it("SearchBar varsayılan muted; surface → card", () => {
    const { container, rerender } = r(<SearchBar value="" onChangeText={() => undefined} />);
    expect(withBg(container, theme.colors.muted).length).toBeGreaterThan(0);
    rerender(<SearchBar value="" onChangeText={() => undefined} fieldTone="surface" />);
    expect(withBg(container, theme.colors.card).length).toBeGreaterThan(0);
  });

  it("OTPInput hane kutuları fieldTone alır", () => {
    const { container } = r(<OTPInput value="" onChange={() => undefined} length={4} fieldTone="surface" />);
    expect(withBg(container, theme.colors.card)).toHaveLength(4);
  });
});

describe("EmptyState / ErrorState (g)", () => {
  it("iconTone: subtle zemin + render fonksiyonuna SubtleForeground rengi", () => {
    let iconColor = "";
    const { container } = r(
      <EmptyState
        title="Fiş yok"
        iconTone="success"
        icon={(color) => {
          iconColor = color;
          return <Text>ikon</Text>;
        }}
      />,
    );
    expect(iconColor).toBe(theme.colors.successSubtleForeground);
    expect(withBg(container, theme.colors.successSubtle)).toHaveLength(1);
  });

  it("varsayılan görünüm değişmez (muted daire); iconBackground zemini ezer", () => {
    const { container, rerender } = r(<EmptyState title="Boş" icon={<Text>i</Text>} />);
    expect(withBg(container, theme.colors.muted)).toHaveLength(1);
    rerender(<EmptyState title="Boş" icon={<Text>i</Text>} iconTone="info" iconBackground="#abcdef" />);
    expect(withBg(container, "#abcdef")).toHaveLength(1);
    expect(withBg(container, theme.colors.infoSubtle)).toHaveLength(0);
  });

  it('actionLayout="stretch" aksiyon sarmalayıcısını yayar', () => {
    r(<EmptyState title="Boş" actionLayout="stretch" action={<Text>Ekle</Text>} />);
    const wrapper = screen.getByText("Ekle").parentElement as HTMLElement;
    expect(wrapper).toHaveStyle({ alignSelf: "stretch" });
  });

  it('ErrorState actionLayout="stretch" yeniden dene butonunu tam genişlik yapar', () => {
    r(<ErrorState onRetry={() => undefined} actionLayout="stretch" />);
    const chain: HTMLElement[] = [];
    for (let el: HTMLElement | null = screen.getByRole("button"); el !== null && chain.length < 4; el = el.parentElement) chain.push(el);
    const stretched = chain.some((el) => getComputedStyle(el).alignSelf === "stretch");
    expect(stretched).toBe(true);
  });
});

describe("sağlayıcısız hook'lar (h)", () => {
  it("useDsMessages tr'ye, useHaptics no-op'a düşer; atmaz", () => {
    let label = "";
    let locale = "";
    let haptic: ((k: "success") => void) | null = null;
    function Probe() {
      label = useDsMessages().searchBar.cancel;
      locale = useDsLocale();
      haptic = useHaptics();
      return null;
    }
    render(<Probe />);
    expect(locale).toBe("tr");
    expect(label).toBe("Vazgeç");
    expect(() => haptic?.("success")).not.toThrow();
  });
});

describe("etiket sorgusu (i)", () => {
  it("Input etiketi aria-label ile erişilebilir adı olur — getByLabelText ile bulunur", () => {
    r(<Input label="E-posta" />);
    expect(screen.getByLabelText("E-posta").tagName).toBe("INPUT");
  });
});

describe("ar / pl / pt-BR ve RTL (j)", () => {
  it("sözlükler messages ile çalışır", () => {
    function Cancel() {
      return <Text>{useDsMessages().searchBar.cancel}</Text>;
    }
    for (const [code, msgs] of [["ar", ar], ["pl", pl], ["pt-BR", ptBR]] as const) {
      const { unmount } = render(
        <DsLocaleProvider locale={code} messages={msgs}>
          <Cancel />
        </DsLocaleProvider>,
      );
      expect(screen.getByText(msgs.searchBar.cancel)).toBeTruthy();
      unmount();
    }
  });

  it("ar sağdan sola: isRtlLocale + provider direction", () => {
    expect(isRtlLocale("ar")).toBe(true);
    expect(isRtlLocale("ar-EG")).toBe(true);
    expect(isRtlLocale("tr")).toBe(false);
    let rtl = false;
    function Probe() {
      rtl = useIsRTL();
      return null;
    }
    render(
      <NativeThemeProvider theme="fisly" direction={isRtlLocale("ar") ? "rtl" : "ltr"}>
        <DsLocaleProvider locale="ar" messages={ar}>
          <Probe />
        </DsLocaleProvider>
      </NativeThemeProvider>,
    );
    expect(rtl).toBe(true);
  });
});
