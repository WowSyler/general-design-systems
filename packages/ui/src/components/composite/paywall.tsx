"use client";

/**
 * Paywall — abonelik satış ekranı (5 uygulamanın ortak monetizasyon kiti).
 *
 * Başlık (+ `hero` görsel/ikon slotu), `features` (onay ikonlu liste), plan
 * seçenekleri (`plans` → `PlanOptionGroup`; ya da `children` ile serbest içerik,
 * ör. `PlanCard` ızgarası), birincil CTA (`onSubscribe(selectedPlan)`), `trialNote`,
 * `onRestore` ("Satın alımları geri yükle") ve `legal` (koşullar/gizlilik
 * bağlantıları) slotları. Seçili plan `value` + `defaultValue` + `onValueChange`.
 *
 * PlanOptionGroup — kompakt, seçilebilir plan listesi: WAI-ARIA radio grubu
 * (roving tabindex, ok tuşları — RTL'de ters —, Home/End; devre dışı atlanır).
 */
import * as React from "react";
import { Check, Loader2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { paywallMessages } from "@/lib/dict/paywall";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useRadioGroupNavigation } from "@/hooks/use-radio-group-navigation";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

// ---------------------------------------------------------------- PlanOptionGroup

export interface PlanOptionItem {
  value: string;
  name: React.ReactNode;
  /** Fiyat (ör. "₺149,99"). */
  price: React.ReactNode;
  /** Periyot (ör. "/ay"). */
  period?: React.ReactNode;
  /** Alt satır (ör. "Aylık ₺83 — 12 ay"). */
  description?: React.ReactNode;
  /** Vurgu rozeti (ör. "%45 tasarruf"). */
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface PlanOptionGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  options: PlanOptionItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: "sm" | "md";
  disabled?: boolean;
}

