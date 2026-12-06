/**
 * Faz 5c — AI sonuç kalıpları (InsightCard, ConfidenceHint, AiBadge),
 * monetizasyon kiti (Paywall, PlanOptionGroup, TrialBanner, QuotaBadge,
 * LockedOverlay) ve sync/offline (OfflineBanner, SyncBadge, QueueStatus).
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  AiBadge,
  ConfidenceHint,
  DsLocaleProvider,
  InsightCard,
  LockedOverlay,
  OfflineBanner,
  Paywall,
  PlanOptionGroup,
  QueueStatus,
  QuotaBadge,
  SyncBadge,
  TrialBanner,
  confidenceLevel,
  queueCounts,
  quotaLevel,
  trialTone,
  type NetworkStatus,
} from "../src";

describe("AiBadge", () => {
  it("görünen 'AI' gizli, ekran okuyucu açıklaması sözlükten; solid varyant", () => {
    const { container, rerender } = render(<AiBadge />);
    expect(screen.getByText("Yapay zekâ ile oluşturuldu")).toHaveClass("sr-only");
    expect(screen.getByText("AI")).toHaveAttribute("aria-hidden", "true");
    expect(container.firstChild).toHaveClass("bg-primary-subtle");
    rerender(<AiBadge variant="solid" size="md" />);
    expect(container.firstChild).toHaveClass("bg-primary", "h-6");
  });
});

describe("ConfidenceHint", () => {
  it("confidenceLevel eşikleri: >=0.85 high, >=0.6 medium, aksi low; özel eşik", () => {
    expect(confidenceLevel(0.85)).toBe("high");
    expect(confidenceLevel(0.84)).toBe("medium");
    expect(confidenceLevel(0.6)).toBe("medium");
    expect(confidenceLevel(0.59)).toBe("low");
    expect(confidenceLevel(0.7, { high: 0.7 })).toBe("high");
  });

  it("low: tonlu halka + açıklama + yüzde; alan açıklamaya bağlanır; Doğrula çağrılır", async () => {
    const onVerify = vi.fn();
    const { container } = render(
      <ConfidenceHint confidence={0.42} onVerify={onVerify}>
        <input aria-label="Tutar" />
      </ConfidenceHint>
    );
    const root = container.firstChild as HTMLElement;
    expect(root).toHaveAttribute("data-level", "low");
    expect(root.querySelector('[data-slot="field"]')).toHaveClass("ring-destructive");
    const hint = screen.getByText("Düşük güven — lütfen doğrulayın");
    expect(screen.getByText("(Güven %42)")).toBeInTheDocument();
    const input = screen.getByLabelText("Tutar");
    expect(input.getAttribute("aria-describedby")).toBe(hint.closest("[id]")!.id);
    await userEvent.click(screen.getByRole("button", { name: "Doğrula" }));
    expect(onVerify).toHaveBeenCalledTimes(1);
  });

  it("medium uyarı tonu; high vurgusuz; verified 'Doğrulandı' ve vurgu yok", () => {
    const { container, rerender } = render(
      <ConfidenceHint confidence={0.7}>
        <input aria-label="Tarih" />
      </ConfidenceHint>
    );
    const field = () => (container.firstChild as HTMLElement).querySelector('[data-slot="field"]')!;
    expect(field()).toHaveClass("ring-warning");
    expect(screen.getByText("Orta güven — kontrol etmeniz önerilir")).toBeInTheDocument();

    rerender(
      <ConfidenceHint confidence={0.95}>
        <input aria-label="Tarih" />
      </ConfidenceHint>
    );
    expect(field()).not.toHaveClass("ring-2");
    expect(screen.queryByText(/güven/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Tarih")).not.toHaveAttribute("aria-describedby");

    rerender(
      <ConfidenceHint level="low" verified onVerify={() => {}}>
        <input aria-label="Tarih" />
      </ConfidenceHint>
    );
    expect(field()).not.toHaveClass("ring-2");
    expect(screen.getByText("Doğrulandı")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Doğrula" })).not.toBeInTheDocument();
  });
});

describe("InsightCard", () => {
  it("karar çipi, güven ölçeri, risk seviyesi, gerekçeler ve aksiyonlar", async () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();
    render(
      <InsightCard
        title="Görsel fark analizi"
        summary="Buton rengi değişmiş."
        verdict={{ label: "Hata", tone: "destructive" }}
        confidence={0.91}
        riskScore={72}
        reasons={["Kontrast düştü", "Tasarım token'ı dışı renk"]}
        onAccept={onAccept}
        onReject={onReject}
      />
    );
    const card = screen.getByRole("article", { name: "Görsel fark analizi" });
    expect(card).not.toHaveAttribute("aria-busy");
    expect(screen.getByText("Hata")).toHaveClass("bg-destructive-subtle");
    const meter = screen.getByRole("meter", { name: "Güven" });
    expect(meter).toHaveAttribute("aria-valuenow", "91");
    expect(meter).toHaveAttribute("aria-valuetext", "Güven %91");
    expect(screen.getByText("72/100 · Yüksek")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Gerekçeler" }).children).toHaveLength(2);
    expect(screen.getByText(/AI ile oluşturuldu/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Kabul et" }));
    await userEvent.click(screen.getByRole("button", { name: "Reddet" }));
    expect(onAccept).toHaveBeenCalledTimes(1);
    expect(onReject).toHaveBeenCalledTimes(1);
  });

  it("risk eşikleri: 20 düşük, 50 orta", () => {
    const { rerender, container } = render(<InsightCard riskScore={20} />);
    const risk = () => container.querySelector('[data-slot="risk"]')!;
    expect(risk()).toHaveAttribute("data-level", "ok");
    expect(screen.getByText("20/100 · Düşük")).toBeInTheDocument();
    rerender(<InsightCard riskScore={50} />);
    expect(risk()).toHaveAttribute("data-level", "warning");
  });

  it("loading iskelet + aria-busy; streaming aksiyonları pasifleştirir; disclosure=false gizler", () => {
    const { rerender } = render(<InsightCard loading verdict={{ label: "Hata" }} />);
    const card = screen.getByRole("article", { name: "AI analizi" });
    expect(card).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Analiz hazırlanıyor")).toBeInTheDocument();
    expect(screen.queryByText("Hata")).not.toBeInTheDocument();

    rerender(<InsightCard streaming summary="Fark" onAccept={() => {}} disclosure={false} />);
    expect(screen.getByText("Analiz oluşturuluyor…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kabul et" })).toBeDisabled();
    expect(screen.queryByText(/AI ile oluşturuldu/)).not.toBeInTheDocument();
  });

  it("en sözlüğü", () => {
    render(
      <DsLocaleProvider locale="en">
        <InsightCard confidence={0.5} onAccept={() => {}} />
      </DsLocaleProvider>
    );
    expect(screen.getByRole("article", { name: "AI analysis" })).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "Confidence" })).toHaveAttribute("aria-valuetext", "Confidence 50%");
    expect(screen.getByText("50%")).toBeInTheDocument();
  });
});

const plans = [
  { value: "monthly", name: "Aylık", price: "₺149,99", period: "/ay" },
  { value: "weekly", name: "Haftalık", price: "₺49,99", disabled: true },
  { value: "yearly", name: "Yıllık", price: "₺999,99", period: "/yıl", badge: "%45 tasarruf" },
  { value: "lifetime", name: "Ömür boyu", price: "₺2.499" },
];

describe("PlanOptionGroup klavye seçimi", () => {
  it("roving tabindex; ok tuşları devre dışıyı atlayarak seçer; Home/End", async () => {
    const onValueChange = vi.fn();
    render(<PlanOptionGroup options={plans} defaultValue="monthly" onValueChange={onValueChange} />);
    const group = screen.getByRole("radiogroup", { name: "Plan seçenekleri" });
    const radios = screen.getAllByRole("radio");
    expect(group).toBeInTheDocument();
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(radios[0]).toHaveAttribute("aria-checked", "true");

    radios[0]!.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(radios[2]).toHaveFocus();
    expect(radios[2]).toHaveAttribute("aria-checked", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("yearly");

    await userEvent.keyboard("{End}");
    expect(radios[3]).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{Home}");
    expect(radios[0]).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{ArrowUp}");
    expect(radios[3]).toHaveAttribute("aria-checked", "true");
    expect(onValueChange).toHaveBeenCalledTimes(4);
  });

  it("kontrollü: value'yu yansıtır, tıklamada yalnızca callback", async () => {
    const onValueChange = vi.fn();
    render(<PlanOptionGroup options={plans} value="yearly" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("radio", { name: /Aylık/ }));
    expect(onValueChange).toHaveBeenCalledWith("monthly");
    expect(screen.getByRole("radio", { name: /Yıllık/ })).toHaveAttribute("aria-checked", "true");
  });
});

describe("Paywall", () => {
  it("özellikler, varsayılan ilk plan, CTA seçili planla; geri yükle + legal + kapat", async () => {
    const onSubscribe = vi.fn();
    const onRestore = vi.fn();
    const onClose = vi.fn();
    render(
      <Paywall
        title="Fisly Pro"
        description="Sınırsız fiş tarama"
        features={["Sınırsız AI çıkarımı", "Bulut yedekleme"]}
        plans={plans}
        onSubscribe={onSubscribe}
        trialNote="7 gün ücretsiz"
        onRestore={onRestore}
        legal={<a href="/terms">Koşullar</a>}
        onClose={onClose}
      />
    );
    expect(screen.getByRole("region", { name: "Fisly Pro" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Plana dahil olanlar" }).children).toHaveLength(2);
    expect(screen.getByRole("radio", { name: /Aylık/ })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("radio", { name: /Yıllık/ }));
    await userEvent.click(screen.getByRole("button", { name: "Devam et" }));
    expect(onSubscribe).toHaveBeenCalledWith("yearly");
    await userEvent.click(screen.getByRole("button", { name: "Satın alımları geri yükle" }));
    expect(onRestore).toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Kapat" }));
    expect(onClose).toHaveBeenCalled();
    expect(screen.getByText("7 gün ücretsiz")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Koşullar" })).toBeInTheDocument();
  });

  it("loading: CTA ve planlar pasif", () => {
    render(<Paywall title="Pro" plans={plans} loading />);
    expect(screen.getByRole("button", { name: "Devam et" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: /Aylık/ })).toBeDisabled();
  });
});

describe("TrialBanner", () => {
  it("trialTone kalan güne göre yükselir", () => {
    expect(trialTone(10)).toBe("info");
    expect(trialTone(4)).toBe("info");
    expect(trialTone(3)).toBe("warning");
    expect(trialTone(2)).toBe("warning");
    expect(trialTone(1)).toBe("destructive");
    expect(trialTone(0)).toBe("destructive");
    expect(trialTone(5, { warning: 7 })).toBe("warning");
  });

  it("Alert banner üzerine: ton, metin, CTA; role=status", async () => {
    const onCtaClick = vi.fn();
    const { rerender } = render(<TrialBanner daysLeft={5} onCtaClick={onCtaClick} />);
    let banner = screen.getByRole("status");
    expect(banner).toHaveAttribute("data-tone", "info");
    expect(banner).toHaveClass("bg-info/10");
    expect(screen.getByText("Deneme sürenizin bitmesine 5 gün kaldı")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Planı yükselt" }));
    expect(onCtaClick).toHaveBeenCalled();

    rerender(<TrialBanner daysLeft={0.4} />);
    banner = screen.getByRole("status");
    expect(banner).toHaveAttribute("data-tone", "destructive");
    expect(screen.getByText("Deneme süreniz bugün bitiyor")).toBeInTheDocument();
    rerender(<TrialBanner daysLeft={0} />);
    expect(screen.getByText("Deneme süreniz sona erdi")).toBeInTheDocument();
  });
});

describe("QuotaBadge eşikleri (Meter USAGE_THRESHOLDS)", () => {
  it("80/100 ok, 81/100 warning, 100/100 destructive; limit 0", () => {
    expect(quotaLevel(80, 100)).toBe("ok");
    expect(quotaLevel(81, 100)).toBe("warning");
    expect(quotaLevel(100, 100)).toBe("over");
    expect(quotaLevel(0, 0)).toBe("ok");
    expect(quotaLevel(1, 0)).toBe("over");
  });

  it("ton sınıfı ve erişilebilir metin", () => {
    const { container, rerender } = render(<QuotaBadge used={3} limit={5} label="AI" />);
    const chip = () => container.firstChild as HTMLElement;
    expect(chip()).toHaveAttribute("data-tone", "neutral");
    expect(screen.getByText("3/5")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("5 hakkın 3 tanesi kullanıldı")).toHaveClass("sr-only");
    rerender(<QuotaBadge used={9} limit={10} />);
    expect(chip()).toHaveAttribute("data-tone", "warning");
    expect(chip()).toHaveClass("bg-warning-subtle");
    rerender(<QuotaBadge used={10} limit={10} />);
    expect(chip()).toHaveAttribute("data-tone", "destructive");
    expect(screen.getByText(/Kota doldu/)).toBeInTheDocument();
    rerender(<QuotaBadge used={5} limit={10} thresholds={{ warning: 0.4 }} />);
    expect(chip()).toHaveAttribute("data-level", "warning");
  });
});

describe("LockedOverlay", () => {
  it("kilitliyken içerik inert + aria-hidden; CTA dışarıda ve tıklanabilir", async () => {
    const onUnlock = vi.fn();
    const { container, rerender } = render(
      <LockedOverlay title="Pro özellik" description="Detaylı rapor" onUnlock={onUnlock}>
        <button type="button">Gizli düğme</button>
      </LockedOverlay>
    );
    const content = container.querySelector('[data-slot="content"]')!;
    expect(content).toHaveAttribute("inert");
    expect(content).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("button", { name: "Gizli düğme" })).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Pro özellik" })).toBeInTheDocument();
    const cta = screen.getByRole("button", { name: "Kilidi aç" });
    expect(content.contains(cta)).toBe(false);
    await userEvent.click(cta);
    expect(onUnlock).toHaveBeenCalled();

    rerender(
      <LockedOverlay locked={false} onUnlock={onUnlock}>
        <button type="button">Gizli düğme</button>
      </LockedOverlay>
    );
    expect(content).not.toHaveAttribute("inert");
    expect(content).not.toHaveAttribute("aria-hidden");
    expect(screen.getByRole("button", { name: "Gizli düğme" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Kilidi aç" })).not.toBeInTheDocument();
  });
});

describe("OfflineBanner", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function Harness({ status, onHide }: { status: NetworkStatus; onHide?: () => void }) {
    return <OfflineBanner status={status} onHide={onHide} autoHideDelay={3000} />;
  }

  it("ilk online boş; offline → reconnecting → online geçişinde geri bildirim, süre sonunda gizlenir", () => {
    const onHide = vi.fn();
    const { rerender } = render(<Harness status="online" onHide={onHide} />);
    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toBeEmptyDOMElement();

    rerender(<Harness status="offline" onHide={onHide} />);
    expect(screen.getByText("Çevrimdışısınız")).toBeInTheDocument();
    rerender(<Harness status="reconnecting" onHide={onHide} />);
    expect(screen.getByText("Yeniden bağlanılıyor…")).toBeInTheDocument();
    rerender(<Harness status="online" onHide={onHide} />);
    expect(screen.getByText("Tekrar çevrimiçisiniz")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBe(region);

    act(() => vi.advanceTimersByTime(2999));
    expect(screen.getByText("Tekrar çevrimiçisiniz")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(region).toBeEmptyDOMElement();
    expect(onHide).toHaveBeenCalledTimes(1);
  });

  it("geri çevrimiçi iken tekrar offline olursa zamanlayıcı iptal edilir; Tekrar dene", () => {
    const onHide = vi.fn();
    const onRetry = vi.fn();
    const { rerender } = render(<OfflineBanner status="offline" onRetry={onRetry} onHide={onHide} />);
    fireEvent.click(screen.getByRole("button", { name: "Tekrar dene" }));
    expect(onRetry).toHaveBeenCalled();
    rerender(<OfflineBanner status="online" onRetry={onRetry} onHide={onHide} />);
    rerender(<OfflineBanner status="offline" onRetry={onRetry} onHide={onHide} />);
    act(() => vi.advanceTimersByTime(5000));
    expect(onHide).not.toHaveBeenCalled();
    expect(screen.getByText("Çevrimdışısınız")).toBeInTheDocument();
  });
});

describe("SyncBadge", () => {
  it("durum metinleri; hata durumunda Tekrar dene çağrılır", async () => {
    const onRetry = vi.fn();
    const { rerender } = render(<SyncBadge status="synced" onRetry={onRetry} />);
    expect(screen.getByRole("status")).toHaveTextContent("Eşitlendi");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(<SyncBadge status="pending" pendingCount={3} />);
    expect(screen.getByRole("status")).toHaveTextContent("3 değişiklik bekliyor");
    rerender(<SyncBadge status="syncing" />);
    expect(screen.getByRole("status")).toHaveTextContent("Eşitleniyor…");
    rerender(<SyncBadge status="error" onRetry={onRetry} />);
    expect(screen.getByRole("status")).toHaveTextContent("Eşitlenemedi");
    await userEvent.click(screen.getByRole("button", { name: "Tekrar dene" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("QueueStatus", () => {
  const items = [
    { id: "a", label: "Migros fişi", status: "pending" as const },
    { id: "b", label: "A101 fişi", status: "error" as const, error: "Sunucu hatası" },
    { id: "c", label: "Şok fişi", status: "syncing" as const },
    { id: "d", label: "BİM fişi", status: "error" as const },
  ];

  it("özet sayılar, öğe aksiyonları ve tümünü tekrar dene", async () => {
    expect(queueCounts(items)).toEqual({ pending: 1, syncing: 1, error: 2 });
    const onRetry = vi.fn();
    const onDiscard = vi.fn();
    const onRetryAll = vi.fn();
    render(<QueueStatus items={items} onRetry={onRetry} onDiscard={onDiscard} onRetryAll={onRetryAll} />);
    expect(screen.getByRole("region", { name: "Eşitleme kuyruğu" })).toBeInTheDocument();
    const summary = screen.getByRole("status");
    expect(summary).toHaveTextContent("1 bekliyor");
    expect(summary).toHaveTextContent("1 eşitleniyor");
    expect(summary).toHaveTextContent("2 hatalı");
    const retries = screen.getAllByRole("button", { name: "Tekrar dene" });
    expect(retries).toHaveLength(2);
    expect(retries[0]).toHaveAccessibleDescription("A101 fişi");
    await userEvent.click(retries[0]!);
    expect(onRetry).toHaveBeenCalledWith("b");
    // syncing öğe kaldırılamaz
    expect(screen.getAllByRole("button", { name: "Kaldır" })).toHaveLength(3);
    await userEvent.click(screen.getAllByRole("button", { name: "Kaldır" })[0]!);
    expect(onDiscard).toHaveBeenCalledWith("a");
    await userEvent.click(screen.getByRole("button", { name: "Tümünü tekrar dene" }));
    expect(onRetryAll).toHaveBeenCalled();
  });

  it("boş kuyruk başarı metni", () => {
    render(<QueueStatus items={[]} />);
    expect(screen.getByRole("status")).toHaveTextContent("Tüm değişiklikler eşitlendi");
  });
});
