"use client";

/**
 * Fieldset + Legend — Form kontrollerini anlamsal olarak gruplar.
 *
 * - Yerel `<fieldset>`: `disabled` tüm alt form kontrollerine (input, select,
 *   textarea, button — Radix Checkbox/Switch dahil) tarayıcı tarafından yayılır;
 *   mevcut `disabled:` stilleri olduğu gibi çalışır.
 * - `legend` prop'u ya da `<Legend>` çocuğu (ilk çocuk olmalı) grubun adıdır.
 * - `description` ve `error` legend'den sonra çizilir ve `aria-describedby` ile
 *   gruba bağlanır; `error` varken `aria-invalid` + `role="alert"`.
 * - `LabeledField`, `Label` + kontrol ve `RadioGroup`/`Checkbox` ile birlikte kullanılır.
 * - Özel (form öğesi olmayan) kontroller `useFieldset()` ile `disabled` okuyabilir.
 */
import * as React from "react";

import { cn } from "@/lib/utils";

interface FieldsetContextValue {
  disabled: boolean;
}

const FieldsetContext = React.createContext<FieldsetContextValue>({ disabled: false });

/** En yakın Fieldset'in durumu (yoksa `{ disabled: false }`). */
export function useFieldset(): FieldsetContextValue {
  return React.useContext(FieldsetContext);
}

export type LegendVariant = "default" | "label";

export interface LegendProps extends React.HTMLAttributes<HTMLLegendElement> {
  /** `default` bölüm başlığı (text-base semibold); `label` alan etiketi boyutunda (text-sm medium). */
  variant?: LegendVariant;
}

const Legend = React.forwardRef<HTMLLegendElement, LegendProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <legend
      ref={ref}
      className={cn(
        "p-0 text-foreground [fieldset:disabled_&]:opacity-70",
        variant === "label" ? "text-sm font-medium leading-none" : "text-base font-semibold leading-tight",
        className,
      )}
      {...props}
    />
  ),
);
Legend.displayName = "Legend";

export interface FieldsetProps extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "title"> {
  /** Grup adı (`<Legend>` olarak ilk çocuk çizilir). Alternatif: `<Legend>` çocuğu. */
  legend?: React.ReactNode;
  /** Legend görünümü. */
  legendVariant?: LegendVariant;
  /** Yardımcı açıklama (legend altında). */
  description?: React.ReactNode;
  /** Grup düzeyi hata metni. */
  error?: React.ReactNode;
  /** Alanlar arası dikey boşluk. Varsayılan "md". */
  gap?: "sm" | "md" | "lg";
}

const gapClasses = { sm: "gap-2", md: "gap-4", lg: "gap-6" } as const;

const Fieldset = React.forwardRef<HTMLFieldSetElement, FieldsetProps>(
  (
    {
      legend,
      legendVariant,
      description,
      error,
      gap = "md",
      disabled = false,
      className,
      children,
      "aria-describedby": describedByProp,
      ...props
    },
    ref,
  ) => {
    const baseId = React.useId();
    const descriptionId = description ? `${baseId}-description` : undefined;
    const errorId = error ? `${baseId}-error` : undefined;
    const describedBy = [describedByProp, descriptionId, errorId].filter(Boolean).join(" ") || undefined;

    // <Legend> çocuğu verildiyse fieldset'in ilk çocuğu olarak öne alınır.
    const childArray = React.Children.toArray(children);
    const legendChildIndex = legend
      ? -1
      : childArray.findIndex((c) => React.isValidElement(c) && c.type === Legend);
    const legendNode = legend ? (
      <Legend variant={legendVariant}>{legend}</Legend>
    ) : legendChildIndex >= 0 ? (
      childArray[legendChildIndex]
    ) : null;
    const rest = legendChildIndex >= 0 ? childArray.filter((_, i) => i !== legendChildIndex) : childArray;

    const ctx = React.useMemo(() => ({ disabled: Boolean(disabled) }), [disabled]);

    return (
      <FieldsetContext.Provider value={ctx}>
        <fieldset
          ref={ref}
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className={cn(
            "m-0 min-w-0 border-0 p-0",
            description ? "[&>legend]:mb-1" : "[&>legend]:mb-3",
            className,
          )}
          {...props}
        >
          {legendNode}
          {description ? (
            <p id={descriptionId} className="mb-3 text-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
          <div className={cn("flex flex-col", gapClasses[gap])}>{rest}</div>
          {error ? (
            <p id={errorId} role="alert" className="mt-2 text-xs text-destructive">
              {error}
            </p>
          ) : null}
        </fieldset>
      </FieldsetContext.Provider>
    );
  },
);
Fieldset.displayName = "Fieldset";

export { Fieldset, Legend };
