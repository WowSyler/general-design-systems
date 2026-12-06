import * as React from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { FlatList } from "react-native";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Calendar, nextRange, type DateRange } from "../src/components/Calendar";
import { Carousel } from "../src/components/Carousel";
import { OnboardingCarousel } from "../src/components/OnboardingCarousel";
import { QuantityStepper } from "../src/components/QuantityStepper";
import {
  SkeletonCard,
  SkeletonList,
  SkeletonProfileHeader,
  SkeletonThumbnailGrid,
  SkeletonTransactionList,
} from "../src/components/SkeletonTemplates";
import { Steps } from "../src/components/Steps";
import { Tag } from "../src/components/Tag";
import { Text } from "../src/components/Text";
import { Tooltip } from "../src/components/Tooltip";
import { WeekCalendar } from "../src/components/WeekCalendar";
import { DsLocaleProvider } from "../src/i18n/DsLocaleProvider";
import { useNativeTheme } from "../src/theme/ThemeProvider";
import { applyThemeOverrides, createThemeBridge } from "../src/theme/themeBridge";
import { getTheme, resolveNativeTheme } from "@wowsyler/ds-tokens/native";
import { renderWithTheme } from "./utils";

afterEach(() => {
  vi.useRealTimers();
});

/** Pressable'a basılı tutmayı başlatır (RNW press responder). */
function pressIn(el: HTMLElement) {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0 });
  fireEvent.mouseDown(el, { button: 0 });
}
function pressOut(el: HTMLElement) {
  fireEvent.mouseUp(el, { button: 0 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0 });
}

describe("Calendar (range + sözleşme v2)", () => {
  const today = new Date(2026, 8, 15);

  it("nextRange: başlangıç → bitiş; önceki gün yeni başlangıç; tam aralıkta yeniden başlar", () => {
    const d = (n: number) => new Date(2026, 8, n);
    let r: DateRange = { start: null, end: null };
    r = nextRange(r, d(12));
    expect(r).toEqual({ start: d(12), end: null });
    r = nextRange(r, d(8));
    expect(r).toEqual({ start: d(8), end: null });
    r = nextRange(r, d(14));
    expect(r).toEqual({ start: d(8), end: d(14) });
    r = nextRange(r, d(20));
    expect(r).toEqual({ start: d(20), end: null });
  });

  it("aralık seçer, ara günleri işaretler, devre dışı günü seçtirmez", () => {
    const onValueChange = vi.fn();
    renderWithTheme(
      <Calendar
        mode="range"
        today={today}
        isDateDisabled={(x) => x.getDate() === 10}
        onValueChange={onValueChange}
      />,
    );
    const disabled = screen.getByRole("button", { name: "10 Eylül 2026" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(disabled);
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "12 Eylül 2026" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: new Date(2026, 8, 12), end: null });
    fireEvent.click(screen.getByRole("button", { name: "18 Eylül 2026" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: new Date(2026, 8, 12), end: new Date(2026, 8, 18) });

    // Kontrolsüz: etiketler aralığı yansıtır.
    expect(screen.getByRole("button", { name: "12 Eylül 2026, aralık başlangıcı" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "15 Eylül 2026, bugün, aralıkta" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "18 Eylül 2026, aralık bitişi" })).toBeInTheDocument();
  });

  it("tek gün: defaultValue (kontrolsüz) ve locale=en ay adları", () => {
    const onValueChange = vi.fn();
    renderWithTheme(
      <DsLocaleProvider locale="en">
        <Calendar defaultValue={new Date(2026, 8, 3)} today={today} onValueChange={onValueChange} />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("September 2026")).toBeInTheDocument();
    expect(screen.getByText("Mon")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "15 September 2026, today" }));
    expect(onValueChange.mock.calls[0]![0].getDate()).toBe(15);
  });
});

