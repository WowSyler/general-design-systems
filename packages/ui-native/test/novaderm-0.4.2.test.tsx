/**
 * 0.4.2 — NovaDermIQ entegrasyon geri bildirimi (RN): çok dilli sözlükler, yerel
 * sayı/yüzde biçimi, FormField zorunlu metni, StatusChip AA renkleri, testID
 * geçişi, KeyboardAwareScreen `scroll={false}`, Button `cta`.
 */
import * as React from "react";
import { screen } from "@testing-library/react";
import { ScrollView, Text } from "react-native";

import { resolveNativeTheme, getTheme } from "@wowsyler/ds-tokens/native";

import {
  Button,
  DsLocaleProvider,
  ErrorState,
  FormField,
  Icon,
  IconProvider,
  KeyboardAwareScreen,
  LoadingState,
  MetricBar,
  ScoreBadge,
  Spinner,
  StatusChip,
  statusChipColors,
  DS_LOCALES,
  plural,
  resolveDsLocale,
  type StatusTone,
} from "../src/index";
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

const DICTS = { de, fr, es, it: itMessages, pt, "pt-BR": ptBR, nl, pl, ar } as const;

const hasLabel = (label: string): boolean =>
  Array.from(document.querySelectorAll("[aria-label]")).some((el) => el.getAttribute("aria-label") === label);
const exact = { normalizer: (t: string) => t };

