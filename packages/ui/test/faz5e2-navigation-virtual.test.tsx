/**
 * Faz 5e-2 — Toolbar, Menubar, NavigationMenu, KeyboardShortcutsHelp (+ useHotkey), VirtualList.
 */
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  DsLocaleProvider,
  DsThemeProvider,
  KeyboardShortcutsHelp,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarTrigger,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
  VirtualList,
  computeVirtualRange,
  filterShortcutGroups,
  matchesHotkey,
  type KeyboardShortcutGroup,
  type VirtualListHandle,
} from "../src";

function mockRtlComputedStyle() {
  // jsdom `direction` kalıtımını hesaplamaz; computed style'ı RTL olarak taklit et.
  const original = window.getComputedStyle;
  const spy = vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
    const style = original(el, pseudo);
    return new Proxy(style, {
      get: (target, prop) => (prop === "direction" ? "rtl" : Reflect.get(target, prop, target)),
    });
  });
  return spy;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Toolbar", () => {
  function Bar(props: { dir?: "ltr" | "rtl"; onBold?: () => void }) {
    return (
      <Toolbar aria-label="Biçimlendirme" dir={props.dir}>
        <ToolbarToggleGroup type="multiple" aria-label="Stil">
          <ToolbarToggleItem value="bold" aria-label="Kalın">B</ToolbarToggleItem>
          <ToolbarToggleItem value="italic" aria-label="İtalik">I</ToolbarToggleItem>
        </ToolbarToggleGroup>
        <ToolbarSeparator />
        <ToolbarButton onClick={props.onBold}>Paylaş</ToolbarButton>
      </Toolbar>
    );
  }

  it("roving tabindex: tek Tab durağı, oklar odağı taşır ama etkinleştirmez, Home/End", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Bar onBold={onClick} />);
    expect(screen.getByRole("toolbar", { name: "Biçimlendirme" })).toHaveAttribute("aria-orientation", "horizontal");
    const bold = screen.getByRole("button", { name: "Kalın" });
    const italic = screen.getByRole("button", { name: "İtalik" });
    const share = screen.getByRole("button", { name: "Paylaş" });

    await user.tab();
    expect(bold).toHaveFocus();
    expect([bold, italic, share].filter((b) => b.tabIndex === 0)).toHaveLength(1);

    await user.keyboard("{ArrowRight}");
    expect(italic).toHaveFocus();
    expect(italic).toHaveAttribute("aria-pressed", "false");
    await user.keyboard("{End}");
    expect(share).toHaveFocus();
    expect(onClick).not.toHaveBeenCalled();
    await user.keyboard("{Home}");
    expect(bold).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(share).toHaveFocus(); // döngüsel

    await user.tab();
    expect(document.body).toHaveFocus(); // toolbar tek durak
  });

  it("RTL (dir prop): Sol ok ileri, Sağ ok geri gider", async () => {
    const user = userEvent.setup();
    render(<Bar dir="rtl" />);
    await user.tab();
    expect(screen.getByRole("button", { name: "Kalın" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: "İtalik" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Kalın" })).toHaveFocus();
  });

  it("RTL (belge yönü, prop/provider yok): yön hesaplanmış stilden algılanır", async () => {
    mockRtlComputedStyle();
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Bar />
      </div>,
    );
    expect(screen.getAllByRole("toolbar")).toHaveLength(1);
    expect(screen.getByRole("group", { name: "Stil" })).toBeInTheDocument();
    expect(screen.getByRole("toolbar", { name: "Biçimlendirme" })).toHaveAttribute("dir", "rtl");
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: "İtalik" })).toHaveFocus();
  });
});

describe("Menubar", () => {
  function App() {
    return (
      <Menubar aria-label="Uygulama menüsü">
        <MenubarMenu>
          <MenubarTrigger>Dosya</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              Yeni sekme <MenubarShortcut>⌘T</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>Yazdır</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Görünüm</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked>Yer imleri çubuğu</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    );
  }

  it("klavyeyle açılır; oklar menüler arasında gezer", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole("menubar")).toBeInTheDocument();
    await user.tab();
    const file = screen.getByRole("menuitem", { name: "Dosya" });
    expect(file).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("menuitem", { name: "Görünüm" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(file).toHaveFocus();

    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: /Yeni sekme/ })).toBeInTheDocument();
    expect(file).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});

