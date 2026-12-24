/**
 * Render smoke (Faz 6a) — `src/index.ts`'ten dışa aktarılan HER bileşen, asgari
 * prop'larla tema + i18n sağlayıcıları içinde çökmeden render olmalı.
 *
 * Karar: jest-expo'ya geçilmedi. Paket zaten vitest + react-native-web (jsdom) ile
 * test ediliyor; aynı ortam render smoke için yeterli ve tek test koşucusu korunuyor.
 * Gerçek native modül davranışı (haptics, gesture) bu testin kapsamı dışında.
 *
 * Yeni bir bileşen asgari prop'suz çöküyorsa `PROPS`'a fikstür ekleyin; render
 * edilemiyorsa `SKIP`'e gerekçesiyle ekleyin.
 */
import * as React from "react";
import { screen } from "@testing-library/react";
import { Text } from "react-native";

import * as charts from "../src/charts";
import * as lib from "../src/index";
import { DsLocaleProvider } from "../src/i18n/DsLocaleProvider";
import { renderWithTheme } from "./utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
type P = Record<string, any>;

const noop = () => {};
const child = <Text>İçerik</Text>;
const opts = [
  { value: "a", label: "Alfa" },
  { value: "b", label: "Beta" },
];

const nav = [
  { value: "a", label: "Alfa" },
  { value: "b", label: "Beta" },
];
/** Bileşen başına asgari prop'lar (varsayılan: yalnızca çocuk). */
const PROPS: Record<string, P> = {
  // TextInput tabanlılar çocuk almaz.
  Input: { children: undefined },
  PasswordInput: { children: undefined },
  SearchBar: { children: undefined, value: "", onChangeText: noop },
  CurrencyInput: { children: undefined, value: 10, onChangeValue: noop },
  ScoreBadge: { value: 72 },
  Toast: { visible: true, message: "Kaydedildi", duration: null },
  BottomNav: { items: nav, value: "a", onValueChange: noop },
  FloatingTabBar: { items: nav, value: "a", onValueChange: noop },
  NavigationRail: { items: nav, value: "a", onValueChange: noop },
  AdaptiveNavigation: { items: nav, value: "a", onValueChange: noop },
  SegmentedControl: { items: nav, value: "a", onValueChange: noop },
  Tabs: { items: nav, value: "a", onValueChange: noop },
  Select: { options: opts, value: "a", onValueChange: noop },
  RadioGroup: { options: opts, value: "a", onValueChange: noop },
  CategoryPicker: { options: opts, value: "a", onValueChange: noop },
  Accordion: { items: [{ value: "a", title: "Alfa", content: child }] },
  AvatarGroup: { items: [{ name: "Ada Lovelace" }, { name: "Alan Turing" }] },
  SwipeableRow: { actions: [{ key: "sil", label: "Sil", onPress: noop }] },
  TransactionRow: { title: "Market", amount: -120 },
  ActionSheet: { visible: true, onClose: noop, actions: [{ label: "Paylaş", onPress: noop }] },
  PlanOptionGroup: { options: [{ value: "a", name: "Aylık", price: "₺10" }], value: "a", onValueChange: noop },
  QueueStatus: { items: [{ id: "1", label: "Fotoğraf", status: "pending" }] },
  ContextSwitcher: { items: [{ id: "a", name: "Mağaza" }], value: "a", onValueChange: noop },
  SavedFilterMenu: { visible: true, onClose: noop, presets: [{ id: "a", name: "Varsayılan" }] },
  Carousel: { data: [1, 2], renderItem: (n: number) => <Text>{n}</Text> },
  OnboardingCarousel: { slides: [{ title: "Hoş geldin", description: "Başlayalım" }] },
  "charts/BarChart": { data: [{ label: "Oca", value: 3 }, { label: "Şub", value: 5 }] },
  "charts/DonutChart": { data: [{ label: "Kira", value: 3 }, { label: "Market", value: 5 }] },
  "charts/HorizontalBarChart": { data: [{ label: "Kira", value: 3 }, { label: "Market", value: 5 }] },
  "charts/LineChart": { data: [3, 5, 4] },
  "charts/Sparkline": { data: [3, 5, 4] },
  Steps: { steps: [{ label: "Bir" }, { label: "İki" }], current: 0 },
  BulkActionBar: { count: 2, actions: [{ id: "sil", label: "Sil", onPress: noop }], onClearSelection: noop },
};

