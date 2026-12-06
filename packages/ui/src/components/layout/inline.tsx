/**
 * Inline — Satıra sığmayınca alt satıra geçen yatay dizilim ("cluster" deseni):
 * etiket listeleri, rozetler, düğme grupları, meta satırları.
 *
 * `Stack` ile aynı ölçek ve adlar (`gap`, `align`, `justify`); farkları:
 * varsayılan olarak sarar (`wrap`), dikeyde ortalar ve satır arası boşluk
 * (`rowGap`) ayrıca verilebilir. `as` ile `ul`/`nav` gibi anlamsal öğe seçilebilir.
 */
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "@/lib/utils";
import type { StackAlign, StackGap, StackJustify } from "@/components/layout/stack";

export type InlineAlign = StackAlign | "baseline";

const gapX: Record<StackGap, string> = {
  none: "gap-x-0",
  xs: "gap-x-1",
  sm: "gap-x-2",
  md: "gap-x-4",
  lg: "gap-x-6",
  xl: "gap-x-8",
};

const gapY: Record<StackGap, string> = {
  none: "gap-y-0",
  xs: "gap-y-1",
  sm: "gap-y-2",
  md: "gap-y-4",
  lg: "gap-y-6",
  xl: "gap-y-8",
};

const alignClasses: Record<InlineAlign, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

const justifyClasses: Record<StackJustify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};

export interface InlineProps extends React.HTMLAttributes<HTMLElement> {
  /** Öğeler arası yatay boşluk (Stack ölçeği). Varsayılan "sm". */
  gap?: StackGap;
  /** Satırlar arası boşluk; verilmezse `gap` ile aynı. */
  rowGap?: StackGap;
  /** Dikey hizalama. Varsayılan "center". */
  align?: InlineAlign;
  /** Yatay yaslama (mantıksal: start/end RTL'de çevrilir). */
  justify?: StackJustify;
  /** Alt satıra geçiş. Varsayılan true. */
  wrap?: boolean;
  /** Render edilecek öğe. Varsayılan `div`. */
  as?: React.ElementType;
  /** Tek çocuğu kök olarak kullanır. */
  asChild?: boolean;
}

const Inline = React.forwardRef<HTMLElement, InlineProps>(
  (
    { gap = "sm", rowGap, align = "center", justify, wrap = true, as: Comp = "div", asChild, className, ...props },
    ref,
  ) => {
    const Root = asChild ? Slot : Comp;
    return (
      <Root
        ref={ref}
        className={cn(
          "flex flex-row",
          wrap ? "flex-wrap" : "flex-nowrap",
          gapX[gap],
          gapY[rowGap ?? gap],
          alignClasses[align],
          justify && justifyClasses[justify],
          className,
        )}
        {...props}
      />
    );
  },
);
Inline.displayName = "Inline";

export { Inline };
