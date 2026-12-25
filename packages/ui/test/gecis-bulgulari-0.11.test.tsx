/**
 * 0.11.0 geçişinden gelen bulgular (docs/backlog-0.6.md, 2026-12-24/25): form içinde düğme türü, ilk odak ve
 * odağın geri verilmesi, dolu koda yapıştırma.
 */
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  Button,
  CookieConsentBanner,
  CookiePreferencesDialog,
  Dialog,
  DialogContent,
  DialogTitle,
  DsLocaleProvider,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  OtpVerification,
  ResendAction,
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogRoot,
  ResponsiveDialogTitle,
  TwoFactorSetup,
} from "../src";
import { tailwind4Centering } from "../src/lib/dialog-centering";
import { setViewport } from "./setup";

const wrap = (ui: React.ReactNode) => <DsLocaleProvider locale="en">{ui}</DsLocaleProvider>;
const en = (ui: React.ReactNode) => render(wrap(ui));

/** jsdom çıkış animasyonu oynatmaz; Presence kapanan içeriği yalnız animasyon adı değişince DOM'da tutar. */
function withExitAnimation() {
  const original = window.getComputedStyle.bind(window);
  return vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
    const style = original(el, pseudo);
    if (!(el as HTMLElement).dataset?.state) return style;
    return new Proxy(style, {
      get(target, key) {
        // Presence stil nesnesini saklar: durum her okumada yeniden bakılır.
        if (key === "animationName") return (el as HTMLElement).dataset.state === "closed" ? "exit" : "enter";
        const value = Reflect.get(target, key, target) as unknown;
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
  });
}

describe("form içindeki düğmeler formu göndermez", () => {
  it("ResendAction", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onResend = vi.fn();
    en(<form onSubmit={onSubmit}><ResendAction onResend={onResend} /></form>);
    await userEvent.click(screen.getByRole("button", { name: "Resend" }));
    expect(onResend).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("CookieConsentBanner", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    en(
      <form onSubmit={onSubmit}>
        <CookieConsentBanner onAccept={vi.fn()} onReject={vi.fn()} onManage={vi.fn()} onDismiss={vi.fn()} />
      </form>,
    );
    for (const button of screen.getAllByRole("button")) await userEvent.click(button);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("CookiePreferencesDialog: bütün düğmelerin türü açıkça yazılıdır", () => {
    en(<CookiePreferencesDialog defaultOpen categories={[{ id: "a", title: "A" }]} onSave={vi.fn()} showBulkActions />);
    const buttons = within(screen.getByRole("dialog")).getAllByRole("button");
    expect(buttons.length).toBeGreaterThanOrEqual(4);
    // Kapat (✕) Radix'indir ve türünü kendisi yazar.
    expect(buttons.filter((b) => b.getAttribute("type") !== "button")).toEqual([]);
  });
});

describe("ResponsiveDialog ilk odak", () => {
  const Fixture = ({ onOpenAutoFocus }: { onOpenAutoFocus?: (e: Event) => void }) => {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>Open</button>
        <ResponsiveDialogRoot open={open} onOpenChange={setOpen}>
          <ResponsiveDialogContent onOpenAutoFocus={onOpenAutoFocus}>
            <ResponsiveDialogTitle>Title</ResponsiveDialogTitle>
            <input aria-label="Name" />
            <button type="button" onClick={() => setOpen(false)}>Done</button>
          </ResponsiveDialogContent>
        </ResponsiveDialogRoot>
      </>
    );
  };
  const opener = () => screen.getByText("Open");

  it("mobil çekmecede odak içeri girer; klavye açılmasın diye alana değil kaba", async () => {
    setViewport(390);
    en(<Fixture />);
    await userEvent.click(opener());
    const dialog = screen.getByRole("dialog");
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    expect(dialog).toHaveFocus();
  });

  it("mobil çekmecede hazır ResponsiveDialog da aynı", async () => {
    setViewport(390);
    en(<ResponsiveDialog trigger={<Button>Go</Button>} title="T"><button type="button">Inside</button></ResponsiveDialog>);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByRole("dialog")).toHaveFocus());
  });

  it.each([390, 1280])("onOpenAutoFocus odağı kendisi yönetirse dokunulmaz (%ipx)", async (width) => {
    setViewport(width);
    en(
      <Fixture
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          screen.getByRole("button", { name: "Done" }).focus();
        }}
      />,
    );
    await userEvent.click(opener());
    await waitFor(() => expect(screen.getByRole("button", { name: "Done" })).toHaveFocus());
  });

  it.each([390, 1280])("kapanış animasyonu bitmeden yeniden açılınca odak yine içeridedir (%ipx)", async (width) => {
    setViewport(width);
    const spy = withExitAnimation();
    try {
      const onOpenAutoFocus = vi.fn();
      en(<Fixture onOpenAutoFocus={onOpenAutoFocus} />);
      await userEvent.click(opener());
      const dialog = screen.getByRole("dialog");
      await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
      fireEvent.click(screen.getByText("Done"));
      expect(dialog).toHaveAttribute("data-state", "closed");
      expect(dialog).toBeInTheDocument();
      act(() => opener().focus());
      fireEvent.click(opener());
      expect(screen.getByRole("dialog")).toBe(dialog);
      await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
      // Açan öğeyi hatırlayan tüketici (useReturnFocus) ikinci açılışı da görür.
      expect(onOpenAutoFocus).toHaveBeenCalledTimes(2);
    } finally {
      spy.mockRestore();
    }
  });
});

