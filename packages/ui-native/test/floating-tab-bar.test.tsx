/** Yüzen, kaydırınca küçülen alt menü: FloatingTabBar, kaydırma kancaları, Fab "tab-bar" kipi, Screen uyumu. */
import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { AccessibilityInfo, FlatList, Keyboard, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DsLocaleProvider,
  Fab,
  FloatingTabBar,
  KeyboardAwareScreen,
  ModalDialog,
  Screen,
  Sheet,
  TabBarScrollProvider,
  useTabBarCollapsed,
  useTabBarExpand,
  useTabBarScroll,
  useTabBarSpace,
  type FloatingTabBarItem,
  type FloatingTabBarProps,
} from "../src";
import { ar } from "../src/locales/ar";
import { de } from "../src/locales/de";
import { es } from "../src/locales/es";
import { fr } from "../src/locales/fr";
import { it as itDict } from "../src/locales/it";
import { ja } from "../src/locales/ja";
import { nl } from "../src/locales/nl";
import { pl } from "../src/locales/pl";
import { pt } from "../src/locales/pt";
import { ptBR } from "../src/locales/pt-BR";
import { zh } from "../src/locales/zh";
import { renderWithTheme } from "./utils";

const ITEMS: FloatingTabBarItem[] = [
  { value: "home", label: "Home", testID: "tab-home", icon: ({ color }) => <Text testID="icon-home" style={{ color }}>H</Text> },
  { value: "search", label: "Search", testID: "tab-search", icon: ({ color }) => <Text testID="icon-search" style={{ color }}>S</Text> },
  { value: "inbox", label: "Inbox", testID: "tab-inbox" },
];

/** iPhone: alt güvenli alan 34 → menü alttan 20pt (web, iOS ile aynı kuralı kullanır). */
const INSETS = { top: 59, right: 0, bottom: 34, left: 0 };
const MENU_SPACE = 20 + 62 + 16;
const FAB_SPACE = 52 + 12;

function Phone({ children, provider = true }: { children: React.ReactNode; provider?: boolean }) {
  return (
    <DsLocaleProvider locale="en">
      <SafeAreaInsetsContext.Provider value={INSETS}>
        {provider ? <TabBarScrollProvider>{children}</TabBarScrollProvider> : children}
      </SafeAreaInsetsContext.Provider>
    </DsLocaleProvider>
  );
}

function Bar(props: Partial<FloatingTabBarProps>) {
  return <FloatingTabBar testID="bar" items={ITEMS} value="home" onValueChange={() => undefined} {...props} />;
}

/** jsdom yerleşim hesaplamaz: kaydırma kabına ölçü verip gerçek scroll olayı yayar. */
function scrollable(testID: string, contentHeight = 2000, viewportHeight = 800) {
  const node = screen.getByTestId(testID);
  const size = { contentHeight };
  Object.defineProperty(node, "scrollHeight", { configurable: true, get: () => size.contentHeight });
  Object.defineProperty(node, "offsetHeight", { configurable: true, value: viewportHeight });
  return {
    node,
    size,
    to: (y: number, after = 20) =>
      act(() => {
        vi.advanceTimersByTime(after);
        node.scrollTop = y;
        fireEvent.scroll(node);
      }),
  };
}