/** RNW renkleri `rgb(r, g, b)` olarak yazar. */
function rgb(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

describe("dil çözümleme ve çoğul", () => {
  it("13 dil desteklenir (0.5.2: +zh, ja); bölgeli kod ana dile, bilinmeyen dil en'e düşer", () => {
    expect(DS_LOCALES).toEqual(["tr", "en", "de", "fr", "es", "it", "pt", "pt-BR", "nl", "pl", "ar", "zh", "ja"]);
    expect(resolveDsLocale("pt-BR")).toBe("pt-BR");
    expect(resolveDsLocale("de-AT")).toBe("de");
    expect(resolveDsLocale("pt_BR")).toBe("pt-BR");
    expect(resolveDsLocale("pt-PT")).toBe("pt");
    expect(resolveDsLocale("ko")).toBe("en");
    expect(resolveDsLocale(undefined)).toBe("tr");
  });

  it("plural Intl.PluralRules kullanır (fr: 0 tekil, de: 0 çoğul)", () => {
    const forms = { one: "one", other: "other" };
    expect(plural("fr", 0, forms)).toBe("one");
    expect(plural("de", 0, forms)).toBe("other");
    expect(plural("nl", 1, forms)).toBe("one");
    expect(plural("es", 2, forms)).toBe("other");
  });

  it("sözlük parametreli metinleri sayıya göre çoğullar", () => {
    expect(de.bulkActionBar.count(1)).not.toBe(de.bulkActionBar.count(2).replace("2", "1"));
    for (const dict of Object.values(DICTS)) {
      expect(dict.statusChip.label("X")).toContain("X");
      expect(dict.formField.required("E-Mail")).toContain("E-Mail");
    }
  });
});

describe("DsLocaleProvider — ayrı giriş noktalı sözlükler", () => {
  it.each(Object.entries(DICTS))("%s: messages ile verilen sözlük StatusChip/Spinner etiketlerini çevirir", (code, dict) => {
    renderWithTheme(
      <DsLocaleProvider locale={code} messages={dict}>
        <StatusChip label="X" tone="success" />
        <Spinner />
      </DsLocaleProvider>,
    );
    // Fransızca metinler bölünmez boşluk içerir: öz nitelik birebir karşılaştırılır.
    expect(hasLabel(dict.statusChip.label("X"))).toBe(true);
    expect(hasLabel(dict.spinner.label)).toBe(true);
    expect(dict.spinner.label).not.toBe("Loading");
  });

  it("sözlük verilmeyen dil ve bilinmeyen kod İngilizce'ye düşer", () => {
    renderWithTheme(
      <>
        <DsLocaleProvider locale="de">
          <StatusChip label="A" />
        </DsLocaleProvider>
        <DsLocaleProvider locale="ja">
          <StatusChip label="B" />
        </DsLocaleProvider>
      </>,
    );
    expect(screen.getByLabelText("Status: A")).toBeInTheDocument();
    expect(screen.getByLabelText("Status: B")).toBeInTheDocument();
  });
});

describe("FormField — zorunlu metni sözlükten", () => {
  it("tr / en / de", () => {
    renderWithTheme(
      <>
        <FormField label="Ad" required>
          <Text>x</Text>
        </FormField>
        <DsLocaleProvider locale="en">
          <FormField label="Name" required>
            <Text>x</Text>
          </FormField>
        </DsLocaleProvider>
        <DsLocaleProvider locale="de" messages={de}>
          <FormField label="Name2" required>
            <Text>x</Text>
          </FormField>
        </DsLocaleProvider>
      </>,
    );
    expect(screen.getByLabelText("Ad, zorunlu")).toBeInTheDocument();
    expect(screen.getByLabelText("Name, required")).toBeInTheDocument();
    expect(screen.getByLabelText(de.formField.required("Name2"))).toBeInTheDocument();
  });
});

describe("ScoreBadge — yerel ondalık, boş durum, format", () => {
  it("tr ondalık virgül, en nokta", () => {
    renderWithTheme(
      <>
        <ScoreBadge value={8.4} />
        <DsLocaleProvider locale="en">
          <ScoreBadge value={7.25} />
        </DsLocaleProvider>
      </>,
    );
    expect(screen.getByText("8,4")).toBeInTheDocument();
    expect(screen.getByLabelText("Skor: 8,4 / 10")).toBeInTheDocument();
    expect(screen.getByLabelText("Score: 7.3 / 10")).toBeInTheDocument();
  });

  it("null/undefined → skor yok (sözlük), emptyLabel ezer", () => {
    renderWithTheme(
      <>
        <ScoreBadge value={null} />
        <DsLocaleProvider locale="en">
          <ScoreBadge value={undefined} />
        </DsLocaleProvider>
        <ScoreBadge value={null} emptyLabel="Henüz analiz yok" />
      </>,
    );
    expect(screen.getByLabelText("Skor yok")).toBeInTheDocument();
    expect(screen.getByLabelText("No score")).toBeInTheDocument();
    expect(screen.getByLabelText("Henüz analiz yok")).toBeInTheDocument();
    expect(screen.queryByText("/10")).toBeNull();
  });

  it("format prop görünen metni ve etiketi belirler", () => {
    renderWithTheme(<ScoreBadge value={72} max={100} format={(v) => String(Math.round(v))} />);
    expect(screen.getByText("72")).toBeInTheDocument();
    expect(screen.getByLabelText("Skor: 72 / 100")).toBeInTheDocument();
  });
});

describe("MetricBar — Intl yüzde, valueLabel, format", () => {
  it("tr %72, en 72%, de 72 %", () => {
    renderWithTheme(
      <>
        <MetricBar label="A" value={72} />
        <DsLocaleProvider locale="en">
          <MetricBar label="B" value={72} />
        </DsLocaleProvider>
        <DsLocaleProvider locale="de" messages={de}>
          <MetricBar label="C" value={72} />
        </DsLocaleProvider>
      </>,
    );
    expect(screen.getByText("%72")).toBeInTheDocument();
    expect(screen.getByText("72%")).toBeInTheDocument();
    expect(screen.getByText("72\u00A0%", exact)).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "B" })).toHaveAttribute("aria-valuetext", "72%");
  });

  it("valueLabel ve format", () => {
    renderWithTheme(
      <>
        <MetricBar label="A" value={70} valueLabel="7/10" />
        <MetricBar label="B" value={42} format={(v) => `${v} puan`} />
      </>,
    );
    expect(screen.getByText("7/10")).toBeInTheDocument();
    expect(screen.getByText("42 puan")).toBeInTheDocument();
  });
});

