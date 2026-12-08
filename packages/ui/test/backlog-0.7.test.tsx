/**
 * 0.7 — contents-automation 2026-12-08 istekleri (web). Hepsi isteğe bağlı; varsayılan DOM/görünüm
 * değişmez. İstisnalar (davranış düzeltmesi): ThemeModeToggle hidrasyonu, IntegrationCard işleyicisiz
 * düğme, FormWizard adım başlığına odak, CountdownTimer `inline` gün eki, SidebarTrigger aria durumu.
 *
 *  LanguageSelector (menuitemradio, lang, modal), ThemeModeToggle (onModeChange, hidrasyon),
 *  MultiSelect / Combobox / TimezoneSelect / TagInput form alanı eksikleri, FormWizard, MonthCalendar
 *  (timeZone, gün anahtarı, getDayLabel), LightboxViewer video, HeatCalendar tarihli kip,
 *  SidebarTrigger, PasswordInput, IntegrationCard, CountdownTimer.
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import * as React from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";

import { setColorScheme } from "./setup";
import { DsLocaleProvider } from "@/lib/i18n-core";
import { de } from "@/locales/de";
import { fr } from "@/locales/fr";
import { pl } from "@/locales/pl";
import { DsThemeProvider } from "@/components/theme/theme-provider";
import { ThemeModeToggle } from "@/components/theme/theme-toggle";
import { LanguageSelector } from "@/components/ui-extras/language-selector";
import { MultiSelect } from "@/components/ui-extras/multi-select";
import { Combobox } from "@/components/ui-extras/combobox";
import { TimezoneSelect } from "@/components/ui-extras/timezone-select";
import { TagInput } from "@/components/ui-extras/tag-input";
import { FormWizard } from "@/components/composite/form-wizard";
import { MonthCalendar, getDayKey } from "@/components/composite/month-calendar";
import { LightboxViewer } from "@/components/composite/lightbox-viewer";
import { HeatCalendar, heatCalendarLevel } from "@/components/data/heat-calendar";
import { Sidebar, SidebarContent, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { PasswordInput } from "@/components/ui-extras/password-input";
import { IntegrationCard } from "@/components/composite/integration-card";
import { CountdownTimer } from "@/components/iconic/countdown-timer";

describe("LanguageSelector — radyo öğeleri, lang, modal", () => {
  it("seçenekler menuitemradio + aria-checked; yerel ad lang taşır", () => {
    render(<LanguageSelector defaultValue="de" defaultOpen />);
    const items = screen.getAllByRole("menuitemradio");
    expect(items).toHaveLength(6);
    const deItem = items.find((el) => el.textContent?.includes("Deutsch"))!;
    expect(deItem).toHaveAttribute("aria-checked", "true");
    expect(items.filter((el) => el.getAttribute("aria-checked") === "true")).toHaveLength(1);
    expect(within(deItem).getByText("Deutsch")).toHaveAttribute("lang", "de");
    expect(screen.getByText("العربية")).toHaveAttribute("lang", "ar");
  });

  it("seçim değişince aria-checked izler; `lang` alanı value'yu ezer", () => {
    const onValueChange = vi.fn();
    render(
      <LanguageSelector
        defaultOpen
        defaultValue="tr"
        onValueChange={onValueChange}
        languages={[
          { value: "tr", flag: "🇹🇷", name: "Türkçe", nativeName: "Türkçe" },
          { value: "brazil", lang: "pt-BR", flag: "🇧🇷", name: "Portekizce", nativeName: "Português" },
        ]}
      />,
    );
    expect(screen.getByText("Português")).toHaveAttribute("lang", "pt-BR");
    fireEvent.click(screen.getByRole("menuitemradio", { name: /Portekizce/ }));
    expect(onValueChange).toHaveBeenCalledWith("brazil");
  });

  it("modal={false}: açıkken dış içerik aria-hidden / pointer kilidi almaz", () => {
    const { unmount } = render(
      <div>
        <button type="button">Dışarıda</button>
        <LanguageSelector defaultOpen modal={false} />
      </div>,
    );
    expect(document.body.style.pointerEvents).not.toBe("none");
    expect(screen.getByRole("button", { name: "Dışarıda" }).closest("[aria-hidden=true]")).toBeNull();
    unmount();
    render(
      <div>
        <button type="button">Dışarıda</button>
        <LanguageSelector defaultOpen />
      </div>,
    );
    // Varsayılan (modal) — Radix dış içeriği gizler.
    expect(document.body.style.pointerEvents).toBe("none");
  });
});

describe("ThemeModeToggle — onModeChange ve hidrasyon", () => {
  it("onModeChange seçilen modla çağrılır", () => {
    const onModeChange = vi.fn();
    render(
      <DsThemeProvider applyTo="self" defaultMode="light">
        <ThemeModeToggle onModeChange={onModeChange} />
      </DsThemeProvider>,
    );
    const button = screen.getByRole("button", { name: "Koyu moda geç" });
    fireEvent.click(button);
    expect(onModeChange).toHaveBeenLastCalledWith("dark");
    fireEvent.click(screen.getByRole("button", { name: "Açık moda geç" }));
    expect(onModeChange).toHaveBeenLastCalledWith("light");
  });

  it("system modu: sunucu HTML'i resolvedMode'a bağlı değil; koyu sistemde hidrasyon uyuşmazlığı yok", async () => {
    setColorScheme(false); // "sunucu": matchMedia light
    const tree = (
      <DsThemeProvider defaultMode="system">
        <ThemeModeToggle />
      </DsThemeProvider>
    );
    const html = renderToString(tree);
    expect(html).toContain('aria-label="Koyu/açık modu değiştir"');
    expect(html).toContain("data-mode-pending");

    setColorScheme(true); // "istemci": koyu sistem teması
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);
    const errors: unknown[] = [];
    const consoleError = vi.spyOn(console, "error").mockImplementation((...args) => errors.push(args));
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, tree, { onRecoverableError: (e) => errors.push(e) });
    });
    consoleError.mockRestore();
    expect(errors).toEqual([]);
    // Hidrasyon sonrası gerçek mod: koyu → "Açık moda geç".
    expect(container.querySelector("button")).toHaveAttribute("aria-label", "Açık moda geç");
    expect(container.querySelector("button")).not.toHaveAttribute("data-mode-pending");
    act(() => root!.unmount());
    container.remove();
    setColorScheme(false);
  });

  it("açık mod (light/dark) sunucuda da bilinir: yer tutucu yok", () => {
    const html = renderToString(
      <DsThemeProvider defaultMode="dark">
        <ThemeModeToggle />
      </DsThemeProvider>,
    );
    expect(html).toContain('aria-label="Açık moda geç"');
    expect(html).not.toContain("data-mode-pending");
  });

  it("nötr ad 13 dilde sözlükte", () => {
    const html = renderToString(
      <DsLocaleProvider locale="de" messages={de}>
        <DsThemeProvider defaultMode="system">
          <ThemeModeToggle />
        </DsThemeProvider>
      </DsLocaleProvider>,
    );
    expect(html).toContain('aria-label="Dunklen Modus umschalten"');
  });
});

const fruits = [
  { value: "elma", label: "Elma" },
  { value: "armut", label: "Armut" },
];

describe("MultiSelect — aria-describedby, örnek başına adlar", () => {
  it("aria-describedby tetikleyiciye iletilir", () => {
    render(<MultiSelect options={fruits} aria-label="Meyve" aria-describedby="hint" />);
    expect(screen.getByRole("combobox", { name: "Meyve" })).toHaveAttribute("aria-describedby", "hint");
  });

  it("removeLabel fonksiyonu ve selectedLabel; verilmezse sözlük", () => {
    const { rerender } = render(
      <MultiSelect options={fruits} defaultValue={["elma"]} aria-label="Meyve" />,
    );
    expect(screen.getByRole("button", { name: "Elma etiketini kaldır" })).toBeInTheDocument();
    rerender(
      <MultiSelect
        options={fruits}
        defaultValue={["elma"]}
        aria-label="Meyve"
        removeLabel={(item) => `${item.label} meyvesini çıkar`}
      />,
    );
    expect(screen.getByRole("button", { name: "Elma meyvesini çıkar" })).toBeInTheDocument();
  });

  it("selectedLabel: metin sözcüğü, fonksiyon satırı değiştirir", () => {
    const { unmount } = render(
      <MultiSelect options={fruits} defaultValue={["elma"]} maxItems={3} defaultOpen selectedLabel="picked" />,
    );
    expect(screen.getByText("picked")).toBeInTheDocument();
    unmount();
    render(
      <MultiSelect
        options={fruits}
        defaultValue={["elma"]}
        maxItems={3}
        defaultOpen
        selectedLabel={(n, max) => `${n} of ${max} chosen`}
      />,
    );
    expect(screen.getByText("1 of 3 chosen")).toBeInTheDocument();
  });
});

describe("Combobox — seçenek açıklaması", () => {
  it("açıklamalı seçenek: ad etiketten, açıklama aria-describedby", () => {
    render(
      <Combobox
        defaultOpen
        aria-label="Model"
        options={[
          { value: "a", label: "Claude", description: "claude-opus-5-5" },
          { value: "b", label: "Düz" },
        ]}
      />,
    );
    const option = screen.getByRole("option", { name: "Claude" });
    const describedBy = option.getAttribute("aria-describedby")!;
    expect(document.getElementById(describedBy)).toHaveTextContent("claude-opus-5-5");
    expect(option).toHaveAccessibleDescription("claude-opus-5-5");
    // Açıklamasız seçenek önceki DOM: aria-labelledby/describedby yok.
    const plain = screen.getByRole("option", { name: "Düz" });
    expect(plain).not.toHaveAttribute("aria-describedby");
    expect(plain).not.toHaveAttribute("aria-labelledby");
  });
});

describe("TimezoneSelect — form alanı bağları", () => {
  it("id, aria-labelledby, aria-describedby tetiğe; görünür etiket varken sözlük adı yazılmaz", () => {
    render(
      <>
        <span id="tz-label">Saat dilimi</span>
        <span id="tz-hint">Raporlar bu dilimde</span>
        <TimezoneSelect
          id="tz"
          aria-labelledby="tz-label"
          aria-describedby="tz-hint"
          defaultValue="Europe/Istanbul"
          liveClock={false}
          referenceDate={new Date(Date.UTC(2026, 11, 8, 12))}
        />
      </>,
    );
    const trigger = screen.getByRole("combobox", { name: "Saat dilimi" });
    expect(trigger).toHaveAttribute("id", "tz");
    expect(trigger).not.toHaveAttribute("aria-label");
    expect(trigger).toHaveAccessibleDescription("Raporlar bu dilimde");
  });

  it("label htmlFor ile ad; varsayılan (bağsız) ad sözlükten değişmedi", () => {
    const { unmount } = render(
      <>
        <label htmlFor="tz2">Bölge</label>
        <TimezoneSelect id="tz2" defaultValue="UTC" liveClock={false} />
      </>,
    );
    expect(screen.getByRole("combobox", { name: "Bölge" })).toBeInTheDocument();
    unmount();
    render(<TimezoneSelect defaultValue="UTC" liveClock={false} />);
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-label");
    render(<TimezoneSelect defaultValue="UTC" liveClock={false} aria-label="Zone" />);
    expect(screen.getByRole("combobox", { name: "Zone" })).toBeInTheDocument();
  });
});

describe("TagInput — örnek başına adlar, görünür Ekle düğmesi", () => {
  it("removeLabel fonksiyonu; verilmezse sözlük", () => {
    render(<TagInput aria-label="Etiketler" defaultValue={["vintage"]} removeLabel={(t) => `${t} sil`} />);
    expect(screen.getByRole("button", { name: "vintage sil" })).toBeInTheDocument();
  });

  it("varsayılan: Ekle düğmesi yok", () => {
    render(<TagInput aria-label="Etiketler" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("showAddButton: boşken pasif, yazınca ekler; addLabel adı ezer", () => {
    const onValueChange = vi.fn();
    render(<TagInput aria-label="Etiketler" showAddButton addLabel="Etiket ekle" onValueChange={onValueChange} />);
    const add = screen.getByRole("button", { name: "Etiket ekle" });
    expect(add).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox", { name: "Etiketler" }), { target: { value: "yazlık" } });
    expect(add).toBeEnabled();
    fireEvent.click(add);
    expect(onValueChange).toHaveBeenCalledWith(["yazlık"]);
    expect(screen.getByRole("textbox", { name: "Etiketler" })).toHaveValue("");
  });

  it("Ekle metni 13 dilde sözlükte", () => {
    render(
      <DsLocaleProvider locale="fr" messages={fr}>
        <TagInput aria-label="Tags" showAddButton />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Ajouter" })).toBeInTheDocument();
  });
});

const wizardSteps = [
  { title: "Hesap", content: <p>1</p> },
  { title: "Profil", content: <p>2</p> },
  { title: "Onay", content: <p>3</p> },
];

describe("FormWizard — başlığa odak, grup adı, adım listesi", () => {
  it("ilk render'da odak taşınmaz; İleri sonrası odak yeni adımın başlığında", () => {
    render(<FormWizard steps={wizardSteps} />);
    expect(document.activeElement).toBe(document.body);
    fireEvent.click(screen.getByRole("button", { name: /İleri/ }));
    const heading = screen.getByRole("heading", { name: "Profil" });
    expect(document.activeElement).toBe(heading);
    expect(heading).toHaveAttribute("tabindex", "-1");
  });

  it("focusHeadingOnStepChange={false}: odak taşınmaz", () => {
    render(<FormWizard steps={wizardSteps} focusHeadingOnStepChange={false} />);
    const next = screen.getByRole("button", { name: /İleri/ });
    next.focus();
    fireEvent.click(next);
    expect(document.activeElement).toBe(next);
  });

  it("denetimli adım değişimi de başlığa odaklar", () => {
    const { rerender } = render(<FormWizard steps={wizardSteps} step={0} />);
    rerender(<FormWizard steps={wizardSteps} step={2} />);
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Onay" }));
  });

  it("label grubu adlandırır; stepListLabel listeyi; geçerli adım aria-current=step", () => {
    render(<FormWizard steps={wizardSteps} defaultStep={1} label="Proje oluşturma" stepListLabel="Adımlar" />);
    expect(screen.getByRole("group", { name: "Proje oluşturma" })).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Adımlar" });
    const current = within(list).getAllByRole("listitem").filter((li) => li.getAttribute("aria-current") === "step");
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("Profil");
  });

  it("varsayılan grup adı sözlükten; showStepList={false} listeyi kaldırır", () => {
    render(<FormWizard steps={wizardSteps} showStepList={false} />);
    expect(screen.getByRole("group", { name: "Form sihirbazı" })).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
  });
});

describe("MonthCalendar — saat dilimi, gün anahtarı, hücre adı", () => {
  it("getDayKey: IANA dilimindeki takvim günü", () => {
    const instant = new Date(Date.UTC(2026, 10, 3, 22, 30)); // 3 Kasım 22:30 UTC
    expect(getDayKey(instant, "Europe/Istanbul")).toBe("2026-11-04");
    expect(getDayKey(instant, "America/New_York")).toBe("2026-11-03");
    expect(getDayKey(instant, "UTC")).toBe("2026-11-03");
    expect(getDayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("timeZone: etkinlik o dilimdeki güne yazılır; dayKey açıkça verilebilir", () => {
    const instant = new Date(Date.UTC(2026, 10, 3, 22, 30));
    render(
      <MonthCalendar
        defaultMonth={new Date(2026, 10, 1)}
        now={new Date(2026, 10, 10)}
        timeZone="Asia/Tokyo"
        events={[
          { id: "a", date: instant, title: "Tokyo" },
          { id: "b", date: instant, title: "Sabit", dayKey: "2026-11-20" },
        ]}
      />,
    );
    const cell4 = document.querySelector('[data-date="2026-11-04"]')!;
    expect(cell4.getAttribute("aria-label")).toMatch(/1 etkinlik/);
    expect(document.querySelector('[data-date="2026-11-03"]')!.getAttribute("aria-label")).toMatch(/Etkinlik yok/);
    expect(document.querySelector('[data-date="2026-11-20"]')!.getAttribute("aria-label")).toMatch(/1 etkinlik/);
  });

  it("timeZone ile 'bugün' o dilimin günü", () => {
    // 10 Kasım 23:30 UTC → Tokyo'da 11 Kasım
    render(
      <MonthCalendar
        defaultMonth={new Date(2026, 10, 1)}
        now={new Date(Date.UTC(2026, 10, 10, 23, 30))}
        timeZone="Asia/Tokyo"
      />,
    );
    expect(document.querySelector('[aria-current="date"]')).toHaveAttribute("data-date", "2026-11-11");
  });

  it("getDayLabel hücre adını özelleştirir; renderDay bağlamında dayKey", () => {
    const renderDay = vi.fn(() => null);
    render(
      <MonthCalendar
        defaultMonth={new Date(2026, 10, 1)}
        now={new Date(2026, 10, 10)}
        getDayLabel={(_d, ctx) => `Gün ${ctx.dayKey}, ${ctx.events.length} oluşum`}
        renderDay={renderDay}
      />,
    );
    expect(document.querySelector('[data-date="2026-11-03"]')).toHaveAttribute("aria-label", "Gün 2026-11-03, 0 oluşum");
    expect(renderDay).toHaveBeenCalledWith(expect.any(Date), expect.objectContaining({ dayKey: "2026-11-03" }));
  });
});

describe("LightboxViewer — video öğesi", () => {
  const items = [
    { src: "/a.jpg", alt: "Ön" },
    { type: "video" as const, src: "/klip.mp4", poster: "/kapak.jpg", alt: "Tanıtım" },
  ];

  it("tetik ve küçük resim adları videoya göre; küçük resim kapaktan", () => {
    render(<LightboxViewer images={items} />);
    const trigger = screen.getByRole("button", { name: "Videoyu aç: Tanıtım" });
    expect(trigger.querySelector("img")).toHaveAttribute("src", "/kapak.jpg");
    fireEvent.click(trigger);
    expect(screen.getByRole("tab", { name: "2. video: Tanıtım" })).toHaveAttribute("aria-selected", "true");
  });

  it("açıkken yerel <video controls>; zoom düğmesi yok; görsel öğede zoom var", () => {
    render(<LightboxViewer images={items} defaultOpen defaultIndex={1} />);
    const dialog = screen.getByRole("dialog");
    const video = dialog.querySelector("video")!;
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("poster", "/kapak.jpg");
    expect(video).toHaveAttribute("aria-label", "Tanıtım");
    expect(within(dialog).queryByRole("button", { name: "Yakınlaştır" })).toBeNull();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Yakınlaştır" })).toBeInTheDocument();
  });

  it("odak videodayken oklar videoda kalır, Escape kapatır", () => {
    const onIndexChange = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <LightboxViewer
        images={items}
        defaultOpen
        defaultIndex={1}
        onIndexChange={onIndexChange}
        onOpenChange={onOpenChange}
      />,
    );
    const video = screen.getByRole("dialog").querySelector("video")!;
    fireEvent.keyDown(video, { key: "ArrowLeft" });
    fireEvent.keyDown(video, { key: "Home" });
    expect(onIndexChange).not.toHaveBeenCalled();
    fireEvent.keyDown(video, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("HeatCalendar — tarihli kip, eşikler", () => {
  it("heatCalendarLevel: eşik yoksa 0-4 kırpma (önceki), eşikle ham değer, auto", () => {
    expect(heatCalendarLevel(7, undefined)).toBe(4);
    expect(heatCalendarLevel(2.4, undefined)).toBe(2);
    expect([0, 1, 2, 3, 5, 6, 9, 10, 99].map((v) => heatCalendarLevel(v, [1, 3, 6, 10]))).toEqual([
      0, 1, 1, 2, 2, 3, 3, 4, 4,
    ]);
    expect(heatCalendarLevel(1, "auto", 40)).toBe(1);
    expect(heatCalendarLevel(40, "auto", 40)).toBe(4);
    expect(heatCalendarLevel(0, "auto", 40)).toBe(0);
  });

  it("varsayılan values kipi değişmedi (12 hafta, 0-4)", () => {
    const { container } = render(<HeatCalendar values={[0, 1, 2, 3, 4, 9, -1]} />);
    const cells = container.querySelectorAll('[role="img"] > div > div');
    expect(cells).toHaveLength(7);
    expect(cells[5]!.className).toContain("bg-primary");
    expect(cells[6]!.className).toContain("bg-muted");
  });

  it("days: hafta başlangıcı, aralık dışı boş hücre, ipucu ve tarihli tablo", () => {
    // 2026-11-04 Çarşamba … 2026-11-10 Salı; pazartesi başlangıç → 2 hafta sütunu
    const { container } = render(
      <HeatCalendar
        label="Gönderiler"
        thresholds={[1, 3, 6, 10]}
        days={[
          { date: "2026-11-04", value: 2 },
          { date: new Date(2026, 10, 6), value: 12, tooltip: "6 Kasım: 12 gönderi" },
          { date: "2026-11-10", value: 0 },
        ]}
      />,
    );
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("aria-label", "Gönderiler: 2 hafta, 7 gün, 2 aktif gün");
    const columns = img.querySelectorAll(":scope > div");
    expect(columns).toHaveLength(2);
    // İlk sütun pazartesi 2 Kasım ile başlar; 2–3 Kasım aralık dışı
    expect(columns[0]!.firstElementChild).toHaveAttribute("data-date", "2026-11-02");
    expect(container.querySelector('[data-date="2026-11-02"]')).toHaveAttribute("data-outside");
    expect(container.querySelector('[data-date="2026-11-03"]')!.className).not.toContain("bg-");
    expect(container.querySelector('[data-date="2026-11-04"]')).toHaveAttribute("data-level", "1");
    expect(container.querySelector('[data-date="2026-11-05"]')).toHaveAttribute("data-level", "0");
    expect(container.querySelector('[data-date="2026-11-06"]')).toHaveAttribute("title", "6 Kasım: 12 gönderi");
    expect(container.querySelector('[data-date="2026-11-04"]')).toHaveAttribute("title", "4 Kasım 2026: 2");
    expect(container.querySelector('[data-date="2026-11-11"]')).toHaveAttribute("data-outside");
    const table = container.querySelector("table")!;
    expect(within(table).getByRole("columnheader", { name: "Tarih" })).toBeInTheDocument();
    expect(within(table).getAllByRole("row")).toHaveLength(1 + 7);
    expect(within(table).getByRole("rowheader", { name: "6 Kasım 2026" }).closest("tr")).toHaveTextContent(
      "6 Kasım: 12 gönderi",
    );
  });

  it("weekStartsOn=0 ve açık aralık (start/end)", () => {
    const { container } = render(
      <HeatCalendar
        weekStartsOn={0}
        start="2026-11-01"
        end="2026-11-14"
        days={[{ date: "2026-11-03", value: 3 }]}
      />,
    );
    const columns = screen.getByRole("img").querySelectorAll(":scope > div");
    expect(columns).toHaveLength(2);
    expect(columns[0]!.firstElementChild).toHaveAttribute("data-date", "2026-11-01"); // pazar
    expect(container.querySelectorAll("[data-outside]")).toHaveLength(0);
  });
});

describe("SidebarTrigger — aria-expanded / aria-controls", () => {
  it("masaüstü: açık durum ve panel kimliği", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent />
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>,
    );
    const trigger = screen.getByRole("button", { name: /kenar|sidebar/i });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const panelId = trigger.getAttribute("aria-controls")!;
    expect(document.getElementById(panelId)).not.toBeNull();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("tüketicinin aria-controls'ü önceliklidir", () => {
    render(
      <SidebarProvider>
        <SidebarTrigger aria-controls="benim-panelim" />
      </SidebarProvider>,
    );
    expect(screen.getByRole("button")).toHaveAttribute("aria-controls", "benim-panelim");
  });
});

describe("PasswordInput — inputClassName", () => {
  it("sınıf iç <input>'a gider, className kapsayıcıda kalır, pe-10 korunur", () => {
    const { container } = render(<PasswordInput aria-label="Parola" className="kap" inputClassName="h-11" />);
    const input = screen.getByLabelText("Parola");
    expect(input.className).toContain("h-11");
    expect(input.className).toContain("pe-10");
    expect(container.firstElementChild!.className).toContain("kap");
    expect(container.firstElementChild!.className).not.toContain("h-11");
  });
});

describe("IntegrationCard — işleyicisiz düğme çizilmez", () => {
  it("action ve onAction yoksa düğme yok", () => {
    render(<IntegrationCard name="Slack" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("onAction: varsayılan düğme işleyiciyle; connected değeri iletilir", () => {
    const onAction = vi.fn();
    const { rerender } = render(<IntegrationCard name="Slack" onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: "Bağla" }));
    expect(onAction).toHaveBeenLastCalledWith(false);
    rerender(<IntegrationCard name="Slack" connected onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: "Yönet" }));
    expect(onAction).toHaveBeenLastCalledWith(true);
  });

  it("action slotu önceliklidir; action={false} düğmesiz", () => {
    const { rerender } = render(<IntegrationCard name="Slack" action={<a href="/x">Ayarlar</a>} onAction={() => {}} />);
    expect(screen.getByRole("link", { name: "Ayarlar" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<IntegrationCard name="Slack" action={false} onAction={() => {}} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("CountdownTimer inline — gün eki sözlükten", () => {
  const target = new Date(Date.UTC(2026, 11, 11, 13, 0, 0));
  const now = new Date(Date.UTC(2026, 11, 8, 12, 0, 0)); // 3 gün 1 saat

  it("tr varsayılan önceki gibi '3g'", () => {
    vi.useFakeTimers({ now });
    try {
      const { container } = render(<CountdownTimer variant="inline" to={target} />);
      expect(container.textContent).toContain("3g 01:00:00");
    } finally {
      vi.useRealTimers();
    }
  });

  it.each([
    ["de", de, "3 T 01:00:00"],
    ["pl", pl, "3 d. 01:00:00"],
    ["en", undefined, "3d 01:00:00"],
  ])("%s", (locale, messages, expected) => {
    vi.useFakeTimers({ now });
    try {
      const { container } = render(
        <DsLocaleProvider locale={locale} messages={messages}>
          <CountdownTimer variant="inline" to={target} />
        </DsLocaleProvider>,
      );
      expect(container.textContent).toContain(expected);
    } finally {
      vi.useRealTimers();
    }
  });
});
