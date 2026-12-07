"use client";

/**
 * Meter — Tek ölçer primitive'i: yatay çubuk (`shape="bar"`) veya dairesel
 * halka (`shape="ring"`). Eski MetricBar, ProgressRing, BudgetRing,
 * QuotaMeter, BudgetBar ve StatRing bileşenlerinin yerini alır (Faz 3).
 *
 * Eksenler:
 * - `variant` — yerleşim. Çubuk: `default` (etiket + değer + çubuk),
 *   `card` (kota kartı: ikon, % rozeti, kullanılan/limit, kalan, aksiyon),
 *   `row` (bütçe satırı: limit işaretçisi çizgisi). Halka: `default`
 *   (merkezde değer), `summary` (merkezde kalan + altında etiket ve
 *   kullanılan/limit özeti).
 * - `appearance` — dolgu görünümü: `default` (düz ton), `gradient` (marka
 *   gradyanı), `glow` (marka gradyanı + parıltı; halkada eski StatRing).
 * - `tone` + `thresholds` — eşik geçildiğinde ton otomatik `warning` /
 *   `destructive` olur (oran = value / max).
 *
 * Erişilebilirlik: `role="meter"` + aria-valuemin/max/now/valuetext; ad
 * `aria-label` ya da metin `label`'dan türetilir.
 */
import * as React from "react";
import { TriangleAlert } from "lucide-react";

import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { meterMessages } from "@/lib/dict/meter";
import { cn } from "@/lib/utils";

export type MeterTone = "neutral" | "primary" | "success" | "warning" | "destructive" | "info";
export type MeterLevel = "ok" | "warning" | "over";
export type MeterShape = "bar" | "ring";
export type MeterVariant = "default" | "card" | "row" | "summary";
export type MeterAppearance = "default" | "gradient" | "glow";
export type MeterSize = "sm" | "md" | "lg";

export interface MeterThresholds {
  /** Oran bu değerin ÜSTÜNDEYSE (>) ton `warning` olur. Ör. 0.8. */
  warning?: number;
  /** Oran bu değere EŞİT ya da üstündeyse (>=) ton `destructive` olur. Ör. 1. */
  destructive?: number;
}

/** Kota/bütçe davranışı: >%80 warning, >=%100 destructive. */
export const USAGE_THRESHOLDS: MeterThresholds = { warning: 0.8, destructive: 1 };

export interface MeterLabels {
  /** Kalan miktar sonrası metin. Varsayılan "kaldı". */
  remaining?: string;
  /** Aşım miktarı sonrası metin. Varsayılan "aşıldı". */
  over?: string;
  /** `summary` halka merkezindeki başlık (kalan). Varsayılan "kalan". */
  remainingCaption?: string;
  /** `summary` halka merkezindeki başlık (aşım). Varsayılan "aşıldı". */
  overCaption?: string;
}

export interface MeterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "title"> {
  shape?: MeterShape;
  variant?: MeterVariant;
  appearance?: MeterAppearance;
  /** Ölçülen değer (ör. harcanan / kullanılan). */
  value: number;
  /** Üst sınır (ör. limit). Varsayılan 100. */
  max?: number;
  /** Temel ton; eşik geçilmediğinde kullanılır. Varsayılan "primary". */
  tone?: MeterTone;
  /** Oran eşikleri; verilirse ton otomatik değişir. Bkz. `USAGE_THRESHOLDS`. */
  thresholds?: MeterThresholds;
  /** Çubuk kalınlığı (sm h-1.5, md h-2.5, lg h-3). Halkada etkisizdir — `diameter` kullanın. */
  size?: MeterSize;
  /** Halka çapı (px). Varsayılan: default 96, summary 148, glow 140. */
  diameter?: number;
  /** Halka kalınlığı (px). Varsayılan çap ve varyanta göre hesaplanır. */
  strokeWidth?: number;
  /**
   * Ölçüm adı. Çubukta başlıkta, `glow` halkada merkez altında (caption),
   * `summary` halkada altta gösterilir; `default` halkada yalnızca erişilebilir addır.
   */
  label?: React.ReactNode;
  /** Gösterilen değer metni (çubuk başlığında sağda / halka merkezinde). */
  valueLabel?: React.ReactNode;
  /** Sayı biçimlendirici (card/row/summary tutarları). Varsayılan etkin dil (0.5.3; sağlayıcısız tr-TR), en çok 2 ondalık. */
  format?: (value: number) => string;
  /** Birim (card varyantında tutarların yanında). */
  unit?: React.ReactNode;
  /** Etiket yanındaki ikon (card/row). */
  icon?: React.ReactNode;
  /** Alt aksiyon slotu (card). */
  action?: React.ReactNode;
  /** Aksiyonu yalnızca eşik geçildiğinde göster (card). */
  actionOnAlert?: boolean;
  /** Limit (max) işaretçi çizgisi; `row` varyantında varsayılan açık. */
  marker?: boolean;
  /** Varsayılan Türkçe metinlerin yerine geçen metinler. */
  labels?: MeterLabels;
}