describe("StatusChip — AA token çiftleri", () => {
  const theme = resolveNativeTheme(getTheme("dolap"), "light");
  type SubtleTone = "primary" | "success" | "warning" | "destructive" | "info";
  it.each<Exclude<StatusTone, "neutral">>(["success", "warning", "destructive", "info", "pending"])("%s: Subtle zemin + SubtleForeground metin", (tone) => {
    const key: SubtleTone = tone === "pending" ? "primary" : tone;
    const pair = statusChipColors(theme, tone);
    expect(pair.background).toBe(theme.colors[`${key}Subtle`]);
    expect(pair.text).toBe(theme.colors[`${key}SubtleForeground`]);
    renderWithTheme(<StatusChip label={`L-${tone}`} tone={tone} testID={`chip-${tone}`} />);
    expect(screen.getByTestId(`chip-${tone}`)).toHaveStyle({ backgroundColor: rgb(pair.background) });
    expect(screen.getByText(`L-${tone}`)).toHaveStyle({ color: rgb(pair.text) });
  });

  it("neutral: muted + foreground", () => {
    const pair = statusChipColors(theme, "neutral");
    expect(pair).toEqual({ background: theme.colors.muted, text: theme.colors.foreground });
  });
});

describe("testID geçişi", () => {
  it("StatusChip / LoadingState / ErrorState / Icon kökte testID taşır", () => {
    renderWithTheme(
      <IconProvider render={() => <Text>i</Text>}>
        <StatusChip label="A" testID="chip" accessibilityHint="ipucu" />
        <LoadingState testID="loading" />
        <LoadingState testID="loading-skeleton" skeleton />
        <ErrorState testID="error" />
        <Icon name="close" testID="icon" />
      </IconProvider>,
    );
    for (const id of ["chip", "loading", "loading-skeleton", "error", "icon"]) {
      expect(screen.getByTestId(id)).toBeInTheDocument();
    }
    expect(screen.getByTestId("error")).toHaveAttribute("role", "alert");
  });
});

describe("KeyboardAwareScreen scroll={false}", () => {
  it("kendi listesini doğrudan KeyboardAvoidingView içine alır (iç içe ScrollView yok)", () => {
    renderWithTheme(
      <KeyboardAwareScreen scroll={false} testID="kas" footer={<Text>alt</Text>}>
        <ScrollView testID="own-list">
          <Text>içerik</Text>
        </ScrollView>
      </KeyboardAwareScreen>,
    );
    const root = screen.getByTestId("kas");
    const list = screen.getByTestId("own-list");
    expect(root.firstElementChild).toBe(list);
    expect(screen.getByText("alt")).toBeInTheDocument();
  });

  it("varsayılan (scroll) Screen ile sarar", () => {
    renderWithTheme(
      <KeyboardAwareScreen testID="kas2">
        <Text>form</Text>
      </KeyboardAwareScreen>,
    );
    const root = screen.getByTestId("kas2");
    expect(root.firstElementChild).not.toBeNull();
    expect(screen.getByText("form")).toBeInTheDocument();
  });
});

describe("Button cta", () => {
  it("temanın accent çiftini kullanır", () => {
    const theme = resolveNativeTheme(getTheme("glowscan"), "light");
    renderWithTheme(<Button title="Analizi başlat" variant="cta" />, { theme: "glowscan", mode: "light" });
    expect(screen.getByText("Analizi başlat")).toHaveStyle({ color: rgb(theme.colors.accentForeground) });
    const face = screen.getByText("Analizi başlat").parentElement!;
    expect(face).toHaveStyle({ backgroundColor: rgb(theme.colors.accent) });
  });
});
