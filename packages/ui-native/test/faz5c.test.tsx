/**
 * Faz 5c (RN) — AI sonuç kalıpları, monetizasyon kiti, sync/offline.
 */
import * as React from "react";
import { act, fireEvent, screen } from "@testing-library/react";

import { AiBadge } from "../src/components/AiBadge";
import { OfflineBanner, type NetworkStatus } from "../src/components/Banner";
import { ConfidenceHint, confidenceLevel } from "../src/components/ConfidenceHint";
import { HapticsProvider } from "../src/components/Haptics";
import { InsightCard } from "../src/components/InsightCard";
import { LockedOverlay } from "../src/components/LockedOverlay";
import { Paywall, PlanOptionGroup } from "../src/components/Paywall";
import { QueueStatus, queueCounts } from "../src/components/QueueStatus";
import { QuotaBadge, quotaLevel } from "../src/components/QuotaBadge";
import { SyncBadge } from "../src/components/SyncBadge";
import { Text } from "../src/components/Text";
import { TrialBanner, trialTone } from "../src/components/TrialBanner";
import { DsLocaleProvider } from "../src/i18n/DsLocaleProvider";
import { renderWithTheme } from "./utils";

describe("AiBadge (RN)", () => {
  it("erişilebilir ad sözlükten; özel etiket", () => {
    renderWithTheme(<AiBadge variant="solid" size="md" />);
    expect(screen.getByRole("img", { name: "Yapay zekâ ile oluşturuldu" })).toHaveTextContent("AI");
  });
});

describe("ConfidenceHint (RN)", () => {
  it("seviye eşikleri", () => {
    expect(confidenceLevel(0.9)).toBe("high");
    expect(confidenceLevel(0.6)).toBe("medium");
    expect(confidenceLevel(0.3)).toBe("low");
  });

  it("low: açıklama + yüzde + Doğrula; high: ipucu yok; verified", () => {
    const onVerify = vi.fn();
    const { rerender } = renderWithTheme(
      <ConfidenceHint confidence={0.4} onVerify={onVerify} testID="hint">
        <Text>Tutar</Text>
      </ConfidenceHint>,
    );
    expect(screen.getByText("Düşük güven — lütfen doğrulayın (Güven %40)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Doğrula" }));
    expect(onVerify).toHaveBeenCalledTimes(1);

    rerender(
      <ConfidenceHint confidence={0.95}>
        <Text>Tutar</Text>
      </ConfidenceHint>,
    );
    expect(screen.queryByText(/güven/i)).not.toBeInTheDocument();

    rerender(
      <ConfidenceHint level="medium" verified onVerify={onVerify}>
        <Text>Tutar</Text>
      </ConfidenceHint>,
    );
    expect(screen.getByText("Doğrulandı")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Doğrula" })).not.toBeInTheDocument();
  });
});