/** Render smoke dışı bırakılanlar — gerekçeli. */
const SKIP: Record<string, string> = {
  NativeThemeProvider: "Sağlayıcı; tüm testler zaten bunun içinde render ediliyor",
  DsLocaleProvider: "Sağlayıcı; tüm testler zaten bunun içinde render ediliyor",
};

/** testID geçişinden muaf olanlar — kökü olmayan/sağlayıcı bileşenler (gerekçeli). */
const TESTID_EXEMPT: Record<string, string> = {
  Show: "Koşullu render yardımcısı; kendi kök öğesi yok (çocukları olduğu gibi döner)",
  Hide: "Koşullu render yardımcısı; kendi kök öğesi yok (çocukları olduğu gibi döner)",
  IconProvider: "Sağlayıcı; kök öğe yok",
  HapticsProvider: "Sağlayıcı; kök öğe yok",
  ToastProvider: "Sağlayıcı; kuyruk görünümü kendi Toast'larını çizer",
  TabBarScrollProvider: "Sağlayıcı; kök öğe yok",
  Icon: "IconProvider render'ı olmadan hiçbir şey çizmez; testID geçişi novaderm-0.4.2.test.tsx'te sağlayıcıyla doğrulanır",
};

function componentEntries(mod: Record<string, unknown>): [string, React.ComponentType<P>][] {
  return Object.entries(mod).filter(([name, value]) => {
    if (!/^[A-Z][a-z]/.test(name)) return false;
    if (typeof value === "function") return true;
    return typeof value === "object" && value !== null && "$$typeof" in value;
  }) as [string, React.ComponentType<P>][];
}

const entries = [
  ...componentEntries(lib as Record<string, unknown>),
  // charts alt girişi (react-native-svg) — ad çakışması olmadığı varsayılır.
  ...componentEntries(charts as Record<string, unknown>).map(([n, c]) => [`charts/${n}`, c] as [string, React.ComponentType<P>]),
];

describe("native render smoke", () => {
  it("bileşen listesi boş değil", () => {
    expect(entries.length).toBeGreaterThan(60);
  });

  it("SKIP listesindeki adlar hâlâ dışa aktarılıyor", () => {
    const names = new Set(entries.map(([n]) => n));
    expect(Object.keys(SKIP).filter((n) => !names.has(n))).toEqual([]);
  });

  const cases = entries.filter(([name]) => !(name in SKIP));
  it.each(cases)("%s asgari prop'larla render olur", (name, Comp) => {
    const props = PROPS[name] ?? {};
    void name;
    const { container } = renderWithTheme(
      <DsLocaleProvider locale="tr">
        {React.createElement(Comp, props, "children" in props ? props.children : child)}
      </DsLocaleProvider>,
    );
    expect(container).toBeTruthy();
  });

  /**
   * 0.4.2 — testID geçişi: her bileşen `testID`'yi kök öğesine iletir (RNW'de
   * `data-testid`). Modal/portal bileşenleri `container` dışına çizdiği için
   * belge genelinde aranır. İstisnalar gerekçeli: `TESTID_EXEMPT`.
   */
  const testIdCases = cases.filter(([name]) => !(name in TESTID_EXEMPT));
  it.each(testIdCases)("%s testID'yi köke iletir", (name, Comp) => {
    const props: P = { ...(PROPS[name] ?? {}), testID: "ds-smoke" };
    renderWithTheme(
      <DsLocaleProvider locale="tr">
        {React.createElement(Comp, props, "children" in props ? props.children : child)}
      </DsLocaleProvider>,
    );
    expect(screen.queryAllByTestId("ds-smoke").length).toBeGreaterThan(0);
  });

  it("TESTID_EXEMPT listesindeki adlar hâlâ dışa aktarılıyor", () => {
    const names = new Set(entries.map(([n]) => n));
    expect(Object.keys(TESTID_EXEMPT).filter((n) => !names.has(n))).toEqual([]);
  });
});
