/**
 * 0.5.3 — contents-automation geri bildirimi + bulgular (web). Ayrıntı: docs/geri-bildirim-contents-automation.md.
 *
 *  D. Avatar yedeği baş harfleri: grafem (emoji / vekil çift bölünmez) + etkin dilde büyük harf.
 *  F. QuotaBadge `escalate={false}`.
 *  Liste: Progress aria-valuenow, CommandList adı, BarChart özeti/biçimi, ChatBubble konuşan adı,
 *  SocialAuthButtons metni, PlanCard `included:false`, IntegrationCard dekoratif nokta, Slider
 *  aria-labelledby/aria-valuetext, BulkActionBar Escape, Form useFormState, NumberField/Meter/LoadMore dili,
 *  Alert duyuru bandı adı, Sidebar tr sözlüğü.
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { initialsFromWords, leadingGraphemes } from "@/lib/initials";
import { DsLocaleProvider } from "@/lib/i18n-core";
import { en } from "@/lib/messages";
import { Alert } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Command, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, useForm, useFormState } from "@/components/ui/form";
import { sidebarMessages } from "@/lib/dict/sidebar";
import { BarChart } from "@/components/data/bar-chart";
import { Meter } from "@/components/data/meter";
import { ChatBubble } from "@/components/composite/chat-bubble";
import { SocialAuthButtons } from "@/components/composite/social-auth-buttons";
import { PlanCard } from "@/components/composite/plan-card";
import { IntegrationCard } from "@/components/composite/integration-card";
import { BulkActionBar } from "@/components/composite/bulk-action-bar";
import { QuotaBadge } from "@/components/composite/quota-badge";
import { LoadMore } from "@/components/composite/load-more";
import { NumberField } from "@/components/ui-extras/number-field";
import { MemberRoleRow } from "@/components/composite/member-role-row";

describe("D — baş harfler (grafem + dil)", () => {
  it("vekil çift ve emoji bölünmez", () => {
    expect(leadingGraphemes("😀 Ali")).toBe("😀");
    expect(leadingGraphemes("𝒜lice")).toBe("𝒜");
    expect(leadingGraphemes("👍🏽ok")).toBe("👍🏽");
    expect(leadingGraphemes("🇹🇷 Türkiye")).toBe("🇹🇷");
    expect(initialsFromWords("😀 Ali", "en")).toBe("😀A");
    expect(initialsFromWords("𝒜lice 𝒵eta", "en")).toBe("𝒜𝒵");
  });

  it("büyük harf etkin dilde: i → tr İ, en I; ı → I", () => {
    expect(initialsFromWords("ilker ışık", "tr-TR")).toBe("İI");
    expect(initialsFromWords("ilker ışık", "en-US")).toBe("II");
    expect(initialsFromWords("   ", "tr-TR")).toBe("");
  });

  it("MemberRoleRow yedeği DsLocaleProvider dilini izler", () => {
    const { rerender } = render(<MemberRoleRow name="ilker yıldız" email="i@x.co" />);
    expect(screen.getByText("İY")).toBeTruthy();
    rerender(
      <DsLocaleProvider locale="en">
        <MemberRoleRow name="ilker yıldız" email="i@x.co" />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("IY")).toBeTruthy();
  });
});

describe("F — QuotaBadge escalate", () => {
  it("varsayılan kullanıma göre yükselir; escalate={false} verilen tonu korur, seviye ve 'doldu' kalır", () => {
    const { container, rerender } = render(<QuotaBadge used={5} limit={5} />);
    const el = () => container.querySelector("[data-tone]")!;
    expect(el().getAttribute("data-tone")).toBe("destructive");
    rerender(<QuotaBadge used={5} limit={5} escalate={false} tone="neutral" />);
    expect(el().getAttribute("data-tone")).toBe("neutral");
    expect(el().getAttribute("data-level")).toBe("over");
    rerender(<QuotaBadge used={4.5} limit={5} escalate={false} tone="info" />);
    expect(el().getAttribute("data-tone")).toBe("info");
  });
});

describe("contents-automation listesi — 0.5.3 düzeltmeleri", () => {
  it("Progress değeri role taşır (aria-valuenow)", () => {
    render(<Progress value={40} />);
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("40");
  });

  it("CommandList varsayılan adı sözlükten (cmdk 'Suggestions' sızmaz); label ezer", () => {
    const { rerender } = render(
      <Command>
        <CommandInput />
        <CommandList>
          <CommandItem>a</CommandItem>
        </CommandList>
      </Command>,
    );
    expect(screen.getByRole("listbox").getAttribute("aria-label")).toBe("Öneriler");
    rerender(
      <Command>
        <CommandInput />
        <CommandList label="Saat dilimleri">
          <CommandItem>a</CommandItem>
        </CommandList>
      </Command>,
    );
    expect(screen.getByRole("listbox").getAttribute("aria-label")).toBe("Saat dilimleri");
  });

  it("BarChart özeti sözlükten ve değerler dilde biçimli; formatValue ezer", () => {
    const data = [{ label: "Pzt", value: 12.5 }];
    const { rerender } = render(<BarChart data={data} showValues />);
    expect(screen.getByRole("figure").getAttribute("aria-label")).toBe("Çubuk grafik: Pzt 12,5");
    rerender(
      <DsLocaleProvider locale="en">
        <BarChart data={data} showValues formatValue={(v) => `${v} h`} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("figure").getAttribute("aria-label")).toBe("Bar chart: Pzt 12.5 h");
    expect(screen.getByText("12.5 h")).toBeTruthy();
  });

  it("ChatBubble konuşan adı sözlükten; speakerLabel ezer, null gizler", () => {
    const { container, rerender } = render(<ChatBubble role="user">Merhaba</ChatBubble>);
    expect(container.querySelector(".sr-only")?.textContent).toBe("Kullanıcı:");
    rerender(
      <DsLocaleProvider locale="en">
        <ChatBubble role="assistant">Hi</ChatBubble>
      </DsLocaleProvider>,
    );
    expect(container.querySelector(".sr-only")?.textContent).toBe("Assistant:");
    rerender(<ChatBubble role="assistant" speakerLabel={null}>Hi</ChatBubble>);
    expect(container.querySelector(".sr-only")).toBeNull();
  });

  it("SocialAuthButtons metni sözlükten; labels ezer", () => {
    const { rerender } = render(<SocialAuthButtons providers={["google", "apple"]} />);
    expect(screen.getByRole("button", { name: "Google ile devam et" })).toBeTruthy();
    rerender(
      <DsLocaleProvider locale="en">
        <SocialAuthButtons providers={["google", "apple"]} labels={{ apple: "Sign in with Apple" }} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign in with Apple" })).toBeTruthy();
  });

  it("PlanCard features: included:false onay işareti almaz, 'Dahil değil' okunur; düz ReactNode aynen", () => {
    const { container } = render(
      <PlanCard
        name="Ücretsiz"
        price="₺0"
        features={["3 proje", { label: "Özel alan adı", included: false }, { label: "Destek" }, <b key="b">Kalın</b>]}
      />,
    );
    const items = container.querySelectorAll("li");
    expect(items).toHaveLength(4);
    expect(items[1]!.getAttribute("data-included")).toBe("false");
    expect(items[1]!.textContent).toContain("Özel alan adı (Dahil değil)");
    expect(items[0]!.getAttribute("data-included")).toBeNull();
    expect(items[2]!.getAttribute("data-included")).toBeNull();
    expect(items[3]!.querySelector("b")?.textContent).toBe("Kalın");
  });

  it("IntegrationCard durum noktası dekoratif (canlı bölge yok)", () => {
    const { container } = render(<IntegrationCard name="Slack" connected />);
    const status = container.querySelector("[role='status']");
    expect(status?.getAttribute("aria-hidden")).toBe("true");
  });

  it("Slider: yalnız aria-labelledby → tutamaç da adlanır; getAriaValueText", () => {
    render(
      <>
        <span id="vol">Ses</span>
        <Slider aria-labelledby="vol" defaultValue={[30]} getAriaValueText={(v) => `%${v}`} />
      </>,
    );
    const thumb = screen.getByRole("slider");
    expect(thumb.getAttribute("aria-labelledby")).toBe("vol");
    expect(thumb.getAttribute("aria-label")).toBeNull();
    expect(thumb.getAttribute("aria-valuetext")).toBe("%30");
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(thumb.getAttribute("aria-valuetext")).toBe("%31");
  });

  it("BulkActionBar: diyalog Escape ile kapanırken seçim silinmez; tek başına Escape siler", () => {
    const onClear = vi.fn();
    const { rerender } = render(
      <>
        <BulkActionBar count={2} onClearSelection={onClear} />
        <Dialog open>
          <DialogContent>
            <DialogTitle>Onay</DialogTitle>
          </DialogContent>
        </Dialog>
      </>,
    );
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(onClear).not.toHaveBeenCalled();
    rerender(<BulkActionBar count={2} onClearSelection={onClear} />);
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("Form: useFormState dışa aktarılır; setError sonrası FormMessage görünür", async () => {
    let setErr: (() => void) | undefined;
    function F() {
      const form = useForm<{ email: string }>({ defaultValues: { email: "" } });
      const state = useFormState({ control: form.control });
      setErr = () => form.setError("email", { message: "Kayıtlı e-posta" });
      return (
        <Form {...form}>
          <span data-testid="errors">{Object.keys(state.errors).length}</span>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-posta</FormLabel>
                <FormControl>
                  <input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </Form>
      );
    }
    render(<F />);
    await act(async () => setErr!());
    expect(screen.getByText("Kayıtlı e-posta")).toBeTruthy();
    expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true");
  });

  it("NumberField / Meter / LoadMore varsayılan dili sağlayıcıdan (sağlayıcısız tr-TR)", () => {
    const { rerender } = render(<NumberField defaultValue={1234.5} precision={1} aria-label="n" />);
    expect((screen.getByRole("spinbutton", { name: "n" }) as HTMLInputElement).value).toBe("1.234,5");
    rerender(
      <DsLocaleProvider locale="en">
        <NumberField defaultValue={1234.5} precision={1} aria-label="n" />
        <Meter variant="card" value={1234.5} max={2000} label="Depolama" />
        <LoadMore loaded={1200} total={5000} hasMore />
      </DsLocaleProvider>,
    );
    expect((screen.getByRole("spinbutton", { name: "n" }) as HTMLInputElement).value).toBe("1,234.5");
    expect(document.body.textContent).toContain("1,234.5");
    expect(document.body.textContent).toContain("1,200");
    expect(document.body.textContent).toContain("5,000");
  });

  it("Alert duyuru bandının bölge adı sözlükten", () => {
    const { rerender } = render(<Alert appearance="banner" description="Yeni sürüm" />);
    expect(screen.getByRole("region").getAttribute("aria-label")).toBe("Duyuru");
    rerender(
      <DsLocaleProvider locale="en">
        <Alert appearance="banner" description="New release" />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("region").getAttribute("aria-label")).toBe("Announcement");
  });

  it("Sidebar tr sözlüğü Türkçe (mobil çekmece başlığı/açıklaması)", () => {
    expect(sidebarMessages.tr.mobileTitle).toBe("Kenar çubuğu");
    expect(sidebarMessages.tr.mobileDescription).not.toMatch(/sidebar/i);
    expect(en.sidebar.mobileTitle).toBe("Sidebar");
  });
});
