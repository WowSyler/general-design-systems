"use client";

/**
 * ConfidenceHint — alan düzeyinde düşük güven vurgusu (AI çıkarımı, ör. Fisly
 * fiş alanları). Bir form alanını sarar; güven seviyesine göre tonlu halka +
 * açıklama + "Doğrula" aksiyonu gösterir.
 *
 * - Seviye `level` ile doğrudan verilir ya da `confidence` (0–1) ve
 *   `thresholds`'tan türetilir: `>= high` → high, `>= medium` → medium, aksi low
 *   (varsayılan `CONFIDENCE_THRESHOLDS` = { high: 0.85, medium: 0.6 }).
 * - `high` seviyede vurgu yoktur (`showWhenHigh` ile başarı ipucu gösterilir).
 * - `verified` → vurgu kalkar, "Doğrulandı" gösterilir.
 * - Açıklama görünür metindir (tooltip değil; dokunmatikte de erişilebilir) ve tek
 *   öğe çocuğa `aria-describedby` ile bağlanır.
 */
import * as React from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { confidenceHintMessages } from "@/lib/dict/confidenceHint";
import { Icon } from "@/components/ui/icon";
import { ringToneClasses, subtleToneClasses, type DsTone } from "@/lib/tone-classes";

export type ConfidenceLevel = "high" | "medium" | "low";

export interface ConfidenceThresholds {
  /** Bu değer ve üstü `high`. */
  high?: number;
  /** Bu değer ve üstü `medium` (altı `low`). */
  medium?: number;
}

export const CONFIDENCE_THRESHOLDS: Required<ConfidenceThresholds> = { high: 0.85, medium: 0.6 };

/** 0–1 güven değerinden seviye üretir. */
export function confidenceLevel(
  confidence: number,
  thresholds?: ConfidenceThresholds
): ConfidenceLevel {
  const t = { ...CONFIDENCE_THRESHOLDS, ...thresholds };
  if (confidence >= t.high) return "high";
  if (confidence >= t.medium) return "medium";
  return "low";
}

/** Seviyenin anlam tonu (high → success, medium → warning, low → destructive). */
export function confidenceTone(level: ConfidenceLevel): DsTone {
  return level === "high" ? "success" : level === "medium" ? "warning" : "destructive";
}

export interface ConfidenceHintProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 0–1 güven değeri. */
  confidence?: number;
  /** Seviye (verilirse `confidence`'tan türetmeyi ezer). */
  level?: ConfidenceLevel;
  thresholds?: ConfidenceThresholds;
  /** Açıklama metni; varsayılan seviyeye göre sözlükten. */
  description?: React.ReactNode;
  /** Yüzde değerini açıklamada gösterir (yalnız `confidence` verildiğinde). Varsayılan true. */
  showValue?: boolean;
  /** Yüksek güvende de (başarı tonlu) ipucu göster. */
  showWhenHigh?: boolean;
  /** Kullanıcı alanı doğruladı — vurgu kalkar. */
  verified?: boolean;
  /** "Doğrula" aksiyonu; verilirse düğme gösterilir. */
  onVerify?: () => void;
  verifyLabel?: string;
  /** Sarılan alan. Tek öğe ise `aria-describedby` eklenir. */
  children: React.ReactNode;
}

const levelIcons = { high: CheckCircle2, medium: Info, low: AlertTriangle } as const;

const ConfidenceHint = React.forwardRef<HTMLDivElement, ConfidenceHintProps>(
  (
    {
      confidence,
      level: levelProp,
      thresholds,
      description,
      showValue = true,
      showWhenHigh = false,
      verified = false,
      onVerify,
      verifyLabel,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ confidenceHint: confidenceHintMessages });
    const hintId = React.useId();
    const level: ConfidenceLevel =
      levelProp ?? (confidence !== undefined ? confidenceLevel(confidence, thresholds) : "high");
    const tone = verified ? "success" : confidenceTone(level);
    const highlighted = !verified && level !== "high";
    const showHint = verified || highlighted || showWhenHigh;
    const percent = confidence !== undefined ? Math.round(confidence * 100) : undefined;

    const field =
      showHint && React.isValidElement<{ "aria-describedby"?: string }>(children)
        ? React.cloneElement(children, {
            "aria-describedby": cn(children.props["aria-describedby"], hintId) || undefined,
          })
        : children;

    const LevelIcon = verified ? CheckCircle2 : levelIcons[level];

    return (
      <div
        ref={ref}
        data-level={level}
        data-verified={verified ? "" : undefined}
        className={cn("flex flex-col gap-1.5", className)}
        {...props}
      >
        <div
          data-slot="field"
          className={cn(
            "rounded-md transition-shadow duration-base",
            highlighted && "ring-2 ring-offset-2 ring-offset-background",
            highlighted && ringToneClasses[tone]
          )}
        >
          {field}
        </div>
        {showHint ? (
          <div
            id={hintId}
            className={cn(
              "flex items-start gap-1.5 rounded-md border px-2 py-1 text-xs",
              subtleToneClasses[tone]
            )}
          >
            <Icon as={LevelIcon} size="xs" className="mt-0.5" />
            <span className="min-w-0 flex-1">
              {verified ? m.confidenceHint.verified : (description ?? m.confidenceHint[level])}
              {!verified && showValue && percent !== undefined ? (
                <span className="ms-1 tabular-nums opacity-80">({m.confidenceHint.value(percent)})</span>
              ) : null}
            </span>
            {!verified && onVerify ? (
              <button
                type="button"
                onClick={onVerify}
                className="shrink-0 rounded-sm font-semibold underline-offset-2 touch-hitbox hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
              >
                {verifyLabel ?? m.confidenceHint.verify}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }
);
ConfidenceHint.displayName = "ConfidenceHint";

export { ConfidenceHint };
