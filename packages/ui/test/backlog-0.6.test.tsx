/**
 * 0.6 — docs/backlog-0.6.md web maddeleri (hepsi isteğe bağlı; varsayılan DOM/görünüm değişmez).
 *
 *  Button `loading` + `pendingLabel`, NavTabs `mode="links"`, SidebarShell `collapsible`,
 *  ListRow `wrap` / `as="button"`, ToggleCard `disabledReason`, CursorPagination `showPrevious`,
 *  DatePicker / DateRangePicker date-fns dili DS dilinden (+ sözlükten ön ayar adları),
 *  Combobox `aria-describedby`, sabit "tr-TR" bileşenleri ve Calendar ay başlığı DS dilinde.
 */
import { fireEvent, render, screen, within } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { de as rdpDe } from "react-day-picker/locale";

import { DsLocaleProvider } from "@/lib/i18n-core";
import { bundledDateFnsLocale } from "@/lib/date-locale";
import { de as deMessages } from "@/locales/de";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  useForm,
} from "@/components/ui/form";
import { NavTabs, NavTabsList, NavTabsPanel, NavTabsTab } from "@/components/composite/nav-tabs";
import { SidebarShell, useSidebarShell } from "@/components/layout/sidebar-shell";
import { ListRow } from "@/components/composite/list-row";
import { ToggleCard, ToggleCardGroup } from "@/components/ui-extras/toggle-card";
import { CursorPagination } from "@/components/composite/cursor-pagination";
import { DatePicker } from "@/components/ui-extras/date-picker";
import { DateRangePicker, dateRangePickerPresets } from "@/components/ui-extras/date-range-picker";
import { Combobox } from "@/components/ui-extras/combobox";
import { Rating } from "@/components/commerce/rating";
import { FavoriteButton } from "@/components/commerce/favorite-button";
import { ProviderCard } from "@/components/commerce/provider-card";
import { AppointmentCard } from "@/components/composite/appointment-card";
import { LogViewer } from "@/components/composite/log-viewer";
import { ActiveFilterChips } from "@/components/composite/active-filter-chips";

const JULY_20 = new Date(2026, 6, 20, 14, 5, 9);

