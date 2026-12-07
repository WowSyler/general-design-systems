"use client";

/**
 * InsightCard — AI sonuç kartı (InspectRelease görsel regresyon kararı, Dolap
 * stilist önerisi, NovaDermIQ cilt analizi özeti).
 *
 * - `summary` özet, `verdict` sınıflandırma çipi (`{ label, tone }`, ör. "Hata" /
 *   "Bilinçli değişiklik"), `confidence` (0–1) güven ölçeri (Meter; ton
 *   `confidenceLevel` ile), `riskScore` (0–100; ton `riskThresholds` ile —
 *   Meter eşik mantığı `meterLevel`), `reasons` madde listesi.
 * - Aksiyonlar: `actions` slotu ya da `onAccept` / `onReject` (sözlük metinli düğmeler).
 * - `disclosure`: "AI ile oluşturuldu" açıklaması (varsayılan açık; `false` gizler).
 * - `loading`: iskelet; `streaming`: özet akarken imleç + `aria-busy`, aksiyonlar pasif.
 */
import * as React from "react";
import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { confidenceHintMessages } from "@/lib/dict/confidenceHint";
import { insightCardMessages } from "@/lib/dict/insightCard";
import { intlLocale } from "@/lib/locale";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Meter, meterLevel, type MeterThresholds } from "@/components/data/meter";
import { subtleToneClasses, type DsTone } from "@/lib/tone-classes";
import { AiBadge } from "./ai-badge";
import {
  confidenceLevel,
  confidenceTone,
  type ConfidenceThresholds,
} from "./confidence-hint";

export type InsightTone = DsTone;

export interface InsightVerdict {
  /** Sınıflandırma etiketi (ör. "Hata", "Bilinçli değişiklik"). */
  label: React.ReactNode;
  tone?: InsightTone;
}

/** Risk skoru eşikleri (oran = skor / 100): > 0.33 orta (warning), >= 0.67 yüksek (destructive). */
export const RISK_THRESHOLDS: MeterThresholds = { warning: 0.33, destructive: 0.67 };

export interface InsightCardProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  summary?: React.ReactNode;
  verdict?: InsightVerdict;
  /** 0–1 güven değeri. */
  confidence?: number;
  confidenceThresholds?: ConfidenceThresholds;
  /** 0–100 risk skoru. */
  riskScore?: number;
  riskThresholds?: MeterThresholds;
  /** Gerekçe maddeleri. */
  reasons?: React.ReactNode[];
  /** Serbest aksiyon slotu (verilirse onAccept/onReject düğmelerinin yerine geçer). */
  actions?: React.ReactNode;
  onAccept?: () => void;
  onReject?: () => void;
  acceptLabel?: React.ReactNode;
  rejectLabel?: React.ReactNode;
  /** AI açıklaması; `false` gizler. Varsayılan sözlükten. */
  disclosure?: React.ReactNode | false;
  /** İskelet durumu. */
  loading?: boolean;
  /** Özet akıyor (stream) — imleç + aria-busy, aksiyonlar pasif. */
  streaming?: boolean;
  /** Başlık yanındaki AI rozetini gizler. */
  hideAiBadge?: boolean;
}

function formatPercent(percent: number, locale: string): string {
  return new Intl.NumberFormat(intlLocale(locale), { style: "percent" }).format(percent / 100);
}

