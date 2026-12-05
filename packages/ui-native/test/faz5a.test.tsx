import * as React from "react";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";

import { ActionSheet } from "../src/components/ActionSheet";
import { CategoryPicker } from "../src/components/CategoryPicker";
import { ConfirmSheet } from "../src/components/ConfirmSheet";
import { FilterSheet } from "../src/components/FilterSheet";
import { HapticsProvider, setHapticsAdapter } from "../src/components/Haptics";
import { Select } from "../src/components/Select";
import { Sheet } from "../src/components/Sheet";
import { Text } from "../src/components/Text";
import { Toast } from "../src/components/Toast";
import { ToastProvider, useToast, useToastState, type ToastState, type UseToastResult } from "../src/components/ToastProvider";
import { createToastStore } from "../src/internal/toastStore";
import { clampSnapIndex, resolveSnapPoints, resolveSnapRelease } from "../src/internal/sheetSnap";
import { DsLocaleProvider } from "../src/i18n/DsLocaleProvider";
import {
  BarChart,
  ChartTooltip,
  DonutChart,
  HorizontalBarChart,
  LineChart,
  bandIndex,
  nearestIndex,
  prepareBreakdown,
  sliceAt,
} from "../src/charts";
import { renderWithTheme } from "./utils";

describe("toast kuyruğu (store)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("max kadar gösterir, fazlasını sıraya alır; kapanınca sıradaki öne geçer", () => {
    const store = createToastStore({ max: 2, exitDuration: 0 });
    const a = store.add({ title: "A" });
    store.add({ title: "B" });
    store.add({ title: "C" });
    expect(store.getSnapshot().visible.map((t) => t.title)).toEqual(["A", "B"]);
    expect(store.getSnapshot().queued).toBe(1);
    store.dismiss(a);
    expect(store.getSnapshot().visible.map((t) => t.title)).toEqual(["B", "C"]);
    expect(store.getSnapshot().queued).toBe(0);
    store.destroy();
  });

  it("süre yalnızca görünürken işler; süre dolunca kapanır ve exitDuration sonra silinir", () => {
    const store = createToastStore({ max: 1, duration: 1000, exitDuration: 200 });
    store.add({ title: "A" });
    store.add({ title: "B" });
    vi.advanceTimersByTime(999);
    expect(store.getSnapshot().visible[0]?.open).toBe(true);
    vi.advanceTimersByTime(1);
    // A kapanıyor (çıkış animasyonu) ama B zaten öne geçti ve süresi başladı.
    expect(store.getSnapshot().visible.map((t) => `${t.title}:${t.open}`)).toEqual(["A:false", "B:true"]);
    vi.advanceTimersByTime(200);
    expect(store.getSnapshot().toasts.map((t) => t.title)).toEqual(["B"]);
    vi.advanceTimersByTime(800);
    expect(store.getSnapshot().toasts[0]?.open).toBe(false);
    vi.advanceTimersByTime(200);
    expect(store.getSnapshot().toasts).toHaveLength(0);
    store.destroy();
  });

  it("eylemli toast'un varsayılan süresi daha uzundur; duration 0 kalıcıdır", () => {
    const store = createToastStore({ duration: 1000, actionDuration: 3000, exitDuration: 0 });
    store.add({ title: "Eylemli", action: { label: "Geri al", onPress: () => undefined } });
    store.add({ title: "Kalıcı", duration: 0 });
    vi.advanceTimersByTime(2999);
    expect(store.getSnapshot().toasts).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(store.getSnapshot().toasts.map((t) => t.title)).toEqual(["Kalıcı"]);
    vi.advanceTimersByTime(60_000);
    expect(store.getSnapshot().toasts).toHaveLength(1);
    store.destroy();
  });

  it("pause/resume kalan süreyi korur; aynı id günceller ve süreyi sıfırlar", () => {
    const onDismiss = vi.fn();
    const store = createToastStore({ duration: 1000, exitDuration: 0 });
    const id = store.add({ id: "x", title: "Yükleniyor", onDismiss });
    vi.advanceTimersByTime(600);
    store.pause(id);
    vi.advanceTimersByTime(5000);
    expect(store.getSnapshot().toasts).toHaveLength(1);
    store.resume(id);
    vi.advanceTimersByTime(300);
    store.add({ id: "x", title: "Kaydedildi", tone: "success", onDismiss });
    expect(store.getSnapshot().toasts).toHaveLength(1);
    expect(store.getSnapshot().toasts[0]?.title).toBe("Kaydedildi");
    vi.advanceTimersByTime(999);
    expect(onDismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onDismiss).toHaveBeenCalledWith("x");
    expect(store.getSnapshot().toasts).toHaveLength(0);
    store.destroy();
  });

  it("dismiss() hepsini kapatır ve abonelere bildirir", () => {
    const store = createToastStore({ exitDuration: 0 });
    const listener = vi.fn();
    const unsub = store.subscribe(listener);
    store.add({ title: "A" });
    store.add({ title: "B" });
    store.dismiss();
    expect(store.getSnapshot().toasts).toHaveLength(0);
    expect(listener).toHaveBeenCalled();
    unsub();
    store.destroy();
  });
});

