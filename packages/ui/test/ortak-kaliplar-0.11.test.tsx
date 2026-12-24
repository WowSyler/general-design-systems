/**
 * 0.11.0 — ürünlerde ayrı ayrı yazılmış ortak kalıplar: çerez onayı, yıkıcı onay, tekrar gönderme /
 * e-posta doğrulama, SSS, plan karşılaştırma, faturalama dönemi, 2FA kurulumu, kurtarma kodları.
 */
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  BillingPeriodToggle,
  Button,
  CookieConsentBanner,
  CookiePreferencesDialog,
  DestructiveConfirmDialog,
  DsLocaleProvider,
  EmailVerificationBanner,
  FaqList,
  LanguageSelectorTrigger,
  PlanComparisonTable,
  RecoveryCodes,
  ResendAction,
  TwoFactorSetup,
} from "../src";

const en = (ui: React.ReactElement) => render(<DsLocaleProvider locale="en">{ui}</DsLocaleProvider>);

afterEach(() => {
  vi.useRealTimers();
});

describe("CookieConsentBanner", () => {
  const handlers = () => ({ onAccept: vi.fn(), onReject: vi.fn(), onManage: vi.fn() });

  it("kabul ve ret aynı görünümdedir; sayfayı kilitlemez", async () => {
    const h = handlers();
    en(<CookieConsentBanner {...h} policyLink={<a href="/cookies">Cookie policy</a>} />);
    const banner = screen.getByRole("dialog", { name: "Cookie preferences" });
    expect(banner).toHaveAttribute("aria-modal", "false");
    const accept = within(banner).getByRole("button", { name: "Accept" });
    const reject = within(banner).getByRole("button", { name: "Reject" });
    expect(accept.className).toBe(reject.className);
    expect(within(banner).getByRole("link", { name: "Cookie policy" })).toBeInTheDocument();
    await userEvent.click(accept);
    await userEvent.click(reject);
    await userEvent.click(within(banner).getByRole("button", { name: "Manage preferences" }));
    expect(h.onAccept).toHaveBeenCalledTimes(1);
    expect(h.onReject).toHaveBeenCalledTimes(1);
    expect(h.onManage).toHaveBeenCalledTimes(1);
  });

  it("decisionVariant ikisine birden uygulanır", () => {
    en(<CookieConsentBanner {...handlers()} decisionVariant="outline" />);
    expect(screen.getByRole("button", { name: "Accept" }).className).toBe(
      screen.getByRole("button", { name: "Reject" }).className,
    );
  });

  it("open=false hiçbir şey çizmez", () => {
    const { container } = en(<CookieConsentBanner {...handlers()} open={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("karar verilmeden Esc kapatmaz; onDismiss varsa Esc ve ✕ kapatır", async () => {
    const h = handlers();
    const { unmount } = en(<CookieConsentBanner {...h} autoFocus />);
    expect(screen.getByRole("dialog")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    unmount();

    const onDismiss = vi.fn();
    en(<CookieConsentBanner {...h} autoFocus onDismiss={onDismiss} />);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it("title={null}: görünür başlık yok, erişilebilir ad kalır; ref kök öğedir", () => {
    const ref = React.createRef<HTMLDivElement>();
    en(<CookieConsentBanner {...handlers()} title={null} ref={ref} />);
    expect(screen.getByRole("dialog", { name: "Cookie preferences" })).toBe(ref.current);
    expect(screen.queryByText("Cookie preferences")).toBeNull();
  });
});

describe("CookiePreferencesDialog", () => {
  const categories = [
    { id: "necessary", title: "Necessary", required: true },
    { id: "analytics", title: "Analytics", description: "Usage measurement." },
  ];

  function Harness({ onSave, bulk }: { onSave: (v: Record<string, boolean>) => void; bulk?: boolean }) {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Cookie settings
        </button>
        <CookiePreferencesDialog
          open={open}
          onOpenChange={setOpen}
          categories={categories}
          value={{ analytics: false }}
          onSave={onSave}
          showBulkActions={bulk}
        />
      </>
    );
  }

  it("zorunlu kategori kilitlidir; taslak her açılışta kayıtlı değere döner; odak açan öğeye gelir", async () => {
    const onSave = vi.fn();
    en(<Harness onSave={onSave} />);
    const opener = screen.getByRole("button", { name: "Cookie settings" });
    await userEvent.click(opener);
    expect(screen.getByRole("switch", { name: "Necessary" })).toBeDisabled();
    expect(screen.getByRole("switch", { name: "Necessary" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "Necessary" })).toHaveAccessibleDescription("Always on");
    await userEvent.click(screen.getByRole("switch", { name: "Analytics" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(opener).toHaveFocus());
    expect(onSave).not.toHaveBeenCalled();

    await userEvent.click(opener);
    const analytics = screen.getByRole("switch", { name: "Analytics" });
    expect(analytics).not.toBeChecked();
    await userEvent.click(analytics);
    await userEvent.click(screen.getByRole("button", { name: "Save preferences" }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ necessary: true, analytics: true });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("toplu eylemler aynı onSave yolundan geçer ve eşit ağırlıktadır", async () => {
    const onSave = vi.fn();
    en(<Harness onSave={onSave} bulk />);
    await userEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
    const acceptAll = screen.getByRole("button", { name: "Accept all" });
    expect(acceptAll.className).toBe(screen.getByRole("button", { name: "Reject all" }).className);
    await userEvent.click(screen.getByRole("button", { name: "Reject all" }));
    expect(onSave).toHaveBeenLastCalledWith({ necessary: true, analytics: false });
    await userEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
    await userEvent.click(screen.getByRole("button", { name: "Accept all" }));
    expect(onSave).toHaveBeenLastCalledWith({ necessary: true, analytics: true });
  });
});

describe("DestructiveConfirmDialog", () => {
  const open = () => userEvent.click(screen.getByRole("button", { name: "Delete project" }));
  const trigger = <Button>Delete project</Button>;

  it("metin birebir yazılmadan ne düğme ne Enter onaylar; boşluk kırpılır", async () => {
    const onConfirm = vi.fn();
    en(<DestructiveConfirmDialog trigger={trigger} title="Delete Acme?" confirmText="Acme" onConfirm={onConfirm} />);
    await open();
    const input = screen.getByRole("textbox", { name: "Type “Acme” to confirm" });
    expect(input).toHaveFocus();
    await userEvent.type(input, "acme{Enter}");
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Delete permanently" })).toBeDisabled();
    await userEvent.clear(input);
    await userEvent.type(input, " Acme {Enter}");
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() => expect(screen.getByRole("button", { name: "Delete project" })).toHaveFocus());
  });

  it("kapanınca yazılan metin sıfırlanır; metin istenmiyorsa odak vazgeçtedir", async () => {
    const { rerender } = render(
      <DsLocaleProvider locale="en">
        <DestructiveConfirmDialog trigger={trigger} title="Delete?" confirmText="Acme" onConfirm={vi.fn()} />
      </DsLocaleProvider>,
    );
    await open();
    await userEvent.type(screen.getByRole("textbox"), "Acme");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await open();
    expect(screen.getByRole("textbox")).toHaveValue("");
    await userEvent.keyboard("{Escape}");
    rerender(
      <DsLocaleProvider locale="en">
        <DestructiveConfirmDialog trigger={trigger} title="Delete?" onConfirm={vi.fn()} />
      </DsLocaleProvider>,
    );
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await open();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });

  it("Promise sürerken kapanmaz; false ile çözülürse açık kalır ve hata duyurulur", async () => {
    let finish!: (value: unknown) => void;
    const onConfirm = vi.fn(() => new Promise((r) => { finish = r; }));
    const ui = (error?: string) => (
      <DsLocaleProvider locale="en">
        <DestructiveConfirmDialog
          trigger={trigger}
          title="Delete?"
          consequences={["All data is removed", "Members lose access"]}
          onConfirm={onConfirm}
          error={error}
        />
      </DsLocaleProvider>
    );
    const { rerender } = render(ui());
    await open();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "Delete permanently" }));
    const busy = screen.getByRole("button", { name: "Deleting…" });
    expect(busy).toHaveAttribute("aria-busy", "true");
    await userEvent.click(busy);
    await userEvent.keyboard("{Escape}");
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await act(async () => finish(false));
    rerender(ui("Could not delete"));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Could not delete");
    await userEvent.click(screen.getByRole("button", { name: "Delete permanently" }));
    await act(async () => finish(undefined));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("confirmDisabled ek koşulu uygular; dıştaki form gönderilmez", async () => {
    const outer = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onConfirm = vi.fn();
    const ui = (blocked: boolean) => (
      <DsLocaleProvider locale="en">
        <form onSubmit={outer}>
          <DestructiveConfirmDialog
            trigger={<Button type="button">Delete project</Button>}
            title="Delete?"
            confirmDisabled={blocked}
            onConfirm={onConfirm}
          >
            <input aria-label="Password" type="password" />
          </DestructiveConfirmDialog>
        </form>
      </DsLocaleProvider>
    );
    const { rerender } = render(ui(true));
    await open();
    await userEvent.type(screen.getByLabelText("Password"), "x{Enter}");
    expect(onConfirm).not.toHaveBeenCalled();
    rerender(ui(false));
    await userEvent.type(screen.getByLabelText("Password"), "{Enter}");
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
  });
});

describe("ResendAction / EmailVerificationBanner", () => {
  const tick = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

  it("gönderimden sonra geri sayar, beklerken yeniden göndermez, süre dolunca açılır", async () => {
    vi.useFakeTimers();
    const onResend = vi.fn(async () => undefined);
    en(<ResendAction onResend={onResend} cooldownSeconds={3} />);
    fireEvent.click(screen.getByRole("button", { name: "Resend" }));
    await tick(0);
    expect(screen.getByRole("status")).toHaveTextContent("Sent. Check your inbox.");
    const waiting = screen.getByRole("button", { name: "Resend (0:03)" });
    expect(waiting).toHaveAttribute("aria-disabled", "true");
    expect(waiting).toBeEnabled();
    fireEvent.click(waiting);
    expect(onResend).toHaveBeenCalledTimes(1);
    await tick(1000);
    expect(screen.getByRole("button", { name: "Resend (0:02)" })).toBeInTheDocument();
    await tick(2000);
    fireEvent.click(screen.getByRole("button", { name: "Resend" }));
    await tick(0);
    expect(onResend).toHaveBeenCalledTimes(2);
  });

  it("retryAfter beklemeyi başlatır; hata metni gösterilir; reddedilen Promise genel hatadır", async () => {
    vi.useFakeTimers();
    const onResend = vi
      .fn()
      .mockResolvedValueOnce({ error: "Too many requests", retryAfter: 90 })
      .mockRejectedValueOnce(new Error("ağ"));
    en(<ResendAction onResend={onResend} />);
    fireEvent.click(screen.getByRole("button"));
    await tick(0);
    expect(screen.getByRole("status")).toHaveTextContent("Too many requests");
    expect(screen.getByRole("button")).toHaveTextContent("Resend (1:30)");
    await tick(90_000);
    fireEvent.click(screen.getByRole("button", { name: "Resend" }));
    await tick(0);
    expect(screen.getByRole("status")).toHaveTextContent("Couldn't send. Try again in a moment.");
    expect(screen.getByRole("button", { name: "Resend" })).not.toHaveAttribute("aria-disabled");
  });

  it("bant bölgedir, geri sayım canlı bölgenin içinde değildir", () => {
    en(<EmailVerificationBanner email="ada@example.com" onResend={() => undefined} defaultCooldown={45} />);
    const banner = screen.getByRole("region", { name: "Email verification" });
    expect(banner).not.toHaveAttribute("aria-live");
    expect(banner).toHaveTextContent("Click the link we sent to ada@example.com.");
    const button = within(banner).getByRole("button", { name: "Resend (0:45)" });
    expect(button.closest("[aria-live], [role=status], [role=alert]")).toBeNull();
  });
});

describe("FaqList", () => {
  const items = [
    { id: "trial", question: "Is there a trial?", answer: "Yes, 14 days." },
    { question: "Can I cancel?", answer: "Any time.", defaultOpen: true },
  ];

  it("sunucuda çalışır: hook ve \"use client\" yok, yanıtlar kapalıyken de HTML'dedir", () => {
    const source = readFileSync(resolve(__dirname, "../src/components/marketing/faq-list.tsx"), "utf8");
    expect(source).not.toMatch(/^["']use client["']/m);
    const html = renderToStaticMarkup(<FaqList items={items} headingLevel={3} name="faq" />);
    expect(html).toContain("Yes, 14 days.");
    expect(html).toMatch(/<h3[^>]*>Is there a trial\?<\/h3>/);
    expect(html.match(/name="faq"/g)).toHaveLength(2);
  });

  it("id ve defaultOpen details öğesine iner", () => {
    const { container } = render(<FaqList items={items} variant="plain" icon="plus" size="sm" />);
    const all = container.querySelectorAll("details");
    expect(all[0]).toHaveAttribute("id", "trial");
    expect(all[0]!.open).toBe(false);
    expect(all[1]!.open).toBe(true);
  });
});

describe("PlanComparisonTable / BillingPeriodToggle", () => {
  it("gerçek tablo: sütun, satır ve grup başlıkları; işaretlerin metni; mevcut plan ve eylemler", () => {
    en(
      <PlanComparisonTable
        plans={[
          { id: "free", name: "Free", current: true },
          { id: "pro", name: "Pro", price: "$10", badge: "Popular", highlighted: true, action: <Button>Upgrade</Button> },
        ]}
        groups={[
          { id: "core", label: "Core", rows: [
            { id: "sso", label: "SSO", hint: "SAML", values: { free: false, pro: true } },
            { id: "seats", label: "Seats", values: { free: 1, pro: "Unlimited" } },
            { id: "logs", label: "Logs", values: { pro: "30 days" } },
          ] },
        ]}
        footnote="Prices exclude tax."
      />,
    );
    const table = screen.getByRole("table", { name: "Plan comparison" });
    expect(screen.getByRole("region", { name: "Plan comparison" })).toHaveAttribute("tabindex", "0");
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "Feature", "Your current planFree", "PopularPro$10",
    ]);
    const sso = within(table).getByRole("rowheader", { name: /SSO/ }).closest("tr")!;
    expect(within(sso).getAllByRole("cell").map((c) => c.textContent)).toEqual(["Not included", "Included"]);
    const seats = within(table).getByRole("rowheader", { name: "Seats" }).closest("tr")!;
    expect(within(seats).getAllByRole("cell").map((c) => c.textContent)).toEqual(["1", "Unlimited"]);
    const logs = within(table).getByRole("rowheader", { name: "Logs" }).closest("tr")!;
    expect(within(logs).getAllByRole("cell")[0]).toHaveTextContent("Not included");
    expect(within(table).getByRole("button", { name: "Upgrade" })).toBeInTheDocument();
  });

  it("BillingPeriodToggle radiogroup'tur; tasarruf metni adın parçasıdır", async () => {
    const onValueChange = vi.fn();
    en(<BillingPeriodToggle savingsLabel="2 months free" onValueChange={onValueChange} />);
    expect(screen.getByRole("radiogroup", { name: "Billing period" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Monthly" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Yearly 2 months free" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("yearly");
  });
});

describe("TwoFactorSetup / RecoveryCodes", () => {
  it("kod tamamlanmadan doğrulamaz; hata alana bağlanır; Enter gönderir", async () => {
    const onVerify = vi.fn(async () => undefined);
    const ui = (error?: string) => (
      <DsLocaleProvider locale="en">
        <TwoFactorSetup
          otpauthUri="otpauth://totp/Acme:ada?secret=JBSWY3DPEHPK3PXP&issuer=Acme"
          secret="JBSWY3DPEHPK3PXP"
          onVerify={onVerify}
          onCancel={vi.fn()}
          error={error}
        />
      </DsLocaleProvider>
    );
    const { rerender } = render(ui());
    expect(screen.getByRole("img", { name: "QR code for your authenticator app" })).toBeInTheDocument();
    expect(screen.getByText("JBSWY3DPEHPK3PXP")).toBeInTheDocument();
    // Koyu temada ters renkli QR okunmayabilir: zemin ve modüller temadan bağımsızdır.
    const qr = screen.getByRole("img", { name: "QR code for your authenticator app" }).closest("[style*='--card']");
    expect(qr).toHaveClass("[&_svg]:text-black");
    const input = screen.getByRole("textbox", { name: "Verification code" });
    const verify = screen.getByRole("button", { name: "Verify and turn on" });
    await userEvent.type(input, "12345");
    expect(verify).toBeDisabled();
    await userEvent.type(input, "6{Enter}");
    expect(onVerify).toHaveBeenCalledExactlyOnceWith("123456");
    rerender(ui("Wrong code"));
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Wrong code");
  });

  it("kodlar listelenir, indirilir; kaydettim onayı olmadan bitirilemez", async () => {
    const created: Blob[] = [];
    const createObjectURL = vi.fn((blob: Blob) => { created.push(blob); return "blob:x"; });
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    const onDone = vi.fn();
    en(<RecoveryCodes codes={["aaaa-1111", "bbbb-2222"]} fileHeader="Acme" onDone={onDone} />);
    expect(within(screen.getByRole("list", { name: "Recovery codes" })).getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "Download (.txt)" }));
    expect(click).toHaveBeenCalledTimes(1);
    // jsdom Blob.text() sunmaz.
    const text = await new Promise((r) => {
      const reader = new FileReader();
      reader.onload = () => r(reader.result);
      reader.readAsText(created[0]!);
    });
    expect(text).toBe("Acme\n\naaaa-1111\nbbbb-2222\n");
    const done = screen.getByRole("button", { name: "Done" });
    expect(done).toBeDisabled();
    await userEvent.click(screen.getByRole("checkbox", { name: "I've saved these codes somewhere safe" }));
    await userEvent.click(done);
    expect(onDone).toHaveBeenCalledTimes(1);
    click.mockRestore();
    vi.unstubAllGlobals();
  });
});

describe("LanguageSelectorTrigger — görünen metin erişilebilir adın içindedir (WCAG 2.5.3)", () => {
  it("full varyantta ad ile kod arasında boşluk vardır", () => {
    render(<LanguageSelectorTrigger variant="full" label="English" code="EN" />);
    const button = screen.getByRole("button", { name: "English EN" });
    expect(button.textContent).toBe("English EN");
  });
});
