"use client";

/**
 * Stat — Tek metrik kartı: etiket + değer + opsiyonel trend (delta), ikon,
 * alt bilgi ve sparkline slotu. Eski StatCard ve KpiTile'ın yerini alır (Faz 3).
 *
 * - `variant="default"` — dashboard KPI kartı (eski StatCard): sade trend
 *   satırı, sağ üstte primary ikon kutusu, `footer`, `loading` iskeleti.
 * - `variant="hero"` — pano kahraman metriği (eski KpiTile): iri
 *   `font-display` değer, trend chip'i, alt şeritte `sparkline`;
 *   `accent` ile marka gradyanlı görünüm.
 *
 * Trend yalnızca renkle değil ikon ve sr-only metinle de anlatılır.
 */
import * as React from "react";
import { ArrowDownRight, ArrowUpRight, Minus, TrendingDown, TrendingUp } from "lucide-react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { statMessages } from "@/lib/dict/stat";
import { cn } from "@/lib/utils";

export type StatTrend = "up" | "down" | "neutral";
export type StatVariant = "default" | "hero";

export interface StatDelta {
  /** Değişim değeri (ör. "+%12,4"). */
  value: React.ReactNode;
  /** Trend yönü. */
  trend: StatTrend;
}

export interface StatProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: StatVariant;
  /** Metrik etiketi. */
  label: React.ReactNode;
  /** Metrik değeri. */
  value: React.ReactNode;
  /** Trend (değer + yön). */
  delta?: StatDelta;
  /** Sağ üstteki ikon. */
  icon?: React.ReactNode;
  /** Değerin altındaki açıklama (ör. "Geçen aya göre"). */
  footer?: React.ReactNode;
  /** Alt şeritte grafik slotu (ör. `<Sparkline />`). */
  sparkline?: React.ReactNode;
  /** Marka gradyanlı kahraman görünümü (yalnızca `variant="hero"`). */
  accent?: boolean;
  /** İskelet yer tutucuları gösterir. */
  loading?: boolean;
  /** Trend yönlerinin ekran okuyucu metinleri. */
  trendLabels?: Partial<Record<StatTrend, string>>;
}

const defaultTrendClasses: Record<StatTrend, string> = {
  up: "text-success",
  down: "text-destructive",
  neutral: "text-muted-foreground",
};

const defaultTrendIcons: Record<StatTrend, React.ComponentType<{ className?: string }>> = {
  up: TrendingUp,
  down: TrendingDown,
  neutral: Minus,
};

const heroTrendIcons: Record<StatTrend, React.ComponentType<{ className?: string }>> = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  neutral: Minus,
};

const heroTrendChip: Record<StatTrend, string> = {
  up: "text-success bg-success/10",
  down: "text-destructive bg-destructive/10",
  neutral: "text-muted-foreground bg-muted",
};

const Stat = React.forwardRef<HTMLDivElement, StatProps>(
  (
    {
      variant = "default",
      label,
      value,
      delta,
      icon,
      footer,
      sparkline,
      accent = false,
      loading = false,
      trendLabels,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ stat: statMessages });
    const srTrend: Record<StatTrend, string> = { ...m.stat.trend, ...trendLabels };

    if (variant === "hero") {
      const TrendIcon = delta ? heroTrendIcons[delta.trend] : null;
      return (
        <Card
          ref={ref}
          className={cn(
            "relative overflow-hidden p-6",
            accent ? "border-transparent bg-brand-gradient text-primary-foreground shadow-lg" : "shadow-md",
            className,
          )}
          aria-busy={loading || undefined}
          {...props}
        >
          {accent ? <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-sheen" /> : null}

          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p
                className={cn(
                  "truncate text-sm font-medium",
                  accent ? "text-primary-foreground/80" : "text-muted-foreground",
                )}
              >
                {label}
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                {loading ? (
                  <Skeleton className="h-8 w-32" />
                ) : (
                  <span className="font-display text-3xl font-bold tabular-nums leading-none">{value}</span>
                )}
                {!loading && delta && TrendIcon ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                      accent ? "bg-white/20 text-primary-foreground" : heroTrendChip[delta.trend],
                    )}
                  >
                    <TrendIcon className="h-3.5 w-3.5" />
                    <span className="sr-only">{srTrend[delta.trend]}: </span>
                    {delta.value}
                  </span>
                ) : null}
              </div>
              {footer ? (
                <p
                  className={cn(
                    "mt-2 text-xs",
                    accent ? "text-primary-foreground/80" : "text-muted-foreground",
                  )}
                >
                  {footer}
                </p>
              ) : null}
            </div>

            {icon ? (
              <span
                className={cn(
                  "flex h-11 w-11 flex-none items-center justify-center rounded-xl [&>svg]:h-5 [&>svg]:w-5",
                  accent ? "bg-white/15 text-primary-foreground" : "bg-muted text-foreground",
                )}
              >
                {icon}
              </span>
            ) : null}
          </div>

          {sparkline ? <div className="relative mt-5 -mb-1">{sparkline}</div> : null}
        </Card>
      );
    }

    if (loading) {
      return (
        <Card ref={ref} className={cn(className)} aria-busy="true" {...props}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="size-8 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-20" />
          </CardContent>
        </Card>
      );
    }

    const TrendIcon = delta ? defaultTrendIcons[delta.trend] : null;

    return (
      <Card
        ref={ref}
        className={cn("transition-all duration-300 hover:shadow-md hover:-translate-y-0.5", className)}
        {...props}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="text-sm font-medium text-muted-foreground">{label}</div>
          {icon ? (
            <div className="rounded-lg bg-primary/10 p-2 text-primary" aria-hidden="true">
              {icon}
            </div>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-1">
          <div className="text-2xl font-bold tabular-nums text-foreground">{value}</div>
          {delta && TrendIcon ? (
            <div
              className={cn(
                "flex items-center gap-1 text-sm font-medium tabular-nums",
                defaultTrendClasses[delta.trend],
              )}
            >
              <TrendIcon className="size-3.5" aria-hidden="true" />
              <span>{delta.value}</span>
              <span className="sr-only">({srTrend[delta.trend]})</span>
            </div>
          ) : null}
          {footer ? <div className="text-xs text-muted-foreground">{footer}</div> : null}
          {sparkline ? <div className="pt-2">{sparkline}</div> : null}
        </CardContent>
      </Card>
    );
  },
);
Stat.displayName = "Stat";

export { Stat };