describe("CookieConsentBanner odağı geri verir", () => {
  function Fixture({ unmount = false }: { unmount?: boolean }) {
    const [open, setOpen] = React.useState(false);
    const banner = (
      <CookieConsentBanner open={open} autoFocus onAccept={() => setOpen(false)} onReject={vi.fn()} onDismiss={() => setOpen(false)} />
    );
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>Cookie settings</button>
        <input aria-label="Elsewhere" />
        {unmount && !open ? null : banner}
      </>
    );
  }
  const opener = () => screen.getByRole("button", { name: "Cookie settings" });

  it.each([false, true])("kapanınca açan öğeye döner (ağaçtan kaldırılarak: %s)", async (unmount) => {
    en(<Fixture unmount={unmount} />);
    await userEvent.click(opener());
    expect(screen.getByRole("dialog")).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Accept" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(opener()).toHaveFocus();
    await userEvent.click(opener());
    await userEvent.keyboard("{Escape}");
    expect(opener()).toHaveFocus();
  });

  it("kullanıcı odağı sayfaya taşıdıysa geri çekmez", async () => {
    const ui = (open: boolean) =>
      wrap(
        <>
          <button type="button">Cookie settings</button>
          <input aria-label="Elsewhere" />
          <CookieConsentBanner open={open} autoFocus onAccept={vi.fn()} onReject={vi.fn()} />
        </>,
      );
    const { rerender } = render(ui(false));
    act(() => opener().focus());
    rerender(ui(true));
    expect(screen.getByRole("dialog")).toHaveFocus();
    await userEvent.click(screen.getByRole("textbox", { name: "Elsewhere" }));
    rerender(ui(false));
    expect(screen.getByRole("textbox", { name: "Elsewhere" })).toHaveFocus();
  });

  it("onManage tercih penceresini açınca odak pencerede kalır", async () => {
    function Flow() {
      const [managing, setManaging] = React.useState(false);
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Cookie settings</button>
          {open && !managing ? (
            <CookieConsentBanner autoFocus onAccept={vi.fn()} onReject={vi.fn()} onManage={() => setManaging(true)} />
          ) : null}
          <CookiePreferencesDialog open={managing} onOpenChange={setManaging} categories={[{ id: "a", title: "A" }]} onSave={vi.fn()} />
        </>
      );
    }
    en(<Flow />);
    await userEvent.click(opener());
    await userEvent.click(screen.getByRole("button", { name: "Manage preferences" }));
    const dialog = screen.getByRole("dialog", { name: "Manage cookie preferences" });
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
  });
});

describe("TwoFactorSetup kod alanı", () => {
  const base = { otpauthUri: "otpauth://totp/A?secret=JBSWY3DP", secret: "JBSWY3DP" };
  const field = () => screen.getByRole("textbox", { name: "Verification code" });

  it("doğrulama sürerken odak alanda kalır, değer değişmez", async () => {
    let finish!: () => void;
    const onVerify = vi.fn(() => new Promise<void>((r) => { finish = r; }));
    en(<TwoFactorSetup {...base} onVerify={onVerify} />);
    await userEvent.type(field(), "123456{Enter}");
    expect(screen.getByRole("button", { name: "Verifying…" })).toBeInTheDocument();
    expect(field()).toBeEnabled();
    expect(field()).toHaveFocus();
    expect(field()).toHaveAttribute("readonly");
    fireEvent.paste(field(), { clipboardData: { getData: () => "999999" } });
    await userEvent.keyboard("{Backspace}{Enter}");
    expect(field()).toHaveValue("123456");
    expect(onVerify).toHaveBeenCalledTimes(1);
    await act(async () => finish());
    expect(field()).toHaveFocus();
    expect(field()).not.toHaveAttribute("readonly");
  });

  it.each([["654321"], ["654 321"], [" 654-321\n"]])("dolu alana yapıştırılan tam kod (%j) eskisinin yerine geçer", async (text) => {
    const onValueChange = vi.fn();
    en(<TwoFactorSetup {...base} defaultValue="123456" onValueChange={onValueChange} onVerify={vi.fn()} />);
    await userEvent.click(field());
    await userEvent.paste(text);
    expect(field()).toHaveValue("654321");
    expect(onValueChange).toHaveBeenLastCalledWith("654321");
  });

  it("eksik kod yapıştırma alanın kendi davranışında kalır", async () => {
    en(<TwoFactorSetup {...base} defaultValue="12" onVerify={vi.fn()} />);
    await userEvent.click(field());
    await userEvent.paste("34");
    expect(field()).toHaveValue("1234");
  });
});

