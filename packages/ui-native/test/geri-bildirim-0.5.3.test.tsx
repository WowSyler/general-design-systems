/**
 * 0.5.3 — bulgular (RN):
 *  D. Avatar `deriveInitials`: grafem/kod noktası (emoji, vekil çift bölünmez) + `toLocaleUpperCase(locale)`;
 *     Avatar dili DsLocaleProvider'dan alır.
 *  E. OfflineBanner `tone` (varsayılan warning; slim dahil). Banner başlıklı mesaj rengi foreground (AA).
 *  F. QuotaBadge `escalate={false}`.
 *  (G. useNativeTheme uyarısı: test/theme.test.tsx.)
 */
import * as React from "react";
import { screen } from "@testing-library/react";

import { Avatar, Banner, DsLocaleProvider, OfflineBanner } from "../src/index";
import { deriveInitials } from "../src/components/Avatar";
import { QuotaBadge } from "../src/components/QuotaBadge";
import { tr } from "../src/i18n/messages";
import { renderWithTheme } from "./utils";

describe("D · deriveInitials grafem + dil", () => {
  it("vekil çift / emoji bölünmez", () => {
    expect(deriveInitials("😀 Ali")).toBe("😀A");
    expect(deriveInitials("𝒜lice")).toBe("𝒜L");
    expect(deriveInitials("𝒜lice", 1)).toBe("𝒜");
    expect(deriveInitials("👍🏽 Kaya")).toBe("👍🏽K");
    expect(deriveInitials("🇹🇷 Ekip")).toBe("🇹🇷E");
  });

  it("locale: i → tr İ, en I; ı → I; locale'siz eski davranış (toUpperCase)", () => {
    expect(deriveInitials("ilker ışık", 2, "tr-TR")).toBe("İI");
    expect(deriveInitials("ilker ışık", 2, "en-US")).toBe("II");
    expect(deriveInitials("ilker ışık")).toBe("II");
    expect(deriveInitials("ilker", 3, "tr")).toBe("İLK");
  });

  it("Avatar dili DsLocaleProvider'dan alır (sağlayıcısız tr-TR)", () => {
    const r = renderWithTheme(<Avatar testID="av" name="ilker yıldız" />);
    expect(screen.getByTestId("av-fallback").textContent).toBe("İY");
    r.unmount();
    renderWithTheme(
      <DsLocaleProvider locale="en">
        <Avatar testID="av" name="ilker yıldız" />
      </DsLocaleProvider>,
    );
    expect(screen.getByTestId("av-fallback").textContent).toBe("IY");
  });
});

describe("E · OfflineBanner tone", () => {
  it("varsayılan warning (alert rolü); tone=neutral sakin şerit (alert değil), slim dahil", () => {
    const r1 = renderWithTheme(<OfflineBanner status="offline" />);
    expect(screen.getByRole("alert")).toBeTruthy();
    r1.unmount();
    const r2 = renderWithTheme(<OfflineBanner status="offline" tone="neutral" testID="ob" />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText(tr.offlineBanner.offlineMessage)).toBeTruthy();
    r2.unmount();
    renderWithTheme(<OfflineBanner tone="neutral" variant="slim" testID="ob" />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText(tr.offlineBanner.offlineMessage)).toBeTruthy();
  });

  it("neutral şerit, warning şeritten farklı zemin çizer", () => {
    const bg = (el: HTMLElement) => getComputedStyle(el).backgroundColor;
    const r1 = renderWithTheme(<OfflineBanner testID="ob" />);
    const warning = bg(screen.getByTestId("ob"));
    r1.unmount();
    renderWithTheme(<OfflineBanner testID="ob" tone="neutral" />);
    expect(bg(screen.getByTestId("ob"))).not.toBe(warning);
  });

  it("Banner: başlık varken mesaj da foreground (muted değil)", () => {
    renderWithTheme(<Banner tone="info" title="Başlık" message="Mesaj" />);
    const color = (t: string) => getComputedStyle(screen.getByText(t)).color;
    expect(color("Mesaj")).toBe(color("Başlık"));
  });
});

describe("F · QuotaBadge escalate", () => {
  it("escalate={false}: kullanım dolsa da verilen ton; okunan cümle 'Kota doldu' eki korunur", () => {
    const bg = () => getComputedStyle(screen.getByTestId("q")).backgroundColor;
    const r1 = renderWithTheme(<QuotaBadge testID="q" used={1} limit={5} />);
    const neutral = bg();
    r1.unmount();
    const r2 = renderWithTheme(<QuotaBadge testID="q" used={5} limit={5} />);
    const escalated = bg();
    expect(escalated).not.toBe(neutral);
    r2.unmount();
    renderWithTheme(<QuotaBadge testID="q" used={5} limit={5} escalate={false} />);
    expect(bg()).toBe(neutral);
    expect(screen.getByLabelText("5 hakkın 5 tanesi kullanıldı, Kota doldu")).toBeTruthy();
  });
});
