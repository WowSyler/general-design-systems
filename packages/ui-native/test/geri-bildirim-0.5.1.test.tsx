/**
 * 0.5.1 — tüketici uygulama geri bildirimi (RN): tüketici etiketinin sözlüğü ezmesi,
 * ScoreBadge `size`/`shape`, Button `numberOfLines`/`tone`/`layout`/`pressScale`,
 * `cta` token'ı, QuotaBadge `mode`/`valueLabel`/`onPress`, Sheet `closeLabel` +
 * erişilebilirlik kaçışı, KeyboardAwareScreen `transparent`.
 */
import * as React from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { AccessibilityInfo, Text } from "react-native";

import { MIN_TOUCH_TARGET, getTheme, resolveNativeTheme } from "@wowsyler/ds-tokens/native";

import {
  Badge,
  BudgetBar,
  Button,
  BUTTON_PRESS_SCALE,
  DsLocaleProvider,
  KeyboardAwareScreen,
  MetricBar,
  MoneyText,
  QuotaBadge,
  SCORE_BADGE_CIRCLE_SIZE,
  ScoreBadge,
  Sheet,
  SkinMetricCard,
  StatCard,
  StatusChip,
} from "../src/index";
import { tr } from "../src/i18n/messages";
import { ar } from "../src/locales/ar";
import { de } from "../src/locales/de";
import { es } from "../src/locales/es";
import { fr } from "../src/locales/fr";
import { it as itMessages } from "../src/locales/it";
import { nl } from "../src/locales/nl";
import { pl } from "../src/locales/pl";
import { pt } from "../src/locales/pt";
import { ptBR } from "../src/locales/pt-BR";
import { renderWithTheme } from "./utils";

const labels = (): string[] =>
  Array.from(document.querySelectorAll("[aria-label]")).map((el) => el.getAttribute("aria-label") ?? "");

