import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Meter, Stat, USAGE_THRESHOLDS, meterLevel } from "../src";

describe("Meter", () => {
  it("eşik seviyeleri: > warning, >= destructive", () => {
    expect(meterLevel(0.5, USAGE_THRESHOLDS)).toBe("ok");
    expect(meterLevel(0.8, USAGE_THRESHOLDS)).toBe("ok");
    expect(meterLevel(0.81, USAGE_THRESHOLDS)).toBe("warning");
    expect(meterLevel(1, USAGE_THRESHOLDS)).toBe("over");
    expect(meterLevel(2, undefined)).toBe("ok");
  });

  it("çubuk: role=meter ve aria değerleri", () => {
    render(<Meter label="Nem" value={72} />);
    const m = screen.getByRole("meter", { name: "Nem" });
    expect(m).toHaveAttribute("aria-valuemin", "0");
    expect(m).toHaveAttribute("aria-valuemax", "100");
    expect(m).toHaveAttribute("aria-valuenow", "72");
    expect(screen.getByText("72%")).toBeInTheDocument();
  });

  it("eşik geçildiğinde dolgu tonu değişir", () => {
    const { rerender } = render(<Meter label="Disk" value={50} thresholds={USAGE_THRESHOLDS} />);
    const fill = () => screen.getByRole("meter").firstElementChild as HTMLElement;
    expect(fill().className).toContain("bg-primary");
    rerender(<Meter label="Disk" value={90} thresholds={USAGE_THRESHOLDS} />);
    expect(fill().className).toContain("bg-warning");
    rerender(<Meter label="Disk" value={100} thresholds={USAGE_THRESHOLDS} />);
    expect(fill().className).toContain("bg-destructive");
  });

  it("card: kullanılan/limit, aşım metni ve valuetext; aria-valuenow max ile sınırlanır", () => {
    render(
      <Meter
        variant="card"
        thresholds={USAGE_THRESHOLDS}
        label="Depolama"
        value={12}
        max={10}
        unit="GB"
        action={<button type="button">Yükselt</button>}
        actionOnAlert
      />,
    );
    const m = screen.getByRole("meter", { name: "Depolama" });
    expect(m).toHaveAttribute("aria-valuenow", "10");
    expect(m).toHaveAttribute("aria-valuemax", "10");
    expect(m).toHaveAttribute("aria-valuetext", "12 / 10 GB (%120)");
    expect(screen.getByText("%120")).toBeInTheDocument();
    expect(screen.getByText("2 GB aşıldı")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yükselt" })).toBeInTheDocument();
  });

  it("card: actionOnAlert eşik altında aksiyonu gizler", () => {
    render(
      <Meter variant="card" thresholds={USAGE_THRESHOLDS} label="Depolama" value={2} max={10} action={<button type="button">Yükselt</button>} actionOnAlert />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("8 kaldı")).toBeInTheDocument();
  });

  it("halka: varsayılan ad ve merkez yüzde", () => {
    render(<Meter shape="ring" value={45} />);
    const m = screen.getByRole("meter", { name: "İlerleme: %45" });
    expect(m).toHaveAttribute("aria-valuenow", "45");
    expect(screen.getByText("%45")).toBeInTheDocument();
  });

  it("summary halka: kalan tutar ve eşik tonu", () => {
    render(
      <Meter shape="ring" variant="summary" tone="success" thresholds={USAGE_THRESHOLDS} label="Market" value={3150} max={2500} />,
    );
    const m = screen.getByRole("meter");
    expect(m.getAttribute("aria-valuetext")).toContain("Market");
    expect(screen.getByText("-650")).toHaveClass("text-destructive");
    expect(screen.getByText("%126")).toHaveClass("text-destructive");
  });
});

describe("Stat", () => {
  it("default: değer, delta ve sr-only trend metni", () => {
    render(<Stat label="Gelir" value="₺12.400" delta={{ value: "+%12", trend: "up" }} footer="Geçen aya göre" />);
    expect(screen.getByText("₺12.400")).toBeInTheDocument();
    const delta = screen.getByText("+%12").parentElement!;
    expect(delta).toHaveClass("text-success");
    expect(screen.getByText("(artış)")).toHaveClass("sr-only");
    expect(screen.getByText("Geçen aya göre")).toBeInTheDocument();
  });

  it("hero: trend chip tonu ve accent görünüm", () => {
    const { container, rerender } = render(
      <Stat variant="hero" label="Gider" value="₺56.300" delta={{ value: "%2,7", trend: "down" }} />,
    );
    expect(screen.getByText("%2,7", { exact: false }).closest("span")).toHaveClass("bg-destructive/10");
    expect(screen.getByText("düşüş:", { exact: false })).toHaveClass("sr-only");
    rerender(<Stat variant="hero" accent label="Gider" value="₺56.300" />);
    expect(container.firstElementChild).toHaveClass("bg-brand-gradient");
  });

  it("loading iskeleti değer göstermez", () => {
    render(<Stat label="Gelir" value="₺12.400" loading />);
    expect(screen.queryByText("₺12.400")).toBeNull();
  });
});
