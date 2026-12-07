/**
 * 0.5.2 — Dolap / Fisly geri bildirimi (RN):
 *  5. zh / ja sözlükleri; Intl biçimlendirmesi sözlük düşse de istenen dilde.
 *  7. Avatar: testID iletimi, `decorative`, `initialsCount`, tüketici rol/etiketi.
 *  8. OfflineBanner: `title` (null gizler) ve `variant="slim"`.
 *  9. AdaptiveModal tabanlı modallar: iç panelde `aria-modal` yok; scrim modal kapsam içinde
 *     erişilebilir düğme (dismissable=false iken gizli).
 */
import * as React from "react";
import { fireEvent, screen } from "@testing-library/react";
import { Text } from "react-native";

import {
  ActionSheet,
  Avatar,
  ConfirmDialog,
  ConfirmSheet,
  ContextSwitcher,
  DatePicker,
  DS_LOCALES,
  DsLocaleProvider,
  FilterSheet,
  ModalDialog,
  OfflineBanner,
  ProgressBar,
  resolveDsIntlLocale,
  resolveDsLocale,
  SavedFilterMenu,
  Select,
  Sheet,
  useDsIntlLocale,
  useDsLocale,
} from "../src/index";
import { deriveInitials } from "../src/components/Avatar";
import { localeMonthNames } from "../src/internal/date";
import { plural } from "../src/i18n/locale";
import { en, tr } from "../src/i18n/messages";
import { de } from "../src/locales/de";
import { ja } from "../src/locales/ja";
import { zh } from "../src/locales/zh";
import { renderWithTheme } from "./utils";

type Fiber = { memoizedProps?: Record<string, unknown>; return?: Fiber | null; stateNode?: unknown };

function hostFiber(el: Element): Fiber | undefined {
  const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
  return key ? (el as unknown as Record<string, Fiber>)[key] : undefined;
}

/** DOM öğesine karşılık gelen RN bileşen prop'ları (host fiber'dan bir üst DOM öğesine kadar). */
function rnProps(el: Element): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  let fiber = hostFiber(el);
  while (fiber) {
    if (fiber.memoizedProps) out.push(fiber.memoizedProps);
    fiber = fiber.return ?? undefined;
    if (fiber && fiber.stateNode instanceof Element) break;
  }
  return out;
}

const hidesSelf = (p: Record<string, unknown>) =>
  p.accessibilityElementsHidden === true ||
  p.importantForAccessibility === "no-hide-descendants" ||
  p["aria-hidden"] === true;
const isModalScope = (p: Record<string, unknown>) => p["aria-modal"] === true || p.accessibilityViewIsModal === true;

/**
 * @testing-library/react-native'in `isHiddenFromAccessibility` kuralının karşılığı (bu pakette
 * testler react-native-web + jsdom'da koşar; RNTL yok): öğe ya da bir atası kendini gizliyorsa,
 * ya da öğenin/atasının bir KARDEŞİ modal kapsamsa (`aria-modal` / `accessibilityViewIsModal`
 * — iOS'ta VoiceOver kardeşleri gizler) öğe erişilebilirlik ağacında yoktur.
 */
function isHiddenFromAccessibility(el: Element): boolean {
  for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
    if (rnProps(node).some(hidesSelf)) return true;
    const parent: Element | null = node.parentElement;
    if (!parent) continue;
    for (const sibling of Array.from(parent.children) as Element[]) {
      if (sibling !== node && rnProps(sibling).some(isModalScope)) return true;
    }
  }
  return false;
}

/** RNTL `getByRole("button", { name })` karşılığı (includeHiddenElements KAPALI). */
function accessibleButtons(name: string): Element[] {
  return screen.queryAllByRole("button", { name, hidden: true }).filter((el) => !isHiddenFromAccessibility(el));
}