/** RNW renkleri `rgb(r, g, b)` olarak yazar. */
function rgb(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

/** RNW stili: satır içi değer ya da atomik sınıfın CSS kuralındaki değer. */
function rnStyle(el: Element, prop: string): string {
  const kebab = prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const inline = (el as HTMLElement).style.getPropertyValue(kebab);
  if (inline !== "") return inline;
  const cls = Array.from(el.classList).find((c) => c.startsWith(`r-${prop}-`));
  if (cls === undefined) return "";
  for (const sheet of Array.from(document.styleSheets)) {
    for (const rule of Array.from(sheet.cssRules)) {
      if (rule.cssText.startsWith(`.${cls} `) || rule.cssText.startsWith(`.${cls}{`)) {
        return rule.cssText.match(new RegExp(`${kebab}:\\s*([^;}]+)`))?.[1]?.trim() ?? "";
      }
    }
  }
  return "";
}

/** DOM düğümünden yukarı doğru, `prop`'u taşıyan ilk React fiber'ının prop'ları. */
function fiberProps(el: Element, prop: string): Record<string, unknown> | undefined {
  const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
  let fiber = key ? (el as unknown as Record<string, { memoizedProps?: Record<string, unknown>; return?: unknown }>)[key] : undefined;
  while (fiber) {
    if (fiber.memoizedProps && prop in fiber.memoizedProps) return fiber.memoizedProps;
    fiber = fiber.return as typeof fiber;
  }
  return undefined;
}

const CUSTOM = "Tüketici adı";

/** Sözlükten / veriden ad üreten bileşenler: [ad, sözlük etiketi, render(ek prop'lar)]. */
const LABELLED: ReadonlyArray<[string, string, (extra: Record<string, string>) => React.ReactElement]> = [
  ["ScoreBadge", tr.scoreBadge.label("8,4", 10), (x) => <ScoreBadge value={8.4} {...x} />],
  ["StatusChip", tr.statusChip.label("Hazır"), (x) => <StatusChip label="Hazır" tone="success" {...x} />],
  ["MetricBar", "Nem", (x) => <MetricBar label="Nem" value={72} {...x} />],
  ["Badge", "Yeni", (x) => <Badge label="Yeni" {...x} />],
  ["StatCard", "Gelir, 1.200", (x) => <StatCard label="Gelir" value="1.200" {...x} />],
  ["BudgetBar", "Market", (x) => <BudgetBar label="Market" spent={50} limit={100} currency="TRY" locale="tr-TR" {...x} />],
  ["QuotaBadge", tr.quotaBadge.usage("3", "5"), (x) => <QuotaBadge used={3} limit={5} {...x} />],
  ["SkinMetricCard", "Nem", (x) => <SkinMetricCard label="Nem" score={72} {...x} />],
  ["MoneyText", "", (x) => <MoneyText amount={-12} currency="TRY" {...x} />],
  ["Button", "Kaydet", (x) => <Button title="Kaydet" {...x} />],
];

describe("tüketici etiketi sözlüğü ezer (1)", () => {
  it.each(LABELLED)("%s: accessibilityLabel", (_name, dict, ui) => {
    renderWithTheme(ui({ accessibilityLabel: CUSTOM }));
    const all = labels();
    expect(all).toContain(CUSTOM);
    if (dict !== "") expect(all.some((l) => l.startsWith(dict))).toBe(false);
  });

  it.each(LABELLED)("%s: aria-label", (_name, dict, ui) => {
    renderWithTheme(ui({ "aria-label": CUSTOM }));
    const all = labels();
    expect(all).toContain(CUSTOM);
    if (dict !== "") expect(all.some((l) => l.startsWith(dict))).toBe(false);
  });

  it("aria-label, accessibilityLabel'dan önceliklidir", () => {
    renderWithTheme(<ScoreBadge value={7} accessibilityLabel="ikinci" aria-label="birinci" />);
    expect(labels()).toContain("birinci");
    expect(labels()).not.toContain("ikinci");
  });

  it("prop verilmezse sözlük etiketi kalır", () => {
    renderWithTheme(<StatusChip label="Hazır" />);
    expect(labels()).toContain(tr.statusChip.label("Hazır"));
  });
});

describe("ScoreBadge size / shape (2)", () => {
  const theme = resolveNativeTheme(getTheme("dolap"), "light");
  const root = () => screen.getByLabelText(tr.scoreBadge.label("8,4", 10));

  it("varsayılan (md, pill) önceki görünümle aynı", () => {
    renderWithTheme(<ScoreBadge value={8.4} />);
    expect(root()).toHaveStyle({
      paddingLeft: `${theme.space.md}px`,
      paddingTop: `${theme.space.xs}px`,
      borderTopLeftRadius: `${theme.radius.pill}px`,
    });
    expect(screen.getByText("8,4").style.fontSize).toBe(`${theme.fontSize.lg}px`);
    expect(screen.getByText("/10").style.fontSize).toBe(`${theme.fontSize.xs}px`);
  });

  it("sm ve lg hap ölçüleri", () => {
    const { unmount } = renderWithTheme(<ScoreBadge value={8.4} size="sm" />);
    expect(screen.getByText("8,4").style.fontSize).toBe(`${theme.fontSize.sm}px`);
    unmount();
    renderWithTheme(<ScoreBadge value={8.4} size="lg" />);
    expect(screen.getByText("8,4").style.fontSize).toBe(`${theme.fontSize["2xl"]}px`);
    expect(root()).toHaveStyle({ paddingLeft: `${theme.space.lg}px` });
  });

  it.each(["sm", "md", "lg"] as const)("circle %s: çap token'ı ve yarı yarıçap", (size) => {
    renderWithTheme(<ScoreBadge value={8.4} shape="circle" size={size} />);
    const d = SCORE_BADGE_CIRCLE_SIZE[size];
    expect(root()).toHaveStyle({ width: `${d}px`, height: `${d}px`, borderTopLeftRadius: `${d / 2}px` });
  });

  it("circle çapları 40 / 56 / 72", () => {
    expect(SCORE_BADGE_CIRCLE_SIZE).toEqual({ sm: 40, md: 56, lg: 72 });
  });
});

describe("Button (3)", () => {
  const theme = resolveNativeTheme(getTheme("dolap"), "light");
  const LONG = "Çok uzun bir çeviri metni ki tek satıra sığmaz ve sarması gerekir";

  it("varsayılan: sabit yükseklik, tek satır", () => {
    renderWithTheme(<Button title="Kaydet" />);
    const face = screen.getByText("Kaydet").parentElement!;
    expect(face).toHaveStyle({ height: "44px" });
    expect(rnStyle(face, "minHeight")).toBe("");
  });

  it("numberOfLines={0}: minHeight + sarma", () => {
    renderWithTheme(
      <Button title={LONG} numberOfLines={0} />,
    );
    const text = screen.getByText(LONG);
    const face = text.parentElement!;
    expect(face).toHaveStyle({ minHeight: "44px" });
    expect(face.style.height).toBe("");
    expect(text).toHaveStyle({ flexShrink: "1" });
    // Tek satır kırpması yok.
    expect(text.style.whiteSpace).not.toBe("nowrap");
  });

  it("numberOfLines={2}: minHeight", () => {
    renderWithTheme(<Button title={LONG} numberOfLines={2} size="lg" />);
    expect(screen.getByText(LONG).parentElement!).toHaveStyle({ minHeight: "52px" });
  });

  it("ghost tone='primary' link rengini kullanır; varsayılan foreground", () => {
    renderWithTheme(
      <>
        <Button title="Birincil" variant="ghost" tone="primary" />
        <Button title="Nötr" variant="ghost" />
        <Button title="Dolu" tone="primary" />
      </>,
    );
    expect(screen.getByText("Birincil")).toHaveStyle({ color: rgb(theme.colors.link) });
    expect(screen.getByText("Nötr")).toHaveStyle({ color: rgb(theme.colors.foreground) });
    // tone yalnız ghost'ta geçerli.
    expect(screen.getByText("Dolu")).toHaveStyle({ color: rgb(theme.colors.primaryForeground) });
  });

  it("layout: varsayılan flex-start, 'auto' üst kabı izler, fullWidth ezer", () => {
    renderWithTheme(
      <>
        <Button title="A" />
        <Button title="B" layout="auto" />
        <Button title="C" layout="auto" fullWidth />
      </>,
    );
    expect(rnStyle(screen.getByRole("button", { name: "A" }), "alignSelf")).toBe("flex-start");
    expect(rnStyle(screen.getByRole("button", { name: "B" }), "alignSelf")).toBe("auto");
    expect(rnStyle(screen.getByRole("button", { name: "C" }), "alignSelf")).toBe("stretch");
  });

  it("pressScale varsayılan kapalı: ölçek sarmalayıcısı yok", () => {
    renderWithTheme(<Button title="Kaydet" />);
    expect(screen.queryByTestId("ds-button-scale")).toBeNull();
  });

  it("pressScale açık: sarmalayıcı var, tüketicinin onPressIn/onPressOut'u yine çağrılır", () => {
    const onPressIn = vi.fn();
    const onPressOut = vi.fn();
    const onPress = vi.fn();
    renderWithTheme(<Button title="Kaydet" pressScale onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress} />);
    expect(screen.getByTestId("ds-button-scale")).toBeInTheDocument();
    const btn = screen.getByRole("button", { name: "Kaydet" });
    const props = fiberProps(btn, "onPressIn")!;
    act(() => {
      (props.onPressIn as (e: unknown) => void)({});
      (props.onPressOut as (e: unknown) => void)({});
    });
    expect(onPressIn).toHaveBeenCalledTimes(1);
    expect(onPressOut).toHaveBeenCalledTimes(1);
    fireEvent.click(btn);
    expect(onPress).toHaveBeenCalled();
    expect(BUTTON_PRESS_SCALE).toBeLessThan(1);
  });

  it("pressScale: hareketi azalt açıkken uygulanmaz", async () => {
    const spy = vi.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
    renderWithTheme(<Button title="Kaydet" pressScale />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.queryByTestId("ds-button-scale")).toBeNull();
    spy.mockRestore();
  });
});