describe("WeekCalendar (native hafta şeridi)", () => {
  it("gün seçer, işaretli günü bildirir, haftalar arasında gezinir", () => {
    const today = new Date(2026, 8, 16); // Çarşamba
    const onValueChange = vi.fn();
    const onWeekChange = vi.fn();
    renderWithTheme(
      <WeekCalendar
        today={today}
        markedDates={[new Date(2026, 8, 18)]}
        isDateDisabled={(d) => d.getDate() === 20}
        onValueChange={onValueChange}
        onWeekChange={onWeekChange}
      />,
    );
    expect(screen.getByText("14 Eylül – 20 Eylül 2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "18 Eylül 2026, işaretli" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "20 Eylül 2026" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "17 Eylül 2026" }));
    expect(onValueChange.mock.calls[0]![0].getDate()).toBe(17);
    fireEvent.click(screen.getByRole("button", { name: "Sonraki hafta" }));
    expect(onWeekChange.mock.calls[0]![0].getDate()).toBe(21);
    expect(screen.getByText("21 Eylül – 27 Eylül 2026")).toBeInTheDocument();
  });

  it("kontrollü value görünen haftanın dışına çıkınca şerit o haftaya geçer", () => {
    const today = new Date(2026, 8, 16);
    const onWeekChange = vi.fn();
    const { rerender } = renderWithTheme(<WeekCalendar today={today} value={today} onWeekChange={onWeekChange} />);
    expect(onWeekChange).not.toHaveBeenCalled();
    rerender(<WeekCalendar today={today} value={new Date(2026, 9, 7)} onWeekChange={onWeekChange} />);
    expect(screen.getByText("5 Ekim – 11 Ekim 2026")).toBeInTheDocument();
    expect(onWeekChange.mock.calls[0]![0].getDate()).toBe(5);
  });
});

describe("QuantityStepper (Faz 5f: kontrolsüz + basılı tutunca tekrar)", () => {
  it("kontrolsüz: sınırlarda durur ve ilgili düğme devre dışı kalır", () => {
    const onValueChange = vi.fn();
    renderWithTheme(<QuantityStepper defaultValue={2} min={1} max={3} onValueChange={onValueChange} />);
    const inc = screen.getByRole("button", { name: "Artır" });
    const dec = screen.getByRole("button", { name: "Azalt" });
    fireEvent.click(inc);
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(inc).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(inc);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    fireEvent.click(dec);
    fireEvent.click(dec);
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    expect(dec).toHaveAttribute("aria-disabled", "true");
  });

  it("basılı tutunca gecikmeden sonra tekrarlar, max'ta durur; bırakış ek adım atmaz", () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    renderWithTheme(
      <QuantityStepper defaultValue={0} max={5} repeatDelay={400} repeatInterval={100} onValueChange={onValueChange} />,
    );
    const inc = screen.getByRole("button", { name: "Artır" });
    pressIn(inc);
    act(() => {
      vi.advanceTimersByTime(399);
    });
    expect(onValueChange).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(401); // gecikme + birkaç aralık
    });
    const mid = onValueChange.mock.calls.length;
    expect(mid).toBeGreaterThanOrEqual(2);
    expect(mid).toBeLessThan(5);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onValueChange).toHaveBeenLastCalledWith(5);
    expect(onValueChange).toHaveBeenCalledTimes(5);
    pressOut(inc);
    fireEvent.click(inc);
    expect(onValueChange).toHaveBeenCalledTimes(5);
  });

  it("basılı tutma bırakılınca durur; kısa basış tek adım", () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    renderWithTheme(<QuantityStepper defaultValue={10} max={99} onValueChange={onValueChange} />);
    const dec = screen.getByRole("button", { name: "Azalt" });
    pressIn(dec);
    act(() => {
      vi.advanceTimersByTime(800);
    });
    pressOut(dec);
    fireEvent.click(dec);
    const repeats = onValueChange.mock.calls.length;
    expect(repeats).toBeGreaterThanOrEqual(2);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    // Bırakınca durdu; bırakıştaki onPress ek adım atmadı.
    expect(onValueChange).toHaveBeenCalledTimes(repeats);
    expect(onValueChange).toHaveBeenLastCalledWith(10 - repeats);
    fireEvent.click(dec);
    expect(onValueChange).toHaveBeenLastCalledWith(10 - repeats - 1);
  });
});

