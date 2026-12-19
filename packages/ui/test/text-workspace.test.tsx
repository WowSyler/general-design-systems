import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DsLocaleProvider, TextWorkspace, countText, type TextWorkspaceLabels } from "../src";

const labels: TextWorkspaceLabels = {
  paste: "Paste",
  upload: "Upload",
  copy: "Copy",
  copied: "Copied",
  clear: "Clear",
  download: "Download",
  characters: (n) => `${n} characters`,
  words: (n) => `${n} words`,
  lines: (n) => `${n} lines`,
};

function setClipboard(impl: Partial<Clipboard>) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: impl });
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "clipboard");
});

describe("countText", () => {
  it("code point, kelime ve satır sayar", () => {
    expect(countText("a b\nc")).toEqual({ characters: 5, words: 3, lines: 2 });
  });
  it("boş metin 0/0/0", () => {
    expect(countText("")).toEqual({ characters: 0, words: 0, lines: 0 });
  });
  it("emoji tek karakter (code point) sayılır; sadece boşluk 0 kelime", () => {
    expect(countText("😀").characters).toBe(1);
    expect(countText("   ").words).toBe(0);
    expect(countText("a\r\nb").lines).toBe(2);
  });
});

describe("TextWorkspace", () => {
  it("etiket textarea'yı adlandırır", () => {
    render(<TextWorkspace label="Input" textareaId="in" labels={labels} />);
    const ta = screen.getByLabelText("Input");
    expect(ta.tagName).toBe("TEXTAREA");
    expect(ta).toHaveAttribute("id", "in");
    expect(ta).toHaveAttribute("rows", "10");
  });

  it("defaultValue görünür; yazınca onValueChange çağrılır ve sayaçlar güncellenir", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TextWorkspace label="Input" textareaId="in" labels={labels} defaultValue="ab" onValueChange={onValueChange} />
    );
    const ta = screen.getByLabelText("Input") as HTMLTextAreaElement;
    expect(ta.value).toBe("ab");
    expect(onValueChange).not.toHaveBeenCalled();
    await user.type(ta, "c");
    expect(onValueChange).toHaveBeenLastCalledWith("abc");
    expect(await screen.findByText("3 characters")).toBeInTheDocument();
    expect(screen.getByText("3 characters").closest("[aria-live]")).toBeNull();
  });

  it("ref textarea'ya gider", () => {
    const ref = React.createRef<HTMLTextAreaElement>();
    render(<TextWorkspace ref={ref} label="Input" textareaId="in" labels={labels} />);
    expect(ref.current).toBe(screen.getByLabelText("Input"));
  });

  it("hidrasyondan önce yazılan metin korunur ve onValueChange ile bildirilir", async () => {
    const element = (onValueChange?: (v: string) => void) => (
      <TextWorkspace label="Input" textareaId="in" labels={labels} defaultValue="example" onValueChange={onValueChange} />
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(element());
    document.body.appendChild(container);
    const ta = container.querySelector("textarea")!;
    expect(ta.value).toBe("example");
    ta.value = "typed before hydration";

    const onValueChange = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, element(onValueChange));
      });
      expect(onValueChange).toHaveBeenCalledWith("typed before hydration");
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(container.querySelector("textarea")).toBe(ta);
      expect(ta.value).toBe("typed before hydration");
      expect(await screen.findByText(`${"typed before hydration".length} characters`)).toBeInTheDocument();
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });

  it("boş defaultValue ile de hidrasyondan önce yazılan metin korunur", async () => {
    const element = (onValueChange?: (v: string) => void) => (
      <TextWorkspace label="Input" textareaId="in" labels={labels} onValueChange={onValueChange} />
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(element());
    document.body.appendChild(container);
    const ta = container.querySelector("textarea")!;
    ta.value = "early";
    const onValueChange = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, element(onValueChange));
      });
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledWith("early");
      expect(ta.value).toBe("early");
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });

  it("taze istemci mount'unda aynı id'li eski textarea okunmaz", () => {
    const stale = document.createElement("textarea");
    stale.id = "in";
    stale.value = "stale";
    document.body.appendChild(stale);
    try {
      const onValueChange = vi.fn();
      const { container } = render(
        <TextWorkspace label="Input" textareaId="in" labels={labels} defaultValue="fresh" onValueChange={onValueChange} />
      );
      expect(onValueChange).not.toHaveBeenCalled();
      expect(container.querySelector("textarea")!.value).toBe("fresh");
    } finally {
      stale.remove();
    }
  });

  it("hidrasyonda değer değişmediyse onValueChange çağrılmaz", async () => {
    const element = (onValueChange?: (v: string) => void) => (
      <TextWorkspace label="Input" textareaId="in" labels={labels} defaultValue="example" onValueChange={onValueChange} />
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(element());
    document.body.appendChild(container);
    const onValueChange = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, element(onValueChange));
      });
      expect(onValueChange).not.toHaveBeenCalled();
      expect(container.querySelector("textarea")!.value).toBe("example");
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });

  it("Temizle değeri boşaltır, onValueChange('') çağırır ve odaklar", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TextWorkspace label="Input" textareaId="in" labels={labels} defaultValue="abc" onValueChange={onValueChange} />
    );
    await user.click(screen.getByRole("button", { name: "Clear" }));
    const ta = screen.getByLabelText("Input") as HTMLTextAreaElement;
    expect(ta.value).toBe("");
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(ta).toHaveFocus();
  });

  it("varsayılan eylemler: düzenlenebilir → paste, upload, clear; readOnly → copy, download", () => {
    const { unmount } = render(<TextWorkspace label="Input" textareaId="in" labels={labels} />);
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Paste", "Upload", "Clear"]);
    unmount();
    render(<TextWorkspace label="Output" textareaId="out" labels={labels} readOnly value="x" />);
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Paste" })).toBeNull();
  });

  it("readOnly modda Kopyala labels.copy adını taşır ve doğru değeri yazar", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    render(<TextWorkspace label="Output" textareaId="out" labels={labels} readOnly value="result text" />);
    setClipboard({ writeText });
    const ta = screen.getByLabelText("Output") as HTMLTextAreaElement;
    expect(ta.value).toBe("result text");
    expect(ta).toHaveAttribute("readonly");
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("result text");
    expect(await screen.findByRole("button", { name: /Copied/ })).toBeInTheDocument();
  });

  it("Yapıştır panodaki metni yazar ve bildirir", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TextWorkspace label="Input" textareaId="in" labels={labels} onValueChange={onValueChange} />);
    setClipboard({ readText: vi.fn().mockResolvedValue("from clipboard") });
    await user.click(screen.getByRole("button", { name: "Paste" }));
    const ta = screen.getByLabelText("Input") as HTMLTextAreaElement;
    expect(ta.value).toBe("from clipboard");
    expect(onValueChange).toHaveBeenLastCalledWith("from clipboard");
    expect(ta).toHaveFocus();
  });

  it("pano izni yoksa hata yutulur, düğme etkin kalır, textarea odaklanır", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TextWorkspace label="Input" textareaId="in" labels={labels} defaultValue="keep" onValueChange={onValueChange} />);
    setClipboard({ readText: vi.fn().mockRejectedValue(new DOMException("denied", "NotAllowedError")) });
    const paste = screen.getByRole("button", { name: "Paste" });
    await user.click(paste);
    expect(paste).toBeEnabled();
    const ta = screen.getByLabelText("Input") as HTMLTextAreaElement;
    expect(ta.value).toBe("keep");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(ta).toHaveFocus();
  });

  it("dosya yükleme metni okur", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <TextWorkspace label="Input" textareaId="in" labels={labels} onValueChange={onValueChange} />
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, new File(["hello\nworld"], "a.txt", { type: "text/plain" }));
    await vi.waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith("hello\nworld"));
    expect((screen.getByLabelText("Input") as HTMLTextAreaElement).value).toBe("hello\nworld");
  });

  it("6 MB dosya → onFileRejected", async () => {
    const user = userEvent.setup();
    const onFileRejected = vi.fn();
    const onValueChange = vi.fn();
    const { container } = render(
      <TextWorkspace
        label="Input"
        textareaId="in"
        labels={labels}
        onFileRejected={onFileRejected}
        onValueChange={onValueChange}
      />
    );
    const big = new File([new Uint8Array(6 * 1024 * 1024)], "big.txt", { type: "text/plain" });
    await user.upload(container.querySelector('input[type="file"]') as HTMLInputElement, big);
    expect(onFileRejected).toHaveBeenCalledWith(big);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("sürükle-bırak: metin olmayan dosya reddedilir, .json kabul edilir", async () => {
    const onFileRejected = vi.fn();
    const onValueChange = vi.fn();
    const { container } = render(
      <TextWorkspace
        label="Input"
        textareaId="in"
        labels={labels}
        onFileRejected={onFileRejected}
        onValueChange={onValueChange}
      />
    );
    const zone = container.firstElementChild as HTMLElement;
    const drop = (file: File) => {
      const ev = new Event("drop", { bubbles: true, cancelable: true });
      Object.defineProperty(ev, "dataTransfer", { value: { files: [file], types: ["Files"] } });
      act(() => {
        zone.dispatchEvent(ev);
      });
    };
    const png = new File(["x"], "a.png", { type: "image/png" });
    drop(png);
    expect(onFileRejected).toHaveBeenCalledWith(png);
    drop(new File(['{"a":1}'], "a.json", { type: "application/json" }));
    await vi.waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith('{"a":1}'));
  });

  it("dar accept verilirse text/* dosyası reddedilir; accept text/* içeriyorsa kabul edilir", async () => {
    const onFileRejected = vi.fn();
    const onValueChange = vi.fn();
    const dropInto = (zone: HTMLElement, file: File) => {
      const ev = new Event("drop", { bubbles: true, cancelable: true });
      Object.defineProperty(ev, "dataTransfer", { value: { files: [file], types: ["Files"] } });
      act(() => {
        zone.dispatchEvent(ev);
      });
    };
    const { container, unmount } = render(
      <TextWorkspace
        label="Input"
        textareaId="in"
        labels={labels}
        accept=".csv"
        onFileRejected={onFileRejected}
        onValueChange={onValueChange}
      />
    );
    const txt = new File(["plain"], "a.txt", { type: "text/plain" });
    dropInto(container.firstElementChild as HTMLElement, txt);
    expect(onFileRejected).toHaveBeenCalledWith(txt);
    dropInto(container.firstElementChild as HTMLElement, new File(["a,b"], "a.csv", { type: "text/csv" }));
    await vi.waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith("a,b"));
    unmount();

    const onValueChange2 = vi.fn();
    const r2 = render(
      <TextWorkspace label="Input" textareaId="in2" labels={labels} accept=".csv,text/*" onValueChange={onValueChange2} />
    );
    dropInto(r2.container.firstElementChild as HTMLElement, new File(["plain"], "a.txt", { type: "text/plain" }));
    await vi.waitFor(() => expect(onValueChange2).toHaveBeenLastCalledWith("plain"));
  });

  it("readOnly modda paste/upload/clear eylemleri gösterilmez ve değeri değiştirmez", () => {
    const onValueChange = vi.fn();
    render(
      <TextWorkspace
        label="Output"
        textareaId="out"
        labels={labels}
        readOnly
        value="result"
        actions={["paste", "upload", "clear", "copy"]}
        onValueChange={onValueChange}
      />
    );
    expect(screen.queryByRole("button", { name: "Paste" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Upload" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect((screen.getByLabelText("Output") as HTMLTextAreaElement).value).toBe("result");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("editable → readOnly → editable: sayaçlar yeniden mount edilen textarea ile uyumlu", async () => {
    const user = userEvent.setup();
    const App = ({ ro }: { ro: boolean }) => (
      <TextWorkspace label="Input" textareaId="in" labels={labels} defaultValue="ab" readOnly={ro} value="RESULT TEXT" />
    );
    const { rerender } = render(<App ro={false} />);
    await user.type(screen.getByLabelText("Input"), " cd ef");
    await vi.waitFor(() => expect(screen.getByText("3 words")).toBeInTheDocument());
    rerender(<App ro />);
    await vi.waitFor(() => expect(screen.getByText("2 words")).toBeInTheDocument());
    rerender(<App ro={false} />);
    const ta = screen.getByLabelText("Input") as HTMLTextAreaElement;
    expect(ta.value).toBe("ab");
    await vi.waitFor(() => expect(screen.getByText("2 characters")).toBeInTheDocument());
    expect(screen.getByText("1 words")).toBeInTheDocument();
  });

  it("İndir Blob URL'si oluşturur", async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.fn(() => "blob:x");
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const clicks: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clicks.push(this.download);
    });
    render(
      <TextWorkspace label="Output" textareaId="out" labels={labels} readOnly value="data" downloadFileName="r.txt" />
    );
    await user.click(screen.getByRole("button", { name: "Download" }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = (createObjectURL.mock.calls[0] as unknown as [Blob])[0];
    const content = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.readAsText(blob);
    });
    expect(content).toBe("data");
    expect(clicks).toEqual(["r.txt"]);
  });

  it("invalid → aria-invalid; footerEnd gösterilir", () => {
    render(
      <TextWorkspace label="Input" textareaId="in" labels={labels} invalid footerEnd={<span>✓ 0.4 ms</span>} />
    );
    expect(screen.getByLabelText("Input")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("✓ 0.4 ms")).toBeInTheDocument();
  });

  it("axe ihlali yok", async () => {
    render(
      <div>
        <TextWorkspace label="Input" textareaId="in" labels={labels} defaultValue="abc" />
        <TextWorkspace label="Output" textareaId="out" labels={labels} readOnly value="ABC" />
      </div>
    );
    await act(async () => {});
    const res = await axe.run(document.body, { rules: { region: { enabled: false } } });
    expect(res.violations).toEqual([]);
  });
});

