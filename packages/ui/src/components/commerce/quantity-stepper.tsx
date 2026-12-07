/**
 * QuantityStepper — adet artir/azalt kontrolu.
 * [-] deger [+] duzeninde outline butonlarla kontrollu
 * miktar secimi sunar; min/max sinirlarinda butonlar kapanir.
 */
"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { quantityMessages } from "@/lib/dict/quantity";
import { Button } from "@/components/ui/button";
import { useControllableState } from "@/hooks/use-controllable-state";

export interface QuantityStepperProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Güncel adet (kontrollü). */
  value?: number;
  /** Başlangıç adedi (kontrolsüz); verilmezse `min`. */
  defaultValue?: number;
  /** Adet değiştiğinde çağrılır. */
  onValueChange?: (value: number) => void;
  /** Alt sinir. */
  min?: number;
  /** Ust sinir. */
  max?: number;
  /** Tum kontrolu devre disi birakir. */
  disabled?: boolean;
}

export const QuantityStepper = React.forwardRef<
  HTMLDivElement,
  QuantityStepperProps
>(
  (
    {
      value: valueProp,
      defaultValue,
      onValueChange,
      min = 1,
      max,
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ quantity: quantityMessages });
    const [value, setValue] = useControllableState({
      value: valueProp,
      defaultValue: defaultValue ?? min,
      onValueChange,
    });
    const canDecrement = !disabled && value > min;
    const canIncrement = !disabled && (max === undefined || value < max);

    return (
      <div
        ref={ref}
        role="group"
        className={cn("flex items-center gap-1", className)}
        {...props}
      >
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-9 w-9"
          aria-label={m.quantity.decrement}
          disabled={!canDecrement}
          onClick={() => setValue(Math.max(value - 1, min))}
        >
          <Minus aria-hidden="true" />
        </Button>
        <div
          aria-live="polite"
          className="w-10 text-center text-sm font-medium tabular-nums"
        >
          {value}
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-9 w-9"
          aria-label={m.quantity.increment}
          disabled={!canIncrement}
          onClick={() =>
            setValue(max === undefined ? value + 1 : Math.min(value + 1, max))
          }
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
    );
  },
);
QuantityStepper.displayName = "QuantityStepper";