describe("ToastProvider / useToast", () => {
  let api: UseToastResult & { state: ToastState };
  function Grab() {
    api = { ...useToast(), state: useToastState() };
    return null;
  }

  it("toast'u gösterir, ton → aria-live, geri al eylemi çağrılır ve kapanır", async () => {
    const undo = vi.fn();
    renderWithTheme(
      <ToastProvider>
        <Grab />
      </ToastProvider>,
    );
    act(() => {
      api.toast({ title: "Fiş silindi", description: "Market · ₺342", action: { label: "Geri al", onPress: undo } });
    });
    const alert = screen.getByRole("alert", { name: "Fiş silindi. Market · ₺342" });
    expect(alert).toHaveAttribute("aria-live", "polite");
    fireEvent.click(screen.getByRole("button", { name: "Geri al" }));
    expect(undo).toHaveBeenCalledTimes(1);
    expect(api.state.toasts[0]?.open ?? false).toBe(false);
    await waitFor(() => expect(screen.queryByText("Fiş silindi")).toBeNull());
  });

  it("toast.error assertive duyurulur, kapat düğmesi kapatır; max aşınca sıraya alır", async () => {
    renderWithTheme(
      <ToastProvider max={1}>
        <Grab />
      </ToastProvider>,
    );
    act(() => {
      api.toast.error("Ödeme başarısız");
      api.toast.success({ title: "Kaydedildi" });
    });
    expect(screen.getByRole("alert", { name: "Ödeme başarısız" })).toHaveAttribute("aria-live", "assertive");
    expect(screen.queryByText("Kaydedildi")).toBeNull();
    expect(api.state.queued).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Kapat" }));
    await waitFor(() => expect(screen.getByText("Kaydedildi")).toBeInTheDocument());
  });

  it("HapticsProvider adaptörü tona göre çağrılır; global adaptör varsayılan no-op", () => {
    const adapter = { success: vi.fn(), error: vi.fn(), warning: vi.fn(), selection: vi.fn() };
    renderWithTheme(
      <HapticsProvider adapter={adapter}>
        <ToastProvider>
          <Grab />
        </ToastProvider>
      </HapticsProvider>,
    );
    act(() => {
      api.toast.success("Tamam");
      api.toast.warning("Dikkat");
      api.toast({ title: "Nötr" });
      api.toast.error({ title: "Sessiz", haptic: false });
    });
    expect(adapter.success).toHaveBeenCalledTimes(1);
    expect(adapter.warning).toHaveBeenCalledTimes(1);
    expect(adapter.error).not.toHaveBeenCalled();
    // Global adaptör ayarlanıp sıfırlanabilir.
    setHapticsAdapter({ success: () => undefined });
    setHapticsAdapter(null);
  });

  it("useToast sağlayıcı dışında hata verir", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => renderWithTheme(<Grab />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });

  it("tekil Toast tone + action destekler, varsayılanlar değişmez", () => {
    const onPress = vi.fn();
    const onDismiss = vi.fn();
    renderWithTheme(<Toast visible message="Silindi" tone="destructive" action={{ label: "Geri al", onPress }} onDismiss={onDismiss} />);
    expect(screen.getByRole("alert", { name: "Silindi" })).toHaveAttribute("aria-live", "assertive");
    fireEvent.click(screen.getByRole("button", { name: "Geri al" }));
    expect(onPress).toHaveBeenCalled();
    expect(onDismiss).toHaveBeenCalled();
  });
});

