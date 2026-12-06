import { act, fireEvent, render, screen, within } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import {
  DateExceptionList,
  DsLocaleProvider,
  MONTH_CALENDAR_DRAG_TYPE,
  MonthCalendar,
  ResourceTimeline,
  Scheduler,
  WeeklyHoursEditor,
  formatTimeOfDay,
  isWithinHours,
  layoutOverlaps,
  monthMatrix,
  parseTimeOfDay,
  snapMinutes,
  validateTimeRanges,
  validateWeeklyHours,
  type DateException,
  type SchedulerEvent,
  type WeeklyHours,
} from "../src";

const at = (h: number, m = 0, day = 7) => new Date(2026, 11, day, h, m);

describe("planlama matematiği", () => {
  it("saat dizeleri ve slot yuvarlama", () => {
    expect(parseTimeOfDay("09:30")).toBe(570);
    expect(parseTimeOfDay("24:00")).toBe(1440);
    expect(Number.isNaN(parseTimeOfDay("25:00"))).toBe(true);
    expect(Number.isNaN(parseTimeOfDay("9"))).toBe(true);
    expect(formatTimeOfDay(570)).toBe("09:30");
    expect(snapMinutes(554, 15)).toBe(555);
    expect(snapMinutes(562, 30)).toBe(570);
  });

  it("çakışan etkinlikleri şeritlere yerleştirir, ayrık kümeleri ayırır", () => {
    const layout = layoutOverlaps([
      { id: "a", start: 540, end: 600 },
      { id: "b", start: 570, end: 630 },
      { id: "c", start: 600, end: 660 },
      { id: "d", start: 660, end: 720 },
    ]);
    expect(layout.get("a")).toEqual({ lane: 0, lanes: 2 });
    expect(layout.get("b")).toEqual({ lane: 1, lanes: 2 });
    // c, a bitince boşalan şeride yerleşir; küme b üzerinden sürer
    expect(layout.get("c")).toEqual({ lane: 0, lanes: 2 });
    // d, kümeden sonra başlar → tek şerit
    expect(layout.get("d")).toEqual({ lane: 0, lanes: 1 });
  });

  it("ay matrisi hafta başına göre hizalanır", () => {
    const weeks = monthMatrix(new Date(2026, 11, 1), 1);
    expect(weeks).toHaveLength(5);
    expect(weeks[0]![0]).toEqual(new Date(2026, 10, 30));
    expect(weeks[4]![6]).toEqual(new Date(2027, 0, 3));
    expect(monthMatrix(new Date(2026, 11, 1), 1, true)).toHaveLength(6);
    expect(monthMatrix(new Date(2026, 11, 1), 0)[0]![0]).toEqual(new Date(2026, 10, 29));
  });

  it("haftalık saat doğrulaması: geçersiz, bitiş ≤ başlangıç, çakışma; kapalı gün yok sayılır", () => {
    expect(validateTimeRanges([{ start: "09:00", end: "12:00" }, { start: "13:00", end: "18:00" }])).toEqual([]);
    const hours: WeeklyHours = {
      mon: { open: true, ranges: [{ start: "09:00", end: "12:00" }, { start: "11:00", end: "14:00" }] },
      tue: { open: true, ranges: [{ start: "18:00", end: "09:00" }] },
      wed: { open: true, ranges: [{ start: "", end: "10:00" }] },
      sun: { open: false, ranges: [{ start: "18:00", end: "09:00" }] },
    };
    expect(validateWeeklyHours(hours)).toEqual([
      { day: "mon", index: 0, code: "overlap" },
      { day: "mon", index: 1, code: "overlap" },
      { day: "tue", index: 0, code: "endBeforeStart" },
      { day: "wed", index: 0, code: "invalid" },
    ]);
    expect(isWithinHours(hours, "mon", 600, 630)).toBe(true);
    expect(isWithinHours(hours, "sun", 600, 630)).toBe(false);
    expect(isWithinHours(undefined, "sun", 600, 630)).toBe(true);
  });
});

const resources = [
  { id: "ayse", title: "Ayşe Yılmaz" },
  { id: "mehmet", title: "Mehmet Kaya" },
];
const events: SchedulerEvent[] = [
  { id: "e1", resourceId: "ayse", start: at(9), end: at(10), title: "Saç kesimi", status: "confirmed" },
  { id: "e2", resourceId: "ayse", start: at(9, 30), end: at(10, 30), title: "Fön" },
];

function renderScheduler(props: Partial<React.ComponentProps<typeof Scheduler>> = {}) {
  const onEventChange = vi.fn();
  const onSlotSelect = vi.fn();
  render(
    <Scheduler
      events={events}
      resources={resources}
      defaultDate={at(0)}
      now={at(11, 15)}
      onEventChange={onEventChange}
      onSlotSelect={onSlotSelect}
      {...props}
    />,
  );
  return { onEventChange, onSlotSelect };
}