const expandButton = () => screen.queryByTestId("bar-expand");
const settle = () => act(async () => { await vi.advanceTimersByTimeAsync(400); });

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("FloatingTabBar", () => {
  it("açıkken sekme listesi: etiket, seçili durum, dokunma, uzun basma", () => {
    const onValueChange = vi.fn();
    const onLongPress = vi.fn();
    const items = ITEMS.map((item) => (item.value === "search" ? { ...item, onLongPress } : item));
    renderWithTheme(<Phone><Bar items={items} onValueChange={onValueChange} /></Phone>);
    const list = screen.getByRole("tablist", { name: "Main menu" });
    expect(within(list).getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "Home" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "Search" }).getAttribute("aria-selected")).toBe("false");
    expect(expandButton()).toBeNull();

    fireEvent.click(screen.getByTestId("tab-search"));
    // Etkin sekmeye yeniden dokunma da bildirilir (başa dön / yığını sıfırla).
    fireEvent.click(screen.getByTestId("tab-home"));
    expect(onValueChange.mock.calls).toEqual([["search"], ["home"]]);
  });

  it("etkin ikon ön plan, diğerleri soluk metin rengini alır", () => {
    renderWithTheme(<Phone><Bar /></Phone>);
    const color = (id: string) => getComputedStyle(screen.getByTestId(id)).color;
    expect(color("icon-home")).not.toBe(color("icon-search"));
  });

  it("rozet: sayı, 99+, metin, nokta; 0 / boş / false gizli", () => {
    const badges: Array<[FloatingTabBarItem["badge"], string, string]> = [
      [1, "Home, 1 notification", "1"],
      [120, "Home, 120 notifications", "99+"],
      ["New", "Home, New", "New"],
      [true, "Home, new notifications", ""],
      [0, "Home", ""],
      ["  ", "Home", ""],
      [false, "Home", ""],
    ];
    for (const [badge, name, text] of badges) {
      const view = renderWithTheme(<Phone><Bar items={[{ value: "home", label: "Home", badge }]} /></Phone>);
      expect(screen.getByRole("tab", { name }).textContent).toBe(text);
      view.unmount();
    }
  });

  it("devre dışı sekme basılamaz", () => {
    const onValueChange = vi.fn();
    renderWithTheme(
      <Phone><Bar items={[...ITEMS, { value: "x", label: "Locked", disabled: true }]} onValueChange={onValueChange} /></Phone>,
    );
    const tab = screen.getByRole("tab", { name: "Locked" });
    expect(tab.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(tab);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("denetimli küçük hâl: tek düğme, sekmeler erişilebilirlik ağacında ve odakta yok", () => {
    const onExpand = vi.fn();
    const onValueChange = vi.fn();
    renderWithTheme(<Phone provider={false}><Bar collapsed onExpand={onExpand} onValueChange={onValueChange} /></Phone>);
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(screen.getByTestId("tab-search").getAttribute("tabindex")).toBe("-1");
    expect(getComputedStyle(screen.getByTestId("tab-search").parentElement!).pointerEvents).toBe("none");
    const button = screen.getByRole("button", { name: "Open menu, Home" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(button);
    expect(onExpand).toHaveBeenCalledTimes(1);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("etkin sekme bulunamazsa küçük düğme yalnız 'menüyü aç' der", () => {
    renderWithTheme(<Phone><Bar collapsed value="hidden-route" /></Phone>);
    expect(screen.getByRole("button", { name: "Open menu" })).toBeTruthy();
  });

  it.each(["ltr", "rtl"] as const)("%s: etkin ikon küçük düğmenin ortasına kayar", async (direction) => {
    renderWithTheme(<Phone><Bar collapsed value="inbox" /></Phone>, { direction });
    await settle();
    // Pencere 390: hap 350, sekme payı (350 − 16) / 3; üçüncü sekmenin ortası 8 + 2,5 pay.
    const travel = 25 - (8 + ((350 - 16) / 3) * 2.5);
    const moved = screen.getByTestId("tab-inbox").firstElementChild as HTMLElement;
    const x = Number(moved.style.transform.match(/translateX\((-?[\d.]+)px\)/)![1]);
    expect(x).toBeCloseTo(direction === "rtl" ? -travel : travel, 1);
  });

  it("bulanıklık yoksa zemin neredeyse opaktır: alttaki yazı ikonlara karışmaz", () => {
    renderWithTheme(<Phone><Bar /></Phone>);
    const tablist = screen.getByRole("tablist");
    const fill = tablist.previousElementSibling!.firstElementChild as HTMLElement;
    expect(getComputedStyle(fill).backgroundColor).toMatch(/^rgba\(.*0\.96\)$/);
  });

  it("renderBackground karşıtlığı güvenli rengi ve küçük durumunu alır", () => {
    const renderBackground = vi.fn(() => <View testID="glass" />);
    renderWithTheme(<Phone><Bar collapsed renderBackground={renderBackground} /></Phone>);
    expect(screen.getByTestId("glass")).toBeTruthy();
    expect(renderBackground).toHaveBeenCalledWith({ color: expect.stringMatching(/^rgba\(.*0\.86\)$/), collapsed: true });
  });

  it.each(Object.entries({ de, fr, es, it: itDict, pt, "pt-BR": ptBR, nl, pl, ar, zh, ja }))(
    "%s: küçük düğmenin adı çevrilir ve etkin sekmeyi içerir",
    (locale, messages) => {
      renderWithTheme(<DsLocaleProvider locale={locale} messages={messages}><Bar collapsed /></DsLocaleProvider>);
      const name = screen.getByTestId("bar-expand").getAttribute("aria-label")!;
      expect(name).toContain("Home");
      expect(name).not.toContain("Open menu");
      expect(name).not.toContain("Menüyü aç");
    },
  );
});

describe("kaydırma", () => {
  function List({ onScroll }: { onScroll?: () => void }) {
    return (
      <ScrollView testID="list" {...useTabBarScroll({ onScroll })}>
        <Text>içerik</Text>
      </ScrollView>
    );
  }

  it("aşağı kaydırınca küçülür; düğme açar ve sekmeyi değiştirmez; yukarı kaydırınca açılır", () => {
    const onValueChange = vi.fn();
    renderWithTheme(<Phone><List /><Bar onValueChange={onValueChange} /></Phone>);
    const list = scrollable("list");
    list.to(0);
    list.to(200);
    fireEvent.click(expandButton()!);
    expect(expandButton()).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    // Kaldırılan düğmenin odağı kaybolmaz.
    expect(document.activeElement).toBe(screen.getByRole("tab", { selected: true }));
    // Süren ivme menüyü hemen geri küçültmez.
    list.to(240);
    expect(expandButton()).toBeNull();
    list.to(245, 500);
    list.to(300);
    expect(expandButton()).toBeTruthy();
    list.to(250);
    expect(expandButton()).toBeNull();
  });

  it("sığan içerikte küçülmez", () => {
    renderWithTheme(<Phone><List /><Bar /></Phone>);
    const list = scrollable("list", 805, 800);
    list.to(0);
    list.to(100);
    expect(expandButton()).toBeNull();
  });

  it("kaydırma olayları render üretmez; işlevler sabittir; listenin onScroll'u da çağrılır", () => {
    let renders = 0;
    const identities = new Set<unknown>();
    const own = vi.fn();
    function Counted() {
      renders += 1;
      const props = useTabBarScroll({ onScroll: () => own() });
      identities.add(props.onScroll);
      useTabBarSpace();
      return <ScrollView testID="list" {...props}><Text>içerik</Text></ScrollView>;
    }
    let collapsedRenders = 0;
    function Reader() {
      collapsedRenders += 1;
      useTabBarCollapsed();
      return null;
    }
    renderWithTheme(<Phone><Counted /><Reader /></Phone>);
    const list = scrollable("list");
    const before = renders;
    const readerBefore = collapsedRenders;
    for (let y = 0; y <= 1000; y += 10) list.to(y);
    expect(own.mock.calls.length).toBeGreaterThan(90);
    expect(renders).toBe(before);
    expect(identities.size).toBe(1);
    expect(collapsedRenders).toBe(readerBefore + 1);
  });

  it("sekme değişince ve expand() ile açılır", () => {
    let expand = () => undefined as void;
    function Grab() {
      expand = useTabBarExpand();
      return null;
    }
    const tree = (value: string) => <Phone><List /><Grab /><Bar value={value} /></Phone>;
    const view = renderWithTheme(tree("home"));
    const list = scrollable("list");
    list.to(0);
    list.to(200);
    expect(expandButton()).toBeTruthy();
    view.rerender(tree("search"));
    expect(expandButton()).toBeNull();

    list.to(260, 500);
    expect(expandButton()).toBeTruthy();
    act(() => expand());
    expect(expandButton()).toBeNull();
  });

  it("iç yığında ekran açılınca ve kapanınca menü açılır", () => {
    const tree = (detail: boolean) => (
      <Phone><List />{detail ? <Screen scroll scrollViewProps={{ testID: "detail" }}><Text>ayrıntı</Text></Screen> : null}<Bar /></Phone>
    );
    const view = renderWithTheme(tree(false));
    const list = scrollable("list");
    list.to(0);
    list.to(200);
    view.rerender(tree(true));
    expect(expandButton()).toBeNull();
    const detail = scrollable("detail");
    detail.to(0);
    detail.to(200);
    expect(expandButton()).toBeTruthy();
    view.rerender(tree(false));
    expect(expandButton()).toBeNull();
  });

  it("listelerin hafızası ayrıdır: ikinci listenin konumu sıçrama sayılmaz", () => {
    function Second() {
      return <FlatList testID="second" data={["a"]} renderItem={() => <Text>a</Text>} {...useTabBarScroll()} />;
    }
    renderWithTheme(<Phone><List /><Second /><Bar /></Phone>);
    const first = scrollable("list");
    const second = scrollable("second");
    second.to(900);
    first.to(0);
    first.to(5);
    second.to(903);
    expect(expandButton()).toBeNull();
    second.to(913);
    expect(expandButton()).toBeTruthy();
  });

  it("kaydırma olmadan kısalan içerik sığıyorsa menü açılır (yalnız küçülten listede)", () => {
    const handlers: Array<ReturnType<typeof useTabBarScroll>> = [];
    function Capture({ index }: { index: number }) {
      handlers[index] = useTabBarScroll();
      return null;
    }
    renderWithTheme(<Phone><Capture index={0} /><Capture index={1} /><Bar /></Phone>);
    const event = (y: number) =>
      ({ nativeEvent: { contentOffset: { x: 0, y }, contentSize: { width: 390, height: 2000 }, layoutMeasurement: { width: 390, height: 800 } } }) as never;
    act(() => {
      handlers[1]!.onScroll!(event(0));
      handlers[0]!.onScroll!(event(0));
      handlers[0]!.onScroll!(event(100));
    });
    expect(expandButton()).toBeTruthy();
    act(() => handlers[1]!.onContentSizeChange!(390, 300));
    expect(expandButton()).toBeTruthy();
    act(() => handlers[0]!.onContentSizeChange!(390, 300));
    expect(expandButton()).toBeNull();
    // Ölçüsüz (test ortamı) olaylar hata vermez.
    act(() => handlers[0]!.onScroll!({ nativeEvent: {} } as never));
  });
});

describe("klavye ve ekran okuyucu", () => {
  function onPlatform(os: string, run: () => Promise<void> | void) {
    const original = Platform.OS;
    (Platform as { OS: string }).OS = os;
    return Promise.resolve(run()).finally(() => {
      (Platform as { OS: string }).OS = original;
    });
  }

  it.each([
    ["ios", "keyboardWillShow", "keyboardWillHide"],
    ["android", "keyboardDidShow", "keyboardDidHide"],
  ])("%s: klavye açılınca menü ve Fab gizlenir, kapanınca döner", (os, showEvent, hideEvent) => {
    const listeners = new Map<string, () => void>();
    vi.spyOn(Keyboard, "addListener").mockImplementation(((event: string, listener: () => void) => {
      listeners.set(event, listener);
      return { remove: () => listeners.delete(event) };
    }) as never);
    return onPlatform(os, () => {
      const view = renderWithTheme(<Phone><Fab testID="fab" position="tab-bar" /><Bar /></Phone>);
      expect([...listeners.keys()].sort()).toEqual([showEvent, hideEvent].sort());
      act(() => listeners.get(showEvent)!());
      expect(screen.getByTestId("bar").getAttribute("aria-hidden")).toBe("true");
      expect(screen.getByTestId("fab").getAttribute("aria-hidden")).toBe("true");
      expect(screen.queryAllByRole("tab")).toHaveLength(0);
      act(() => listeners.get(hideEvent)!());
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      expect(screen.getByTestId("fab").getAttribute("aria-hidden")).not.toBe("true");
      view.unmount();
      expect(listeners.size).toBe(0);
    });
  });

  it("hidden prop'u klavye durumunu ezer", () => {
    renderWithTheme(<Phone><Bar hidden /></Phone>);
    expect(screen.getByTestId("bar").getAttribute("aria-hidden")).toBe("true");
  });

  it("ekran okuyucu açıkken küçülmez; açılırken küçükse açılır", () => {
    let change = (_: boolean) => undefined as void;
    vi.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(false);
    vi.spyOn(AccessibilityInfo, "addEventListener").mockImplementation(((event: string, listener: (v: boolean) => void) => {
      if (event === "screenReaderChanged") change = listener;
      return { remove: () => undefined };
    }) as never);
    return onPlatform("ios", async () => {
      renderWithTheme(<Phone><Screen scroll scrollViewProps={{ testID: "list" }} /><Bar /></Phone>);
      await settle();
      const list = scrollable("list");
      list.to(0);
      list.to(200);
      expect(expandButton()).toBeTruthy();
      act(() => change(true));
      expect(expandButton()).toBeNull();
      list.to(400, 500);
      list.to(600);
      expect(expandButton()).toBeNull();
      act(() => change(false));
      list.to(700, 500);
      expect(expandButton()).toBeTruthy();
    });
  });
});

describe('Fab position="tab-bar"', () => {
  const liftOf = (id: string) => {
    const match = screen.getByTestId(id).style.transform.match(/translateY\((-?[\d.]+)px\)/);
    return match === null ? 0 : Number(match[1]);
  };
  const bottomOf = (id: string) => parseFloat(getComputedStyle(screen.getByTestId(id)).bottom);

  it("açık menünün 12pt üstünde, küçükken menü düğmesiyle aynı ortada", async () => {
    const view = renderWithTheme(<Phone><Fab testID="fab" position="tab-bar" tabBarCollapsed={false} /></Phone>);
    await settle();
    expect(bottomOf("fab") - liftOf("fab")).toBe(20 + 62 + 12);
    view.rerender(<Phone><Fab testID="fab" position="tab-bar" tabBarCollapsed /></Phone>);
    await settle();
    // Düğme 50pt ve alttan 20: ortası 45. Fab 52pt.
    expect(bottomOf("fab") - liftOf("fab") + 26).toBe(45);
  });

  it("kaydırmayı izler; bottom-right kipi menüden etkilenmez", async () => {
    renderWithTheme(
      <Phone>
        <Screen scroll scrollViewProps={{ testID: "list" }} />
        <Fab testID="fab" position="tab-bar" />
        <Fab testID="corner" position="bottom-right" />
        <Bar />
      </Phone>,
    );
    await settle();
    expect(liftOf("fab")).toBe(-75);
    const corner = [bottomOf("corner"), liftOf("corner")];
    const list = scrollable("list");
    list.to(0);
    list.to(200);
    await settle();
    expect(liftOf("fab")).toBe(0);
    expect([bottomOf("corner"), liftOf("corner")]).toEqual(corner);
    expect(corner[0]).toBe(16 + 34);
  });
});

describe("useTabBarSpace ve Screen", () => {
  const paddingBottom = (node: Element) => parseFloat(getComputedStyle(node).paddingBottom) || 0;
  function Space({ fab }: { fab?: boolean }) {
    return <Text testID={`space-${fab}`}>{useTabBarSpace({ fab })}</Text>;
  }

  it("güvenli alan + menü + pay; Fab varsa kendiliğinden eklenir, fab ile ezilir", () => {
    const tree = (withFab: boolean) => (
      <Phone><Space /><Space fab={false} /><Space fab />{withFab ? <Fab position="tab-bar" /> : null}</Phone>
    );
    const value = (id: string) => Number(screen.getByTestId(id).textContent);
    const view = renderWithTheme(tree(false));
    expect(value("space-undefined")).toBe(MENU_SPACE);
    expect(value("space-true")).toBe(MENU_SPACE + FAB_SPACE);
    view.rerender(tree(true));
    expect(value("space-undefined")).toBe(MENU_SPACE + FAB_SPACE);
    expect(value("space-false")).toBe(MENU_SPACE);
    view.rerender(tree(false));
    expect(value("space-undefined")).toBe(MENU_SPACE);
  });

  it("sağlayıcı yoksa kancalar etkisiz, enabled={false} aynı", () => {
    const own = () => undefined;
    const seen: unknown[] = [];
    function Probe() {
      seen.push(useTabBarScroll(), useTabBarScroll({ onScroll: own }), useTabBarSpace({ fab: true }), useTabBarCollapsed());
      useTabBarExpand()();
      return null;
    }
    const expected = [{}, { onScroll: own, scrollEventThrottle: 16 }, 0, false];
    renderWithTheme(<Phone provider={false}><Probe /></Phone>);
    expect(seen.splice(0).slice(0, 4)).toEqual(expected);
    renderWithTheme(<Phone><TabBarScrollProvider enabled={false}><Probe /></TabBarScrollProvider></Phone>);
    expect(seen.slice(0, 4)).toEqual(expected);
  });

  it("Screen: sağlayıcı yokken DOM, menü eklenmeden önceki hâliyle aynı", () => {
    renderWithTheme(
      <Phone provider={false}>
        <Screen testID="screen" scroll scrollViewProps={{ testID: "list" }} contentContainerStyle={{ paddingBottom: 5 }}><Text>a</Text></Screen>
        <Screen testID="plain" contentProps={{ testID: "plain-content" }}><Text>b</Text></Screen>
      </Phone>,
    );
    expect(paddingBottom(screen.getByTestId("screen"))).toBe(34);
    expect(paddingBottom(screen.getByTestId("list").firstElementChild!)).toBe(5);
    expect(paddingBottom(screen.getByTestId("plain"))).toBe(34);
    expect(paddingBottom(screen.getByTestId("plain-content"))).toBe(24);
  });

  it("Screen: menü varken boşluk içeriğe eklenir, güvenli alan iki kez uygulanmaz", () => {
    renderWithTheme(
      <Phone>
        <Screen testID="screen" scroll scrollViewProps={{ testID: "list" }}><Text>a</Text></Screen>
        <Screen testID="own" scroll scrollViewProps={{ testID: "own-list" }} contentContainerStyle={{ paddingVertical: 40 }}><Text>a</Text></Screen>
        <Screen testID="plain" contentProps={{ testID: "plain-content" }}><Text>b</Text></Screen>
        <Screen testID="raw" tabBarSpace={false} contentProps={{ testID: "raw-content" }}><Text>c</Text></Screen>
      </Phone>,
    );
    const top = parseFloat(getComputedStyle(screen.getByTestId("screen")).paddingTop);
    expect(top).toBe(59);
    for (const id of ["screen", "own", "plain", "raw"]) expect(paddingBottom(screen.getByTestId(id))).toBe(0);
    expect(paddingBottom(screen.getByTestId("list").firstElementChild!)).toBe(24 + MENU_SPACE);
    expect(paddingBottom(screen.getByTestId("own-list").firstElementChild!)).toBe(40 + MENU_SPACE);
    expect(paddingBottom(screen.getByTestId("plain-content"))).toBe(24 + MENU_SPACE);
    expect(paddingBottom(screen.getByTestId("raw-content"))).toBe(24);
  });

  it("başka sekmedeki Fab'ın payı { fab: false } ile dışarıda kalır", () => {
    const fabOff = { fab: false };
    renderWithTheme(
      <Phone>
        <Fab position="tab-bar" accessibilityLabel="Yeni" />
        <Screen contentProps={{ testID: "fab" }}><Text>a</Text></Screen>
        <Screen tabBarSpace={fabOff} contentProps={{ testID: "no-fab" }}><Text>b</Text></Screen>
        <KeyboardAwareScreen scroll tabBarSpace={fabOff} scrollViewProps={{ testID: "keyboard" }}><Text>c</Text></KeyboardAwareScreen>
        <KeyboardAwareScreen scroll={false} tabBarSpace={fabOff} contentProps={{ testID: "bare" }}><Text>d</Text></KeyboardAwareScreen>
      </Phone>,
    );
    expect(paddingBottom(screen.getByTestId("fab"))).toBe(24 + MENU_SPACE + 52 + 12);
    expect(paddingBottom(screen.getByTestId("no-fab"))).toBe(24 + MENU_SPACE);
    expect(paddingBottom(screen.getByTestId("keyboard").firstElementChild!)).toBe(24 + MENU_SPACE);
    expect(paddingBottom(screen.getByTestId("bare"))).toBe(MENU_SPACE);
  });

  it("Screen: scrollViewProps.onScroll menüyle birlikte çalışır", () => {
    const onScroll = vi.fn();
    renderWithTheme(<Phone><Screen scroll scrollViewProps={{ testID: "list", onScroll }} /><Bar /></Phone>);
    const list = scrollable("list");
    list.to(0);
    list.to(200);
    expect(onScroll).toHaveBeenCalledTimes(2);
    expect(expandButton()).toBeTruthy();
  });

  it("KeyboardAwareScreen: footer boşluğu alır, içerik almaz; çıplak kipte yalnız açıkça istenince", () => {
    renderWithTheme(
      <Phone>
        <KeyboardAwareScreen scrollViewProps={{ testID: "form" }} footer={<Text testID="footer">Devam</Text>}><Text>a</Text></KeyboardAwareScreen>
        <KeyboardAwareScreen scrollViewProps={{ testID: "nofooter" }}><Text>a</Text></KeyboardAwareScreen>
        <KeyboardAwareScreen testID="bare" scroll={false} edges={["bottom"]}><Text testID="bare-child">a</Text></KeyboardAwareScreen>
        <KeyboardAwareScreen scroll={false} padded tabBarSpace contentProps={{ testID: "bare-content" }}><Text>a</Text></KeyboardAwareScreen>
      </Phone>,
    );
    expect(paddingBottom(screen.getByTestId("footer").parentElement!)).toBe(12 + MENU_SPACE);
    expect(paddingBottom(screen.getByTestId("form").firstElementChild!)).toBe(24);
    expect(paddingBottom(screen.getByTestId("nofooter").firstElementChild!)).toBe(24 + MENU_SPACE);
    expect(paddingBottom(screen.getByTestId("bare"))).toBe(0);
    expect(paddingBottom(screen.getByTestId("bare-content"))).toBe(24 + MENU_SPACE);
  });

  it("KeyboardAwareScreen: sağlayıcı yokken footer ve kenarlar değişmez", () => {
    renderWithTheme(
      <Phone provider={false}>
        <KeyboardAwareScreen scrollViewProps={{ testID: "form" }} footer={<Text testID="footer">Devam</Text>}><Text>a</Text></KeyboardAwareScreen>
        <KeyboardAwareScreen testID="bare" scroll={false} edges={["bottom"]}><Text>a</Text></KeyboardAwareScreen>
      </Phone>,
    );
    expect(paddingBottom(screen.getByTestId("footer").parentElement!)).toBe(12);
    expect(paddingBottom(screen.getByTestId("form").firstElementChild!)).toBe(24);
    expect(paddingBottom(screen.getByTestId("bare"))).toBe(34);
  });

  it("paketin modalleri menünün dışındadır: içlerinde boşluk 0", () => {
    renderWithTheme(
      <Phone>
        <Sheet visible onClose={() => undefined}><Space fab /></Sheet>
        <ModalDialog visible title="t" onClose={() => undefined}><Space fab={false} /></ModalDialog>
      </Phone>,
    );
    expect(screen.getByTestId("space-true").textContent).toBe("0");
    expect(screen.getByTestId("space-false").textContent).toBe("0");
  });
});

it("tema sağlayıcısı olmadan da çizilir", () => {
  render(<FloatingTabBar items={ITEMS} value="home" onValueChange={() => undefined} />);
  expect(screen.getAllByRole("tab")).toHaveLength(3);
});
