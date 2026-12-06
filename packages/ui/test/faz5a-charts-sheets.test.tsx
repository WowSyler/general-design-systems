/**
 * Faz 5a — grafik ölçek matematiği, ChartTooltip klavye/fare etkileşimi,
 * sr-only veri tabloları ve ActionSheet / ConfirmSheet / FilterSheet davranışı.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import {
  ActionSheet,
  BarChart,
  ChartDataTable,
  ChartTooltip,
  ConfirmSheet,
  DonutChart,
  FilterSheet,
  GroupedBarChart,
  LineChart,
  ScatterPlot,
  bandScale,
  linearScale,
  linearTicks,
  niceCeil,
  niceTicks,
} from "../src";
import * as charts from "../src/entries/charts";

describe("chart-scale", () => {
  it("linearScale eşler, ters eşler; sıfır genişlikte ortayı döndürür", () => {
    const s = linearScale([0, 100], [200, 0]);
    expect(s(0)).toBe(200);
    expect(s(25)).toBe(150);
    expect(s.invert(150)).toBe(25);
    expect(linearScale([5, 5], [0, 10])(5)).toBe(5);
  });

  it("linearTicks uçlar dahil eşit aralıklı (ters yön de)", () => {
    expect(linearTicks(0, 100, 4)).toEqual([0, 25, 50, 75, 100]);
    expect(linearTicks(10, 0, 2)).toEqual([10, 5, 0]);
  });

  it("niceCeil 1/2/5 × 10ⁿ'e yukarı yuvarlar", () => {
    expect(niceCeil(0)).toBe(0);
    expect(niceCeil(7)).toBe(10);
    expect(niceCeil(13)).toBe(20);
    expect(niceCeil(420)).toBe(500);
    expect(niceCeil(1000)).toBe(1000);
  });

  it("niceTicks güzel adımlar üretir ve alanı kapsar", () => {
    const t = niceTicks(3, 97, 5);
    expect(t.step).toBe(20);
    expect(t.ticks).toEqual([0, 20, 40, 60, 80, 100]);
    const small = niceTicks(0.12, 0.87, 4);
    expect(small.min).toBeLessThanOrEqual(0.12);
    expect(small.max).toBeGreaterThanOrEqual(0.87);
    expect(small.ticks).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
    expect(niceTicks(5, 5).ticks.length).toBeGreaterThan(1);
  });

  it("bandScale adım, bant genişliği ve merkezleri hesaplar", () => {
    const b = bandScale(4, { width: 100, fraction: 0.5 });
    expect(b.step).toBe(25);
    expect(b.bandwidth).toBe(12.5);
    expect(b.position(1)).toBe(31.25);
    expect(b.center(3)).toBe(87.5);
    expect(bandScale(3, { start: 44, step: 60 }).start(2)).toBe(164);
  });

  it("primitive'ler /charts girişinden de export edilir", () => {
    expect(charts.ChartTooltip).toBe(ChartTooltip);
    expect(charts.linearScale).toBe(linearScale);
  });
});

const series = [
  { label: "Market", data: [10, 20, 30] },
  { label: "Ulaşım", data: [5, 15, 25] },
];

describe("ChartTooltip etkileşimi", () => {
  it("odaklanınca ilk noktanın ipucu görünür; ok tuşu/Home/End/Esc gezinir", async () => {
    const user = userEvent.setup();
    render(<LineChart series={series} labels={["Oca", "Şub", "Mar"]} />);
    expect(screen.queryByRole("tooltip")).toBeNull();

    const area = screen.getByRole("group", { name: /Veri noktaları/ });
    await user.tab();
    expect(area).toHaveFocus();
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveTextContent("Oca");
    expect(tip).toHaveTextContent("Market");
    expect(tip).toHaveTextContent("10");

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Şub");
    await user.keyboard("{End}");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Mar");
    await user.keyboard("{Home}");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Oca");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();

    // Canlı bölge duyurusu
    await user.keyboard("{ArrowRight}");
    expect(area.querySelector("[aria-live]")).toHaveTextContent("Şub: Market 20, Ulaşım 15");
    act(() => area.blur());
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("fare ile işaretin üzerine gelince ipucu görünür, ayrılınca kaybolur", () => {
    const { container } = render(
      <GroupedBarChart categories={["Oca", "Şub"]} series={series} />,
    );
    const hits = container.querySelectorAll('rect[fill="transparent"]');
    expect(hits).toHaveLength(2);
    fireEvent.mouseEnter(hits[1]!);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Şub");
    fireEvent.mouseLeave(screen.getByRole("group"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("tooltip={false} sekme durağı eklemez", () => {
    render(<BarChart data={[{ label: "A", value: 1 }]} tooltip={false} />);
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getByRole("figure")).toBeInTheDocument();
  });

  it("ipucu kenara yakınken içeri döner", () => {
    const { rerender } = render(<ChartTooltip x={5} y={80} title="t" />);
    expect(screen.getByRole("tooltip").className).toContain("translate-x-0");
    rerender(<ChartTooltip x={95} y={10} title="t" />);
    const tip = screen.getByRole("tooltip");
    expect(tip.className).toContain("-translate-x-full");
    expect(tip.className).toContain("mt-2");
    expect(tip.className).toContain("z-tooltip");
  });
});

describe("ChartDataTable", () => {
  it("grafikler sr-only veri tablosu içerir", () => {
    render(
      <>
        <DonutChart segments={[{ label: "Kira", value: 3 }, { label: "Market", value: 1 }]} />
        <ScatterPlot series={[{ label: "A", points: [{ x: 1, y: 2 }] }]} xLabel="Süre" />
      </>,
    );
    const tables = screen.getAllByRole("table");
    expect(tables).toHaveLength(2);
    // sr-only sarmalayıcıda: <table> içerik genişliğine büyüdüğünden sr-only'nin
    // 1px kutusu tabloya doğrudan uygulanınca dar ekranda sayfayı taşırır.
    expect(tables[0]!.parentElement).toHaveClass("sr-only");
    expect(tables[0]).not.toHaveClass("sr-only");
    expect(screen.getByRole("rowheader", { name: "Kira" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "%75" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Süre" })).toBeInTheDocument();
  });

  it("başlık ve sütunları render eder", () => {
    render(<ChartDataTable caption="Veri" columns={["Değer"]} rows={[{ label: "A", values: [1] }]} />);
    expect(screen.getByRole("table", { name: "Veri" })).toBeInTheDocument();
  });
});

describe("ActionSheet", () => {
  it.each(["dialog", "sheet"] as const)("%s: eylem çalışır ve sayfa kapanır", async (presentation) => {
    const onSelect = vi.fn();
    const onAction = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <ActionSheet
        presentation={presentation}
        defaultOpen
        onOpenChange={onOpenChange}
        onAction={onAction}
        actions={[
          { key: "share", label: "Paylaş", onSelect },
          { key: "delete", label: "Sil", tone: "destructive" },
        ]}
      />,
    );
    // vaul jsdom'da pointerup'ta transform okur → sheet modunda yalnız click olayı.
    fireEvent.click(await screen.findByRole("button", { name: "Paylaş" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith("share");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Paylaş" })).toBeNull());
  });

  it("Vazgeç kapatır, eylem çağırmaz", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <ActionSheet presentation="dialog" defaultOpen onAction={onAction} actions={[{ key: "a", label: "A" }]} />,
    );
    await user.click(screen.getByRole("button", { name: "Vazgeç" }));
    expect(onAction).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("ConfirmSheet", () => {
  it("masaüstü: AlertDialog; onayla onConfirm çağırır ve kapanır", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmSheet
        presentation="dialog"
        defaultOpen
        tone="destructive"
        title="Silinsin mi?"
        description="Geri alınamaz."
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    expect(screen.getByRole("alertdialog", { name: "Silinsin mi?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Onayla" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("vazgeç onCancel çağırır; Promise onayında bitene kadar açık kalır", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const { unmount } = render(<ConfirmSheet presentation="sheet" defaultOpen onCancel={onCancel} />);
    fireEvent.click(await screen.findByRole("button", { name: "Vazgeç" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    unmount();

    let resolve!: () => void;
    const onConfirm = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<ConfirmSheet presentation="dialog" defaultOpen onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: "Onayla" }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Onayla" })).toBeDisabled();
    await act(async () => resolve());
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });
});

describe("FilterSheet", () => {
  it("aktif sayı, Temizle (açık kalır) ve Uygula (kapanır)", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const onApply = vi.fn();
    render(
      <FilterSheet presentation="dialog" defaultOpen activeCount={2} onClear={onClear} onApply={onApply}>
        <p>Beden</p>
      </FilterSheet>,
    );
    expect(screen.getByText("2 aktif filtre")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Temizle" }));
    expect(onClear).toHaveBeenCalled();
    expect(screen.getByText("Beden")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Uygula/ }));
    expect(onApply).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText("Beden")).toBeNull());
  });
});