describe("InsightCard (RN)", () => {
  it("karar, güven, risk, gerekçeler, aksiyonlar", () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();
    renderWithTheme(
      <InsightCard
        title="Cilt analizi"
        summary="Nem seviyesi düşük."
        verdict={{ label: "Bilinçli değişiklik", tone: "info" }}
        confidence={0.72}
        riskScore={80}
        reasons={["T bölgesinde kuruluk"]}
        onAccept={onAccept}
        onReject={onReject}
      />,
    );
    expect(screen.getByLabelText("Bilinçli değişiklik")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.getByText("80/100 · Yüksek")).toBeInTheDocument();
    expect(screen.getByText("T bölgesinde kuruluk")).toBeInTheDocument();
    expect(screen.getByText(/AI ile oluşturuldu/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kabul et" }));
    fireEvent.click(screen.getByRole("button", { name: "Reddet" }));
    expect(onAccept).toHaveBeenCalled();
    expect(onReject).toHaveBeenCalled();
  });

  it("loading iskelet; streaming aksiyonları pasifleştirir", () => {
    const onAccept = vi.fn();
    const { rerender } = renderWithTheme(<InsightCard loading verdict={{ label: "Hata" }} disclosure={false} />);
    expect(screen.getByLabelText("Analiz hazırlanıyor")).toBeInTheDocument();
    expect(screen.queryByText("Hata")).not.toBeInTheDocument();
    rerender(<InsightCard streaming summary="Fark" onAccept={onAccept} />);
    expect(screen.getByText("Analiz oluşturuluyor…")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kabul et" }));
    expect(onAccept).not.toHaveBeenCalled();
  });
});

const plans = [
  { value: "monthly", name: "Aylık", price: "₺149,99", period: "/ay" },
  { value: "weekly", name: "Haftalık", price: "₺49,99", disabled: true },
  { value: "yearly", name: "Yıllık", price: "₺999,99", period: "/yıl", badge: "%45 tasarruf" },
];

describe("PlanOptionGroup / Paywall (RN)", () => {
  it("dokunmayla seçim, haptik, devre dışı seçilemez; kontrollü mod", () => {
    const selection = vi.fn();
    const onValueChange = vi.fn();
    const { rerender } = renderWithTheme(
      <HapticsProvider adapter={{ selection }}>
        <PlanOptionGroup options={plans} defaultValue="monthly" onValueChange={onValueChange} />
      </HapticsProvider>,
    );
    expect(screen.getByRole("radiogroup", { name: "Plan seçenekleri" })).toBeInTheDocument();
    const yearly = screen.getByRole("radio", { name: /Yıllık/ });
    fireEvent.click(yearly);
    expect(yearly).toHaveAttribute("aria-checked", "true");
    expect(onValueChange).toHaveBeenCalledWith("yearly");
    expect(selection).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("radio", { name: /Haftalık/ }));
    expect(onValueChange).toHaveBeenCalledTimes(1);

    rerender(
      <HapticsProvider adapter={{ selection }}>
        <PlanOptionGroup options={plans} value="monthly" onValueChange={onValueChange} />
      </HapticsProvider>,
    );
    fireEvent.click(screen.getByRole("radio", { name: /Yıllık/ }));
    expect(screen.getByRole("radio", { name: /Aylık/ })).toHaveAttribute("aria-checked", "true");
  });

  it("Paywall: özellikler, CTA seçili planla, geri yükle, kapat", () => {
    const onSubscribe = vi.fn();
    const onRestore = vi.fn();
    const onClose = vi.fn();
    renderWithTheme(
      <Paywall
        fill
        title="NovaDermIQ Pro"
        description="Sınırsız analiz"
        features={["Haftalık rapor", "Ürün önerileri"]}
        plans={plans}
        onSubscribe={onSubscribe}
        trialNote="7 gün ücretsiz"
        onRestore={onRestore}
        onClose={onClose}
      />,
    );
    expect(screen.getByRole("list", { name: "Plana dahil olanlar" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /Yıllık/ }));
    fireEvent.click(screen.getByRole("button", { name: "Devam et" }));
    expect(onSubscribe).toHaveBeenCalledWith("yearly");
    fireEvent.click(screen.getByRole("button", { name: "Satın alımları geri yükle" }));
    fireEvent.click(screen.getByRole("button", { name: "Kapat" }));
    expect(onRestore).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
    expect(screen.getByText("7 gün ücretsiz")).toBeInTheDocument();
  });
});

describe("TrialBanner (RN)", () => {
  it("ton yükselmesi ve metinler; CTA", () => {
    expect(trialTone(5)).toBe("info");
    expect(trialTone(3)).toBe("warning");
    expect(trialTone(1)).toBe("destructive");
    const onCtaPress = vi.fn();
    const { rerender } = renderWithTheme(<TrialBanner daysLeft={5} onCtaPress={onCtaPress} />);
    expect(screen.getByText("Deneme sürenizin bitmesine 5 gün kaldı")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Planı yükselt" }));
    expect(onCtaPress).toHaveBeenCalled();
    rerender(<TrialBanner daysLeft={0} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Deneme süreniz sona erdi");
  });
});

describe("QuotaBadge (RN) eşikleri", () => {
  it("80/100 ok, 81 warning, 100 over; erişilebilir cümle", () => {
    expect(quotaLevel(80, 100)).toBe("ok");
    expect(quotaLevel(81, 100)).toBe("warning");
    expect(quotaLevel(100, 100)).toBe("over");
    const { rerender } = renderWithTheme(<QuotaBadge used={3} limit={5} />);
    expect(screen.getByLabelText("5 hakkın 3 tanesi kullanıldı")).toHaveTextContent("3/5");
    rerender(<QuotaBadge used={5} limit={5} label="AI" />);
    expect(screen.getByLabelText("AI: 5 hakkın 5 tanesi kullanıldı, Kota doldu")).toHaveTextContent("AI 5/5");
  });
});

describe("LockedOverlay (RN)", () => {
  it("kilitliyken içerik aria-hidden; CTA erişilebilir", () => {
    const onUnlock = vi.fn();
    const { rerender } = renderWithTheme(
      <LockedOverlay testID="lock" title="Pro rapor" onUnlock={onUnlock}>
        <Text>Gizli içerik</Text>
      </LockedOverlay>,
    );
    const content = screen.getByTestId("lock-content");
    expect(content).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Pro rapor")).toBeInTheDocument();
    const cta = screen.getByRole("button", { name: "Kilidi aç" });
    expect(content.contains(cta)).toBe(false);
    fireEvent.click(cta);
    expect(onUnlock).toHaveBeenCalled();
    rerender(
      <LockedOverlay testID="lock" locked={false} onUnlock={onUnlock}>
        <Text>Gizli içerik</Text>
      </LockedOverlay>,
    );
    expect(screen.getByTestId("lock-content")).not.toHaveAttribute("aria-hidden");
    expect(screen.queryByRole("button", { name: "Kilidi aç" })).not.toBeInTheDocument();
  });
});

describe("OfflineBanner (RN)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("eski API: status yokken visible ile aynı uyarı şeridi", () => {
    const { rerender } = renderWithTheme(<OfflineBanner />);
    expect(screen.getByRole("alert")).toHaveTextContent("Çevrimdışısınız");
    rerender(<OfflineBanner visible={false} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("offline → reconnecting → online: geri bildirim süre sonunda gizlenir", () => {
    const onHide = vi.fn();
    const ui = (status: NetworkStatus) => <OfflineBanner status={status} onHide={onHide} autoHideDelay={2000} />;
    const { rerender } = renderWithTheme(ui("online"));
    expect(screen.queryByText("Tekrar çevrimiçisiniz")).not.toBeInTheDocument();
    rerender(ui("offline"));
    expect(screen.getByText("Çevrimdışısınız")).toBeInTheDocument();
    rerender(ui("reconnecting"));
    expect(screen.getByText("Yeniden bağlanılıyor…")).toBeInTheDocument();
    rerender(ui("online"));
    expect(screen.getByText("Tekrar çevrimiçisiniz")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1999));
    expect(screen.getByText("Tekrar çevrimiçisiniz")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByText("Tekrar çevrimiçisiniz")).not.toBeInTheDocument();
    expect(onHide).toHaveBeenCalledTimes(1);
  });

  it("Tekrar dene ve en sözlüğü", () => {
    const onRetry = vi.fn();
    renderWithTheme(
      <DsLocaleProvider locale="en">
        <OfflineBanner status="offline" onRetry={onRetry} />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("You're offline")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe("SyncBadge (RN)", () => {
  it("durumlar ve hata durumunda tekrar dene", () => {
    const onRetry = vi.fn();
    const { rerender } = renderWithTheme(<SyncBadge status="synced" onRetry={onRetry} />);
    expect(screen.getByLabelText("Eşitlendi")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(<SyncBadge status="pending" pendingCount={2} />);
    expect(screen.getByLabelText("2 değişiklik bekliyor")).toBeInTheDocument();
    rerender(<SyncBadge status="syncing" />);
    expect(screen.getByLabelText("Eşitleniyor…")).toBeInTheDocument();
    rerender(<SyncBadge status="error" onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Tekrar dene" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("QueueStatus (RN)", () => {
  it("özet sayılar, öğe aksiyonları, tümünü tekrar dene; boş durum", () => {
    const items = [
      { id: "a", label: "Fiş 1", status: "pending" as const },
      { id: "b", label: "Fiş 2", status: "error" as const, error: "Zaman aşımı" },
      { id: "c", label: "Fiş 3", status: "syncing" as const },
    ];
    expect(queueCounts(items)).toEqual({ pending: 1, syncing: 1, error: 1 });
    const onRetry = vi.fn();
    const onDiscard = vi.fn();
    const onRetryAll = vi.fn();
    const { rerender } = renderWithTheme(
      <QueueStatus items={items} onRetry={onRetry} onDiscard={onDiscard} onRetryAll={onRetryAll} />,
    );
    expect(screen.getByText("Eşitleme kuyruğu")).toBeInTheDocument();
    expect(screen.getByLabelText("1 hatalı")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tekrar dene: Fiş 2" }));
    expect(onRetry).toHaveBeenCalledWith("b");
    expect(screen.queryByRole("button", { name: "Kaldır: Fiş 3" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kaldır: Fiş 1" }));
    expect(onDiscard).toHaveBeenCalledWith("a");
    fireEvent.click(screen.getByRole("button", { name: "Tümünü tekrar dene" }));
    expect(onRetryAll).toHaveBeenCalled();
    rerender(<QueueStatus items={[]} />);
    expect(screen.getByText(/Tüm değişiklikler eşitlendi/)).toBeInTheDocument();
  });
});
