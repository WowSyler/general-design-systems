/** 0.12 — isteğe bağlı etiket ve yerleşim prop'ları: verilince uygulanır, verilmeyince bugünkü davranış sürer. */
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import {
  CookieConsentBanner,
  DestructiveConfirmDialog,
  DsLocaleProvider,
  EmailVerificationBanner,
  PlanComparisonTable,
  RecoveryCodes,
  ResendAction,
  TwoFactorSetup,
} from "../src";

const en = (ui: React.ReactNode) => render(<DsLocaleProvider locale="en">{ui}</DsLocaleProvider>);
const names = () => screen.getAllByRole("button").map((b) => b.textContent);

describe("CookieConsentBanner", () => {
  const base = { onAccept: vi.fn(), onReject: vi.fn(), onManage: vi.fn() };

  it("varsayılan: başlık <p>, sıra ret · kabul · yönet, telefonda alt alta", () => {
    en(<CookieConsentBanner {...base} title="Cookies" />);
    expect(screen.getByText("Cookies").tagName).toBe("P");
    expect(names()).toEqual(["Reject", "Accept", "Manage preferences"]);
    expect(screen.getByRole("button", { name: "Reject" }).parentElement).toHaveClass("flex-col");
  });

  it("headingLevel başlığı h2 yapar; bant adını yine ondan alır", () => {
    en(<CookieConsentBanner {...base} title="Cookies" headingLevel={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "Cookies" })).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Cookies" })).toBeInTheDocument();
  });

  it("actionOrder DOM sırasını değiştirir; eksik yazılan düğme gizlenmez, ret ve kabul aynı görünür", () => {
    en(<CookieConsentBanner {...base} actionOrder={["manage", "accept"]} />);
    expect(names()).toEqual(["Manage preferences", "Accept", "Reject"]);
    expect(screen.getByRole("button", { name: "Reject" }).className).toBe(screen.getByRole("button", { name: "Accept" }).className);
  });

  it("initialFocus autoFocus'un hedefini seçer; düğme yoksa bant odaklanır", () => {
    const { unmount } = en(<CookieConsentBanner {...base} autoFocus initialFocus="manage" />);
    expect(screen.getByRole("button", { name: "Manage preferences" })).toHaveFocus();
    unmount();
    en(<CookieConsentBanner {...base} onManage={undefined} autoFocus initialFocus="manage" />);
    expect(screen.getByRole("dialog")).toHaveFocus();
  });

  it("initialFocus tek başına odağı taşımaz", () => {
    en(<CookieConsentBanner {...base} initialFocus="reject" />);
    expect(document.body).toHaveFocus();
  });

  it('mobileActions="row" düğmeleri eşit genişlikte tek sıraya alır', () => {
    en(<CookieConsentBanner {...base} mobileActions="row" />);
    const reject = screen.getByRole("button", { name: "Reject" });
    expect(reject.parentElement).toHaveClass("flex-row");
    expect(reject.parentElement).not.toHaveClass("flex-col");
    for (const button of screen.getAllByRole("button")) expect(button).toHaveClass("flex-1", "min-h-11", "whitespace-normal");
  });
});

describe("DestructiveConfirmDialog", () => {
  const field = () => screen.getByRole("textbox");
  const confirm = () => screen.getByRole("button", { name: "Delete" });

  it("varsayılan karşılaştırma büyük/küçük harfe duyarlıdır; matchConfirmText ile değişir", async () => {
    const { unmount } = en(<DestructiveConfirmDialog defaultOpen title="T" confirmText="Acme" confirmLabel="Delete" onConfirm={vi.fn()} />);
    await userEvent.type(field(), "acme");
    expect(confirm()).toBeDisabled();
    unmount();
    en(
      <DestructiveConfirmDialog
        defaultOpen
        title="T"
        confirmText="Acme"
        confirmTextPlaceholder="Workspace name"
        matchConfirmText={(typed, expected) => typed.trim().toLowerCase() === expected.toLowerCase()}
        confirmLabel="Delete"
        onConfirm={vi.fn()}
      />,
    );
    expect(field()).toHaveAttribute("placeholder", "Workspace name");
    await userEvent.type(field(), "acme");
    expect(confirm()).toBeEnabled();
  });

  it.each([true, false])("onConfirm false dönünce resetOnReject=%s", async (resetOnReject) => {
    en(
      <DestructiveConfirmDialog
        defaultOpen
        title="T"
        confirmText="Acme"
        confirmLabel="Delete"
        resetOnReject={resetOnReject}
        onConfirm={async () => false}
      />,
    );
    await userEvent.type(field(), "Acme");
    await userEvent.click(confirm());
    expect(field()).toHaveValue(resetOnReject ? "" : "Acme");
    if (resetOnReject) expect(field()).toHaveFocus();
    else expect(field()).not.toHaveFocus();
  });
});

