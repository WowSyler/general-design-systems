"use client";

/**
 * PlanCard — abonelik/paket karti.
 * Fiyatlandirma sayfalarinda (paywall, billing) plan secenegini gosterir;
 * one cikan plan icin ring + banner, mevcut plan icin rozet destekler.
 */
import * as React from "react";
import { Check, Minus } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { planCardMessages } from "@/lib/dict/planCard";

/** Özellik satırı (0.5.3): `included: false` → onay yerine soluk çizgi + ekran okuyucuda "Dahil değil". */
export interface PlanCardFeature {
  label: React.ReactNode;
  /** Varsayılan true. */
  included?: boolean;
}

function isPlanCardFeature(value: unknown): value is PlanCardFeature {
  return typeof value === "object" && value !== null && !React.isValidElement(value) && "label" in value;
}

export interface PlanCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Plan adi. */
  name: React.ReactNode;
  /** Fiyat (or. "₺149"). */
  price: React.ReactNode;
  /** Fiyat periyodu (or. "/ay"). */
  period?: React.ReactNode;
  /** Kisa plan aciklamasi. */
  description?: React.ReactNode;
  /**
   * Ozellik satirlari (Check ikonu ile listelenir). 0.5.3: öğe `{ label, included: false }` olabilir —
   * planda olmayan özellik onay işaretiyle değil, soluk çizgi ve "Dahil değil" ekiyle çizilir.
   */
  features?: Array<React.ReactNode | PlanCardFeature>;
  /** One cikan plan (ring + ust banner). */
  highlighted?: boolean;
  /** One cikan plan banner metni. */
  highlightLabel?: React.ReactNode;
  /** Kullanicinin mevcut plani mi? */
  current?: boolean;
  /** Alt aksiyon slotu (buton). */
  action?: React.ReactNode;
}

export const PlanCard = React.forwardRef<HTMLDivElement, PlanCardProps>(
  (
    {
      name,
      price,
      period,
      description,
      features,
      highlighted = false,
      highlightLabel: highlightLabelProp,
      current = false,
      action,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ planCard: planCardMessages });
    const highlightLabel = highlightLabelProp === undefined ? m.planCard.highlight : highlightLabelProp;
    return (
      <div
        ref={ref}
        className={cn(
          "relative flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow",
          highlighted && "ring-2 ring-primary shadow-glow",
          className,
        )}
        {...props}
      >
        {highlighted ? (
          <div className="bg-brand-gradient px-4 py-1.5 text-center text-xs font-semibold uppercase tracking-wide text-primary-foreground">
            {highlightLabel}
          </div>
        ) : null}
        <div className="flex flex-1 flex-col gap-4 p-6">
          <div className="flex items-start justify-between gap-2">
            <div className="text-base font-semibold">{name}</div>
            {current ? (
              <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {m.planCard.current}
              </span>
            ) : null}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold tracking-tight">{price}</span>
            {period ? (
              <span className="text-sm text-muted-foreground">{period}</span>
            ) : null}
          </div>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
          {features && features.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {features.map((feature, index) => {
                const item = isPlanCardFeature(feature) ? feature : { label: feature };
                const included = item.included !== false;
                return (
                  <li
                    key={index}
                    data-included={included ? undefined : "false"}
                    className={cn("flex items-start gap-2 text-sm", !included && "text-muted-foreground")}
                  >
                    {included ? (
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    ) : (
                      <Minus className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {item.label}
                      {included ? null : <span className="sr-only"> ({m.planCard.notIncluded})</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {action ? <div className="mt-auto w-full pt-2">{action}</div> : null}
        </div>
      </div>
    );
  },
);
PlanCard.displayName = "PlanCard";