describe("Carousel / OnboardingCarousel", () => {
  const slides = ["Bir", "İki", "Üç"];

  it("noktaya dokununca sayfa değişir (kontrolsüz) ve onIndexChange çağrılır", () => {
    const onIndexChange = vi.fn();
    renderWithTheme(
      <Carousel data={slides} renderItem={(s) => <Text>{s}</Text>} onIndexChange={onIndexChange} showArrows />,
    );
    expect(screen.getByRole("region", { name: "Karusel" })).toBeInTheDocument();
    const dot2 = screen.getByRole("button", { name: "2. konuma git" });
    fireEvent.click(dot2);
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(dot2).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Sonraki" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("button", { name: "Sonraki" })).toHaveAttribute("aria-disabled", "true");
  });

  it("başlangıç indeksi > 0 ise ilk ölçümde o sayfaya animasyonsuz kaydırır", () => {
    const spy = vi.spyOn(FlatList.prototype, "scrollToOffset").mockImplementation(() => undefined);
    renderWithTheme(<Carousel data={slides} itemWidth={300} defaultIndex={2} renderItem={(s) => <Text>{s}</Text>} />);
    expect(spy).toHaveBeenCalledWith({ offset: 600, animated: false });
    spy.mockRestore();
  });

  it("autoplay aralıkla ilerler ve sonda başa döner", () => {
    vi.useFakeTimers();
    const onIndexChange = vi.fn();
    renderWithTheme(
      <Carousel data={slides} renderItem={(s) => <Text>{s}</Text>} autoplay autoplayInterval={1000} onIndexChange={onIndexChange} />,
    );
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onIndexChange.mock.calls.map((c) => c[0])).toEqual([1, 2, 0]);
  });

  it("OnboardingCarousel: İleri → Başla; Atla", () => {
    const onComplete = vi.fn();
    const onSkip = vi.fn();
    renderWithTheme(
      <OnboardingCarousel
        slides={[
          { title: "Cildini tara", description: "Kamerayla analiz" },
          { title: "Rutin oluştur", description: "Kişisel öneriler" },
        ]}
        onComplete={onComplete}
        onSkip={onSkip}
      />,
    );
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Atla" }));
    expect(onSkip).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "İleri" }));
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Atla" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Başla" }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe("Tooltip", () => {
  it("dokununca açılır, süre dolunca kapanır; ipucu erişilebilirlik hint'i olarak da verilir", () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    renderWithTheme(
      <Tooltip content="Nem oranı son taramaya göre" accessibilityLabel="Bilgi" duration={2000} onOpenChange={onOpenChange}>
        <Text>i</Text>
      </Tooltip>,
    );
    const anchor = screen.getByRole("button", { name: "Bilgi" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.click(anchor);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Nem oranı son taramaya göre");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("longPress tetikleyici; dışarı dokunmak kapatır", () => {
    vi.useFakeTimers();
    renderWithTheme(
      <Tooltip content="Basılı tutun" trigger="longPress" accessibilityLabel="Yardım" duration={0}>
        <Text>?</Text>
      </Tooltip>,
    );
    const anchor = screen.getByRole("button", { name: "Yardım" });
    fireEvent.click(anchor);
    expect(screen.queryByRole("tooltip")).toBeNull();
    pressIn(anchor);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    pressOut(anchor);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Basılı tutun");
    fireEvent.click(screen.getByRole("button", { name: "Kapat" }));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("Steps / Tag / SkeletonTemplates", () => {
  it("Steps: durumları ve ilerlemeyi seslendirir (yatay, dikey, çip)", () => {
    const steps = [{ label: "Hesap" }, { label: "Profil", optional: true }, { label: "Bitti" }];
    const { rerender } = renderWithTheme(<Steps steps={steps} current={1} />);
    expect(screen.getByRole("list", { name: "Adım 2 / 3" })).toBeInTheDocument();
    expect(screen.getByLabelText("1. Hesap, tamamlandı")).toBeInTheDocument();
    expect(screen.getByLabelText("2. Profil (İsteğe bağlı), geçerli adım")).toBeInTheDocument();
    rerender(<Steps steps={steps} current={2} orientation="vertical" />);
    expect(screen.getByLabelText("3. Bitti, geçerli adım")).toBeInTheDocument();
    rerender(<Steps steps={steps} current={0} variant="chips" />);
    expect(screen.getByLabelText("3. Bitti, sıradaki")).toBeInTheDocument();
  });

  it("Tag: seçilebilir ve kaldırılabilir", () => {
    const onPress = vi.fn();
    const onRemove = vi.fn();
    renderWithTheme(
      <>
        <Tag label="Yazlık" tone="primary" selected onPress={onPress} onRemove={onRemove} />
        <Tag label="Pamuk" tone="success" size="sm" />
      </>,
    );
    const tag = screen.getByRole("button", { name: "Yazlık" });
    expect(tag).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(tag);
    expect(onPress).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Yazlık etiketini kaldır" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
    // Aç/kapa ve kaldır kardeş düğmeler: iç içe değil.
    expect(tag.querySelector('[role="button"]')).toBeNull();
    expect(screen.getByLabelText("Pamuk")).toBeInTheDocument();
  });

  it("SkeletonTemplates: tek meşgul bölge, parçalar gizli", () => {
    renderWithTheme(
      <>
        <SkeletonList count={2} accessibilityLabel="Liste yükleniyor" />
        <SkeletonCard showMedia accessibilityLabel="Kart yükleniyor" />
        <SkeletonProfileHeader accessibilityLabel="Profil yükleniyor" />
        <SkeletonTransactionList count={3} animated={false} />
        <SkeletonThumbnailGrid columns={3} count={5} accessibilityLabel="Görseller yükleniyor" />
      </>,
    );
    for (const name of ["Liste yükleniyor", "Kart yükleniyor", "Profil yükleniyor", "İçerik yükleniyor", "Görseller yükleniyor"]) {
      expect(screen.getByRole("progressbar", { name })).toHaveAttribute("aria-busy", "true");
    }
  });
});

describe("Tema köprüsü", () => {
  const appLight = { colors: { brand: "#7C3AED", background: "#FFFDF8", text: "#1F1A17" }, spacing: { gutter: 20 }, rounded: 10 };

  it("createThemeBridge: yol ve fonksiyon eşler, çözülemeyeni atlar", () => {
    const layer = createThemeBridge(appLight, {
      colors: { primary: "colors.brand", background: (t) => t.colors.background, foreground: "colors.text", accent: "colors.missing" },
      space: { lg: "spacing.gutter", xl: "colors.brand" },
      radiusBase: "rounded",
    });
    expect(layer).toEqual({
      colors: { primary: "#7C3AED", background: "#FFFDF8", foreground: "#1F1A17" },
      space: { lg: 20 },
      radiusBase: 10,
    });
  });

  it("applyThemeOverrides: çekirdek renk türetilmiş token'ları yeniden üretir", () => {
    const base = getTheme("dolap");
    const def = applyThemeOverrides(base, { colors: { primary: "#0E7490" }, dark: { colors: { primary: "#67E8F9" } } });
    const light = resolveNativeTheme(def, "light");
    const dark = resolveNativeTheme(def, "dark");
    expect(light.colors.primary).toBe("#0E7490");
    expect(dark.colors.primary).toBe("#67E8F9");
    expect(light.colors.primarySubtle).not.toBe(resolveNativeTheme(base, "light").colors.primarySubtle);
    // Kaynak tanım değişmez.
    expect(base.colors.light.primary).not.toBe("#0E7490");
  });

  it("NativeThemeProvider overrides: renk, aralık ve köşe uygulanır", () => {
    function Probe() {
      const { theme } = useNativeTheme();
      return <Text>{`${theme.colors.primary}|${theme.colors.foreground}|${theme.space.lg}|${theme.radius.lg}|${theme.colors.link}`}</Text>;
    }
    const overrides = {
      light: createThemeBridge(appLight, {
        colors: { primary: "colors.brand", background: "colors.background", foreground: "colors.text", link: "colors.brand" },
        space: { lg: "spacing.gutter" },
        radiusBase: "rounded",
      }),
    };
    renderWithTheme(<Probe />, { overrides });
    expect(screen.getByText("#7C3AED|#1F1A17|20|10|#7C3AED")).toBeInTheDocument();
  });
});