describe("InputOTP tam kod yapıştırma", () => {
  type OtpProps = React.ComponentProps<typeof InputOTP>;
  const slots = <InputOTPGroup>{[0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot key={i} index={i} />)}</InputOTPGroup>;
  const Otp = (props: Partial<OtpProps>) => (
    <InputOTP {...({ maxLength: 6, "aria-label": "Code", children: slots, ...props } as OtpProps)} />
  );
  const field = () => screen.getByRole("textbox");
  async function fillAndPaste(text: string) {
    await userEvent.type(field(), "123456");
    await userEvent.click(field());
    await userEvent.paste(text);
  }

  it.each(["987654", "987 654", "987-654"])("dolu, kontrolsüz alanda %j kodun tamamını değiştirir", async (text) => {
    const onComplete = vi.fn();
    const onPaste = vi.fn();
    en(<Otp onComplete={onComplete} onPaste={onPaste} />);
    await fillAndPaste(text);
    expect(field()).toHaveValue("987654");
    expect(onComplete.mock.calls).toEqual([["123456"], ["987654"]]);
    expect(onPaste).toHaveBeenCalledTimes(1);
  });

  it("OtpVerification: dolu alana yapıştırılan kod doğrulanır", async () => {
    const onVerify = vi.fn();
    en(<OtpVerification destination="ada@example.com" onVerify={onVerify} />);
    await fillAndPaste("987654");
    expect(field()).toHaveValue("987654");
    await userEvent.click(screen.getByRole("button", { name: /verify/i }));
    expect(onVerify).toHaveBeenCalledWith("987654");
  });

  it("pattern'e uymayan kod reddedilir, eski değer kalır", async () => {
    en(<Otp pattern={"^\\d+$"} />);
    await fillAndPaste("98a654");
    expect(field()).toHaveValue("123456");
  });

  it("pasteTransformer verilirse metni o hazırlar", async () => {
    en(<Otp pasteTransformer={(text) => text.replace("G:", "")} />);
    await fillAndPaste("G:987654");
    expect(field()).toHaveValue("987654");
  });

  it("onPasteCapture'da preventDefault çağıran uygulamaya karışmaz", async () => {
    en(<Otp onPasteCapture={(event) => event.preventDefault()} />);
    await fillAndPaste("987654");
    expect(field()).toHaveValue("123456");
  });

  it("salt okunur alan değişmez", () => {
    en(<Otp value="123456" onChange={vi.fn()} readOnly />);
    expect(fireEvent.paste(field(), { clipboardData: { getData: () => "987654" } })).toBe(false);
    expect(field()).toHaveValue("123456");
  });
});

describe("Dialog ve AlertDialog Tailwind 4'te de ortada açılır", () => {
  // Konumun kendisi gerçek tarayıcıda, Tailwind 4 derlemesiyle ölçülür: scripts/smoke-consumer.mjs --only v4.
  it.each([
    ["alertdialog", <AlertDialog open><AlertDialogContent aria-describedby={undefined} className="max-w-sm"><AlertDialogTitle>T</AlertDialogTitle></AlertDialogContent></AlertDialog>],
    ["dialog", <Dialog open><DialogContent aria-describedby={undefined} className="max-w-sm"><DialogTitle>T</DialogTitle></DialogContent></Dialog>],
  ])("%s: ortalama transform'a taşınır; className yine sondadır", (role, ui) => {
    en(ui);
    const classes = screen.getByRole(role).className.split(" ");
    expect(classes).toEqual(expect.arrayContaining(["translate-x-[-50%]", "translate-y-[-50%]", ...tailwind4Centering.split(" ")]));
    expect(classes.at(-1)).toBe("max-w-sm");
    expect(classes).not.toContain("max-w-lg");
  });
});
