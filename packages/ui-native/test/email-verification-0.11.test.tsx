/** 0.11.0 — native EmailVerificationBanner (web ile aynı davranış). */
import * as React from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DsLocaleProvider, EmailVerificationBanner, TextButton } from "../src";
import { renderWithTheme } from "./utils";

const en = (ui: React.ReactElement) => renderWithTheme(<DsLocaleProvider locale="en">{ui}</DsLocaleProvider>);
const tick = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

afterEach(() => {
  vi.useRealTimers();
});

describe("EmailVerificationBanner", () => {
  it("gönderir, geri sayar, süre dolunca yeniden açılır", async () => {
    vi.useFakeTimers();
    const onResend = vi.fn(async () => undefined);
    en(<EmailVerificationBanner testID="verify" email="ada@example.com" onResend={onResend} cooldownSeconds={2} />);
    expect(screen.getByTestId("verify").textContent).toContain("Click the link we sent to ada@example.com.");
    fireEvent.click(screen.getByRole("button", { name: "Resend" }));
    await tick(0);
    expect(screen.getByText("Sent. Check your inbox.")).toBeTruthy();
    const waiting = screen.getByRole("button", { name: "Resend (0:02)" });
    expect(waiting.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(waiting);
    expect(onResend).toHaveBeenCalledTimes(1);
    await tick(2000);
    expect(screen.getByRole("button", { name: "Resend" }).getAttribute("aria-disabled")).not.toBe("true");
  });

  it("hata ve retryAfter; reddedilen Promise genel hata gösterir", async () => {
    vi.useFakeTimers();
    const onResend = vi
      .fn()
      .mockResolvedValueOnce({ error: "Too many requests", retryAfter: 30 })
      .mockRejectedValueOnce(new Error("ağ"));
    en(<EmailVerificationBanner onResend={onResend} />);
    fireEvent.click(screen.getByRole("button", { name: "Resend" }));
    await tick(0);
    expect(screen.getByText("Too many requests")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Resend (0:30)" })).toBeTruthy();
    await tick(30_000);
    fireEvent.click(screen.getByRole("button", { name: "Resend" }));
    await tick(0);
    expect(screen.getByText("Couldn't send. Try again in a moment.")).toBeTruthy();
  });

  it("onResend yoksa yalnız action çizilir", () => {
    const onPress = vi.fn();
    en(<EmailVerificationBanner title="Verify" message="Check your inbox" action={<TextButton title="Open" onPress={onPress} />} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("etiketler prop'tan verilir; title={null} başlığı kaldırır (0.12)", async () => {
    vi.useFakeTimers();
    let reject!: () => void;
    const onResend = vi
      .fn()
      .mockImplementationOnce(() => new Promise((_, r) => { reject = () => r(new Error("ağ")); }))
      .mockResolvedValueOnce(undefined);
    en(
      <EmailVerificationBanner
        testID="verify"
        title={null}
        message="Confirm your address"
        cooldownLabel={(time) => `Wait ${time}`}
        pendingLabel="Working"
        errorMessage="Could not send"
        onResend={onResend}
      />,
    );
    expect(screen.queryByText("Verify your email")).toBeNull();
    expect(screen.getByTestId("verify").textContent).toContain("Confirm your address");
    fireEvent.click(screen.getByRole("button", { name: "Resend" }));
    expect(screen.getByRole("button", { name: "Working" })).toBeTruthy();
    await act(async () => reject());
    expect(screen.getByText("Could not send")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Resend" }));
    await tick(0);
    expect(screen.getByRole("button", { name: "Wait 1:00" })).toBeTruthy();
  });
});
