import { fireEvent, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useHotkey } from "../src";

function withField<T extends HTMLElement>(el: T): T {
  document.body.appendChild(el);
  return el;
}

describe("useHotkey", () => {
  it("mod+k: Ctrl+K ile çağrılır (mac dışı)", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("mod+k", handler));
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("mod+k: macOS'ta Meta+K ile çağrılır, Ctrl+K ile çağrılmaz", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    const handler = vi.fn();
    renderHook(() => useHotkey("mod+k", handler));
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(handler).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("mod+k: Kiril düzeninde Ctrl+K (key 'л', code 'KeyK') ile çağrılır", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("mod+k", handler));
    fireEvent.keyDown(window, { key: "л", code: "KeyK", ctrlKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("Latin düzende basılan harf geçerli: key 'a' + code 'KeyQ' (AZERTY) mod+q ile eşleşmez", () => {
    const q = vi.fn();
    const a = vi.fn();
    renderHook(() => useHotkey("mod+q", q));
    renderHook(() => useHotkey("mod+a", a));
    fireEvent.keyDown(window, { key: "a", code: "KeyQ", ctrlKey: true });
    expect(q).not.toHaveBeenCalled();
    expect(a).toHaveBeenCalledTimes(1);
  });

  it("Kiril düzende harf yedeği metin alanı kuralını değiştirmez: düz 'k' textarea'da çağrılmaz", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("k", handler));
    const ta = withField(document.createElement("textarea"));
    fireEvent.keyDown(ta, { key: "л", code: "KeyK" });
    expect(handler).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: "л", code: "KeyK" });
    expect(handler).toHaveBeenCalledTimes(1);
    ta.remove();
  });

  it("preventDefault varsayılan olarak çağrılır", () => {
    renderHook(() => useHotkey("mod+k", () => {}));
    const ev = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, cancelable: true });
    window.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });

  it("preventDefault:false ise engellenmez", () => {
    renderHook(() => useHotkey("mod+k", () => {}, { preventDefault: false }));
    const ev = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, cancelable: true });
    window.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
  });

  it("'/' odak textarea'dayken çağrılmaz, dışarıda çağrılır", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("/", handler));
    const ta = withField(document.createElement("textarea"));
    ta.focus();
    fireEvent.keyDown(ta, { key: "/" });
    expect(handler).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: "/" });
    expect(handler).toHaveBeenCalledTimes(1);
    ta.remove();
  });

  it.each(["input", "select"])("'/' odak %s üzerindeyken çağrılmaz", (tag) => {
    const handler = vi.fn();
    renderHook(() => useHotkey("/", handler));
    const el = withField(document.createElement(tag));
    fireEvent.keyDown(el, { key: "/" });
    expect(handler).not.toHaveBeenCalled();
    el.remove();
  });

  it("'/' contenteditable içinde (alt öğe dahil) çağrılmaz", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("/", handler));
    const div = withField(document.createElement("div"));
    div.setAttribute("contenteditable", "true");
    const span = document.createElement("span");
    div.appendChild(span);
    fireEvent.keyDown(span, { key: "/" });
    expect(handler).not.toHaveBeenCalled();
    div.remove();
  });

  it("'/' allowInInputs:true ile textarea'da çağrılır", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("/", handler, { allowInInputs: true }));
    const ta = withField(document.createElement("textarea"));
    fireEvent.keyDown(ta, { key: "/" });
    expect(handler).toHaveBeenCalledTimes(1);
    ta.remove();
  });

  it("mod+k odak textarea'dayken de çağrılır", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("mod+k", handler));
    const ta = withField(document.createElement("textarea"));
    ta.focus();
    fireEvent.keyDown(ta, { key: "k", ctrlKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
    ta.remove();
  });

  it("enabled:false iken çağrılmaz", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("mod+k", handler, { enabled: false }));
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(handler).not.toHaveBeenCalled();
  });

  it("unmount sonrası çağrılmaz", () => {
    const handler = vi.fn();
    const { unmount } = renderHook(() => useHotkey("mod+k", handler));
    unmount();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(handler).not.toHaveBeenCalled();
  });

  it("combo dizisi, escape ve shift+? desteklenir", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey(["escape", "shift+?"], handler));
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.keyDown(window, { key: "?", shiftKey: true });
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("fazladan değiştirici tuş eşleşmeyi bozar ('/' Ctrl ile çağrılmaz)", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("/", handler));
    fireEvent.keyDown(window, { key: "/", ctrlKey: true });
    expect(handler).not.toHaveBeenCalled();
  });

  it("handler değişince yeniden bağlanmadan son handler çağrılır", () => {
    const a = vi.fn();
    const b = vi.fn();
    const { rerender } = renderHook(({ h }) => useHotkey("/", h), { initialProps: { h: a } });
    rerender({ h: b });
    fireEvent.keyDown(window, { key: "/" });
    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledTimes(1);
  });
});
