/**
 * PeriodSwitcher — Dönem seçici (Fisly dashboard).
 * Segmentli kontrol (hafta/ay/yıl vb.) ve opsiyonel önceki/sonraki
 * okları ile dönem gezinmesi sağlar. Kontrollü (`value`) veya
 * kontrolsüz (`defaultValue`) çalışır.
 */
"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { useControllableState } from "@/hooks/use-controllable-state";

export interface PeriodSwitcherOption {
  value: string;
  label: React.ReactNode;
}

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
}

function PeriodSwitcher({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  onPrevious,
  onNext,
  periodLabel,
  className,
  ...props
}: PeriodSwitcherProps) {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue: defaultValue ?? options[0]?.value ?? "",
    onValueChange,
  });
  const hasNavigation = Boolean(onPrevious || onNext || periodLabel);

  return (
    <div className={cn("flex flex-col items-center gap-2", className)} {...props}>
      <div
        role="group"
        aria-label="Dönem seçimi"
        className="inline-flex rounded-lg bg-muted p-1"
      >
        {options.map((option) => {
          const isActive = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => setValue(option.value)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-all pointer-coarse:min-h-11 pointer-coarse:min-w-11 duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {hasNavigation ? (
        <div className="flex items-center gap-1">
          {onPrevious ? (
            <button
              type="button"
              onClick={onPrevious}
              aria-label="Önceki dönem"
              className="flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              aria-label="Sonraki dönem"
              className="flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export { PeriodSwitcher };
