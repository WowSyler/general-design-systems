"use client"

import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"
import { useDsMessagesFor } from "@/lib/i18n-core";
import { sliderMessages } from "@/lib/dict/slider";

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
    /** Her tutamaç için erişilebilir ad (aralık seçicide ["En düşük", "En yüksek"] gibi) */
    thumbLabels?: string[]
    /**
     * Tutamacın okunan değer metni (0.5.3) → `aria-valuetext` (ör. `(v) => `${v} sn``, `(v) => `%${v}``).
     * Verilmezse ekran okuyucu yalnız sayıyı okur.
     */
    getAriaValueText?: (value: number, index: number) => string
  }
>(({ className, thumbLabels, getAriaValueText, "aria-label": ariaLabel, ...props }, ref) => {
  // Değer dizisi kadar tutamaç: [min, max] aralık seçiciler de çalışır
  const m = useDsMessagesFor({ slider: sliderMessages })
  const [innerValue, setInnerValue] = React.useState<number[]>(props.defaultValue ?? [props.min ?? 0])
  const current = props.value ?? innerValue
  const count = current.length
  const labelledBy = props["aria-labelledby"]
  const { onValueChange } = props
  return (
    <SliderPrimitive.Root
      ref={ref}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        className
      )}
      {...props}
      onValueChange={(next) => {
        setInnerValue(next)
        onValueChange?.(next)
      }}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted">
        <SliderPrimitive.Range className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      {Array.from({ length: Math.max(1, count) }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={thumbLabels?.[i] ?? ariaLabel ?? (labelledBy ? undefined : m.slider.value)}
          // 0.5.3: yalnız aria-labelledby verildiğinde tutamaç (role="slider") adsız kalıyordu — kökteki ad
          // tutamaca da bağlanır
          aria-labelledby={thumbLabels?.[i] ?? ariaLabel ? undefined : labelledBy}
          aria-valuetext={getAriaValueText && current[i] !== undefined ? getAriaValueText(current[i]!, i) : undefined}
          className="touch-hitbox block h-4 w-4 rounded-full border border-primary/50 bg-background shadow-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        />
      ))}
    </SliderPrimitive.Root>
  )
})
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