describe("Button loading / pendingLabel", () => {
  it("varsayılan: loading yokken DOM önceki gibi (aria-busy yok, spinner yok)", () => {
    render(<Button>Kaydet</Button>);
    const b = screen.getByRole("button", { name: "Kaydet" });
    expect(b.getAttribute("aria-busy")).toBeNull();
    expect(b.getAttribute("aria-disabled")).toBeNull();
    expect(b.querySelector("svg")).toBeNull();
  });

  it("loading: odaklanabilir kalır, aria-busy + aria-disabled, tık onClick'e ulaşmaz", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Kaydet
      </Button>,
    );
    const b = screen.getByRole("button", { name: "Kaydet" });
    expect(b.hasAttribute("disabled")).toBe(false);
    expect(b.getAttribute("aria-busy")).toBe("true");
    expect(b.getAttribute("aria-disabled")).toBe("true");
    b.focus();
    expect(document.activeElement).toBe(b);
    fireEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
    // spinner dekoratif
    expect(b.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("pendingLabel metni ve erişilebilir adı değiştirir; submit formu yeniden göndermez", () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const { rerender } = render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Gönder</Button>
      </form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Gönder" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    rerender(
      <form onSubmit={onSubmit}>
        <Button type="submit" loading pendingLabel="Gönderiliyor…">
          Gönder
        </Button>
      </form>,
    );
    const b = screen.getByRole("button", { name: "Gönderiliyor…" });
    expect(b.getAttribute("type")).toBe("button");
    fireEvent.click(b);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("asChild + loading: tek çocuk korunur, yalnız aria durumu eklenir", () => {
    render(
      <Button asChild loading>
        <a href="/x">Git</a>
      </Button>,
    );
    const a = screen.getByRole("link", { name: "Git" });
    expect(a.getAttribute("aria-busy")).toBe("true");
    expect(a.querySelector("svg")).toBeNull();
  });
});

describe("NavTabs mode=links", () => {
  it("nav + bağlantılar, etkin olan aria-current=page; sekme rolleri yok", () => {
    render(
      <NavTabs mode="links" value="/ayarlar">
        <NavTabsList
          aria-label="Bölümler"
          items={[
            { value: "/genel", label: "Genel", href: "/genel" },
            { value: "/ayarlar", label: "Ayarlar", href: "/ayarlar", badge: 3 },
            { value: "/arsiv", label: "Arşiv", href: "/arsiv", disabled: true },
          ]}
        />
      </NavTabs>,
    );
    const nav = screen.getByRole("navigation", { name: "Bölümler" });
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByRole("tab")).toBeNull();
    const links = within(nav).getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual(["/genel", "/ayarlar"]);
    expect(screen.getByRole("link", { name: /Ayarlar/ }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Genel" }).getAttribute("aria-current")).toBeNull();
    // pasif bağlantı: href yok, odak dışı
    const disabled = screen.getByText("Arşiv").closest("a")!;
    expect(disabled.getAttribute("href")).toBeNull();
    expect(disabled.getAttribute("aria-disabled")).toBe("true");
    expect(disabled.tabIndex).toBe(-1);
  });

  it("asChild ile router bağlantısı; tıklama denetimsiz değeri günceller", () => {
    const onValueChange = vi.fn();
    const RouterLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(
      // Next.js Link gibi: önce tüketici onClick'i, sonra istemci gezinmesi (preventDefault).
      (props, ref) => <a ref={ref} data-router="" {...props} onClick={(e) => { props.onClick?.(e); e.preventDefault(); }} />,
    );
    render(
      <NavTabs mode="links" defaultValue="a" onValueChange={onValueChange}>
        <NavTabsList aria-label="Gezinme">
          <NavTabsTab value="a" asChild icon={<svg />}>
            <RouterLink href="/a">A</RouterLink>
          </NavTabsTab>
          <NavTabsTab value="b" asChild>
            <RouterLink href="/b">B</RouterLink>
          </NavTabsTab>
        </NavTabsList>
        <NavTabsPanel value="a">İçerik A</NavTabsPanel>
        <NavTabsPanel value="b">İçerik B</NavTabsPanel>
      </NavTabs>,
    );
    const b = screen.getByRole("link", { name: "B" });
    expect(b.hasAttribute("data-router")).toBe(true);
    expect(screen.getByRole("link", { name: "A" }).querySelector("svg")).toBeTruthy();
    fireEvent.click(b);
    expect(onValueChange).toHaveBeenCalledWith("b");
    expect(b.getAttribute("aria-current")).toBe("page");
    expect(screen.getByText("İçerik B").getAttribute("role")).toBeNull();
  });

  it("varsayılan mode=tabs değişmedi", () => {
    render(
      <NavTabs defaultValue="a">
        <NavTabsList items={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />
      </NavTabs>,
    );
    expect(screen.getByRole("tablist")).toBeTruthy();
    expect(screen.getAllByRole("tab")).toHaveLength(2);
  });
});

describe("SidebarShell collapsible", () => {
  it("varsayılan: daraltma düğmesi yok, aside w-60", () => {
    const { container } = render(<SidebarShell sidebar={<p>Menü</p>}>İçerik</SidebarShell>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector("aside")!.className).toContain("w-60");
  });

  it("collapsible: düğme aria-expanded/aria-controls, tıklayınca w-16 + data-collapsed + bağlam", () => {
    const onCollapsedChange = vi.fn();
    function Probe() {
      const { collapsed } = useSidebarShell();
      return <span data-testid="probe">{collapsed ? "dar" : "geniş"}</span>;
    }
    const { container } = render(
      <SidebarShell collapsible onCollapsedChange={onCollapsedChange} sidebar={<Probe />}>
        İçerik
      </SidebarShell>,
    );
    const aside = container.querySelector("aside")!;
    const toggle = screen.getByRole("button", { name: "Kenar çubuğunu aç/kapat" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-controls")).toBe(aside.id);
    fireEvent.click(toggle);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(aside.getAttribute("data-collapsed")).toBe("true");
    expect(aside.className).toContain("w-16");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByTestId("probe").textContent).toBe("dar");
  });

  it("denetimli collapsed + toggleLabel; sözlük dili", () => {
    render(
      <DsLocaleProvider locale="en">
        <SidebarShell collapsible collapsed sidebar={null}>x</SidebarShell>
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Toggle Sidebar" }).getAttribute("aria-expanded")).toBe("false");
  });
});

describe("ListRow wrap / as=button", () => {
  it("varsayılan: truncate, meta küçülmez; tıklanabilir div role=button", () => {
    render(<ListRow title="Başlık" meta="Meta" onClick={() => {}} />);
    expect(screen.getByText("Başlık").className).toContain("truncate");
    expect(screen.getByText("Meta").className).toContain("shrink-0");
    expect(screen.getByRole("button").tagName).toBe("DIV");
  });

  it("wrap: başlık sarar, meta daralabilir", () => {
    render(<ListRow wrap title="Çok uzun başlık" subtitle="Alt" meta="Uzun meta" />);
    expect(screen.getByText("Çok uzun başlık").className).toContain("break-words");
    expect(screen.getByText("Çok uzun başlık").className).not.toContain("truncate");
    expect(screen.getByText("Uzun meta").className).toContain("shrink");
    expect(screen.getByText("Uzun meta").className).not.toContain("shrink-0");
  });

  it("as=button: yerel <button type=button>, blok span'ler, disabled", () => {
    const onClick = vi.fn();
    const { rerender } = render(<ListRow as="button" title="Satır" subtitle="Alt" onClick={onClick} />);
    const b = screen.getByRole("button", { name: /Satır/ });
    expect(b.tagName).toBe("BUTTON");
    expect(b.getAttribute("type")).toBe("button");
    expect(b.querySelector("div")).toBeNull();
    fireEvent.click(b);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<ListRow as="button" title="Satır" onClick={onClick} disabled />);
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("ToggleCard disabledReason", () => {
  it("pasif kartta gerekçe görünür, aria-describedby ile bağlı, tam opaklıkta", () => {
    render(
      <ToggleCardGroup aria-label="Plan">
        <ToggleCard value="a" title="Temel" />
        <ToggleCard value="b" title="Pro" disabled disabledReason="Pro planda kullanılabilir" aria-describedby="ek" />
      </ToggleCardGroup>,
    );
    const card = screen.getByRole("radio", { name: "Pro" });
    const reason = screen.getByText("Pro planda kullanılabilir");
    expect(card.getAttribute("aria-describedby")).toBe(`ek ${reason.id}`);
    expect(card.className).not.toContain("opacity-50");
    expect(screen.getByText("Pro").className).toContain("opacity-50");
    expect(reason.className).not.toContain("opacity-50");
  });

  it("etkin kartta gerekçe gösterilmez; gerekçesiz pasif kart önceki gibi kökte opacity-50", () => {
    render(
      <ToggleCardGroup aria-label="Plan">
        <ToggleCard value="a" title="Temel" disabledReason="Görünmez" />
        <ToggleCard value="b" title="Pro" disabled />
      </ToggleCardGroup>,
    );
    expect(screen.queryByText("Görünmez")).toBeNull();
    expect(screen.getByRole("radio", { name: "Temel" }).getAttribute("aria-describedby")).toBeNull();
    expect(screen.getByRole("radio", { name: "Pro" }).className).toContain("opacity-50");
  });
});

describe("CursorPagination showPrevious", () => {
  it("varsayılan iki düğme; showPrevious=false yalnız Sonraki", () => {
    const { rerender } = render(<CursorPagination />);
    expect(screen.getByRole("button", { name: "Önceki sayfa" })).toBeTruthy();
    rerender(<CursorPagination showPrevious={false} />);
    expect(screen.queryByRole("button", { name: "Önceki sayfa" })).toBeNull();
    expect(screen.getByRole("button", { name: "Sonraki sayfa" })).toBeTruthy();
  });
});

describe("DatePicker / DateRangePicker dili", () => {
  it("eşleme yalnız paketteki diller: tr → tr, en/en-US → enUS, diğerleri undefined", () => {
    expect(bundledDateFnsLocale("tr-TR")?.code).toBe("tr");
    expect(bundledDateFnsLocale("en-US")?.code).toBe("en-US");
    expect(bundledDateFnsLocale("en")?.code).toBe("en-US");
    expect(bundledDateFnsLocale("en-GB")).toBeUndefined();
    expect(bundledDateFnsLocale("de-DE")).toBeUndefined();
  });

  it("sağlayıcısız: Türkçe (önceki davranış)", () => {
    render(<DatePicker value={JULY_20} />);
    expect(screen.getByRole("button", { name: "20 Temmuz 2026" })).toBeTruthy();
  });

  it("DsLocaleProvider en → İngilizce; de → Intl (date-fns de paketlenmeden)", () => {
    const { unmount } = render(
      <DsLocaleProvider locale="en">
        <DatePicker value={JULY_20} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "20 July 2026" })).toBeTruthy();
    unmount();
    render(
      <DsLocaleProvider locale="de" messages={deMessages}>
        <DatePicker value={JULY_20} defaultOpen />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "20. Juli 2026" })).toBeTruthy();
    // takvim başlığı da Intl ile Almanca
    expect(screen.getByText("Juli 2026")).toBeTruthy();
  });

  it("açık locale prop'u kazanır (react-day-picker/locale de → düğme adları da Almanca)", () => {
    render(<DatePicker value={JULY_20} locale={rdpDe} defaultOpen />);
    expect(screen.getByRole("button", { name: "20 Juli 2026" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /nächsten Monat/i })).toBeTruthy();
  });

  it("DateRangePicker: ön ayar adları sözlükten, tarih DS dilinde; export'lu sabit değişmedi", () => {
    expect(dateRangePickerPresets.map((p) => p.label)).toEqual([
      "Bugün",
      "Son 7 gün",
      "Son 30 gün",
      "Bu ay",
      "Geçen ay",
    ]);
    const range = { from: new Date(2026, 6, 1), to: new Date(2026, 6, 3) };
    const { unmount } = render(<DateRangePicker value={range} defaultOpen />);
    expect(screen.getByRole("button", { name: "Bugün" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /1 Tem 2026 — 3 Tem 2026/ })).toBeTruthy();
    unmount();
    render(
      <DsLocaleProvider locale="en">
        <DateRangePicker value={range} defaultOpen />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Last 7 days" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /1 Jul 2026 — 3 Jul 2026/ })).toBeTruthy();
  });

  it("DateRangePicker de: Intl kısa ay + Almanca ön ayarlar", () => {
    render(
      <DsLocaleProvider locale="de" messages={deMessages}>
        <DateRangePicker value={{ from: new Date(2026, 6, 1), to: new Date(2026, 6, 3) }} defaultOpen />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Letzte 30 Tage" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /1\. Juli 2026 — 3\. Juli 2026/ })).toBeTruthy();
  });
});

describe("Calendar ay başlığı", () => {
  it("locale verilmezse başlık ve gün adları DS dilinde (sağlayıcısız tr)", () => {
    const { unmount } = render(<Calendar month={new Date(2026, 6, 1)} />);
    expect(screen.getByText("Temmuz 2026")).toBeTruthy();
    unmount();
    render(
      <DsLocaleProvider locale="en">
        <Calendar month={new Date(2026, 6, 1)} />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("July 2026")).toBeTruthy();
  });

  it("locale ya da formatters verilirse onlar kazanır", () => {
    render(
      <Calendar
        month={new Date(2026, 6, 1)}
        formatters={{ formatCaption: () => "Özel başlık" }}
      />,
    );
    expect(screen.getByText("Özel başlık")).toBeTruthy();
  });
});

describe("Combobox aria-describedby", () => {
  it("prop tetiğe iletilir", () => {
    render(<Combobox options={[]} aria-label="Ülke" aria-describedby="ipucu" />);
    expect(screen.getByRole("combobox").getAttribute("aria-describedby")).toBe("ipucu");
  });

  it("FormControl içinde FormDescription bağlanır", () => {
    function Demo() {
      const form = useForm<{ country: string }>({ defaultValues: { country: "" } });
      return (
        <Form {...form}>
          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ülke</FormLabel>
                <FormControl>
                  <Combobox options={[{ value: "tr", label: "Türkiye" }]} value={field.value} onValueChange={field.onChange} />
                </FormControl>
                <FormDescription>Fatura ülkesi</FormDescription>
              </FormItem>
            )}
          />
        </Form>
      );
    }
    render(<Demo />);
    const trigger = screen.getByRole("combobox");
    const description = screen.getByText("Fatura ülkesi");
    expect(trigger.getAttribute("aria-describedby")).toContain(description.id);
  });
});

describe("sabit tr-TR bileşenleri DS dilinde", () => {
  it("sağlayıcısız tr-TR biçimi korunur", () => {
    render(
      <>
        <Rating value={4.5} showValue />
        <FavoriteButton count={1234} />
        <ActiveFilterChips filters={[{ id: "a", label: "Renk", value: "Kırmızı" }]} resultCount={1234} />
      </>,
    );
    expect(screen.getByText("4,5")).toBeTruthy();
    expect(screen.getAllByText("1.234").length).toBeGreaterThanOrEqual(2);
  });

  it("en: ondalık nokta ve binlik virgül; LogViewer / AppointmentCard / ProviderCard", () => {
    render(
      <DsLocaleProvider locale="en">
        <Rating value={4.5} showValue />
        <FavoriteButton count={1234} />
        <ActiveFilterChips filters={[{ id: "a", label: "Renk", value: "Kırmızı" }]} resultCount={4321} />
        <ProviderCard name="Ada" category="Kuaför" rating={4.8} reviewCount={2345} />
        <AppointmentCard service="Kesim" staffName="Ada" date={JULY_20} duration="45 min" location="Kadıköy" status="confirmed" />
        <LogViewer entries={[{ id: "1", level: "info", message: "ok", timestamp: JULY_20 }]} showTimestamp />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("4.5")).toBeTruthy();
    expect(screen.getByText("1,234")).toBeTruthy();
    expect(screen.getByText("4,321")).toBeTruthy();
    expect(screen.getByText(/2,345/)).toBeTruthy();
    expect(screen.getByRole("group", { name: /Monday, July 20/ })).toBeTruthy();
    expect(screen.getByText("14:05:09")).toBeTruthy();
  });
});