describe("RTL — DsThemeProvider (DirectionProvider) üzerinden", () => {
  it("Menubar ve Toolbar'da ←/→ ters çalışır", async () => {
    const user = userEvent.setup();
    render(
      <DsThemeProvider applyTo="self" dir="rtl">
        <Menubar aria-label="Menü">
          <MenubarMenu>
            <MenubarTrigger>Dosya</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>Yeni</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Görünüm</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>Yakınlaştır</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <Toolbar aria-label="Araçlar">
          <ToolbarButton>Bir</ToolbarButton>
          <ToolbarButton>İki</ToolbarButton>
        </Toolbar>
      </DsThemeProvider>,
    );
    await user.tab();
    expect(screen.getByRole("menuitem", { name: "Dosya" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("menuitem", { name: "Görünüm" })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole("button", { name: "Bir" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: "İki" })).toHaveFocus();
  });
});

describe("NavigationMenu", () => {
  it("tetikleyici paneli açar; düz bağlantılar listelenir", async () => {
    const user = userEvent.setup();
    render(
      <NavigationMenu aria-label="Ana gezinme">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Ürünler</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#analiz">Analiz</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#fiyat">Fiyatlandırma</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    expect(screen.getByRole("navigation", { name: "Ana gezinme" })).toBeInTheDocument();
    const trigger = screen.getByRole("button", { name: "Ürünler" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findByRole("link", { name: "Analiz" })).toBeInTheDocument();
  });
});

const groups: KeyboardShortcutGroup[] = [
  {
    group: "Genel",
    items: [
      { keys: ["Mod", "K"], label: "Komut paletini aç" },
      { keys: ["?"], label: "Kısayolları göster" },
    ],
  },
  {
    group: "Düzenleme",
    items: [
      { keys: ["Mod", "S"], label: "Kaydet" },
      { keys: ["Mod", "Shift", "I"], label: "İçe aktar" },
    ],
  },
];

describe("matchesHotkey / filterShortcutGroups", () => {
  it("Mod platforma göre ⌘ ya da Ctrl'dir; sembolde Shift yok sayılır", () => {
    const ev = (key: string, m: Partial<Record<"ctrlKey" | "metaKey" | "altKey" | "shiftKey", boolean>> = {}) => ({
      key,
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      ...m,
    });
    expect(matchesHotkey(ev("k", { metaKey: true }), "Mod+K", "mac")).toBe(true);
    expect(matchesHotkey(ev("k", { ctrlKey: true }), "Mod+K", "mac")).toBe(false);
    expect(matchesHotkey(ev("k", { ctrlKey: true }), "Mod+K", "other")).toBe(true);
    expect(matchesHotkey(ev("?", { shiftKey: true }), "?")).toBe(true);
    expect(matchesHotkey(ev("?", { ctrlKey: true }), "?")).toBe(false);
    expect(matchesHotkey(ev("K", { ctrlKey: true, shiftKey: true }), "Mod+K", "other")).toBe(false);
  });

  it("filtre Türkçe İ/ı ve aksan duyarsız; grup adı da eşleşir", () => {
    expect(filterShortcutGroups(groups, "ice").flatMap((g) => g.items.map((i) => i.label))).toEqual(["İçe aktar"]);
    expect(filterShortcutGroups(groups, "İÇE")[0]?.items).toHaveLength(1);
    expect(filterShortcutGroups(groups, "duzenleme")[0]?.items).toHaveLength(2);
    expect(filterShortcutGroups(groups, "yok-boyle")).toEqual([]);
  });
});

describe("KeyboardShortcutsHelp", () => {
  it("? ile açılır, yazı alanında açılmaz; arama süzer ve boş durum gösterir", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <>
        <input aria-label="Not" />
        <KeyboardShortcutsHelp groups={groups} platform="mac" onOpenChange={onOpenChange} />
      </>,
    );
    await user.click(screen.getByRole("textbox", { name: "Not" }));
    await user.keyboard("?");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Not" })).toHaveValue("?");

    (document.activeElement as HTMLElement).blur();
    await user.keyboard("?");
    const dialog = await screen.findByRole("dialog", { name: "Klavye kısayolları" });
    expect(onOpenChange).toHaveBeenCalledWith(true);
    // mac: Mod → ⌘ + ekran okuyucu adı
    expect(within(dialog).getAllByText("⌘").length).toBeGreaterThan(0);
    expect(within(dialog).getAllByText("Command").length).toBeGreaterThan(0);

    const search = within(dialog).getByRole("searchbox", { name: "Kısayollarda ara" });
    await user.type(search, "kayd");
    expect(within(dialog).getByText("Kaydet")).toBeInTheDocument();
    expect(within(dialog).queryByText("Komut paletini aç")).not.toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "zzz");
    expect(within(dialog).getByRole("status")).toHaveTextContent("Eşleşen kısayol yok.");
  });

  it("Windows/Linux'ta Ctrl gösterir; hotkey={false} dinlemez; en sözlüğü", async () => {
    const user = userEvent.setup();
    render(
      <DsLocaleProvider locale="en">
        <KeyboardShortcutsHelp groups={groups} platform="other" hotkey={false} />
      </DsLocaleProvider>,
    );
    await user.keyboard("?");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("kontrollü açık durumda Ctrl kapakları ve İngilizce başlık", () => {
    render(
      <DsLocaleProvider locale="en">
        <KeyboardShortcutsHelp groups={groups} platform="other" open />
      </DsLocaleProvider>,
    );
    const dialog = screen.getByRole("dialog", { name: "Keyboard shortcuts" });
    expect(within(dialog).getAllByText("Ctrl").length).toBeGreaterThan(0);
    expect(within(dialog).queryByText("⌘")).not.toBeInTheDocument();
  });
});

describe("VirtualList", () => {
  const items = Array.from({ length: 1000 }, (_, i) => ({ id: `o${i}`, label: `Öğe ${i}` }));

  it("computeVirtualRange: yalnızca görünür pencere + overscan", () => {
    const offsets = Array.from({ length: 101 }, (_, i) => i * 10);
    expect(computeVirtualRange(offsets, 0, 50, 2)).toEqual({ start: 0, end: 6 });
    expect(computeVirtualRange(offsets, 205, 50, 1)).toEqual({ start: 19, end: 26 });
    expect(computeVirtualRange([0], 0, 50, 2)).toEqual({ start: 0, end: -1 });
  });

  it("yalnızca pencereyi render eder; scrollToIndex pencereyi taşır", () => {
    const ref = React.createRef<VirtualListHandle>();
    render(
      <VirtualList
        ref={ref}
        aria-label="Siparişler"
        items={items}
        getKey={(item) => item.id}
        itemHeight={20}
        height={200}
        overscan={2}
        renderItem={(item) => <span>{item.label}</span>}
      />,
    );
    const list = screen.getByRole("list", { name: "Siparişler" });
    const rendered = within(list).getAllByRole("listitem");
    expect(rendered.length).toBeLessThanOrEqual(13);
    expect(rendered[0]).toHaveAttribute("aria-setsize", "1000");
    expect(rendered[0]).toHaveAttribute("aria-posinset", "1");
    expect(screen.getByText("Öğe 0")).toBeInTheDocument();
    expect(screen.queryByText("Öğe 500")).not.toBeInTheDocument();

    act(() => ref.current!.scrollToIndex(500, { align: "start" }));
    expect(screen.getByText("Öğe 500")).toBeInTheDocument();
    expect(screen.queryByText("Öğe 0")).not.toBeInTheDocument();
    expect(within(list).getAllByRole("listitem").length).toBeLessThanOrEqual(15);
    expect(ref.current!.element?.scrollTop).toBe(10000);
  });

  it("listbox: ↓/End etkin öğeyi taşır, aria-activedescendant render edilmiş öğeyi gösterir, Enter etkinleştirir", async () => {
    const user = userEvent.setup();
    const onItemActivate = vi.fn();
    render(
      <VirtualList
        role="listbox"
        aria-label="Müşteriler"
        items={items}
        getKey={(item) => item.id}
        estimateItemHeight={20}
        height={200}
        onItemActivate={onItemActivate}
        renderItem={(item) => item.label}
      />,
    );
    const listbox = screen.getByRole("listbox", { name: "Müşteriler" });
    await user.tab();
    expect(listbox).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(listbox.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Öğe 0" }).id);
    await user.keyboard("{End}");
    const last = screen.getByRole("option", { name: "Öğe 999" });
    expect(listbox).toHaveAttribute("aria-activedescendant", last.id);
    expect(last).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Enter}");
    expect(onItemActivate).toHaveBeenCalledWith(999);
  });
});
