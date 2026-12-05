/**
 * Faz 3 — Alert ailesi (callout/banner/dismiss/roller), PeriodSwitcher
 * (SegmentedControl kompozisyonu + önceki/sonraki), NotificationItem panel varyantı.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import {
  Alert,
  NotificationCenterPanel,
  NotificationItem,
  PeriodSwitcher,
  SegmentedControl,
} from "../src";

describe("Alert", () => {
  it("default görünüm role=alert ve tone=destructive sınıfı", () => {
    render(<Alert tone="destructive">Hata</Alert>);
    const el = screen.getByRole("alert");
    expect(el.className).toContain("border-s-destructive");
    expect(el.className).toContain("rounded-lg");
  });

  it.each([
    ["destructive", "alert", "assertive"],
    ["warning", "alert", "assertive"],
    ["info", "status", "polite"],
    ["success", "status", "polite"],
    ["neutral", "status", "polite"],
    ["primary", "status", "polite"],
  ] as const)("callout tone=%s → role=%s", (tone, role, live) => {
    render(<Alert appearance="callout" tone={tone} title="Başlık" description="Açıklama" />);
    const el = screen.getByRole(role);
    expect(el).toHaveAttribute("aria-live", live);
    expect(el.className).toContain(`bg-${tone === "neutral" ? "muted/50" : `${tone}/10`}`);
    expect(screen.getByText("Başlık")).toBeInTheDocument();
    expect(screen.getByText("Açıklama")).toBeInTheDocument();
  });

  it("callout varsayılan tonu info; action slotu render edilir", () => {
    render(<Alert appearance="callout" title="t" action={<button type="button">Tekrar dene</button>} />);
    expect(screen.getByRole("status").className).toContain("bg-info/10");
    expect(screen.getByRole("button", { name: "Tekrar dene" })).toBeInTheDocument();
  });

  it("dismissible: X ile kendini gizler ve onDismiss çağırır", async () => {
    const onDismiss = vi.fn();
    render(
      <Alert appearance="callout" tone="success" dismissible onDismiss={onDismiss} title="Kaydedildi" />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Uyarıyı kapat" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Kaydedildi")).not.toBeInTheDocument();
  });

  it("banner + tone=primary: gradyan duyuru bandı, region + parıltı + link", async () => {
    const onDismiss = vi.fn();
    const { container } = render(
      <Alert appearance="banner" link={{ label: "Notlar", href: "#notlar" }} dismissible onDismiss={onDismiss}>
        Yeni sürüm
      </Alert>,
    );
    const region = screen.getByRole("region", { name: "Duyuru" });
    expect(region.className).toContain("bg-brand-gradient");
    expect(container.querySelector(".animate-shine-sweep")).not.toBeNull();
    expect(screen.getByRole("link", { name: "Notlar" })).toHaveAttribute("href", "#notlar");
    await userEvent.click(screen.getByRole("button", { name: "Kapat" }));
    expect(onDismiss).toHaveBeenCalled();
    expect(screen.queryByText("Yeni sürüm")).not.toBeInTheDocument();
  });

  it("banner size=sm (eski PromoBanner): parıltı yok, role ezilebilir", () => {
    const { container } = render(
      <Alert appearance="banner" size="sm" role="status">
        Kampanya
      </Alert>,
    );
    expect(screen.getByRole("status").className).toContain("bg-brand-gradient");
    expect(container.querySelector(".animate-shine-sweep")).toBeNull();
  });

  it("banner + başka ton: tonlu sistem bandı", () => {
    render(<Alert appearance="banner" tone="warning" title="Bakım" />);
    const el = screen.getByRole("alert");
    expect(el.className).toContain("border-b");
    expect(el.className).toContain("bg-warning/10");
  });
});

describe("PeriodSwitcher", () => {
  it("segmenti SegmentedControl (radiogroup) ile çizer ve önceki/sonraki çağırır", async () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    const onValueChange = vi.fn();
    render(
      <PeriodSwitcher
        options={[
          { value: "ay", label: "Ay" },
          { value: "yil", label: "Yıl" },
        ]}
        onValueChange={onValueChange}
        onPrevious={onPrevious}
        onNext={onNext}
        periodLabel="Temmuz 2026"
      />,
    );
    expect(screen.getByRole("radiogroup", { name: "Dönem seçimi" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Ay" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("button", { name: "Önceki dönem" }));
    await userEvent.click(screen.getByRole("button", { name: "Sonraki dönem" }));
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("radio", { name: "Yıl" }));
    expect(onValueChange).toHaveBeenCalledWith("yil");
    expect(screen.getByText("Temmuz 2026")).toBeInTheDocument();
  });

  it("navigasyon yoksa ok düğmeleri render edilmez", () => {
    render(<PeriodSwitcher options={[{ value: "ay", label: "Ay" }]} />);
    expect(screen.queryByRole("button", { name: "Önceki dönem" })).toBeNull();
  });

  it("SegmentedControl compact varyantı kayan pill çizmez", () => {
    const { container } = render(
      <SegmentedControl variant="compact" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />,
    );
    expect(container.querySelector("span[aria-hidden='true'].absolute")).toBeNull();
    expect(screen.getByRole("radio", { name: "A" }).className).toContain("bg-background");
  });
});

describe("NotificationItem panel varyantı", () => {
  it("onActivate ile tıklanabilir; aksiyon ayrı çağrılır", async () => {
    const onActivate = vi.fn();
    const onAction = vi.fn();
    render(
      <NotificationItem
        variant="panel"
        tone="success"
        icon={<svg />}
        title="Dağıtım"
        time="3 dk"
        action={{ label: "Gör", onClick: onAction }}
        onActivate={onActivate}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Gör" }));
    expect(onAction).toHaveBeenCalled();
    expect(onActivate).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Dağıtım" }));
    expect(onActivate).toHaveBeenCalled();
  });

  it("NotificationCenterPanel satırları NotificationItem ile çizilir", async () => {
    const onItemClick = vi.fn();
    render(
      <NotificationCenterPanel
        items={[{ id: "1", title: "Fatura", time: "1 sa", unread: true, tone: "info", icon: <svg /> }]}
        onItemClick={onItemClick}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Fatura" }));
    expect(onItemClick).toHaveBeenCalledWith(expect.objectContaining({ id: "1" }));
  });
});

void React;
