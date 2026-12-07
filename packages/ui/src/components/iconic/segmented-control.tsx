/**
 * SegmentedControl — iOS tarzı kayan pill segmented kontrol.
 * Seçenekler eşit genişlikte kolonlara yerleşir; aktif seçeneğin
 * arkasında yüzen bir pill (bg-background + shadow) bulunur ve seçim
 * değişince yumuşakça kayar. Pill konumu ölçüme değil, indeks/adet
 * yüzdesine dayanır → SSR/hydration güvenli ve statik yakalamada aktif
 * pill her zaman görünür (deterministik ilk render).
 *
 * Varyantlar:
 * - `variant="sliding"` (varsayılan): eşit kolonlu, kayan pill'li iOS görünümü.
 * - `variant="compact"`: içerik genişliğinde, aktif seçeneğin kendisi
 *   `bg-background shadow-sm` alan sıkı grup (eski PeriodSwitcher segmenti).
 *
 * Hangisini ne zaman?
 * - **SegmentedControl**: tek seçimli (radio) görünüm/dönem/mod seçimi.
 *   `role="radiogroup"`, roving tabindex, ok tuşları (RTL ters), Home/End.
 * - **PeriodSwitcher**: SegmentedControl (`compact`) + önceki/sonraki okları
 *   ve dönem etiketi; yalnızca dönem gezinmesi gerekiyorsa.
 * - **ToggleGroup** (Radix, `ui/toggle-group`): çoklu seçim (`type="multiple"`)
 *   veya araç çubuğu (biçimlendirme düğmeleri gibi bağımsız toggle'lar).
 */
"use client";

import * as React from "react";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { segmentedControlMessages } from "@/lib/dict/segmentedControl";
import { cn } from "@/lib/utils";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useRadioGroupNavigation } from "@/hooks/use-radio-group-navigation";

export interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
}

export type SegmentedControlVariant = "sliding" | "compact";

export interface SegmentedControlProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: SegmentedControlOption[];
  /** Görünüm: kayan pill (varsayılan) veya sıkı/kompakt grup. */
  variant?: SegmentedControlVariant;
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
      variant = "sliding",
      value: valueProp,
      defaultValue,
      onValueChange,
      "aria-label": ariaLabelProp,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ segmentedControl: segmentedControlMessages });
    // Görünür etikete aria-labelledby ile bağlıysa sözlükteki genel ad eklenmez.
    const ariaLabel =
      ariaLabelProp ?? (props["aria-labelledby"] ? undefined : m.segmentedControl.label);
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

    if (variant === "compact") {
      return (
        <div
          ref={ref}
          role="radiogroup"
          aria-label={ariaLabel}
          className={cn("inline-flex rounded-lg bg-muted p-1", className)}
          {...props}
        >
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
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-all pointer-coarse:min-h-11 pointer-coarse:min-w-11 duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  option.icon && "inline-flex items-center justify-center gap-1.5 [&>svg]:size-4",
                  isActive
                    ? "bg-background text-foreground shadow-sm"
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
      );
    }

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
