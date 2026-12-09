/**
 * 0.7.1 — contents-automation 2026-12-09 istekleri (web, yama). Hepsi eklemelidir; varsayılan görünüm değişmez.
 * Davranış düzeltmeleri: FormWizard `loading` odağı korur (disabled değil), MonthCalendar `renderDay` içeriğindeki
 * etkileşimli öğeye tıklama günü seçmez.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { MultiSelect } from "@/components/ui-extras/multi-select";
import { Combobox } from "@/components/ui-extras/combobox";
import { FormWizard } from "@/components/composite/form-wizard";
import { MonthCalendar } from "@/components/composite/month-calendar";
import { HeatCalendar } from "@/components/data/heat-calendar";

const fruits = [
  { value: "elma", label: "Elma" },
  { value: "armut", label: "Armut" },
  { value: "kiraz", label: "Kiraz" },
];

describe("MultiSelect — satırın seçili durumu (aria-checked)", () => {
  it("seçili satır aria-checked=true; vurgu (aria-selected) ayrı kalır; ad değişmez", () => {
    render(<MultiSelect options={fruits} defaultValue={["armut"]} defaultOpen aria-label="Meyve" />);
    const elma = screen.getByRole("option", { name: "Elma" });
    const armut = screen.getByRole("option", { name: "Armut" });
    // cmdk ilk satırı vurgular: aria-selected vurgudur, seçim değil.
    expect(elma).toHaveAttribute("aria-selected", "true");
    expect(elma).toHaveAttribute("aria-checked", "false");
    expect(armut).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-multiselectable");
  });

  it("tıklama aria-checked'i çevirir", () => {
    const onValueChange = vi.fn();
    render(<MultiSelect options={fruits} defaultOpen aria-label="Meyve" onValueChange={onValueChange} />);
    const kiraz = screen.getByRole("option", { name: "Kiraz" });
    expect(kiraz).toHaveAttribute("aria-checked", "false");
    fireEvent.click(kiraz);
    expect(onValueChange).toHaveBeenLastCalledWith(["kiraz"]);
    expect(screen.getByRole("option", { name: "Kiraz" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("option", { name: "Kiraz" }));
    expect(screen.getByRole("option", { name: "Kiraz" })).toHaveAttribute("aria-checked", "false");
  });
});

const wizardSteps = [
  { title: "Hesap", content: <p>Hesap</p> },
  { title: "Onay", content: <p>Onay</p> },
];

describe("FormWizard — loading odağı korur", () => {
  it("yüklenirken İleri/Tamamla düğmesi odakta kalır: aria-busy, disabled değil, tık onComplete'e ulaşmaz", () => {
    const onComplete = vi.fn();
    const { rerender } = render(<FormWizard steps={wizardSteps} defaultStep={1} onComplete={onComplete} />);
    const button = screen.getByRole("button", { name: /Tamamla/ });
    button.focus();
    rerender(<FormWizard steps={wizardSteps} defaultStep={1} onComplete={onComplete} loading />);
    const busy = screen.getByRole("button", { name: "Gönderiliyor" });
    expect(busy).toBe(button);
    expect(document.activeElement).toBe(busy);
    expect(busy).not.toBeDisabled();
    expect(busy).toHaveAttribute("aria-busy", "true");
    expect(busy).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(busy);
    expect(onComplete).not.toHaveBeenCalled();
    // Geri düğmesi önceki gibi pasif.
    expect(screen.getByRole("button", { name: /Geri/ })).toBeDisabled();
  });

  it("loadingLabel örnek başına metin ve ad", () => {
    render(<FormWizard steps={wizardSteps} defaultStep={1} loading loadingLabel="Proje oluşturuluyor…" />);
    expect(screen.getByRole("button", { name: "Proje oluşturuluyor…" })).toHaveAttribute("aria-busy", "true");
  });

  it("loading değilken canProceed=false önceki gibi disabled", () => {
    render(<FormWizard steps={[{ title: "A", content: null, canProceed: false }, { title: "B", content: null }]} />);
    expect(screen.getByRole("button", { name: /İleri/ })).toBeDisabled();
  });
});

describe("MonthCalendar — renderDay içeriği seçime kabarmaz", () => {
  it("içerikteki düğme/giriş kendi işleyicisini çalıştırır, gün seçilmez; düz metin seçer", () => {
    const onValueChange = vi.fn();
    const onAdd = vi.fn();
    render(
      <MonthCalendar
        defaultMonth={new Date(2026, 10, 1)}
        now={new Date(2026, 10, 10)}
        onValueChange={onValueChange}
        renderDay={(d, ctx) => (
          <>
            <span data-testid={`text-${ctx.dayKey}`}>{d.getDate()}</span>
            <button type="button" tabIndex={-1} onClick={() => onAdd(ctx.dayKey)} data-testid={`add-${ctx.dayKey}`}>
              <span data-testid={`icon-${ctx.dayKey}`}>+</span>
            </button>
            <input aria-label={`not ${ctx.dayKey}`} data-testid={`input-${ctx.dayKey}`} />
          </>
        )}
      />,
    );
    fireEvent.click(screen.getByTestId("add-2026-11-03"));
    fireEvent.click(screen.getByTestId("icon-2026-11-04"));
    fireEvent.click(screen.getByTestId("input-2026-11-05"));
    expect(onAdd).toHaveBeenCalledWith("2026-11-03");
    expect(onAdd).toHaveBeenCalledWith("2026-11-04");
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("text-2026-11-06"));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-date="2026-11-06"]')).toHaveAttribute("aria-selected", "true");
  });
});

describe("Combobox — allowDeselect, listLabel", () => {
  const options = [
    { value: "a", label: "Alfa" },
    { value: "b", label: "Beta" },
  ];

  it("varsayılan: seçili seçeneği yeniden seçmek temizler (önceki davranış)", () => {
    const onValueChange = vi.fn();
    render(<Combobox defaultOpen value="a" options={options} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("option", { name: "Alfa" }));
    expect(onValueChange).toHaveBeenCalledWith("");
  });

  it("allowDeselect={false}: değer korunur, onValueChange çağrılmaz, liste kapanır", () => {
    const onValueChange = vi.fn();
    render(<Combobox defaultOpen value="a" options={options} allowDeselect={false} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("option", { name: "Alfa" }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("allowDeselect={false}: başka seçenek yine seçilir", () => {
    const onValueChange = vi.fn();
    render(<Combobox defaultOpen value="a" options={options} allowDeselect={false} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("option", { name: "Beta" }));
    expect(onValueChange).toHaveBeenCalledWith("b");
  });

  it("listLabel liste kutusunu adlandırır; verilmezse sözlük", () => {
    const { unmount } = render(<Combobox defaultOpen options={options} listLabel="Modeller" />);
    expect(screen.getByRole("listbox", { name: "Modeller" })).toBeInTheDocument();
    unmount();
    render(<Combobox defaultOpen options={options} />);
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-label");
    expect(screen.queryByRole("listbox", { name: "Modeller" })).not.toBeInTheDocument();
  });
});

describe("HeatCalendar — formatSummary", () => {
  it("values kipi: varsayılan özet değişmez; formatSummary toplamı ekler", () => {
    const { container, rerender } = render(<HeatCalendar label="Yayınlar" values={[0, 1, 2, 0, 4, 0, 1]} />);
    const img = () => container.querySelector('[role="img"]')!;
    const base = img().getAttribute("aria-label")!;
    expect(base).toBe("Yayınlar: 1 hafta, 7 gün, 4 aktif gün");
    const format = vi.fn((s: string, { total }: { total: number }) => `${s}, ${total} yayın`);
    rerender(<HeatCalendar label="Yayınlar" values={[0, 1, 2, 0, 4, 0, 1]} formatSummary={format} />);
    expect(img()).toHaveAttribute("aria-label", `${base}, 8 yayın`);
    expect(format).toHaveBeenCalledWith(base, { label: "Yayınlar", weeks: 1, days: 7, activeDays: 4, total: 8 });
  });

  it("days kipi: toplam aralıktaki ham değerlerden", () => {
    const { container } = render(
      <HeatCalendar
        thresholds={[1, 3, 6, 10]}
        days={[
          { date: "2026-11-02", value: 3 },
          { date: "2026-11-03", value: 12 },
          { date: "2026-11-05", value: 0 },
        ]}
        end="2026-11-08"
        formatSummary={(s, stats) => `${s} | ${stats.total} | ${stats.days}`}
      />,
    );
    expect(container.querySelector('[role="img"]')!.getAttribute("aria-label")).toMatch(/ \| 15 \| 7$/);
  });
});

describe("FormWizard — headingLevel (0.7.2)", () => {
  it("varsayılan h3; headingLevel ile seviye değişir", () => {
    const { rerender } = render(<FormWizard steps={wizardSteps} />);
    expect(screen.getByRole("heading", { level: 3, name: wizardSteps[0]!.title as string })).toBeTruthy();
    rerender(<FormWizard steps={wizardSteps} headingLevel={2} />);
    expect(screen.getByRole("heading", { level: 2, name: wizardSteps[0]!.title as string })).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  });
});
