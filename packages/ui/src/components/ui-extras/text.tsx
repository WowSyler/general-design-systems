/**
 * Text — Tipografi primitive'i. `variant` token'daki metin stillerine
 * (`scales.textStyles`) birebir eşlenir: boyut, satır yüksekliği, ağırlık,
 * harf aralığı ve yazı ailesi tek sınıf grubundan gelir.
 *
 * - Polimorfik: `as` ile öğe (varsayılan `p`; `span`, `div`, `label`…) ya da
 *   `asChild` ile tek çocuğun kendisi (Radix `Slot`).
 * - `tone` verilmezse renk ATANMAZ (ebeveynden kalıtılır).
 * - `weight` token ağırlığını ezer; `align` mantıksaldır (`start`/`end`).
 * - `truncate` tek satır üç nokta; `lineClamp` (1–6) çok satır kırpma.
 */
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "@/lib/utils";

/** `scales.textStyles` anahtarlarıyla birebir. */
export type TextVariant =
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "bodyLg"
  | "body"
  | "bodySm"
  | "label"
  | "caption"
  | "overline"
  | "code";

export type TextTone =
  | "neutral"
  | "muted"
  | "primary"
  | "success"
  | "warning"
  | "destructive"
  | "info";

export type TextWeight = "regular" | "medium" | "semibold" | "bold";
export type TextAlign = "start" | "center" | "end";
export type TextLineClamp = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Token metin stili → sınıflar. Değerler `scales.textStyles` ile aynıdır
 * (px → Tailwind ölçeği; satır yüksekliği ve harf aralığı birebir).
 */
export const textVariantClasses: Record<TextVariant, string> = {
  display: "font-display text-5xl font-bold leading-[1.1] tracking-[-0.03em]",
  h1: "font-display text-4xl font-bold leading-[1.15] tracking-[-0.025em]",
  h2: "font-display text-3xl font-semibold leading-[1.2] tracking-[-0.02em]",
  h3: "font-display text-2xl font-semibold leading-[1.25] tracking-[-0.015em]",
  h4: "font-sans text-xl font-semibold leading-[1.3] tracking-[-0.01em]",
  bodyLg: "font-sans text-lg font-normal leading-[1.6] tracking-normal",
  body: "font-sans text-base font-normal leading-[1.5] tracking-normal",
  bodySm: "font-sans text-sm font-normal leading-[1.45] tracking-normal",
  label: "font-sans text-sm font-medium leading-[1.25] tracking-normal",
  caption: "font-sans text-xs font-normal leading-[1.4] tracking-[0.01em]",
  overline: "font-sans text-2xs font-semibold uppercase leading-[1.3] tracking-[0.06em]",
  code: "font-mono text-[13px] font-normal leading-[1.5] tracking-normal",
};

export const textToneClasses: Record<TextTone, string> = {
  neutral: "text-foreground",
  muted: "text-muted-foreground",
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
};

const weightClasses: Record<TextWeight, string> = {
  regular: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
};

const alignClasses: Record<TextAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

const lineClampClasses: Record<TextLineClamp, string> = {
  1: "line-clamp-1",
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
  5: "line-clamp-5",
  6: "line-clamp-6",
};

export interface TextStyleOptions {
  variant?: TextVariant;
  tone?: TextTone;
  weight?: TextWeight;
  align?: TextAlign;
  truncate?: boolean;
  lineClamp?: TextLineClamp;
}

/** Text/Heading ortak sınıf üreticisi (diğer bileşenlerde de kullanılabilir). */
export function textStyles({
  variant = "body",
  tone,
  weight,
  align,
  truncate,
  lineClamp,
}: TextStyleOptions = {}): string {
  return cn(
    textVariantClasses[variant],
    tone && textToneClasses[tone],
    weight && weightClasses[weight],
    align && alignClasses[align],
    truncate && "truncate",
    !truncate && lineClamp && lineClampClasses[lineClamp],
  );
}

export interface TextProps
  extends React.HTMLAttributes<HTMLElement>,
    TextStyleOptions {
  /** Render edilecek öğe. Varsayılan `p`. */
  as?: React.ElementType;
  /** Tek çocuğu öğe olarak kullanır (ör. `<label>`, router bağlantısı). */
  asChild?: boolean;
}

const Text = React.forwardRef<HTMLElement, TextProps>(
  (
    { as: Comp = "p", asChild, variant, tone, weight, align, truncate, lineClamp, className, ...props },
    ref,
  ) => {
    const Root = asChild ? Slot : Comp;
    return (
      <Root
        ref={ref}
        className={cn(textStyles({ variant, tone, weight, align, truncate, lineClamp }), className)}
        {...props}
      />
    );
  },
);
Text.displayName = "Text";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Başlık düzeyinin varsayılan görsel boyutu (yalnızca `size` verilmezse). */
const levelToVariant: Record<HeadingLevel, TextVariant> = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "bodyLg",
  6: "label",
};

export interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    Omit<TextStyleOptions, "variant"> {
  /** Anlamsal düzey → `h1`…`h6`. Varsayılan 2. */
  level?: HeadingLevel;
  /** Görsel boyut (düzeyden bağımsız). Verilmezse düzeye göre seçilir. */
  size?: TextVariant;
  /** Tek çocuğu başlık öğesi olarak kullanır (`level` o zaman etkisizdir; çocuk kendi `h*`'sini taşır). */
  asChild?: boolean;
}

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ level = 2, size, asChild, tone, weight, align, truncate, lineClamp, className, ...props }, ref) => {
    const Comp: React.ElementType = asChild ? Slot : (`h${level}` as const);
    const variant = size ?? levelToVariant[level];
    return (
      <Comp
        ref={ref}
        className={cn(
          textStyles({ variant, tone, weight, align, truncate, lineClamp }),
          // Düzey 5–6 gövde stilleri ağırlığı düşük; başlık olarak yarı kalın.
          !size && level >= 5 && !weight && "font-semibold",
          className,
        )}
        {...props}
      />
    );
  },
);
Heading.displayName = "Heading";

export { Text, Heading };
