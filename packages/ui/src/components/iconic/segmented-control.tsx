/**
 * SegmentedControl — iOS tarzı kayan pill segmented kontrol.
 * Seçenekler eşit genişlikte kolonlara yerleşir; aktif seçeneğin
 * arkasında yüzen bir pill (bg-background + shadow) bulunur ve seçim
 * değişince yumuşakça kayar. Pill konumu ölçüme değil, indeks/adet
 * yüzdesine dayanır → SSR/hydration güvenli ve statik yakalamada aktif
 * pill her zaman görünür (deterministik ilk render).
 */
"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useRadioGroupNavigation } from "@/hooks/use-radio-group-navigation";

export interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
}

export interface SegmentedControlProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: SegmentedControlOption[];
  /** Seçili değer (kontrollü). */
  value?: string;
  /** Başlangıç değeri (kontrolsüz); verilmezse ilk seçenek. */
  defaultValue?: string;
  /** Seçim değiştiğinde çağrılır. */
  onValueChange?: (value: string) => void;
  /** Grup için erişilebilir etiket. */
  "aria-label"?: string;
}

const SegmentedControl = React.forwardRef<HTMLDivElement, SegmentedControlProps>(
  (
    {
      options,
      value: valueProp,
      defaultValue,
      onValueChange,
      "aria-label": ariaLabel = "Segmentli seçim",
      className,
      ...props
    },
    ref
  ) => {
    const [value, setValue] = useControllableState({
      value: valueProp,
      defaultValue: defaultValue ?? options[0]?.value ?? "",
      onValueChange,
    });
    const { getItemProps } = useRadioGroupNavigation({
      items: options,
      value,
      onSelect: setValue,
    });
    const count = Math.max(options.length, 1);
    const activeIndex = Math.max(
      0,
      options.findIndex((option) => option.value === value)
    );

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-label={ariaLabel}
        className={cn(
          "relative inline-flex rounded-xl bg-muted p-1",
          className
        )}
        {...props}
      >
        <div
          className="relative grid w-full auto-cols-fr grid-flow-col"
          style={{ minWidth: `${count * 4.5}rem` }}
        >
          {/* Kayan aktif pill — indeks/adet yüzdesiyle konumlanır. */}
          <span
            aria-hidden="true"
            style={{
              width: `${100 / count}%`,
              // mantıksal konum: RTL'de pill sağdan başlar
              insetInlineStart: `${(activeIndex * 100) / count}%`,
            }}
            className="absolute inset-y-0 rounded-lg bg-background shadow-sm transition-all duration-300 ease-out motion-reduce:transition-none"
          />

          {options.map((option, index) => {
            const isActive = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                {...getItemProps(index)}
                onClick={() => setValue(option.value)}
                className={cn(
                  "relative z-10 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&>svg]:size-4",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {option.icon ? (
                  <span aria-hidden="true" className="flex items-center">
                    {option.icon}
                  </span>
                ) : null}
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);
SegmentedControl.displayName = "SegmentedControl";

export { SegmentedControl };