const InsightCard = React.forwardRef<HTMLElement, InsightCardProps>(
  (
    {
      title,
      summary,
      verdict,
      confidence,
      confidenceThresholds,
      riskScore,
      riskThresholds = RISK_THRESHOLDS,
      reasons,
      actions,
      onAccept,
      onReject,
      acceptLabel,
      rejectLabel,
      disclosure,
      loading = false,
      streaming = false,
      hideAiBadge = false,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ confidenceHint: confidenceHintMessages, insightCard: insightCardMessages });
    const locale = useDsIntlLocale();
    const reasonsId = React.useId();
    const busy = loading || streaming;
    const label = ariaLabel ?? (typeof title === "string" ? title : m.insightCard.region);

    const confidencePercent =
      confidence !== undefined ? Math.round(Math.min(1, Math.max(0, confidence)) * 100) : 0;
    const confLevel =
      confidence !== undefined ? confidenceLevel(confidence, confidenceThresholds) : undefined;
    const riskLevel =
      riskScore !== undefined ? meterLevel(Math.max(0, riskScore) / 100, riskThresholds) : undefined;
    const riskTone: DsTone =
      riskLevel === "over" ? "destructive" : riskLevel === "warning" ? "warning" : "success";
    const riskText =
      riskLevel === "over"
        ? m.insightCard.riskLevels.high
        : riskLevel === "warning"
          ? m.insightCard.riskLevels.medium
          : m.insightCard.riskLevels.low;

    const defaultActions =
      onAccept || onReject ? (
        <>
          {onAccept ? (
            <Button size="sm" onClick={onAccept} disabled={busy}>
              {acceptLabel ?? m.insightCard.accept}
            </Button>
          ) : null}
          {onReject ? (
            <Button size="sm" variant="outline" onClick={onReject} disabled={busy}>
              {rejectLabel ?? m.insightCard.reject}
            </Button>
          ) : null}
        </>
      ) : null;
    const actionContent = actions ?? defaultActions;

    return (
      <article
        ref={ref}
        aria-label={label}
        aria-busy={busy || undefined}
        data-state={loading ? "loading" : streaming ? "streaming" : "ready"}
        className={cn(
          "flex flex-col gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-sm",
          className
        )}
        {...props}
      >
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {!hideAiBadge ? <AiBadge /> : null}
            {title ? (
              <h3 className="truncate text-base font-semibold leading-snug">{title}</h3>
            ) : null}
          </div>
          {verdict && !loading ? (
            <span
              data-slot="verdict"
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                subtleToneClasses[verdict.tone ?? "neutral"]
              )}
            >
              {verdict.label}
            </span>
          ) : null}
        </header>

        {loading ? (
          <div className="flex flex-col gap-2" data-slot="skeleton">
            <span className="sr-only">{m.insightCard.loading}</span>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-2 h-2.5 w-full" />
          </div>
        ) : (
          <>
            {summary !== undefined || streaming ? (
              <p className="text-sm leading-relaxed text-foreground">
                {summary}
                {streaming ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="ms-0.5 inline-block h-4 w-1.5 translate-y-0.5 rounded-sm bg-primary motion-safe:animate-pulse"
                    />
                    <span className="sr-only">{m.insightCard.streaming}</span>
                  </>
                ) : null}
              </p>
            ) : null}

            {confidence !== undefined || riskScore !== undefined ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {confidence !== undefined && confLevel ? (
                  <Meter
                    size="sm"
                    value={confidencePercent}
                    max={100}
                    tone={confidenceTone(confLevel)}
                    label={m.insightCard.confidence}
                    valueLabel={formatPercent(confidencePercent, locale)}
                    aria-valuetext={m.confidenceHint.value(confidencePercent)}
                  />
                ) : null}
                {riskScore !== undefined ? (
                  <div className="flex items-center justify-between gap-2 text-sm" data-slot="risk" data-level={riskLevel}>
                    <span className="text-muted-foreground">{m.insightCard.risk}</span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums",
                        subtleToneClasses[riskTone]
                      )}
                    >
                      {Math.round(riskScore)}/100 · {riskText}
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}

            {reasons && reasons.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <p id={reasonsId} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {m.insightCard.reasons}
                </p>
                <ul aria-labelledby={reasonsId} className="flex flex-col gap-1.5 text-sm">
                  {reasons.map((reason, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                      <span className="min-w-0">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}

        {actionContent || disclosure !== false ? (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
            {disclosure !== false ? (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Icon as={Sparkles} size="xs" />
                <span>{disclosure ?? m.insightCard.disclosure}</span>
              </p>
            ) : null}
            {actionContent ? <div className="flex flex-wrap items-center gap-2 ms-auto">{actionContent}</div> : null}
          </footer>
        ) : null}
      </article>
    );
  }
);
InsightCard.displayName = "InsightCard";

export { InsightCard };
