"use client";

/**
 * TrialBanner — deneme süresi bandı (`Alert appearance="banner"` üzerine).
 *
 * Ton, kalan güne göre yükselir (`trialTone`): `daysLeft > warning` → info,
 * `<= warning` (varsayılan 3) → warning, `<= destructive` (varsayılan 1) ya da
 * süre bitti (`<= 0`) → destructive. `tone` ile ezilebilir.
 * Metin: `title` verilmezse sözlükten ("… gün kaldı" / "bugün bitiyor" / "sona erdi").
 * CTA: `action` slotu ya da `onCtaClick` (+ `ctaLabel`, varsayılan "Planı yükselt").
 * Rol varsayılan `status` (sayfa açılışında araya girmeyen, kibar duyuru).
 */
import * as React from "react";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { trialBannerMessages } from "@/lib/dict/trialBanner";
import { Alert, type AlertProps, type AlertTone } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export interface TrialThresholds {
  /** Bu gün sayısı ve altı `warning`. Varsayılan 3. */
  warning?: number;
  /** Bu gün sayısı ve altı `destructive`. Varsayılan 1. */
  destructive?: number;
}

export const TRIAL_THRESHOLDS: Required<TrialThresholds> = { warning: 3, destructive: 1 };

/** Kalan günden banner tonu. */
export function trialTone(daysLeft: number, thresholds?: TrialThresholds): AlertTone {
  const t = { ...TRIAL_THRESHOLDS, ...thresholds };
  if (daysLeft <= 0 || daysLeft <= t.destructive) return "destructive";
  if (daysLeft <= t.warning) return "warning";
  return "info";
}

export interface TrialBannerProps
  extends Omit<AlertProps, "tone" | "appearance" | "title" | "action"> {
  /** Kalan gün (0 veya altı = süre bitti). */
  daysLeft: number;
  thresholds?: TrialThresholds;
  /** Otomatik tonu ezer. */
  tone?: AlertTone;
  /** `banner` (varsayılan, tam genişlik) ya da `callout` (kart içi). */
  appearance?: "banner" | "callout";
  title?: React.ReactNode;
  /** Serbest CTA slotu. */
  action?: React.ReactNode;
  ctaLabel?: React.ReactNode;
  onCtaClick?: () => void;
}

const TrialBanner = React.forwardRef<HTMLDivElement, TrialBannerProps>(
  (
    {
      daysLeft,
      thresholds,
      tone: toneProp,
      appearance = "banner",
      title,
      action,
      ctaLabel,
      onCtaClick,
      role = "status",
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ trialBanner: trialBannerMessages });
    const tone = toneProp ?? trialTone(daysLeft, thresholds);
    const days = Math.max(0, Math.ceil(daysLeft));
    const text =
      title ??
      (daysLeft <= 0
        ? m.trialBanner.ended
        : days === 0 || daysLeft < 1
          ? m.trialBanner.endsToday
          : m.trialBanner.daysLeft(days));

    const cta =
      action ??
      (onCtaClick ? (
        <Button
          size="sm"
          variant={tone === "destructive" ? "destructive" : "default"}
          onClick={onCtaClick}
        >
          {ctaLabel ?? m.trialBanner.upgrade}
        </Button>
      ) : undefined);

    return (
      <Alert
        ref={ref}
        appearance={appearance}
        tone={tone}
        title={text}
        action={cta}
        role={role}
        data-tone={tone}
        {...props}
      />
    );
  }
);
TrialBanner.displayName = "TrialBanner";

export { TrialBanner };