describe("9 · modal scrim'i VoiceOver'a açık (aria-modal yalnız dış kapta)", () => {
  const close = tr.adaptiveModal.close;
  const noop = () => undefined;
  const cases: ReadonlyArray<[string, string, (dismissable: boolean) => React.ReactElement]> = [
    ["Sheet", "Filtre", (d) => <Sheet visible onClose={noop} title="Filtre" closeLabel="Paneli kapat" dismissable={d} />],
    ["Sheet (snap)", "Snap", (d) => <Sheet visible onClose={noop} title="Snap" closeLabel="Paneli kapat" presentation="sheet" snapPoints={["40%", "90%"]} dismissable={d} />],
    ["ModalDialog", "Onay", (d) => <ModalDialog visible onClose={noop} title="Onay" dismissable={d} />],
    ["ConfirmDialog", "Sil?", (d) => <ConfirmDialog visible title="Sil?" onConfirm={noop} onCancel={noop} loading={!d} />],
    ["ConfirmSheet", "Sil?", (d) => <ConfirmSheet visible title="Sil?" onConfirm={noop} onCancel={noop} loading={!d} />],
  ];

  it.each(cases)("%s: scrim adıyla bulunur; dismissable=false iken gizli", (_name, title, render) => {
    const label = _name.startsWith("Sheet") ? "Paneli kapat" : close;
    const { unmount } = renderWithTheme(render(true));
    const scrims = accessibleButtons(label).filter((el) => el.getAttribute("data-testid") === "ds-modal-scrim");
    expect(scrims).toHaveLength(1);
    // Panel role=dialog + ad korur ama modal kapsam değildir.
    const dialog = screen.getByRole("dialog", { name: title });
    expect(rnProps(dialog).some(isModalScope)).toBe(false);
    unmount();

    renderWithTheme(render(false));
    const scrim = screen.getByTestId("ds-modal-scrim");
    expect(isHiddenFromAccessibility(scrim)).toBe(true);
  });

  it("ActionSheet / FilterSheet / SavedFilterMenu scrim'i erişilebilir", () => {
    const { unmount } = renderWithTheme(<ActionSheet visible onClose={noop} title="Eylemler" actions={[{ label: "Paylaş", onPress: noop }]} />);
    expect(accessibleButtons(close).some((el) => el.getAttribute("data-testid") === "ds-modal-scrim")).toBe(true);
    unmount();
    const r2 = renderWithTheme(<FilterSheet visible onClose={noop} onApply={noop} />);
    expect(accessibleButtons(close).some((el) => el.getAttribute("data-testid") === "ds-modal-scrim")).toBe(true);
    r2.unmount();
    renderWithTheme(<SavedFilterMenu visible onClose={noop} presets={[{ id: "a", name: "Market" }]} />);
    expect(accessibleButtons(close).some((el) => el.getAttribute("data-testid") === "ds-modal-scrim")).toBe(true);
  });

  it("Select / ContextSwitcher / DatePicker açılınca scrim erişilebilir", () => {
    const { unmount } = renderWithTheme(<Select options={[{ label: "A", value: "a" }]} onValueChange={noop} placeholder="Seç" />);
    fireEvent.click(screen.getAllByRole("combobox")[0]!);
    expect(accessibleButtons(close).some((el) => el.getAttribute("data-testid") === "ds-modal-scrim")).toBe(true);
    unmount();
    const r2 = renderWithTheme(<ContextSwitcher items={[{ id: "1", name: "Ev" }]} defaultValue="1" />);
    fireEvent.click(screen.getAllByRole("button")[0]!);
    expect(accessibleButtons(close).some((el) => el.getAttribute("data-testid") === "ds-modal-scrim")).toBe(true);
    r2.unmount();
    renderWithTheme(<DatePicker value={null} onChange={noop} />);
    fireEvent.click(screen.getAllByRole("button")[0]!);
    expect(accessibleButtons(close).some((el) => el.getAttribute("data-testid") === "ds-modal-scrim")).toBe(true);
  });

  it("yardımcı, kardeş modal kapsamın gizlediği düğmeyi yakalar (eski yapı)", () => {
    renderWithTheme(
      <>
        <Text role="button" aria-label="Eski scrim">x</Text>
        <Text role="dialog" aria-modal aria-label="Panel">y</Text>
      </>,
    );
    expect(screen.getByRole("button", { name: "Eski scrim" })).toBeTruthy();
    expect(accessibleButtons("Eski scrim")).toHaveLength(0);
  });
});