describe("cta token'ı (4)", () => {
  it("glowscan koyu: cta / ctaForeground (NovaDermIQ)", () => {
    renderWithTheme(<Button title="Analizi başlat" variant="cta" />, { theme: "glowscan", mode: "dark" });
    expect(screen.getByText("Analizi başlat")).toHaveStyle({ color: rgb("#241012") });
    expect(screen.getByText("Analizi başlat").parentElement!).toHaveStyle({ backgroundColor: rgb("#E39A8C") });
  });

  it("glowscan açık: önceki accent çifti (görünüm değişmedi)", () => {
    const theme = resolveNativeTheme(getTheme("glowscan"), "light");
    renderWithTheme(<Button title="Başla" variant="cta" />, { theme: "glowscan", mode: "light" });
    expect(screen.getByText("Başla").parentElement!).toHaveStyle({ backgroundColor: rgb(theme.colors.accent) });
  });

  it("cta tanımlamayan tema accent'e düşer; elle kurulan temada cta yoksa da accent", () => {
    const theme = resolveNativeTheme(getTheme("fisly"), "dark");
    expect(theme.colors.cta).toBe(theme.colors.accent);
    expect(theme.colors.ctaForeground).toBe(theme.colors.accentForeground);
    renderWithTheme(<Button title="Devam" variant="cta" />, { theme: "fisly", mode: "dark" });
    expect(screen.getByText("Devam").parentElement!).toHaveStyle({ backgroundColor: rgb(theme.colors.accent) });
  });

  it("overrides ile cta ezilebilir", () => {
    renderWithTheme(<Button title="Al" variant="cta" />, { theme: "dolap", mode: "light", overrides: { colors: { cta: "#112233" } } });
    expect(screen.getByText("Al").parentElement!).toHaveStyle({ backgroundColor: rgb("#112233") });
  });
});