describe("Sheet snap noktaları", () => {
  it("snap noktalarını çözer ve bırakma hedefini hesaplar", () => {
    expect(resolveSnapPoints(["40%", "90%"], 800)).toEqual([320, 720]);
    expect(resolveSnapPoints([200, "120%"], 800, 760)).toEqual([200, 760]);
    expect(clampSnapIndex(5, 2)).toBe(1);
    expect(clampSnapIndex(undefined, 2)).toBe(0);
    const heights = [320, 720];
    expect(resolveSnapRelease({ heights, height: 600, velocityY: 0, dismissable: true })).toEqual({ type: "snap", index: 1 });
    expect(resolveSnapRelease({ heights, height: 400, velocityY: 0, dismissable: true })).toEqual({ type: "snap", index: 0 });
    // Yukarı hızlı fırlatma büyük snap'e taşır.
    expect(resolveSnapRelease({ heights, height: 400, velocityY: -2.5, dismissable: true })).toEqual({ type: "snap", index: 1 });
    expect(resolveSnapRelease({ heights, height: 120, velocityY: 0, dismissable: true })).toEqual({ type: "dismiss" });
    expect(resolveSnapRelease({ heights, height: 120, velocityY: 0, dismissable: false })).toEqual({ type: "snap", index: 0 });
  });

  it("snapPoints ile tutamaç düğmesi snap'i değiştirir (denetimsiz)", () => {
    const onSnap = vi.fn();
    renderWithTheme(
      <Sheet visible onClose={() => undefined} title="Filtreler" snapPoints={["40%", "90%"]} onSnapPointChange={onSnap}>
        <Text>İçerik</Text>
      </Sheet>,
    );
    expect(screen.getByRole("dialog", { name: "Filtreler" })).toBeInTheDocument();
    const handle = screen.getByRole("button", { name: "Sayfa boyutunu değiştir" });
    fireEvent.click(handle);
    expect(onSnap).toHaveBeenLastCalledWith(1);
    fireEvent.click(handle);
    expect(onSnap).toHaveBeenLastCalledWith(0);
    // Scrim hâlâ tek "Kapat" düğmesi.
    expect(screen.getAllByRole("button", { name: "Kapat" })).toHaveLength(1);
  });

  it("denetimli snapPoint ve defaultSnapPoint", () => {
    const onSnap = vi.fn();
    const { rerender } = renderWithTheme(
      <Sheet visible onClose={() => undefined} title="S" snapPoints={[200, 400, 600]} snapPoint={2} onSnapPointChange={onSnap} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sayfa boyutunu değiştir" }));
    expect(onSnap).toHaveBeenLastCalledWith(0);
    rerender(<Sheet visible onClose={() => undefined} title="S" snapPoints={[200, 400, 600]} defaultSnapPoint={1} onSnapPointChange={onSnap} />);
    expect(screen.getByTestId("ds-sheet-drag-area")).toBeInTheDocument();
  });

  it("snapPoints olmadan tutamaç düğmesi yok (eski davranış)", () => {
    renderWithTheme(<Sheet visible onClose={() => undefined} title="Düz" />);
    expect(screen.queryByRole("button", { name: "Sayfa boyutunu değiştir" })).toBeNull();
    expect(screen.queryByTestId("ds-sheet-drag-area")).toBeNull();
  });
});

describe("sheet desenleri", () => {
  it("ActionSheet eylemi çağırır, sayfayı kapatır; disabled çağrılmaz; vazgeç kapatır", () => {
    const onClose = vi.fn();
    const share = vi.fn();
    const del = vi.fn();
    const off = vi.fn();
    const selection = vi.fn();
    renderWithTheme(
      <HapticsProvider adapter={{ selection }}>
        <ActionSheet
          visible
          onClose={onClose}
          title="Fiş"
          message="Bu fişle ne yapmak istersiniz?"
          actions={[
            { label: "Paylaş", onPress: share },
            { label: "Arşivle", onPress: off, disabled: true },
            { label: "Sil", description: "Geri alınamaz", destructive: true, onPress: del },
          ]}
        />
      </HapticsProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Paylaş" }));
    expect(share).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(selection).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Arşivle" }));
    expect(off).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Sil, Geri alınamaz" }));
    expect(del).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Vazgeç" }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("FilterSheet etkin sayıyla Uygula, sıfırken Temizle pasif", () => {
    const onApply = vi.fn();
    const onClear = vi.fn();
    const { rerender } = renderWithTheme(
      <FilterSheet visible onClose={() => undefined} activeCount={2} onApply={onApply} onClear={onClear}>
        <Text>Beden</Text>
      </FilterSheet>,
    );
    expect(screen.getByRole("heading", { name: "Filtrele" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Uygula (2)" }));
    fireEvent.click(screen.getByRole("button", { name: "Temizle" }));
    expect(onApply).toHaveBeenCalled();
    expect(onClear).toHaveBeenCalled();
    rerender(
      <FilterSheet visible onClose={() => undefined} activeCount={0} onApply={onApply} onClear={onClear} snapPoints={["60%", "90%"]}>
        <Text>Beden</Text>
      </FilterSheet>,
    );
    expect(screen.getByRole("button", { name: "Temizle" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Uygula" })).toBeInTheDocument();
  });

  it("ConfirmSheet sözlük metinleriyle onaylar ve haptik tetikler", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const warning = vi.fn();
    renderWithTheme(
      <DsLocaleProvider locale="en">
        <HapticsProvider adapter={{ warning }}>
          <ConfirmSheet visible destructive title="Delete receipt?" onConfirm={onConfirm} onCancel={onCancel} />
        </HapticsProvider>
      </DsLocaleProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onConfirm).toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalled();
    expect(warning).toHaveBeenCalled();
  });
});

describe("grafik etkileşimi", () => {
  const MONTHS = [
    { label: "Tem", value: 3200 },
    { label: "Ağu", value: 4100 },
    { label: "Eyl", value: 2800 },
  ];

  it("koordinat → indeks yardımcıları", () => {
    expect(bandIndex(0, 300, 3)).toBe(0);
    expect(bandIndex(150, 300, 3)).toBe(1);
    expect(bandIndex(999, 300, 3)).toBe(2);
    expect(nearestIndex(6, 312, 5, 6)).toBe(0);
    expect(nearestIndex(160, 312, 5, 6)).toBe(2);
    expect(nearestIndex(-50, 312, 5, 6)).toBe(0);
    // Halka: saat 12'den saat yönünde dilimler.
    expect(sliceAt(150, 20, 200, [0.5, 0.5])).toBe(0);
    expect(sliceAt(50, 120, 200, [0.5, 0.5])).toBe(1);
    expect(sliceAt(0, 0, 200, [1])).toBeNull();
  });

  it("BarChart onSelect: dokununca seçer, ipucu gösterir, tekrar dokununca kaldırır", () => {
    const onSelect = vi.fn();
    renderWithTheme(<BarChart data={MONTHS} onSelect={onSelect} formatValue={(v) => `₺${v}`} />);
    expect(screen.getByRole("group", { name: "Çubuk grafik: Tem ₺3200, Ağu ₺4100, Eyl ₺2800" })).toBeInTheDocument();
    const bar = screen.getByRole("button", { name: "Ağu: ₺4100" });
    fireEvent.click(bar);
    expect(onSelect).toHaveBeenLastCalledWith(1, MONTHS[1]);
    expect(bar).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByText("₺4100").length).toBeGreaterThan(0);
    fireEvent.click(bar);
    expect(onSelect).toHaveBeenLastCalledWith(null, null);
  });

  it("BarChart etkileşimsizken img özeti aynı kalır", () => {
    renderWithTheme(<BarChart data={MONTHS} />);
    expect(screen.getByRole("img", { name: "Çubuk grafik: Tem 3200, Ağu 4100, Eyl 2800" })).toBeInTheDocument();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("LineChart noktası seçilir (denetimli selectedIndex)", () => {
    const onSelect = vi.fn();
    const data = [
      { label: "Pzt", value: 10 },
      { label: "Sal", value: 14 },
      { label: "Çar", value: 9 },
    ];
    renderWithTheme(<LineChart data={data} selectedIndex={null} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Çar: 9" }));
    expect(onSelect).toHaveBeenCalledWith(2, data[2]);
  });

  it("DonutChart lejant satırı seçer ve merkez okumayı değiştirir", () => {
    const onSelect = vi.fn();
    renderWithTheme(
      <DonutChart
        centerValue="₺100"
        centerLabel="Toplam"
        onSelect={onSelect}
        data={[
          { label: "Market", value: 60 },
          { label: "Ulaşım", value: 40 },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Ulaşım: %40" }));
    expect(onSelect).toHaveBeenCalledWith(1, { label: "Ulaşım", value: 40 });
    expect(screen.queryByText("Toplam")).toBeNull();
    expect(screen.getAllByText("%40").length).toBeGreaterThan(1);
  });

  it("HorizontalBarChart kategori dağılımı: sıralar, 'Diğer'de toplar, seçer", () => {
    const data = [
      { label: "Ulaşım", value: 100 },
      { label: "Market", value: 500 },
      { label: "Eğlence", value: 50 },
      { label: "Faturalar", value: 350 },
    ];
    expect(prepareBreakdown(data, { sort: "desc", maxItems: 3 }).map((d) => `${d.label}:${d.value}`)).toEqual([
      "Market:500",
      "Faturalar:350",
      "Diğer:150",
    ]);
    const onSelect = vi.fn();
    renderWithTheme(<HorizontalBarChart data={data} sort="desc" maxItems={3} onSelect={onSelect} formatValue={(v) => `₺${v}`} />);
    fireEvent.click(screen.getByRole("button", { name: "Faturalar ₺350, %35" }));
    expect(onSelect).toHaveBeenCalledWith(1, { label: "Faturalar", value: 350 });
  });

  it("HorizontalBarChart etkileşimsiz özet ve ChartTooltip", () => {
    renderWithTheme(
      <>
        <HorizontalBarChart accessibilityLabel="Harcama" showPercent={false} data={[{ label: "Market", value: 3 }]} />
        <ChartTooltip x={10} y={40} label="Ağu" value="₺4.100" containerWidth={200} />
      </>,
    );
    expect(screen.getByRole("img", { name: "Harcama: Market 3" })).toBeInTheDocument();
    expect(screen.getByText("₺4.100")).toBeInTheDocument();
  });
});

describe("performans", () => {
  it("Select uzun listede (FlatList) seçer", () => {
    const onChange = vi.fn();
    const options = Array.from({ length: 200 }, (_, i) => ({ label: `Seçenek ${i}`, value: `o${i}` }));
    renderWithTheme(<Select label="Uzun" options={options} onValueChange={onChange} />);
    fireEvent.click(screen.getByRole("combobox", { name: "Uzun" }));
    // Sanallaştırma: ilk partide hepsi render edilmez.
    expect(screen.getAllByRole("radio").length).toBeLessThan(200);
    fireEvent.click(screen.getByRole("radio", { name: "Seçenek 3" }));
    expect(onChange).toHaveBeenCalledWith("o3");
  });

  it("CategoryPicker listHeight ile FlatList ızgarası", () => {
    const onChange = vi.fn();
    const options = Array.from({ length: 40 }, (_, i) => ({ label: `Kategori ${i}`, value: `c${i}` }));
    renderWithTheme(<CategoryPicker options={options} value="c1" onValueChange={onChange} listHeight={300} />);
    expect(screen.getByRole("radio", { name: "Kategori 1" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "Kategori 2" }));
    expect(onChange).toHaveBeenCalledWith("c2");
  });
});