/** row varyantında limit çizgisinin, limit aşılmadan önceki sabit konumu. */
const LIMIT_ANCHOR = 0.85;

function localeFormat(locale: string): (value: number) => string {
  return (value) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
}

const fillToneClasses: Record<MeterTone, string> = {
  neutral: "bg-muted-foreground",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
};

const strokeTone: Record<MeterTone, string> = {
  neutral: "hsl(var(--muted-foreground))",
  primary: "hsl(var(--primary))",
  success: "hsl(var(--success))",
  warning: "hsl(var(--warning))",
  destructive: "hsl(var(--destructive))",
  info: "hsl(var(--info))",
};

const textTone: Record<MeterTone, string> = {
  neutral: "text-muted-foreground",
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
};

const levelBadgeClasses: Record<MeterLevel, string> = {
  ok: "bg-muted text-muted-foreground",
  warning: "bg-warning/15 text-warning",
  over: "bg-destructive/15 text-destructive",
};

const levelRemainingClasses: Record<MeterLevel, string> = {
  ok: "text-muted-foreground",
  warning: "text-warning",
  over: "text-destructive",
};

const trackSizeClasses: Record<MeterSize, string> = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-3",
};

/** Oran ve eşiklerden seviye (ok / warning / over) hesaplar. */
export function meterLevel(ratio: number, thresholds?: MeterThresholds): MeterLevel {
  if (!thresholds) return "ok";
  if (thresholds.destructive !== undefined && ratio >= thresholds.destructive) return "over";
  if (thresholds.warning !== undefined && ratio > thresholds.warning) return "warning";
  return "ok";
}

function toneForLevel(level: MeterLevel, base: MeterTone): MeterTone {
  if (level === "over") return "destructive";
  if (level === "warning") return "warning";
  return base;
}

function barFillClass(appearance: MeterAppearance, tone: MeterTone) {
  if (appearance === "gradient") return "bg-brand-gradient";
  if (appearance === "glow") return "bg-brand-gradient shadow-glow";
  return fillToneClasses[tone];
}