describe("QuotaBadge (5)", () => {
  it("varsayılan görünüm değişmedi", () => {
    renderWithTheme(<QuotaBadge used={3} limit={5} label="AI" />);
    expect(screen.getByText("AI 3/5")).toBeInTheDocument();
    expect(labels()).toContain(`AI: ${tr.quotaBadge.usage("3", "5")}`);
  });

  it("mode='remaining' kalan hakkı sözlükten gösterir", () => {
    renderWithTheme(<QuotaBadge used={3} limit={5} mode="remaining" />);
    expect(screen.getByText(tr.quotaBadge.remaining("2"))).toBeInTheDocument();
    expect(labels()).toContain(tr.quotaBadge.remainingUsage("2", "5"));
  });

  it("mode='remaining' 0'ın altına inmez, kota dolunca 'Kota doldu' eklenir", () => {
    renderWithTheme(<QuotaBadge used={7} limit={5} mode="remaining" />);
    expect(screen.getByText(tr.quotaBadge.remaining("0"))).toBeInTheDocument();
    expect(labels()).toContain(`${tr.quotaBadge.remainingUsage("0", "5")}, ${tr.quotaBadge.exhausted}`);
  });

  it("mode='remaining' etkin dile göre (en)", () => {
    renderWithTheme(
      <DsLocaleProvider locale="en">
        <QuotaBadge used={1} limit={3} mode="remaining" />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("2 left")).toBeInTheDocument();
    expect(labels()).toContain("2 of 3 left");
  });

  it("valueLabel görünen metni ezer, label öneki korunur", () => {
    renderWithTheme(<QuotaBadge used={3} limit={5} label="AI" valueLabel="Pro" />);
    expect(screen.getByText("AI Pro")).toBeInTheDocument();
    expect(labels()).toContain(`AI: ${tr.quotaBadge.usage("3", "5")}`);
  });

  it("onPress: role=button, ≥ 44pt dokunma kutusu, tek erişilebilir durak", () => {
    const onPress = vi.fn();
    renderWithTheme(<QuotaBadge used={3} limit={5} onPress={onPress} testID="qb" />);
    const btn = screen.getByRole("button", { name: tr.quotaBadge.usage("3", "5") });
    expect(btn).toBe(screen.getByTestId("qb"));
    expect(btn).toHaveStyle({ minHeight: `${MIN_TOUCH_TARGET}px`, minWidth: `${MIN_TOUCH_TARGET}px`, marginTop: "-10px" });
    // İç çip ayrı ad taşımaz (çift durak yok).
    expect(labels().filter((l) => l === tr.quotaBadge.usage("3", "5"))).toHaveLength(1);
    fireEvent.click(btn);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("onPress yoksa düğme değildir", () => {
    renderWithTheme(<QuotaBadge used={3} limit={5} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("remaining / remainingUsage 11 sözlükte sayıyı içerir", () => {
    for (const dict of [tr, de, fr, es, itMessages, pt, ptBR, nl, pl, ar]) {
      expect(dict.quotaBadge.remaining("2")).toContain("2");
      expect(dict.quotaBadge.remainingUsage("2", "5")).toMatch(/2[\s\S]*5|5[\s\S]*2/);
    }
    expect(fr.quotaBadge.remaining("1")).not.toBe(fr.quotaBadge.remaining("2").replace("2", "1"));
  });
});

describe("Sheet erişilebilirliği (6)", () => {
  it("closeLabel scrim adını ezer", () => {
    const onClose = vi.fn();
    renderWithTheme(<Sheet visible onClose={onClose} title="Filtre" closeLabel="Paneli kapat" />);
    fireEvent.click(screen.getByRole("button", { name: "Paneli kapat" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("onAccessibilityEscape onClose'u çağırır; dismissable=false iken çağırmaz", () => {
    const onClose = vi.fn();
    const { unmount } = renderWithTheme(<Sheet visible onClose={onClose} title="Filtre" />);
    const props = fiberProps(screen.getByRole("dialog", { name: "Filtre" }), "onAccessibilityEscape")!;
    act(() => (props.onAccessibilityEscape as () => void)());
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();

    const locked = vi.fn();
    renderWithTheme(<Sheet visible onClose={locked} dismissable={false} title="Kilitli" />);
    const lockedProps = fiberProps(screen.getByRole("dialog", { name: "Kilitli" }), "onAccessibilityEscape")!;
    act(() => (lockedProps.onAccessibilityEscape as () => void)());
    expect(locked).not.toHaveBeenCalled();
  });

  it("snap modunda da kaçış kapatır", () => {
    const onClose = vi.fn();
    renderWithTheme(<Sheet visible onClose={onClose} title="Snap" presentation="sheet" snapPoints={["40%", "90%"]} />);
    const props = fiberProps(screen.getByRole("dialog", { name: "Snap" }), "onAccessibilityEscape")!;
    act(() => (props.onAccessibilityEscape as () => void)());
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("modal kapsamı scrim'i de içerir (VoiceOver scrim'e ulaşır)", () => {
    renderWithTheme(<Sheet visible onClose={() => undefined} title="Filtre" testID="sh" />);
    const container = screen.getByTestId("sh");
    expect(fiberProps(container, "accessibilityViewIsModal")?.accessibilityViewIsModal).toBe(true);
    expect(container.contains(screen.getByTestId("ds-modal-scrim"))).toBe(true);
    // Panel artık modal kapsam değil (kardeş scrim gizlenmesin).
    expect(fiberProps(screen.getByRole("dialog", { name: "Filtre" }), "role")?.accessibilityViewIsModal).toBeUndefined();
  });

  it("dismissable=false iken scrim native erişilebilirlikten gizlenir", () => {
    renderWithTheme(<Sheet visible onClose={() => undefined} dismissable={false} title="Kilitli" />);
    const scrim = fiberProps(screen.getByTestId("ds-modal-scrim"), "accessibilityElementsHidden")!;
    expect(scrim.accessibilityElementsHidden).toBe(true);
    expect(scrim.importantForAccessibility).toBe("no-hide-descendants");
  });
});

describe("KeyboardAwareScreen transparent (7)", () => {
  const theme = resolveNativeTheme(getTheme("dolap"), "light");

  it("scroll={false}: varsayılan tema zemini, transparent ile zeminsiz", () => {
    const { unmount } = renderWithTheme(
      <KeyboardAwareScreen scroll={false} testID="kas">
        <Text>a</Text>
      </KeyboardAwareScreen>,
    );
    expect(screen.getByTestId("kas")).toHaveStyle({ backgroundColor: rgb(theme.colors.background) });
    unmount();
    renderWithTheme(
      <KeyboardAwareScreen scroll={false} transparent testID="kas2">
        <Text>b</Text>
      </KeyboardAwareScreen>,
    );
    expect(screen.getByTestId("kas2").style.backgroundColor).toBe("");
  });
});