describe("tekrar gönderme etiketleri", () => {
  it("ResendAction errorMessage", async () => {
    en(<ResendAction onResend={() => Promise.reject(new Error("x"))} errorMessage="Mail server is down" />);
    await userEvent.click(screen.getByRole("button"));
    expect(await screen.findByText("Mail server is down")).toBeInTheDocument();
  });

  it("EmailVerificationBanner etiketleri düğmeye iletir; title={null} başlığı kaldırır, bölge adı kalır", async () => {
    let reject!: () => void;
    en(
      <EmailVerificationBanner
        title={null}
        description="Confirm your address"
        defaultCooldown={0}
        cooldownLabel={(time) => `Wait ${time}`}
        pendingLabel="Working"
        errorMessage="Could not send"
        onResend={() => new Promise((_, r) => { reject = () => r(new Error("x")); })}
      />,
    );
    const region = screen.getByRole("region");
    expect(region).toHaveAccessibleName();
    expect(region).toHaveTextContent("Warning:Confirm your addressResend");
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveTextContent("Working");
    await act(async () => reject());
    expect(screen.getByText("Could not send")).toBeInTheDocument();
  });

  it("EmailVerificationBanner cooldownLabel", () => {
    en(<EmailVerificationBanner defaultCooldown={45} cooldownLabel={(time) => `Wait ${time}`} onResend={vi.fn()} />);
    expect(screen.getByRole("button")).toHaveTextContent("Wait 0:45");
  });
});

describe("iki adımlı doğrulama etiketleri", () => {
  it("TwoFactorSetup metinleri prop'tan alır; steps={null} listeyi kaldırır", () => {
    const base = { otpauthUri: "otpauth://totp/A?secret=JBSWY3DP", secret: "JBSWY3DP", onVerify: vi.fn() };
    const { unmount } = en(<TwoFactorSetup {...base} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    unmount();
    const { rerender } = en(
      <TwoFactorSetup {...base} qrLabel="Scan me" steps={["One", "Two"]} manualLabel="No camera?" secretLabel="Key" codeLabel="Code" pendingLabel="Checking" pending />,
    );
    expect(screen.getByRole("img", { name: "Scan me" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["One", "Two"]);
    expect(screen.getByText("No camera?")).toBeInTheDocument();
    expect(screen.getByText("Key")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Code" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Checking" })).toBeInTheDocument();
    rerender(<DsLocaleProvider locale="en"><TwoFactorSetup {...base} steps={null} /></DsLocaleProvider>);
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("TwoFactorSetup copyLabel kopyala düğmesinin adıdır; verilmezse ad secretLabel'dan kurulur", () => {
    const base = { otpauthUri: "otpauth://totp/A?secret=JBSWY3DP", secret: "JBSWY3DP", secretLabel: "Key", onVerify: vi.fn() };
    const { unmount } = en(<TwoFactorSetup {...base} />);
    expect(screen.getByRole("button", { name: "Copy Key" })).toBeInTheDocument();
    unmount();
    en(<TwoFactorSetup {...base} copyLabel="Copy secret key" />);
    expect(screen.getByRole("button", { name: "Copy secret key" })).toBeInTheDocument();
  });

  it("RecoveryCodes listLabel ve copiedLabel", async () => {
    const user = userEvent.setup(); // pano taklidini kurar
    en(<RecoveryCodes codes={["a1", "b2"]} title={null} listLabel="Backup codes" copyLabel="Copy" copiedLabel="Got it" />);
    expect(screen.getByRole("list", { name: "Backup codes" })).toBeInTheDocument();
    expect(screen.queryByRole("heading")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect((await screen.findAllByText("Got it")).length).toBeGreaterThan(0);
  });
});

describe("PlanComparisonTable", () => {
  const plans = [{ id: "a", name: "Free", action: "Pick" }, { id: "b", name: "Pro" }];
  const rows = [{ id: "r", label: "Export", values: { a: false, b: true } }];

  it("etiketler prop'tan; actionsLabelVisible başlığı görünür yapar", () => {
    en(<PlanComparisonTable plans={plans} rows={rows} includedLabel="Yes" notIncludedLabel="No" actionsLabel="Choose" actionsLabelVisible />);
    const cells = within(screen.getByRole("row", { name: /Export/ })).getAllByRole("cell");
    expect(cells.map((c) => c.textContent)).toEqual(["No", "Yes"]);
    expect(screen.getByText("Choose")).not.toHaveClass("sr-only");
  });

  // 0.12.0'da eşik pencereydi (`min-[640px]:`): kenar çubuklu sayfada pencere geniş, tablonun yeri dardır.
  it('varsayılan kaydırır; narrow="fit" sütun alt sınırını yalnız kabı ≥640px iken uygular', () => {
    const { unmount } = en(<PlanComparisonTable plans={plans} rows={rows} />);
    expect(screen.getByRole("columnheader", { name: "Free" })).toHaveClass("min-w-28", "px-4");
    expect(screen.getByText("Choose a plan")).toHaveClass("sr-only");
    expect(screen.getByRole("region")).not.toHaveClass("[container-type:inline-size]");
    unmount();
    en(<PlanComparisonTable plans={plans} rows={rows} narrow="fit" />);
    const header = screen.getByRole("columnheader", { name: "Free" });
    expect(header).toHaveClass("[@container_(min-width:640px)]:min-w-28", "px-1.5", "[@container_(min-width:640px)]:px-4");
    expect(screen.getByRole("region")).toHaveClass("[container-type:inline-size]");
    expect(header).not.toHaveClass("min-w-28");
  });
});