describe("TextWorkspace sözlük varsayılanları (API sözleşmesi: labels → DsLocaleProvider → tr)", () => {
  it("labels verilmezse tr sözlüğü; kısmi labels yalnız verilen anahtarı ezer", () => {
    const { unmount } = render(<TextWorkspace label="Girdi" textareaId="in" defaultValue="a b" />);
    expect(screen.getByRole("button", { name: /Yapıştır/ })).toBeInTheDocument();
    expect(screen.getByText("2 kelime")).toBeInTheDocument();
    unmount();
    render(<TextWorkspace label="Girdi" textareaId="in" labels={{ clear: "Sil" }} />);
    expect(screen.getByRole("button", { name: /Sil/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Dosya yükle/ })).toBeInTheDocument();
  });

  it("en yerelinde İngilizce metinler", () => {
    render(
      <DsLocaleProvider locale="en">
        <TextWorkspace label="Output" textareaId="out" readOnly value="x" />
      </DsLocaleProvider>
    );
    expect(screen.getByRole("button", { name: /Download/ })).toBeInTheDocument();
    expect(screen.getByText("1 character")).toBeInTheDocument();
  });
});

/**
 * Hidrasyon dilimlere bölünür: React sunucu metnini textarea'ya render sırasında geri yazar,
 * bileşenin mount efekti ise sonra çalışır. Arada olanlar, textarea'dan SONRA render edilen bir
 * kardeşin render'ında (tek seferlik) canlandırılır.
 */
