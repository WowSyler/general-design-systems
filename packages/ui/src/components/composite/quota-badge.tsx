"use client";

/**
 * QuotaBadge — kompakt kullanım çipi ("3/5"). Ton, Meter'ın eşik mantığıyla
 * (`meterLevel` + `USAGE_THRESHOLDS`: oran > 0.8 → warning, >= 1 → destructive)
 * otomatik yükselir. Ekran okuyucu tam cümleyi okur ("5 hakkın 3 tanesi
 * kullanıldı"; kota dolunca "Kota doldu" eklenir).
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { quotaBadgeMessages } from "@/lib/dict/quotaBadge";
import { intlLocale } from "@/lib/locale";
import {
  USAGE_THRESHOLDS,
  meterLevel,
  type MeterLevel,
  type MeterThresholds,
} from "@/components/data/meter";
import { subtleToneClasses, type DsTone } from "@/lib/tone-classes";

export interface QuotaBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  used: number;
  limit: number;
  /** Varsayılan `USAGE_THRESHOLDS`. */
  thresholds?: MeterThresholds;
  /** Eşik geçilmediğinde ton. Varsayılan "neutral". */
  tone?: DsTone;
  /** Kısa ad (ör. "AI analizi"). */
  label?: React.ReactNode;
  icon?: React.ReactNode;
  size?: "sm" | "md";
  /** Sayı biçimlendirici; varsayılan etkin dile göre (intlLocale: tr-TR, en-US, de-DE…). */
  format?: (value: number) => string;
}

function localeFormat(locale: string): (value: number) => string {
  const tag = intlLocale(locale);
  return (value) => value.toLocaleString(tag, { maximumFractionDigits: 0 });
}

/** Kullanım/limit oranından seviye (QuotaBadge ve Meter ile aynı kurallar). */
export function quotaLevel(used: number, limit: number, thresholds: MeterThresholds = USAGE_THRESHOLDS): MeterLevel {
  const ratio = limit > 0 ? Math.max(0, used) / limit : used > 0 ? Infinity : 0;
  return meterLevel(ratio, thresholds);
}

const QuotaBadge = React.forwardRef<HTMLSpanElement, QuotaBadgeProps>(
  (
    {
      used,
      limit,
      thresholds = USAGE_THRESHOLDS,
      tone = "neutral",
      label,
      icon,
      size = "sm",
      format: formatProp,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ quotaBadge: quotaBadgeMessages });
    const locale = useDsIntlLocale();
    const format = formatProp ?? localeFormat(locale);
    const level = quotaLevel(used, limit, thresholds);
    const activeTone: DsTone = level === "over" ? "destructive" : level === "warning" ? "warning" : tone;
    return (
      <span
        ref={ref}
        data-level={level}
        data-tone={activeTone}
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-full border font-semibold tabular-nums",
          size === "sm" ? "h-6 px-2 text-xs" : "h-7 px-2.5 text-sm",
          subtleToneClasses[activeTone],
          className
        )}
        {...props}
      >
        {icon ? <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-3.5">{icon}</span> : null}
        {label ? <span className="font-medium">{label}</span> : null}
        <span aria-hidden="true">
          {format(used)}/{format(limit)}
        </span>
        <span className="sr-only">
          {m.quotaBadge.usage(format(used), format(limit))}
          {level === "over" ? `, ${m.quotaBadge.exhausted}` : ""}
        </span>
      </span>
    );
  }
);
QuotaBadge.displayName = "QuotaBadge";

export { QuotaBadge };