const PlanOptionGroup = React.forwardRef<HTMLDivElement, PlanOptionGroupProps>(
  (
    {
      options,
      value: valueProp,
      defaultValue,
      onValueChange,
      size = "md",
      disabled = false,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ paywall: paywallMessages });
    const [value, setValue] = useControllableState<string | undefined>({
      value: valueProp,
      defaultValue,
      onValueChange: onValueChange as ((next: string | undefined) => void) | undefined,
    });
    const items = options.map((o) => ({ value: o.value, disabled: disabled || o.disabled }));
    const { getItemProps } = useRadioGroupNavigation({
      items,
      value,
      onSelect: (next) => setValue(next),
    });

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-label={ariaLabel ?? m.paywall.plans}
        aria-disabled={disabled || undefined}
        className={cn("flex flex-col gap-2", className)}
        {...props}
      >
        {options.map((option, index) => {
          const selected = option.value === value;
          const isDisabled = disabled || option.disabled;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={isDisabled}
              data-state={selected ? "checked" : "unchecked"}
              {...getItemProps(index)}
              onClick={() => setValue(option.value)}
              className={cn(
                "relative flex w-full items-center gap-3 rounded-lg border text-start transition-colors duration-base",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
                "disabled:cursor-not-allowed disabled:opacity-50",
                size === "sm" ? "px-3 py-2" : "px-4 py-3",
                selected
                  ? "border-primary bg-primary-subtle ring-1 ring-primary"
                  : "border-border bg-card hover:bg-muted/50"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                  selected ? "border-primary" : "border-input"
                )}
              >
                {selected ? <span className="size-2.5 rounded-full bg-primary" /> : null}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{option.name}</span>
                  {option.badge ? (
                    <span className="rounded-full bg-success-subtle px-2 py-0.5 text-2xs font-semibold text-success-subtle-foreground">
                      {option.badge}
                    </span>
                  ) : null}
                </span>
                {option.description ? (
                  <span className="text-xs text-muted-foreground">{option.description}</span>
                ) : null}
              </span>
              <span className="shrink-0 text-end">
                <span className="font-semibold tabular-nums">{option.price}</span>
                {option.period ? (
                  <span className="ms-0.5 text-xs text-muted-foreground">{option.period}</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    );
  }
);
PlanOptionGroup.displayName = "PlanOptionGroup";

// ---------------------------------------------------------------- Paywall

export interface PaywallProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "defaultValue" | "onChange"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Başlık üstü görsel/ikon slotu. */
  hero?: React.ReactNode;
  /** Özellik satırları (onay ikonuyla). */
  features?: React.ReactNode[];
  /** Plan seçenekleri (kompakt radio grubu). */
  plans?: PlanOptionItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** CTA metni. Varsayılan sözlükten "Devam et". */
  ctaLabel?: React.ReactNode;
  /** CTA tıklandığında seçili plan ile çağrılır. */
  onSubscribe?: (plan: string | undefined) => void;
  /** Satın alma sürüyor — CTA pasif + dönen ikon. */
  loading?: boolean;
  /** CTA altı not (ör. "7 gün ücretsiz, sonra ₺149,99/ay"). */
  trialNote?: React.ReactNode;
  /** "Satın alımları geri yükle" aksiyonu. */
  onRestore?: () => void;
  restoreLabel?: React.ReactNode;
  /** Koşullar / gizlilik bağlantıları slotu. */
  legal?: React.ReactNode;
  /** Kapat düğmesi (verilirse gösterilir). */
  onClose?: () => void;
  closeLabel?: string;
  /** Plan listesi yerine/ek serbest içerik (ör. PlanCard ızgarası). */
  children?: React.ReactNode;
}

const Paywall = React.forwardRef<HTMLElement, PaywallProps>(
  (
    {
      title,
      description,
      hero,
      features,
      plans,
      value: valueProp,
      defaultValue,
      onValueChange,
      ctaLabel,
      onSubscribe,
      loading = false,
      trialNote,
      onRestore,
      restoreLabel,
      legal,
      onClose,
      closeLabel,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ paywall: paywallMessages });
    const titleId = React.useId();
    const featuresId = React.useId();
    const firstEnabled = plans?.find((p) => !p.disabled)?.value;
    const [value, setValue] = useControllableState<string | undefined>({
      value: valueProp,
      defaultValue: defaultValue ?? firstEnabled,
      onValueChange: onValueChange as ((next: string | undefined) => void) | undefined,
    });

    return (
      <section
        ref={ref}
        aria-labelledby={titleId}
        aria-busy={loading || undefined}
        className={cn(
          "relative flex w-full flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground shadow",
          className
        )}
        {...props}
      >
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel ?? m.paywall.close}
            className="absolute end-3 top-3 inline-flex size-8 touch-hitbox items-center justify-center rounded-md text-muted-foreground transition-colors duration-base hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
          >
            <Icon as={X} size="sm" />
          </button>
        ) : null}

        <header className="flex flex-col items-center gap-2 text-center">
          {hero ? <div className="mb-1">{hero}</div> : null}
          <h2 id={titleId} className="text-2xl font-bold tracking-tight">
            {title}
          </h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </header>

        {features && features.length > 0 ? (
          <ul aria-label={m.paywall.features} id={featuresId} className="flex flex-col gap-2.5">
            {features.map((feature, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-subtle text-success-subtle-foreground">
                  <Icon as={Check} size="xs" />
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {plans && plans.length > 0 ? (
          <PlanOptionGroup
            options={plans}
            value={value}
            onValueChange={(next) => setValue(next)}
            disabled={loading}
          />
        ) : null}
        {children}

        <div className="flex flex-col gap-2">
          <Button
            size="lg"
            className="w-full"
            disabled={loading}
            onClick={() => onSubscribe?.(value)}
          >
            {loading ? <Icon as={Loader2} size="sm" className="motion-safe:animate-spin" /> : null}
            {ctaLabel ?? m.paywall.subscribe}
          </Button>
          {trialNote ? (
            <p className="text-center text-xs text-muted-foreground">{trialNote}</p>
          ) : null}
        </div>

        {onRestore || legal ? (
          <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground [&_a]:touch-hitbox">
            {onRestore ? (
              <button
                type="button"
                onClick={onRestore}
                disabled={loading}
                className="rounded-sm font-medium underline-offset-4 touch-hitbox hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:opacity-50"
              >
                {restoreLabel ?? m.paywall.restore}
              </button>
            ) : null}
            {legal ? <div className="flex flex-wrap items-center gap-x-3 gap-y-1 [&_a]:underline-offset-4 hover:[&_a]:underline">{legal}</div> : null}
          </footer>
        ) : null}
      </section>
    );
  }
);
Paywall.displayName = "Paywall";

export { Paywall, PlanOptionGroup };