const Meter = React.forwardRef<HTMLDivElement, MeterProps>(
  (
    {
      shape = "bar",
      variant = "default",
      appearance = "default",
      value,
      max = 100,
      tone = "primary",
      thresholds,
      size = "md",
      diameter,
      strokeWidth,
      label,
      valueLabel,
      format: formatProp,
      unit,
      icon,
      action,
      actionOnAlert = false,
      marker,
      labels,
      className,
      style,
      "aria-label": ariaLabelProp,
      "aria-valuetext": ariaValueTextProp,
      ...props
    },
    ref,
  ) => {
    const gradientId = React.useId();
    const glowId = React.useId();
    const m = useDsMessagesFor({ meter: meterMessages });
    // 0.5.3: varsayılan sayı biçimi etkin dilde (önceden sabit "tr-TR")
    const intlLocale = useDsIntlLocale();
    const format = formatProp ?? localeFormat(intlLocale);
    const text: Required<MeterLabels> = {
      remaining: labels?.remaining ?? m.meter.remaining,
      over: labels?.over ?? m.meter.over,
      remainingCaption: labels?.remainingCaption ?? m.meter.remainingCaption,
      overCaption: labels?.overCaption ?? m.meter.overCaption,
    };

    const safeValue = Math.max(0, value);
    const safeMax = Math.max(0, max);
    const hasMax = safeMax > 0;
    const ratio = hasMax ? safeValue / safeMax : safeValue > 0 ? Infinity : 0;
    const percent = Number.isFinite(ratio) ? Math.round(ratio * 100) : 100;
    const fillRatio = Math.min(1, ratio);
    const level = meterLevel(ratio, thresholds);
    const activeTone = toneForLevel(level, tone);
    const remaining = safeMax - safeValue;
    const isOver = remaining < 0;
    const unitText = typeof unit === "string" ? ` ${unit}` : "";
    const labelText = typeof label === "string" ? label : undefined;
    const valueNow = Math.min(safeValue, safeMax);

    const amountText = `${format(safeValue)} / ${format(safeMax)}${unitText}`;
    const remainingText = `${format(Math.abs(remaining))}${unitText} ${isOver ? text.over : text.remaining}`;

    // ---------------------------------------------------------------- ring
    if (shape === "ring") {
      const isSummary = variant === "summary";
      const isGlow = appearance === "glow";
      const isGradient = appearance === "gradient" || isGlow;
      const d = diameter ?? (isSummary ? 148 : isGlow ? 140 : 96);
      const sw =
        strokeWidth ??
        (isSummary ? Math.max(10, Math.round(d / 12)) : isGlow ? Math.round(d * 0.085) : 8);
      const radius = (d - sw) / 2;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference * (1 - fillRatio);
      const pctText = `%${Math.round(fillRatio * 100)}`;

      const svg = (
        <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} className="-rotate-90" aria-hidden="true">
          {isGradient ? (
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="hsl(var(--gradient-from))" />
                <stop offset="100%" stopColor="hsl(var(--gradient-to))" />
              </linearGradient>
              {isGlow ? (
                <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow
                    dx="0"
                    dy="0"
                    stdDeviation={sw * 0.35}
                    floodColor="hsl(var(--primary))"
                    floodOpacity="0.55"
                  />
                </filter>
              ) : null}
            </defs>
          ) : null}
          <circle cx={d / 2} cy={d / 2} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth={sw} />
          {!isSummary || fillRatio > 0 ? (
            <circle
              cx={d / 2}
              cy={d / 2}
              r={radius}
              fill="none"
              stroke={isGradient ? `url(#${gradientId})` : strokeTone[activeTone]}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              filter={isGlow ? `url(#${glowId})` : undefined}
              className={
                isGlow
                  ? "transition-all duration-500 ease-out motion-reduce:transition-none"
                  : isSummary
                    ? "transition-all duration-500"
                    : "transition-all duration-300"
              }
            />
          ) : null}
        </svg>
      );

      if (isSummary) {
        const formattedRemaining = format(Math.abs(remaining));
        const formattedValue = format(safeValue);
        const formattedMax = format(safeMax);
        const summary = `${labelText ? `${labelText}: ` : ""}${formattedValue} / ${formattedMax}, %${percent}. ${formattedRemaining} ${
          isOver ? text.over : text.remaining
        }.`;
        return (
          <div
            ref={ref}
            role="meter"
            aria-valuemin={0}
            aria-valuemax={safeMax}
            aria-valuenow={valueNow}
            aria-valuetext={ariaValueTextProp ?? summary}
            aria-label={ariaLabelProp ?? summary}
            className={cn("inline-flex flex-col items-center gap-3", className)}
            style={style}
            {...props}
          >
            <div className="relative inline-flex items-center justify-center" style={{ width: d, height: d }}>
              {svg}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
                <span
                  className={cn("font-bold tabular-nums", isOver ? "text-destructive" : "text-foreground")}
                  style={{ fontSize: Math.round(d * 0.16) }}
                >
                  {valueLabel ?? (isOver ? `-${formattedRemaining}` : formattedRemaining)}
                </span>
                <span className="mt-1.5 text-2xs font-medium uppercase tracking-wide text-muted-foreground">
                  {isOver ? text.overCaption : text.remainingCaption}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center gap-1 text-center">
              {label ? <span className="text-sm font-semibold text-foreground">{label}</span> : null}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="tabular-nums font-medium text-foreground">{formattedValue}</span>
                <span aria-hidden="true">/</span>
                <span className="tabular-nums">{formattedMax}</span>
                <span className={cn("ms-1 font-semibold tabular-nums", textTone[activeTone])}>%{percent}</span>
              </div>
            </div>
          </div>
        );
      }

      const ariaLabel =
        ariaLabelProp ?? (labelText ? (isGlow ? `${labelText}: ${pctText}` : labelText) : m.meter.progress(pctText));

      return (
        <div
          ref={ref}
          role="meter"
          aria-valuemin={0}
          aria-valuemax={safeMax}
          aria-valuenow={isGlow ? Math.round(valueNow) : valueNow}
          aria-valuetext={ariaValueTextProp ?? pctText}
          aria-label={ariaLabel}
          className={cn(
            isGlow
              ? "relative inline-flex flex-col items-center justify-center"
              : "relative inline-flex items-center justify-center",
            className,
          )}
          style={{ width: d, height: d, ...style }}
          {...props}
        >
          {svg}
          {isGlow ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 px-4 text-center">
              <span className="font-display text-4xl font-bold tabular-nums leading-none text-foreground">
                {valueLabel ?? pctText}
              </span>
              {label ? <span className="text-xs font-medium text-muted-foreground">{label}</span> : null}
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-foreground">
              {valueLabel ?? pctText}
            </div>
          )}
        </div>
      );
    }

    // ----------------------------------------------------------------- bar
    const fillClass = barFillClass(appearance, activeTone);

    if (variant === "card" || variant === "row") {
      const isRow = variant === "row";
      const showMarker = (marker ?? isRow) && hasMax;
      const scaleMax = showMarker ? Math.max(safeMax / LIMIT_ANCHOR, safeValue) : safeMax;
      const fillPercent = scaleMax > 0 ? Math.min(100, (safeValue / scaleMax) * 100) : Number.isFinite(ratio) ? 0 : 100;
      const markerPercent = scaleMax > 0 ? Math.min(100, (safeMax / scaleMax) * 100) : 0;
      const showAction = action && (!actionOnAlert || level !== "ok");
      const ariaLabel = ariaLabelProp === undefined ? labelText : ariaLabelProp;

      const fill = (
        <div
          className={cn("h-full rounded-full transition-[width] duration-500 ease-out", fillClass)}
          style={{ width: `${fillPercent}%` }}
        />
      );

      return (
        <div
          ref={ref}
          className={cn(
            isRow
              ? "group space-y-2 rounded-lg p-3 transition-colors hover:bg-muted/40"
              : cn(
                  "space-y-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm transition-all duration-300 hover:shadow-md",
                  level === "over" && "border-destructive/40",
                  level === "warning" && "border-warning/40",
                ),
            className,
          )}
          style={style}
          {...props}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
              {icon ? (
                <span
                  className={
                    isRow
                      ? "text-muted-foreground [&_svg]:size-4"
                      : "rounded-md bg-primary/10 p-1.5 text-primary [&_svg]:size-4"
                  }
                  aria-hidden="true"
                >
                  {icon}
                </span>
              ) : null}
              <span className="truncate">{label}</span>
            </div>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
                levelBadgeClasses[level],
              )}
            >
              {level === "over" ? <TriangleAlert className="size-3" aria-hidden="true" /> : null}
              {valueLabel ?? `%${percent}`}
            </span>
          </div>

          <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={safeMax}
            aria-valuenow={valueNow}
            aria-valuetext={ariaValueTextProp ?? `${amountText} (%${percent})`}
            aria-label={ariaLabel}
            className={isRow ? "relative py-1" : cn("w-full overflow-hidden rounded-full bg-muted", trackSizeClasses[size])}
          >
            {isRow ? (
              <div className={cn("w-full overflow-hidden rounded-full bg-muted", trackSizeClasses[size])}>{fill}</div>
            ) : (
              fill
            )}
            {showMarker ? (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-foreground/60 ring-1 ring-background rtl:translate-x-1/2"
                style={{ insetInlineStart: `${markerPercent}%` }}
              />
            ) : null}
          </div>

          <div className={cn("flex justify-between gap-2 text-xs", isRow ? "items-center" : "items-end")}>
            <div className="tabular-nums">
              <span className="font-semibold text-foreground">{format(safeValue)}</span>
              <span className="text-muted-foreground">
                {" / "}
                {format(safeMax)}
                {unit ? <> {unit}</> : null}
              </span>
            </div>
            <span
              className={cn(
                "font-medium tabular-nums",
                isRow ? (isOver ? "text-destructive" : "text-muted-foreground") : levelRemainingClasses[level],
              )}
            >
              {remainingText}
            </span>
          </div>

          {!isRow && showAction ? <div className="pt-1">{action}</div> : null}
        </div>
      );
    }

    // default bar
    const pct = Math.round(fillRatio * 1000) / 10;
    return (
      <div ref={ref} className={cn("space-y-1.5", className)} style={style} {...props}>
        {label !== undefined || valueLabel !== undefined ? (
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="text-foreground">{label}</span>
            <span className="font-medium tabular-nums text-muted-foreground">{valueLabel ?? `${pct}%`}</span>
          </div>
        ) : null}
        <div
          role="meter"
          aria-valuemin={0}
          aria-valuemax={safeMax}
          aria-valuenow={valueNow}
          aria-valuetext={ariaValueTextProp ?? `%${pct}`}
          aria-label={ariaLabelProp ?? labelText}
          className={cn("w-full overflow-hidden rounded-full bg-muted", trackSizeClasses[size])}
        >
          <div
            className={cn("h-full rounded-full transition-[width] duration-500", fillClass)}
            style={{ width: `${fillRatio * 100}%` }}
          />
        </div>
      </div>
    );
  },
);
Meter.displayName = "Meter";

export { Meter };