describe("Scheduler", () => {
  it("grid yapısı: satır = slot, kaynak sütun başlıkları, tam etiketli etkinlik düğmeleri", () => {
    renderScheduler();
    const grid = screen.getByRole("grid", { name: "Planlayıcı" });
    // başlık + (20-8)*2 slot
    expect(within(grid).getAllByRole("row")).toHaveLength(25);
    expect(within(grid).getByRole("columnheader", { name: "Ayşe Yılmaz" })).toBeInTheDocument();
    const ev = screen.getByRole("button", { name: /^Saç kesimi, .*09:00–10:00, Ayşe Yılmaz, Onaylandı$/ });
    expect(ev).toHaveAttribute("aria-describedby");
    // tek sekme durağı (roving)
    expect(within(grid).getAllByRole("gridcell").filter((c) => c.tabIndex === 0)).toHaveLength(1);
  });

  it("çakışan etkinlikler yan yana yerleşir", () => {
    renderScheduler();
    const a = screen.getByRole("button", { name: /^Saç kesimi/ }).parentElement!;
    const b = screen.getByRole("button", { name: /^Fön/ }).parentElement!;
    expect(a.style.width).toBe("calc(50% - 4px)");
    expect(b.style.insetInlineStart).toBe("calc(50% + 2px)");
  });

  it("klavye: ↓ taşır, Shift+↓ süreyi uzatır, → komşu kaynağa geçirir", () => {
    const { onEventChange } = renderScheduler();
    const ev = screen.getByRole("button", { name: /^Saç kesimi/ });
    fireEvent.keyDown(ev, { key: "ArrowDown" });
    expect(onEventChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: at(9, 30), end: at(10, 30), kind: "move", source: "keyboard", resourceId: "ayse" }),
    );
    fireEvent.keyDown(ev, { key: "ArrowDown", shiftKey: true });
    expect(onEventChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: at(9), end: at(10, 30), kind: "resize" }),
    );
    fireEvent.keyDown(ev, { key: "ArrowUp", shiftKey: true });
    // en az bir slot kalır
    expect(onEventChange).toHaveBeenLastCalledWith(expect.objectContaining({ start: at(9), end: at(9, 30) }));
    fireEvent.keyDown(ev, { key: "ArrowRight" });
    expect(onEventChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: at(9), end: at(10), resourceId: "mehmet", kind: "move" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Taşındı: Saç kesimi, 09:00–10:00, Mehmet Kaya");
  });

  it("işaretçi: sürükle-taşı ve boyutlandırma slot'a yapışır", () => {
    const { onEventChange } = renderScheduler();
    const ev = screen.getByRole("button", { name: /^Saç kesimi/ });
    fireEvent.pointerDown(ev, { button: 0, clientX: 10, clientY: 100, pointerType: "mouse" });
    fireEvent.pointerMove(window, { clientX: 10, clientY: 185 }); // 85px ≈ 63 dk → 60 dk
    fireEvent.pointerUp(window, { clientX: 10, clientY: 185 });
    expect(onEventChange).toHaveBeenCalledWith(
      expect.objectContaining({ start: at(10), end: at(11), kind: "move", source: "pointer" }),
    );

    // sürükleme önizlemesi etkinliği başka hücreye taşıyıp geri getirdi → öğeyi yeniden sorgula
    const handle = screen.getByRole("button", { name: /^Saç kesimi/ }).parentElement!.querySelector("[data-resize-handle]")!;
    fireEvent.pointerDown(handle, { button: 0, clientX: 0, clientY: 0, pointerType: "mouse" });
    fireEvent.pointerMove(window, { clientX: 0, clientY: 41 });
    fireEvent.pointerUp(window);
    expect(onEventChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: at(9), end: at(10, 30), kind: "resize", source: "pointer" }),
    );
  });

  it("boş hücre: Enter tek slot, Shift+↓ ile genişletilmiş aralık seçer", () => {
    const { onSlotSelect } = renderScheduler();
    const grid = screen.getByRole("grid");
    const first = within(grid).getAllByRole("gridcell")[0]!;
    act(() => first.focus());
    fireEvent.keyDown(first, { key: "Enter" });
    expect(onSlotSelect).toHaveBeenLastCalledWith({ start: at(8), end: at(8, 30), resourceId: "ayse" });
    fireEvent.keyDown(first, { key: "ArrowDown", shiftKey: true });
    const focused = document.activeElement as HTMLElement;
    fireEvent.keyDown(focused, { key: "ArrowDown", shiftKey: true });
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    expect(onSlotSelect).toHaveBeenLastCalledWith({ start: at(8), end: at(9, 30), resourceId: "ayse" });
  });

  it("dokunmatik dokunuş tek slot seçer; iptal edilen sürükleme bildirilmez", () => {
    const { onSlotSelect, onEventChange } = renderScheduler();
    const cell = within(screen.getByRole("grid")).getAllByRole("gridcell")[2]!; // satır 1 (08:30), sütun 0 (Ayşe)
    fireEvent.pointerDown(cell, { button: 0, pointerType: "touch" });
    fireEvent.click(cell);
    expect(onSlotSelect).toHaveBeenCalledTimes(1);
    expect(onSlotSelect).toHaveBeenLastCalledWith({ start: at(8, 30), end: at(9), resourceId: "ayse" });

    const ev = screen.getByRole("button", { name: /^Saç kesimi/ });
    fireEvent.pointerDown(ev, { button: 0, clientX: 0, clientY: 0, pointerType: "mouse" });
    fireEvent.pointerMove(window, { clientX: 0, clientY: 80 });
    fireEvent.pointerCancel(window);
    expect(onEventChange).not.toHaveBeenCalled();
  });

  it("hafta görünümü: 7 gün sütunu, Intl gün adları ve dil sözlüğü", () => {
    render(
      <DsLocaleProvider locale="en">
        <Scheduler events={events} resources={resources} defaultView="week" defaultDate={at(0)} now={at(11)} />
      </DsLocaleProvider>,
    );
    const headers = within(screen.getByRole("grid")).getAllByRole("columnheader");
    expect(headers).toHaveLength(8);
    expect(headers[1]).toHaveAccessibleName(/Monday, December 7/);
    expect(screen.getByRole("button", { name: "Today" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next week" })).toBeInTheDocument();
  });

  it("onEventChange yoksa düzenlenemez (salt okunur)", () => {
    render(<Scheduler events={events} resources={resources} defaultDate={at(0)} now={at(11)} />);
    const ev = screen.getByRole("button", { name: /^Saç kesimi/ });
    expect(ev).not.toHaveAttribute("aria-describedby");
    expect(ev.parentElement!.querySelector("[data-resize-handle]")).toBeNull();
  });
});

describe("MonthCalendar", () => {
  const now = new Date(2026, 11, 6);

  it("klavye ızgara gezinmesi ay sınırını geçer, Enter seçer", () => {
    const onValueChange = vi.fn();
    render(<MonthCalendar defaultValue={new Date(2026, 11, 15)} now={now} onValueChange={onValueChange} />);
    const cell = document.querySelector<HTMLElement>('[data-date="2026-12-15"]')!;
    expect(cell.tabIndex).toBe(0);
    act(() => cell.focus());
    fireEvent.keyDown(cell, { key: "ArrowRight" });
    expect(document.activeElement).toHaveAttribute("data-date", "2026-12-16");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toHaveAttribute("data-date", "2026-12-23");
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(document.activeElement).toHaveAttribute("data-date", "2026-12-21");
    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    expect(document.activeElement).toHaveAttribute("data-date", "2027-01-21");
    expect(screen.getByRole("grid")).toHaveAccessibleName(/Ocak 2027/);
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith(new Date(2027, 0, 21));
    expect(document.activeElement).toHaveAttribute("aria-selected", "true");
  });

  it("gün başına en fazla N rozet + '+N daha'", () => {
    const evs = Array.from({ length: 5 }, (_, i) => ({ id: `k${i}`, date: new Date(2026, 11, 10), title: `Kombin ${i + 1}` }));
    render(<MonthCalendar defaultMonth={now} now={now} events={evs} maxEvents={3} />);
    const cell = document.querySelector<HTMLElement>('[data-date="2026-12-10"]')!;
    expect(cell).toHaveAccessibleName(/5 etkinlik$/);
    expect(within(cell).getByText("Kombin 3")).toBeInTheDocument();
    expect(within(cell).queryByText("Kombin 4")).toBeNull();
    expect(within(cell).getByText("+2 daha")).toBeInTheDocument();
  });

  it("HTML5 bırakma hedefi: onDropItem(tarih, payload)", () => {
    const onDropItem = vi.fn();
    render(<MonthCalendar defaultMonth={now} now={now} onDropItem={onDropItem} />);
    const cell = document.querySelector<HTMLElement>('[data-date="2026-12-24"]')!;
    const dataTransfer = {
      getData: (type: string) => (type === MONTH_CALENDAR_DRAG_TYPE ? "outfit-42" : ""),
      dropEffect: "none",
    };
    fireEvent.dragOver(cell, { dataTransfer });
    expect(cell).toHaveAttribute("data-drop-target");
    fireEvent.drop(cell, { dataTransfer });
    expect(onDropItem).toHaveBeenCalledWith(new Date(2026, 11, 24), "outfit-42");
  });
});

describe("ResourceTimeline", () => {
  it("klavye: → gün taşır, Shift+→ bitişi uzatır, ↓ kaynağı değiştirir", () => {
    const onItemChange = vi.fn();
    render(
      <ResourceTimeline
        resources={[
          { id: "101", title: "Oda 101" },
          { id: "102", title: "Oda 102" },
        ]}
        items={[{ id: "s1", resourceId: "101", start: new Date(2026, 11, 8, 14), end: new Date(2026, 11, 10, 11), title: "Demir ailesi" }]}
        startDate={new Date(2026, 11, 7)}
        now={new Date(2026, 11, 7)}
        onItemChange={onItemChange}
      />,
    );
    const bar = screen.getByRole("button", { name: /^Demir ailesi, Oda 101, .*2 gece$/ });
    fireEvent.keyDown(bar, { key: "ArrowRight" });
    expect(onItemChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: new Date(2026, 11, 9, 14), end: new Date(2026, 11, 11, 11), resourceId: "101", kind: "move" }),
    );
    fireEvent.keyDown(bar, { key: "ArrowRight", shiftKey: true });
    expect(onItemChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: new Date(2026, 11, 8, 14), end: new Date(2026, 11, 11, 11), kind: "resize" }),
    );
    fireEvent.keyDown(bar, { key: "ArrowDown" });
    expect(onItemChange).toHaveBeenLastCalledWith(expect.objectContaining({ resourceId: "102" }));
    expect(screen.getByRole("gridcell", { name: /^Oda 101, 7 Aralık 2026/ })).toHaveAttribute(
      "aria-current",
      "date",
    );
  });
});

