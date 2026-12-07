"use client";

/**
 * SetupProgress — Kurulum ilerleme gostergesi (yuzde odakli).
 * Onboarding ust seridi icin: asama etiketleri + tamam/aktif/bekleyen
 * durumu, ustte yuzde cubugu; "steps" (numarali baglantili daireler) veya
 * "bar" (etiket cipleri) varyanti ile. DeployLens/GlowScan/Fisly kurulum
 * akislari icin. Adim gostergesi ortak Steps bilesenidir (variant="emphasis"
 * / "chips"); SetupProgress yalnizca baslik + yuzde cubugunu ekler.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { setupProgressMessages } from "@/lib/dict/setupProgress";
import { Steps } from "@/components/composite/stepper";

export interface SetupProgressStep {
  label: React.ReactNode;
  description?: React.ReactNode;
}

type SetupProgressStepInput = string | SetupProgressStep;
type SetupProgressVariant = "steps" | "bar";

export interface SetupProgressProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Asama listesi; metin veya { label, description } nesnesi. */
  steps: SetupProgressStepInput[];
  /** Aktif adim (0 tabanli); bundan onceki adimlar tamam sayilir. */
  currentStep: number;
  /** Yuzde degerini elle ayarla; verilmezse adimlardan hesaplanir. */
  percent?: number;
  /** Gorunum: baglantili daireler veya etiket cipleri. */
  variant?: SetupProgressVariant;
  /** Ust satirdaki baslik. */
  title?: React.ReactNode;
  /** Yuzde rozetini goster. */
  showPercent?: boolean;
}

function normalizeStep(step: SetupProgressStepInput): SetupProgressStep {
  return typeof step === "string" ? { label: step } : step;
}

const SetupProgress = React.forwardRef<HTMLDivElement, SetupProgressProps>(
  (
    {
      steps,
      currentStep,
      percent,
      variant = "steps",
      title,
      showPercent = true,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ setupProgress: setupProgressMessages });
    const normalized = steps.map(normalizeStep);
    const total = normalized.length;
    const current = Math.max(0, Math.min(currentStep, total));
    const computed = total > 0 ? Math.round((current / total) * 100) : 0;
    const pct = Math.min(100, Math.max(0, percent ?? computed));
    const isComplete = current >= total && total > 0;
    const statusText = isComplete
      ? m.setupProgress.complete
      : m.setupProgress.status(current, total);

    return (
      <div
        ref={ref}
        role="group"
        aria-label={typeof title === "string" ? title : m.setupProgress.label}
        className={cn("space-y-3", className)}
        {...props}
      >
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-0.5">
            {title ? (
              <div className="text-sm font-semibold text-foreground">{title}</div>
            ) : null}
            <div className="text-xs text-muted-foreground tabular-nums">
              {statusText}
            </div>
          </div>
          {showPercent ? (
            <span className="text-sm font-bold tabular-nums text-primary">
              %{pct}
            </span>
          ) : null}
        </div>

        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label={statusText}
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary bg-sheen shadow-sm transition-[width] duration-500 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>

        <Steps
          variant={variant === "bar" ? "chips" : "emphasis"}
          current={current}
          steps={normalized}
        />
      </div>
    );
  },
);
SetupProgress.displayName = "SetupProgress";

export { SetupProgress };
