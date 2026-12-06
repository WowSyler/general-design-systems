import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DsLocaleProvider, SplitWorkspace } from "../src";
import { setViewport } from "./setup";

const tabLabels = { first: "Input", second: "Output" };

describe("SplitWorkspace", () => {
  it("renderToString çıktısı iki panel içeriğini de içerir ve kol/tablist içermez", () => {
    const html = renderToString(
      <SplitWorkspace first={<p>FIRST</p>} second={<p>SECOND</p>} tabLabels={tabLabels} handleLabel="Resize" />
    );
    expect(html).toContain("FIRST");
    expect(html).toContain("SECOND");
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain('role="separator"');
  });

  it("tabs modu ve < md iken tablist var; sekme değiştirince paneller gizlenir", async () => {
    setViewport(375);
    const user = userEvent.setup();
    render(
      <SplitWorkspace first={<p>FIRST</p>} second={<p>SECOND</p>} tabLabels={tabLabels} handleLabel="Resize" />
    );
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    const [t1, t2] = screen.getAllByRole("tab");
    expect(t1).toHaveAccessibleName("Input");
    expect(t1).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("SECOND").closest("[role=tabpanel]")).toHaveAttribute("hidden");
    await user.click(t2!);
    expect(t2).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("FIRST").closest("[role=tabpanel]")).toHaveAttribute("hidden");
    expect(screen.getByText("SECOND").closest("[role=tabpanel]")).not.toHaveAttribute("hidden");
    await user.keyboard("{ArrowLeft}");
    expect(t1).toHaveAttribute("aria-selected", "true");
    expect(t1).toHaveFocus();
    expect(screen.queryByRole("separator")).toBeNull();
  });

  it("stack modunda tablist yok", () => {
    setViewport(375);
    render(<SplitWorkspace mobileLayout="stack" first={<p>FIRST</p>} second={<p>SECOND</p>} handleLabel="Resize" />);
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.getByText("FIRST")).toBeVisible();
    expect(screen.getByText("SECOND")).toBeVisible();
  });

  it("≥ md iken tablist yok, kol (separator) klavyeyle çalışır", async () => {
    const user = userEvent.setup();
    render(
      <SplitWorkspace first={<p>FIRST</p>} second={<p>SECOND</p>} tabLabels={tabLabels} handleLabel="Resize" />
    );
    expect(screen.queryByRole("tablist")).toBeNull();
    const sep = screen.getByRole("separator", { name: "Resize" });
    expect(sep).toHaveAttribute("aria-valuenow", "50");
    sep.focus();
    await user.keyboard("{ArrowRight}");
    expect(sep).toHaveAttribute("aria-valuenow", "54");
    await user.keyboard("{Home}");
    expect(sep).toHaveAttribute("aria-valuenow", "20");
  });

  it.each(["lostPointerCapture", "pointerCancel"] as const)(
    "%s sürüklemeyi bitirir (dokunma/kalem iptali takılı kalmaz)",
    (evt) => {
      render(
        <SplitWorkspace first={<p>FIRST</p>} second={<p>SECOND</p>} tabLabels={tabLabels} handleLabel="Resize" />
      );
      const sep = screen.getByRole("separator", { name: "Resize" });
      fireEvent.pointerDown(sep, { pointerId: 1 });
      expect(sep).toHaveClass("select-none");
      fireEvent[evt](sep, { pointerId: 1 });
      expect(sep).not.toHaveClass("select-none");
    }
  );

  it("resizable={false} iken kol yok", () => {
    render(
      <SplitWorkspace resizable={false} first={<p>FIRST</p>} second={<p>SECOND</p>} tabLabels={tabLabels} />
    );
    expect(screen.queryByRole("separator")).toBeNull();
  });

  it("viewport ve sekme değişince panel içeriği yeniden mount edilmez", async () => {
    const user = userEvent.setup();
    setViewport(375);
    render(
      <SplitWorkspace
        first={<textarea aria-label="in" defaultValue="" />}
        second={<p>SECOND</p>}
        tabLabels={tabLabels}
        handleLabel="Resize"
      />
    );
    const ta = screen.getByLabelText("in") as HTMLTextAreaElement;
    await user.type(ta, "kept");
    act(() => setViewport(1024));
    expect(screen.getByLabelText("in")).toBe(ta);
    act(() => setViewport(375));
    await user.click(screen.getByRole("tab", { name: "Output" }));
    await user.click(screen.getByRole("tab", { name: "Input" }));
    expect(screen.getByLabelText("in")).toBe(ta);
    expect(ta.value).toBe("kept");
  });

  it("hidrasyonda panel DOM'u korunur (mobil ve masaüstü)", async () => {
    for (const width of [375, 1024]) {
      setViewport(width);
      const el = (
        <SplitWorkspace
          first={<textarea aria-label="in" defaultValue="" />}
          second={<p>SECOND</p>}
          tabLabels={tabLabels}
          handleLabel="Resize"
        />
      );
      const container = document.createElement("div");
      container.innerHTML = renderToString(el);
      document.body.appendChild(container);
      const ta = container.querySelector("textarea")!;
      ta.value = "before hydration";
      let root!: ReturnType<typeof hydrateRoot>;
      await act(async () => {
        root = hydrateRoot(container, el);
      });
      expect(container.querySelector("textarea")).toBe(ta);
      expect(ta.value).toBe("before hydration");
      expect(!!container.querySelector("[role=tablist]")).toBe(width < 768);
      expect(!!container.querySelector("[role=separator]")).toBe(width >= 768);
      act(() => root.unmount());
      container.remove();
    }
  });

  it("tip düzeyi: etiketler isteğe bağlı (sözlük), kullanılmayan etiket verilemez", () => {
    const p = { first: null, second: null };
    void (<SplitWorkspace {...p} handleLabel="Resize" />);
    void (<SplitWorkspace {...p} tabLabels={tabLabels} />);
    // @ts-expect-error resizable={false} iken handleLabel verilemez
    void (<SplitWorkspace {...p} resizable={false} handleLabel="Resize" />);
    // @ts-expect-error stack modunda tabLabels verilemez
    void (<SplitWorkspace {...p} mobileLayout="stack" tabLabels={tabLabels} handleLabel="Resize" />);
    void (<SplitWorkspace {...p} mobileLayout="stack" resizable={false} />);
    expect(true).toBe(true);
  });

  it("etiket verilmezse sözlükten gelir (tr varsayılan, en DsLocaleProvider ile)", async () => {
    setViewport(375);
    const { unmount } = render(<SplitWorkspace first={<p>FIRST</p>} second={<p>SECOND</p>} />);
    await act(async () => {});
    expect(screen.getByRole("tab", { name: "Girdi" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Çıktı" })).toBeInTheDocument();
    unmount();
    setViewport(1024);
    render(
      <DsLocaleProvider locale="en">
        <SplitWorkspace first={<p>FIRST</p>} second={<p>SECOND</p>} />
      </DsLocaleProvider>
    );
    await act(async () => {});
    expect(screen.getByRole("separator", { name: "Resize panels" })).toBeInTheDocument();
  });

  it("axe ihlali yok (mobil sekmeler ve masaüstü kol)", async () => {
    for (const width of [375, 1024]) {
      setViewport(width);
      const { unmount } = render(
        <SplitWorkspace first={<p>FIRST</p>} second={<p>SECOND</p>} tabLabels={tabLabels} handleLabel="Resize" />
      );
      await act(async () => {});
      const res = await axe.run(document.body, { rules: { region: { enabled: false } } });
      expect(res.violations).toEqual([]);
      unmount();
    }
  });
});