describe("TextWorkspace — hidrasyon sırasında yazılan metin", () => {
  function Between({ run }: { run?: () => void }) {
    run?.();
    return <i>son</i>;
  }

  async function hydrateTyped({
    defaultValue,
    typed,
    between,
    serverTail = "son",
  }: {
    defaultValue?: string;
    typed: string;
    between?: (ta: HTMLTextAreaElement) => void;
    serverTail?: string;
  }) {
    const onValueChange = vi.fn();
    const container = document.createElement("div");
    const element = (run?: () => void) => (
      <div>
        <TextWorkspace label="Input" textareaId="in" labels={labels} defaultValue={defaultValue} onValueChange={onValueChange} />
        <Between run={run} />
      </div>
    );
    container.innerHTML = renderToString(element()).replace("<i>son</i>", `<i>${serverTail}</i>`);
    document.body.appendChild(container);
    const ta = container.querySelector("textarea")!;
    ta.focus();
    ta.value = typed;
    ta.setSelectionRange(typed.length, typed.length);
    let done = false;
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(
        container,
        element(() => {
          if (done) return;
          done = true;
          between?.(ta);
        }),
        { onRecoverableError: () => {} }
      );
    });
    const now = container.querySelector("textarea")!;
    const result = { value: now.value, caret: now.selectionStart, sameNode: now === ta, calls: onValueChange.mock.calls.map((c) => c[0]) };
    act(() => root?.unmount());
    container.remove();
    return result;
  }

  /** Tarayıcının bir tuş için yaptığı: beforeinput → imlece ekle → input. */
  function press(ta: HTMLTextAreaElement, key: string) {
    ta.dispatchEvent(new InputEvent("beforeinput", { inputType: "insertText", data: key }));
    const at = ta.selectionStart;
    ta.value = ta.value.slice(0, at) + key + ta.value.slice(ta.selectionEnd);
    ta.setSelectionRange(at + key.length, at + key.length);
    ta.dispatchEvent(new InputEvent("input", { inputType: "insertText", data: key }));
  }

  it("render ile mount efekti arasında basılan tuş kaybolmaz (boş varsayılan)", async () => {
    const r = await hydrateTyped({ typed: "type", between: (ta) => press(ta, "d") });
    expect(r).toEqual({ value: "typed", caret: 5, sameNode: true, calls: ["typed"] });
  });

  it("React sunucu metnini geri yazdıktan sonra basılan tuş kullanıcının metnine eklenir", async () => {
    let reset = "";
    const r = await hydrateTyped({
      defaultValue: "example",
      typed: "type",
      between: (ta) => {
        reset = ta.value;
        press(ta, "d");
      },
    });
    expect(reset).toBe("example");
    expect(r).toEqual({ value: "typed", caret: 5, sameNode: true, calls: ["typed"] });
  });

  it("arada programla yazılan değer (ör. uygulamanın kendi onarımı) ezilmez", async () => {
    const r = await hydrateTyped({
      defaultValue: "example",
      typed: "old",
      between: (ta) => {
        ta.value = "newer";
      },
    });
    expect(r.value).toBe("newer");
    expect(r.calls).toEqual(["newer"]);
  });

  it("hidrasyon render'ı yarıda kalıp baştan başlarsa metin korunur", async () => {
    let suspended = false;
    const r = await hydrateTyped({
      defaultValue: "example",
      typed: "typed",
      between: () => {
        suspended = true;
        throw Promise.resolve();
      },
    });
    expect(suspended).toBe(true);
    expect(r.value).toBe("typed");
    expect(r.calls).toEqual(["typed"]);
  });

  it("React sunucu HTML'ini atıp sayfayı baştan çizerse metin yeni textarea'ya geçer", async () => {
    const r = await hydrateTyped({ defaultValue: "example", typed: "typed", serverTail: "uyusmayan" });
    expect(r.sameNode).toBe(false);
    expect(r.value).toBe("typed");
    expect(r.calls).toEqual(["typed"]);
  });

  it("IME birleştirmesi sürerken textarea'ya dokunulmaz", async () => {
    const writes: string[] = [];
    await hydrateTyped({
      defaultValue: "example",
      typed: "typed",
      between: (ta) => {
        ta.dispatchEvent(new CompositionEvent("compositionstart"));
        ta.dispatchEvent(new InputEvent("beforeinput", { inputType: "insertCompositionText", isComposing: true }));
        writes.push(ta.value);
      },
    });
    expect(writes).toEqual(["example"]);
  });

  it("readOnly çıktı alanı `value` değişince yeni değeri gösterir", () => {
    const pane = (value: string) => <TextWorkspace label="Output" textareaId="out" labels={labels} readOnly value={value} />;
    const { rerender } = render(pane("bir"));
    rerender(pane("iki"));
    expect((screen.getByLabelText("Output") as HTMLTextAreaElement).value).toBe("iki");
  });
});