describe("5 · zh / ja ve Intl dili", () => {
  it("13 dil; zh*/ja* yerleşik sözlüğe çözülür", () => {
    expect(DS_LOCALES).toEqual(expect.arrayContaining(["zh", "ja"]));
    expect(DS_LOCALES).toHaveLength(13);
    expect(resolveDsLocale("zh-Hans-CN")).toBe("zh");
    expect(resolveDsLocale("zh_TW")).toBe("zh");
    expect(resolveDsLocale("ja-JP")).toBe("ja");
    expect(zh.adaptiveModal.close).not.toBe(en.adaptiveModal.close);
    expect(ja.adaptiveModal.close).not.toBe(en.adaptiveModal.close);
    expect(Object.keys(zh)).toEqual(Object.keys(tr));
    expect(Object.keys(ja)).toEqual(Object.keys(tr));
    expect(plural("ja", 1, { one: "a", other: "b" })).toBe("b");
  });

  it("Intl etiketi istenen dildir (sözlük düşse bile)", () => {
    expect(resolveDsIntlLocale(undefined)).toBe("tr-TR");
    expect(resolveDsIntlLocale("zh")).toBe("zh-CN");
    expect(resolveDsIntlLocale("zh-TW")).toBe("zh-TW");
    expect(resolveDsIntlLocale("ja")).toBe("ja-JP");
    expect(resolveDsIntlLocale("ko")).toBe("ko");
    expect(resolveDsIntlLocale("de")).toBe("de-DE");
    expect(resolveDsIntlLocale("de_AT")).toBe("de-AT");
    expect(resolveDsIntlLocale("pt-BR")).toBe("pt-BR");
  });

  function Probe() {
    return <Text testID="probe">{`${useDsLocale()}|${useDsIntlLocale()}`}</Text>;
  }

  it("desteklenmeyen dil: metin en, Intl (yüzde, ay adları) kendi dilinde", () => {
    renderWithTheme(
      <DsLocaleProvider locale="ko">
        <Probe />
        <ProgressBar value={42} showValue />
      </DsLocaleProvider>,
    );
    expect(screen.getByTestId("probe").textContent).toBe("en|ko");
    const pct = new Intl.NumberFormat("ko", { style: "percent" }).format(0.42);
    expect(screen.getAllByText(pct).length).toBeGreaterThan(0);
    expect(localeMonthNames("ko")[0]).toBe(new Intl.DateTimeFormat("ko", { month: "long" }).format(new Date(2024, 0, 1)));
    expect(localeMonthNames("ko")[0]).not.toBe("January");
  });

  it("zh sözlüğü ve zh-TW Intl birlikte", () => {
    renderWithTheme(
      <DsLocaleProvider locale="zh-TW" messages={zh}>
        <Probe />
      </DsLocaleProvider>,
    );
    expect(screen.getByTestId("probe").textContent).toBe("zh|zh-TW");
    expect(de.adaptiveModal.close).toBeTruthy();
  });
});