describe("WeeklyHoursEditor", () => {
  it("doğrulama mesajları, kapalı günü açma ve tümüne kopyalama", () => {
    const onValueChange = vi.fn();
    const onValidationChange = vi.fn();
    function Harness() {
      const [value, setValue] = React.useState<WeeklyHours>({
        mon: { open: true, ranges: [{ start: "18:00", end: "09:00" }] },
        tue: { open: false, ranges: [] },
      });
      return (
        <WeeklyHoursEditor
          value={value}
          onValueChange={(v) => {
            onValueChange(v);
            setValue(v);
          }}
          onValidationChange={onValidationChange}
        />
      );
    }
    render(<Harness />);
    expect(screen.getByText("Bitiş saati başlangıçtan sonra olmalı.")).toBeInTheDocument();
    expect(screen.getByLabelText("Pazartesi, 1. aralık bitiş saati")).toHaveAttribute("aria-invalid", "true");
    expect(onValidationChange).toHaveBeenLastCalledWith([{ day: "mon", index: 0, code: "endBeforeStart" }]);

    fireEvent.change(screen.getByLabelText("Pazartesi, 1. aralık bitiş saati"), { target: { value: "19:00" } });
    expect(onValidationChange).toHaveBeenLastCalledWith([]);

    fireEvent.click(screen.getByRole("switch", { name: "Salı açık" }));
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ tue: { open: true, ranges: [{ start: "09:00", end: "18:00" }] } }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Pazartesi saatlerini tüm günlere kopyala" }));
    const last = onValueChange.mock.lastCall![0] as WeeklyHours;
    expect(last.sun).toEqual({ open: true, ranges: [{ start: "18:00", end: "19:00" }] });
  });
});

describe("DateExceptionList", () => {
  it("listeler, kaldırır ve tarih olmadan kaydetmeyi engeller", () => {
    const onValueChange = vi.fn();
    const value: DateException[] = [
      { id: "b", start: new Date(2027, 2, 20), end: new Date(2027, 2, 22), type: "closed", note: "Ramazan Bayramı" },
      { id: "a", start: new Date(2027, 2, 19), type: "special", ranges: [{ start: "10:00", end: "14:00" }] },
    ];
    render(<DateExceptionList defaultValue={value} onValueChange={onValueChange} />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("10:00–14:00");
    expect(items[1]).toHaveTextContent("Ramazan Bayramı");

    fireEvent.click(within(items[0]!).getByRole("button", { name: /kaldır$/ }));
    expect(onValueChange).toHaveBeenLastCalledWith([value[0]]);

    fireEvent.click(screen.getByRole("button", { name: "Özel gün ekle" }));
    fireEvent.click(screen.getByRole("button", { name: "Kaydet" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Bir tarih seçin.");
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });
});
