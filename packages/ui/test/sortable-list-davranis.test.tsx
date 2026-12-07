/**
 * SortableList — 0.5.0 davranış düzeltmeleri (text-tools yerel sürümünden taşındı).
 *
 * (a) Klavyeyle tutulmuşken Escape üstteki Radix Sheet/Dialog'u kapatmaz.
 * (b) Gerçek bir sürüklemenin ardından gelen `click` bastırılır.
 * (c) İşaretçi sürüklemesinde en yakın kaydırma kapsayıcısı (ya da pencere) kenarda kayar.
 * (d) Ctrl/Alt/Meta + Boşluk/Enter tutmaz.
 * (e) Escape sırayı geri yükler ve odak tutamaçta kalır.
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Sheet, SheetContent, SheetDescription, SheetTitle, SortableList } from "../src";

const items = [
  { id: "ceket", label: "Deri ceket" },
  { id: "elbise", label: "Keten elbise" },
  { id: "canta", label: "Hasır çanta" },
];

const handle = (label: string) => screen.getByRole("button", { name: `${label} öğesini taşı` });
const rowIds = () => screen.getAllByRole("listitem").map((li) => li.getAttribute("data-sortable-id"));

function pointer(target: EventTarget, type: string, clientY: number, extra: PointerEventInit = {}) {
  act(() => {
    target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: 10, clientY, pointerId: 1, pointerType: "mouse", ...extra }),
    );
  });
}

/** Satırlar 40 px yüksekliğinde, 200 px'den başlayarak dizilir (getBoundingClientRect). */
function mockRowRects(top = 200, height = 40) {
  return vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.tagName === "LI") {
      const list = Array.from(this.parentElement?.children ?? []);
      const y = top + list.indexOf(this) * height;
      return { x: 0, y, top: y, left: 0, right: 300, bottom: y + height, width: 300, height, toJSON: () => ({}) } as DOMRect;
    }
    return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}) } as DOMRect;
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("SortableList — (a) üst Sheet/Dialog", () => {
  it("klavyeyle tutulmuşken Escape yalnızca taşımayı iptal eder, Sheet açık kalır; tutulu değilken Sheet kapanır", () => {
    const onOpenChange = vi.fn();
    const onValueChange = vi.fn();
    function Harness() {
      const [open, setOpen] = React.useState(true);
      return (
        <Sheet
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
        >
          <SheetContent>
            <SheetTitle>Akış</SheetTitle>
            <SheetDescription>Adımlar</SheetDescription>
            <SortableList aria-label="Sıra" items={items} onValueChange={onValueChange} />
          </SheetContent>
        </Sheet>
      );
    }
    render(<Harness />);
    const h = handle("Deri ceket");
    act(() => h.focus());
    fireEvent.keyDown(h, { key: " " });
    fireEvent.keyDown(h, { key: "ArrowDown" });
    fireEvent.keyDown(h, { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Taşıma iptal edildi. Deri ceket 1 / 3 konumuna geri döndü.");
    expect(onValueChange).not.toHaveBeenCalled();

    // Dinleyici söküldü: tutulu değilken Escape Sheet'i normal şekilde kapatır.
    fireEvent.keyDown(handle("Deri ceket"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("unmount pencere Escape dinleyicisini söker", () => {
    const removed = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<SortableList aria-label="Sıra" items={items} />);
    const h = handle("Deri ceket");
    act(() => h.focus());
    fireEvent.keyDown(h, { key: " " });
    unmount();
    expect(removed.mock.calls.some(([type, , options]) => type === "keydown" && options === true)).toBe(true);
  });
});

describe("SortableList — (b) sürükleme sonrası tıklama", () => {
  it("gerçek sürüklemenin ardından gelen click bastırılır; sürüklemesiz tıklama geçer", () => {
    mockRowRects();
    const onRowClick = vi.fn();
    render(
      <SortableList
        aria-label="Sıra"
        items={items}
        renderItem={(item) => (
          <span data-testid={`row-${item.id}`} onClick={onRowClick}>
            {item.label}
          </span>
        )}
      />,
    );
    const body = screen.getByTestId("row-ceket");
    pointer(body, "pointerdown", 220);
    pointer(window, "pointermove", 300);
    pointer(window, "pointerup", 300);
    fireEvent.click(screen.getByTestId("row-ceket"));
    expect(onRowClick).not.toHaveBeenCalled();

    // Eşik aşılmadı: tıklama normal çalışır.
    const other = screen.getByTestId("row-elbise");
    pointer(other, "pointerdown", 220);
    pointer(window, "pointerup", 221);
    fireEvent.click(other);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("bastırma tek seferlik ve süreli: sonraki tıklamalar geçer", () => {
    vi.useFakeTimers();
    try {
      mockRowRects();
      const onRowClick = vi.fn();
      render(
        <SortableList
          aria-label="Sıra"
          items={items}
          renderItem={(item) => (
            <span data-testid={`row-${item.id}`} onClick={onRowClick}>
              {item.label}
            </span>
          )}
        />,
      );
      pointer(screen.getByTestId("row-ceket"), "pointerdown", 220);
      pointer(window, "pointermove", 300);
      pointer(window, "pointerup", 300);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      fireEvent.click(screen.getByTestId("row-ceket"));
      expect(onRowClick).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("SortableList — (b) koruma, click gelmezse sonraki etkileşimde kalkar", () => {
  function renderClickable() {
    mockRowRects();
    const onRowClick = vi.fn();
    render(
      <SortableList
        aria-label="Sıra"
        items={items}
        renderItem={(item) => (
          <span data-testid={`row-${item.id}`} onClick={onRowClick}>
            {item.label}
          </span>
        )}
      />,
    );
    // Dokunmatik sürüklemeyi taklit eder: bırakıştan sonra tarayıcı click üretmez.
    pointer(screen.getByTestId("row-ceket"), "pointerdown", 220);
    pointer(window, "pointermove", 300);
    pointer(window, "pointerup", 300);
    return onRowClick;
  }

  it("sonraki pointerdown korumayı kaldırır: meşru dokunuşun click'i geçer", () => {
    const onRowClick = renderClickable();
    const row = screen.getByTestId("row-elbise");
    pointer(row, "pointerdown", 240);
    pointer(window, "pointerup", 240);
    fireEvent.click(row);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("sonraki keydown korumayı kaldırır: Enter ile üretilen click geçer", () => {
    const onRowClick = renderClickable();
    const row = screen.getByTestId("row-elbise");
    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.click(row);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });
});

describe("SortableList — (c) otomatik kaydırma", () => {
  function captureFrames() {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      frames.push(cb);
      return frames.length;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    return {
      run: () => act(() => frames.splice(0).forEach((cb) => cb(performance.now()))),
      pending: () => frames.length,
    };
  }

  it("en yakın kaydırma kapsayıcısı: alt kenara 48 px kala kayar, hız yakınlıkla artar, bırakınca durur", () => {
    const rects = mockRowRects();
    const frames = captureFrames();
    const { container } = render(
      <div data-testid="scroller" style={{ overflowY: "auto", height: 400 }}>
        <SortableList aria-label="Sıra" items={items} />
      </div>,
    );
    const scroller = screen.getByTestId("scroller");
    let scrollTop = 0;
    Object.defineProperty(scroller, "scrollTop", { configurable: true, get: () => scrollTop, set: (v: number) => (scrollTop = v) });
    Object.defineProperty(scroller, "scrollHeight", { configurable: true, value: 2000 });
    Object.defineProperty(scroller, "clientHeight", { configurable: true, value: 400 });
    rects.mockImplementation(function (this: HTMLElement) {
      if (this === scroller) return { x: 0, y: 0, top: 0, left: 0, right: 300, bottom: 400, width: 300, height: 400, toJSON: () => ({}) } as DOMRect;
      if (this.tagName === "LI") {
        const y = 200 + Array.from(this.parentElement!.children).indexOf(this) * 40;
        return { x: 0, y, top: y, left: 0, right: 300, bottom: y + 40, width: 300, height: 40, toJSON: () => ({}) } as DOMRect;
      }
      return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}) } as DOMRect;
    });
    expect(container).toBeTruthy();

    pointer(screen.getAllByRole("listitem")[0]!, "pointerdown", 220);
    pointer(window, "pointermove", 300); // kenar bölgesinin (352–400) dışında
    frames.run();
    expect(scrollTop).toBe(0);

    pointer(window, "pointermove", 390); // bölgede 38 px derinlik
    frames.run();
    const shallow = scrollTop;
    expect(shallow).toBeGreaterThan(0);

    frames.run();
    pointer(window, "pointermove", 399); // daha derin
    const before = scrollTop;
    frames.run();
    expect(scrollTop - before).toBeGreaterThan(shallow);

    pointer(window, "pointerup", 399);
    const after = scrollTop;
    frames.run();
    expect(scrollTop).toBe(after);
    expect(frames.pending()).toBe(0);
  });

  it("düz tıklamada kaydırma kapsayıcısı aranmaz (yalnız sürükleme başlayınca)", () => {
    mockRowRects();
    render(
      <div data-testid="ata" style={{ overflowY: "auto" }}>
        <SortableList aria-label="Sıra" items={items} />
      </div>,
    );
    // Yalnız getScrollParent kapsayıcının scrollHeight'ını okur.
    const scrollHeight = vi.fn(() => 2000);
    Object.defineProperty(screen.getByTestId("ata"), "scrollHeight", { configurable: true, get: scrollHeight });
    const ancestorLookups = () => scrollHeight.mock.calls.length;
    pointer(screen.getAllByRole("listitem")[0]!, "pointerdown", 220);
    pointer(window, "pointerup", 220);
    expect(ancestorLookups()).toBe(0);
    pointer(screen.getAllByRole("listitem")[0]!, "pointerdown", 220);
    pointer(window, "pointermove", 300);
    expect(ancestorLookups()).toBeGreaterThan(0);
    pointer(window, "pointerup", 300);
  });

  it("kaydırma kapsayıcısı yoksa pencere kayar (üst kenar yukarı)", () => {
    mockRowRects(10);
    const frames = captureFrames();
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 600 });
    const scrollBy = vi.fn();
    Object.defineProperty(window, "scrollBy", { configurable: true, writable: true, value: scrollBy });
    render(<SortableList aria-label="Sıra" items={items} />);
    pointer(screen.getAllByRole("listitem")[2]!, "pointerdown", 100);
    pointer(window, "pointermove", 5);
    frames.run();
    expect(scrollBy).toHaveBeenCalled();
    const [, dy] = scrollBy.mock.calls.at(-1) as [number, number];
    expect(dy).toBeLessThan(0);
    pointer(window, "pointerup", 5);
  });
});

describe("SortableList — (d) modifier tuşları", () => {
  it("Ctrl/Alt/Meta + Boşluk/Enter tutmaz", () => {
    render(<SortableList aria-label="Sıra" items={items} />);
    const h = handle("Deri ceket");
    act(() => h.focus());
    fireEvent.keyDown(h, { key: " ", ctrlKey: true });
    fireEvent.keyDown(h, { key: "Enter", metaKey: true });
    fireEvent.keyDown(h, { key: "Enter", altKey: true });
    fireEvent.keyDown(h, { key: " ", altKey: true });
    expect(h).not.toHaveAttribute("aria-pressed");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});

describe("SortableList — (e) Escape sonrası odak", () => {
  it("Escape sırayı geri yükler ve odak taşınan öğenin tutamacında kalır", () => {
    const onValueChange = vi.fn();
    render(<SortableList aria-label="Sıra" items={items} onValueChange={onValueChange} />);
    const h = handle("Keten elbise");
    act(() => h.focus());
    fireEvent.keyDown(h, { key: " " });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(rowIds()).toEqual(["elbise", "ceket", "canta"]);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(rowIds()).toEqual(["ceket", "elbise", "canta"]);
    expect(document.activeElement).toBe(handle("Keten elbise"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("Escape sonrası tutamaç tekrar Boşluk ile tutulabilir (odak kaybolmaz)", () => {
    render(<SortableList aria-label="Sıra" items={items} />);
    const h = handle("Hasır çanta");
    act(() => h.focus());
    fireEvent.keyDown(h, { key: "Enter" });
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(document.activeElement).toBe(handle("Hasır çanta"));
    fireEvent.keyDown(document.activeElement!, { key: " " });
    expect(handle("Hasır çanta")).toHaveAttribute("aria-pressed", "true");
  });
});