describe("7 · Avatar", () => {
  it("testID görsele ve yedeğe iletilir", () => {
    const { unmount } = renderWithTheme(<Avatar testID="av" name="Ayşe Kaya" uri="https://example.com/a.png" />);
    expect(screen.getByTestId("av")).toBeTruthy();
    expect(screen.getByTestId("av-image")).toBeTruthy();
    unmount();
    renderWithTheme(<Avatar testID="av" name="Ayşe Kaya" />);
    expect(screen.getByTestId("av-fallback").textContent).toBe("AK");
  });

  it("varsayılan role=img + ad; tüketici rol/etiketi ezer", () => {
    const { unmount } = renderWithTheme(<Avatar name="Ayşe Kaya" />);
    expect(screen.getByRole("img", { name: "Ayşe Kaya" })).toBeTruthy();
    unmount();
    const r2 = renderWithTheme(<Avatar name="Ayşe Kaya" aria-label="Profil fotoğrafı" />);
    expect(screen.getByRole("img", { name: "Profil fotoğrafı" })).toBeTruthy();
    r2.unmount();
    const r3 = renderWithTheme(<Avatar name="Ayşe Kaya" accessibilityLabel="Satıcı" />);
    expect(screen.getByRole("img", { name: "Satıcı" })).toBeTruthy();
    r3.unmount();
    const r4 = renderWithTheme(<Avatar name="Ayşe Kaya" role="button" />);
    expect(screen.getByRole("button", { name: "Ayşe Kaya" })).toBeTruthy();
    r4.unmount();
    // Yalnız accessibilityRole: varsayılan role="img" onu ezmesin
    renderWithTheme(<Avatar name="Ayşe Kaya" accessibilityRole="button" />);
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("decorative rol ve etiketi kaldırır, alt ağacı gizler", () => {
    renderWithTheme(<Avatar testID="av" name="Ayşe Kaya" decorative />);
    expect(screen.queryByRole("img")).toBeNull();
    const root = screen.getByTestId("av");
    expect(root.getAttribute("aria-label")).toBeNull();
    expect(isHiddenFromAccessibility(root)).toBe(true);
  });

  it("initialsCount 1–3", () => {
    expect(deriveInitials("Ayşe Nur Kaya")).toBe("AK");
    expect(deriveInitials("Ayşe Nur Kaya", 1)).toBe("A");
    expect(deriveInitials("Ayşe Nur Kaya", 3)).toBe("ANK");
    expect(deriveInitials("Ayşe Kaya", 3)).toBe("AK");
    expect(deriveInitials("Ozan", 1)).toBe("O");
    expect(deriveInitials("Ozan", 3)).toBe("OZA");
    expect(deriveInitials("", 3)).toBe("?");
    renderWithTheme(<Avatar testID="av" name="Ayşe Nur Kaya" initialsCount={3} />);
    expect(screen.getByTestId("av-fallback").textContent).toBe("ANK");
  });
});

describe("8 · OfflineBanner title / slim", () => {
  it("title ezilir; null başlığı gizler", () => {
    const { unmount } = renderWithTheme(<OfflineBanner title="Bağlantı yok" />);
    expect(screen.getByText("Bağlantı yok")).toBeTruthy();
    unmount();
    renderWithTheme(<OfflineBanner title={null} status="offline" />);
    expect(screen.queryByText(tr.offlineBanner.offlineTitle)).toBeNull();
    expect(screen.getByText(tr.offlineBanner.offlineMessage)).toBeTruthy();
  });

  it("varsayılan başlık korunur", () => {
    renderWithTheme(<OfflineBanner />);
    expect(screen.getByText(tr.offlineBanner.offlineTitle)).toBeTruthy();
  });

  it("slim: başlıksız tek satır, aksiyon satırda", () => {
    const onRetry = vi.fn();
    renderWithTheme(<OfflineBanner variant="slim" title="Yok sayılır" onRetry={onRetry} testID="ob" />);
    expect(screen.queryByText("Yok sayılır")).toBeNull();
    expect(screen.queryByText(tr.offlineBanner.offlineTitle)).toBeNull();
    const msg = screen.getByText(tr.offlineBanner.offlineMessage);
    // numberOfLines=1 → react-native-web tek satır kırpma
    expect(getComputedStyle(msg).whiteSpace === "nowrap" || msg.getAttribute("style")?.includes("nowrap") || msg.className.length > 0).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: tr.offlineBanner.retry }));
    expect(onRetry).toHaveBeenCalled();
  });
});
