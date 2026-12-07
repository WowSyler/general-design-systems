/**
 * PeriodSwitcher — Dönem seçici (Fisly dashboard).
 * `SegmentedControl` (`variant="compact"`) + opsiyonel önceki/sonraki okları
 * ve dönem etiketi. Segment çizimi SegmentedControl'e aittir; bu bileşen
 * yalnızca dönem gezinmesini (prev/next) ekler. Yalnızca segment gerekiyorsa
 * doğrudan `<SegmentedControl variant="compact" />` kullanın.
 */
"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { periodSwitcherMessages } from "@/lib/dict/periodSwitcher";
import {
  SegmentedControl,
  type SegmentedControlOption,
} from "@/components/iconic/segmented-control";

export type PeriodSwitcherOption = SegmentedControlOption;

export interface PeriodSwitcherProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: PeriodSwitcherOption[];
  /** Seçili dönem (kontrollü). */
  value?: string;
  /** Başlangıç dönemi (kontrolsüz); verilmezse ilk seçenek. */
  defaultValue?: string;
  /** Dönem değiştiğinde çağrılır. */
  onValueChange?: (value: string) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  /** Okların arasında gösterilen mevcut dönem metni. */
  periodLabel?: React.ReactNode;
  /** Erişilebilir etiketler (çok dilli kullanım). */
  labels?: { group?: string; previous?: string; next?: string };
}

const navButtonClassName =
  "flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const PeriodSwitcher = React.forwardRef<HTMLDivElement, PeriodSwitcherProps>(
  (
    {
      options,
      value,
      defaultValue,
      onValueChange,
      onPrevious,
      onNext,
      periodLabel,
      labels,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ periodSwitcher: periodSwitcherMessages });
    const hasNavigation = Boolean(onPrevious || onNext || periodLabel);

    return (
      <div
        ref={ref}
        className={cn("flex flex-col items-center gap-2", className)}
        {...props}
      >
        <SegmentedControl
          variant="compact"
          aria-label={labels?.group ?? m.periodSwitcher.group}
          options={options}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
        />
        {hasNavigation ? (
          <div className="flex items-center gap-1">
            {onPrevious ? (
              <button
                type="button"
                onClick={onPrevious}
                aria-label={labels?.previous ?? m.periodSwitcher.previous}
                className={navButtonClassName}
              >
                <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              </button>
            ) : null}
            {periodLabel ? (
              <span className="min-w-24 text-center text-sm font-medium tabular-nums text-foreground">
                {periodLabel}
              </span>
            ) : null}
            {onNext ? (
              <button
                type="button"
                onClick={onNext}
                aria-label={labels?.next ?? m.periodSwitcher.next}
                className={navButtonClassName}
              >
                <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }
);
PeriodSwitcher.displayName = "PeriodSwitcher";

export { PeriodSwitcher };
