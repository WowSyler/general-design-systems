import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DsLocaleProvider, IconProvider, PipelineStep, type PipelineStepLabels, type PipelineStepStatus } from "../src";

const labels: PipelineStepLabels = {
  status: {
    ok: "Tamam",
    warning: "Uyarı",
    error: "Hata",
    disabled: "Devre dışı",
    pending: "Yükleniyor",
  },
  expand: "Ayarları aç",
  collapse: "Ayarları kapat",
};

const statuses: PipelineStepStatus[] = ["ok", "warning", "error", "disabled", "pending"];

function renderStep(props: Partial<React.ComponentProps<typeof PipelineStep>> = {}) {
  return render(
    <PipelineStep
      index={2}
      title="Büyük harf"
      summary="1.204 → 1.180 karakter"
      status="ok"
      labels={labels}
      {...props}
    />,
  );
}

function titleButton() {
  return screen.getByRole("button", { name: /Büyük harf/ });
}

describe("PipelineStep — durum", () => {
  it.each(statuses)("%s: rozetin yanındaki sr-only metin labels.status[status]", (status) => {
    const { container } = renderStep({ status });
    const row = container.firstElementChild as HTMLElement;
    expect(row).toHaveAttribute("data-status", status);
    const sr = within(row).getByText(labels.status[status]);
    expect(sr).toHaveClass("sr-only");
    // Diğer durumların metni görünmez.
    for (const other of statuses.filter((s) => s !== status)) {
      expect(within(row).queryByText(labels.status[other])).toBeNull();
    }
    // Durum düğmenin erişilebilir adına girer.
    expect(titleButton()).toHaveAccessibleName(expect.stringContaining(labels.status[status]));
  });

  it("satırda canlı bölge yok (pending'in Spinner'ı dahil); animate-pulse yok", () => {
    for (const status of statuses) {
      const { container, unmount } = renderStep({ status, message: "Bir mesaj" });
      expect(container.querySelector('[role="status"], [aria-live]')).toBeNull();
      expect(container.querySelector(".animate-pulse")).toBeNull();
      unmount();
    }
  });

  it("pending: dönen ikon (Icon `loader`, yalnız motion-safe) gösterilir", () => {
    const { container } = renderStep({ status: "pending" });
    const svg = container.querySelector("[data-slot='status'] svg[data-icon='loader']");
    expect(svg).not.toBeNull();
    expect(svg).toHaveClass("motion-safe:animate-spin");
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("durum renkleri semantik token sınıflarıdır", () => {
    const expected: Record<PipelineStepStatus, string> = {
      ok: "text-success",
      warning: "text-warning",
      error: "text-destructive",
      disabled: "text-muted-foreground",
      pending: "text-muted-foreground",
    };
    for (const status of statuses) {
      const { container, unmount } = renderStep({ status });
      const badge = container.querySelector("[data-slot='status']");
      expect(badge).toHaveClass(expected[status]);
      unmount();
    }
  });

  it("disabled: satır opacity-60, başlık üstü çizili", () => {
    const { container } = renderStep({ status: "disabled" });
    const row = container.firstElementChild as HTMLElement;
    expect(row).toHaveClass("opacity-60");
    expect(screen.getByText("Büyük harf")).toHaveClass("line-through");
  });

  it("message düz metin olarak görünür; summary ve index görünür", () => {
    renderStep({ status: "error", message: "Geçersiz düzenli ifade" });
    const msg = screen.getByText("Geçersiz düzenli ifade");
    expect(msg).not.toHaveAttribute("role");
    expect(screen.getByText("1.204 → 1.180 karakter")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("selected: data-selected ve aria-current", () => {
    const { container, rerender } = renderStep({ selected: true });
    const row = container.firstElementChild as HTMLElement;
    expect(row).toHaveAttribute("data-selected", "true");
    expect(row).toHaveAttribute("aria-current", "true");
    rerender(<PipelineStep index={2} title="Büyük harf" status="ok" labels={labels} />);
    expect(row).not.toHaveAttribute("aria-current");
  });
});

describe("PipelineStep — açma/kapama", () => {
  it("open=false iken children render edilmez; başlığa tıklamak onOpenChange(true)", () => {
    const onOpenChange = vi.fn();
    renderStep({
      open: false,
      onOpenChange,
      children: <p>Ayar formu</p>,
    });
    expect(screen.queryByText("Ayar formu")).toBeNull();
    const button = titleButton();
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    // Kontrollü: prop değişmeden açılmaz.
    expect(screen.queryByText("Ayar formu")).toBeNull();
  });

  it("open=true iken children görünür; tıklamak onOpenChange(false)", () => {
    const onOpenChange = vi.fn();
    renderStep({ open: true, onOpenChange, children: <p>Ayar formu</p> });
    expect(screen.getByText("Ayar formu")).toBeInTheDocument();
    const button = titleButton();
    expect(button).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(button);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("aria-controls açılan bölgenin id'sini gösterir (kapalıyken de bölge DOM'dadır)", () => {
    const { rerender } = renderStep({ open: false, children: <p>Ayar formu</p> });
    const button = titleButton();
    const id = button.getAttribute("aria-controls");
    expect(id).toBeTruthy();
    const region = document.getElementById(id as string);
    expect(region).not.toBeNull();
    expect(region).not.toBeVisible();
    rerender(
      <PipelineStep index={2} title="Büyük harf" status="ok" labels={labels} open>
        <p>Ayar formu</p>
      </PipelineStep>,
    );
    const open = document.getElementById(id as string);
    expect(open).toBeVisible();
    expect(open).toHaveAttribute("role", "region");
    expect(open).toHaveAccessibleName(expect.stringContaining("Büyük harf"));
    expect(within(open as HTMLElement).getByText("Ayar formu")).toBeInTheDocument();
  });

  it("expand/collapse etiketleri düğmenin açıklamasıdır", () => {
    const { rerender } = renderStep({ open: false });
    expect(titleButton()).toHaveAccessibleDescription("Ayarları aç");
    rerender(<PipelineStep index={2} title="Büyük harf" status="ok" labels={labels} open />);
    expect(titleButton()).toHaveAccessibleDescription("Ayarları kapat");
    // Mesaj varsa açıklamanın başına eklenir; düğmenin adına girmez.
    rerender(
      <PipelineStep index={2} title="Büyük harf" status="error" message="Geçersiz ifade" labels={labels} />,
    );
    expect(titleButton()).toHaveAccessibleDescription("Geçersiz ifade Ayarları aç");
    expect(titleButton()).not.toHaveAccessibleName(expect.stringContaining("Geçersiz ifade"));
  });

  it("kontrolsüz: open verilmezse tıklama kendi içinde açar ve kapar", () => {
    const onOpenChange = vi.fn();
    renderStep({ onOpenChange, children: <p>Ayar formu</p> });
    expect(screen.queryByText("Ayar formu")).toBeNull();
    fireEvent.click(titleButton());
    expect(screen.getByText("Ayar formu")).toBeInTheDocument();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(titleButton());
    expect(screen.queryByText("Ayar formu")).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("tüketicinin onClick'i satırda çalışır (seçim için)", () => {
    const onClick = vi.fn();
    renderStep({ onClick });
    fireEvent.click(titleButton());
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("PipelineStep — slotlar", () => {
  it("handle ve menu slotları başlık düğmesinin dışında render edilir", () => {
    renderStep({
      handle: <button type="button">Taşı</button>,
      menu: <button type="button">Daha fazla</button>,
    });
    const handle = screen.getByRole("button", { name: "Taşı" });
    const menu = screen.getByRole("button", { name: "Daha fazla" });
    const button = titleButton();
    expect(button.contains(handle)).toBe(false);
    expect(button.contains(menu)).toBe(false);
  });

  it("icon slotu render edilir ve ref satıra iletilir", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <PipelineStep
        ref={ref}
        index={1}
        title="Kırp"
        icon={<svg data-testid="step-icon" />}
        status="ok"
        labels={labels}
      />,
    );
    expect(screen.getByTestId("step-icon")).toBeInTheDocument();
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveAttribute("data-status", "ok");
  });
});

describe("PipelineStep — a11y", () => {
  it.each(statuses)("axe temiz: %s (kapalı ve açık)", async (status) => {
    const props = {
      index: 3,
      title: "Satırları sırala",
      summary: "12 → 12 satır",
      message: status === "error" || status === "warning" ? "Bir sorun var" : undefined,
      status,
      labels,
      icon: <svg aria-hidden="true" />,
      handle: <button type="button">Taşı</button>,
      menu: <button type="button">Daha fazla</button>,
    } as const;
    const { container, rerender } = render(
      <main>
        <PipelineStep {...props} open={false}>
          <label>
            Sıra <input />
          </label>
        </PipelineStep>
      </main>,
    );
    expect((await axe.run(container)).violations).toEqual([]);
    rerender(
      <main>
        <PipelineStep {...props} open selected>
          <label>
            Sıra <input />
          </label>
        </PipelineStep>
      </main>,
    );
    expect((await axe.run(container)).violations).toEqual([]);
  });
});

describe("PipelineStep — fix round 1", () => {
  it("klavye: Tab sırası handle → başlık → menu; Enter ve Space açar/kapar", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [open, setOpen] = React.useState(false);
      return (
        <PipelineStep
          index={1}
          title="Büyük harf"
          status="ok"
          labels={labels}
          open={open}
          onOpenChange={setOpen}
          handle={<button type="button">Taşı</button>}
          menu={<button type="button">Daha fazla</button>}
        >
          <p>Ayar formu</p>
        </PipelineStep>
      );
    }
    render(<Controlled />);
    await user.tab();
    expect(screen.getByRole("button", { name: "Taşı" })).toHaveFocus();
    await user.tab();
    const button = titleButton();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Ayar formu")).toBeInTheDocument();
    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Ayar formu")).toBeNull();
    await user.tab();
    expect(screen.getByRole("button", { name: "Daha fazla" })).toHaveFocus();
  });

  it("kontrollü mod iç durumla karışmaz: prop değişmedikçe açık kalır", () => {
    const onOpenChange = vi.fn();
    renderStep({ open: true, onOpenChange, children: <p>Ayar formu</p> });
    fireEvent.click(titleButton());
    fireEvent.click(titleButton());
    // Her tıklama prop'a göre !open bildirir; iç durum devreye girmez.
    expect(onOpenChange.mock.calls).toEqual([[false], [false]]);
    expect(screen.getByText("Ayar formu")).toBeInTheDocument();
  });

  it("SSR: renderToString id'leri tutarlı; hidrasyon uyarısız", async () => {
    const el = (
      <PipelineStep
        index={1}
        title="Büyük harf"
        summary="1.204 → 1.180 karakter"
        message="Bir uyarı"
        status="warning"
        labels={labels}
        open={false}
      >
        <p>Ayar formu</p>
      </PipelineStep>
    );
    const html = renderToString(el);
    expect(html).not.toContain("Ayar formu");
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);
    const ssrButton = container.querySelector("button")!;
    const controls = ssrButton.getAttribute("aria-controls")!;
    expect(container.querySelector(`[id="${controls}"]`)).toHaveAttribute("role", "region");
    for (const id of ssrButton.getAttribute("aria-describedby")!.split(" ")) {
      expect(container.querySelector(`[id="${id}"]`)).not.toBeNull();
    }
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, el, { onRecoverableError: (e) => console.error(e) });
    });
    expect(errors).not.toHaveBeenCalled();
    // Hidrasyon DOM'u yeniden kurmaz; id'ler aynı kalır.
    expect(container.querySelector("button")).toBe(ssrButton);
    expect(ssrButton.getAttribute("aria-controls")).toBe(controls);
    act(() => root.unmount());
    container.remove();
  });
});

describe("PipelineStep — API sözleşmesi v2", () => {
  it("labels verilmezse metinler yerleşik sözlükten (tr) gelir", () => {
    render(<PipelineStep index={1} title="Büyük harf" status="error" />);
    expect(titleButton()).toHaveAccessibleName(expect.stringContaining("Hata var"));
    expect(titleButton()).toHaveAccessibleDescription("Ayrıntıları göster");
    fireEvent.click(titleButton());
    expect(titleButton()).toHaveAccessibleDescription("Ayrıntıları gizle");
  });

  it("DsLocaleProvider en: İngilizce varsayılanlar", () => {
    render(
      <DsLocaleProvider locale="en">
        <PipelineStep index={1} title="Büyük harf" status="pending" />
      </DsLocaleProvider>,
    );
    expect(titleButton()).toHaveAccessibleName(expect.stringContaining("Processing"));
    expect(titleButton()).toHaveAccessibleDescription("Show details");
  });

  it("kısmi labels: verilen anahtar ezer, diğerleri sözlükten gelir", () => {
    render(
      <PipelineStep index={1} title="Büyük harf" status="ok" labels={{ status: { ok: "Hazır" }, expand: "Ayarları aç" }} />,
    );
    expect(titleButton()).toHaveAccessibleName(expect.stringContaining("Hazır"));
    expect(titleButton()).toHaveAccessibleDescription("Ayarları aç");
    fireEvent.click(titleButton());
    expect(titleButton()).toHaveAccessibleDescription("Ayrıntıları gizle");
  });

  it("defaultOpen: kontrolsüz açık başlar; onOpenChange(false) bildirir", () => {
    const onOpenChange = vi.fn();
    renderStep({ defaultOpen: true, onOpenChange, children: <p>Ayar formu</p> });
    expect(screen.getByText("Ayar formu")).toBeInTheDocument();
    fireEvent.click(titleButton());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByText("Ayar formu")).toBeNull();
  });

  it.each([
    ["ok", "check-circle"],
    ["warning", "alert-triangle"],
    ["error", "x-circle"],
    ["disabled", "pause-circle"],
    ["pending", "loader"],
  ] as const)("ikonlar Icon sisteminden: %s → %s IconProvider ile değiştirilebilir", (status, name) => {
    const custom = (id: string) => (props: React.SVGProps<SVGSVGElement>) => <svg data-testid={id} {...props} />;
    render(
      <IconProvider icons={{ [name]: custom(`custom-${name}`), "chevron-down": custom("custom-chevron") }}>
        <PipelineStep index={1} title="Büyük harf" status={status} />
      </IconProvider>,
    );
    expect(screen.getByTestId(`custom-${name}`)).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByTestId("custom-chevron")).toBeInTheDocument();
  });
});
