"use client";

/**
 * Steps — ortak adım göstergesi (Faz 3: tek kanonik gösterge).
 * Çok adımlı akışlarda (onboarding, sihirbaz, kurulum) tamamlanan, aktif ve
 * bekleyen adımları gösterir. FormWizard ve SetupProgress bu bileşeni kullanır.
 *  - variant="default": daire + bağlantı çizgisi (sade).
 *  - variant="emphasis": aktif adımda halka, geçiş animasyonu, kalın numara
 *    (FormWizard / SetupProgress görünümü).
 *  - variant="chips": etiket çipleri (SetupProgress "bar" görünümü).
 */
import * as React from "react";
import { Check, Circle, CircleCheck, CircleDot } from "lucide-react";

import { cn } from "@/lib/utils";
import { getStepState, type StepState } from "./stepper-state";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { stepsMessages } from "@/lib/dict/steps";

export interface StepItem {
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Adımın isteğe bağlı olduğunu belirtir (etiket yanında rozet). */
  optional?: boolean;
}

export type StepsVariant = "default" | "emphasis" | "chips";

export interface StepsProps extends React.HTMLAttributes<HTMLOListElement> {
  /** Adım listesi. */
  steps: StepItem[];
  /** Aktif adım (0 tabanlı). steps.length ise tüm adımlar tamamlanmış sayılır. */
  current: number;
  /** Yerleşim yönü (chips varyantında yok sayılır). */
  orientation?: "horizontal" | "vertical";
  /** Görsel varyant. */
  variant?: StepsVariant;
  /** "İsteğe bağlı" rozet metni. */
  optionalLabel?: React.ReactNode;
}

const circleBase: Record<Exclude<StepsVariant, "chips">, string> = {
  default:
    "flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-medium",
  emphasis:
    "flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold tabular-nums transition-all duration-200",
};

const circleClasses: Record<Exclude<StepsVariant, "chips">, Record<StepState, string>> = {
  default: {
    done: "border-primary bg-primary text-primary-foreground shadow-sm",
    current: "border-primary text-primary",
    upcoming: "border-border text-muted-foreground",
  },
  emphasis: {
    done: "border-primary bg-primary text-primary-foreground shadow-sm",
    current: "border-primary text-primary ring-4 ring-primary/15",
    upcoming: "border-border text-muted-foreground",
  },
};

const connectorTransition: Record<Exclude<StepsVariant, "chips">, string> = {
  default: "",
  emphasis: "transition-colors duration-300",
};

const labelClasses: Record<StepState, string> = {
  done: "text-foreground",
  current: "text-foreground",
  upcoming: "text-muted-foreground",
};

const chipClasses: Record<StepState, string> = {
  done: "border-primary/40 bg-primary/10 text-foreground",
  current: "border-primary bg-primary/5 text-foreground ring-2 ring-primary/15",
  upcoming: "border-border bg-muted/40 text-muted-foreground",
};

const chipIcons: Record<StepState, React.ReactNode> = {
  done: <CircleCheck className="size-3.5 text-primary" aria-hidden="true" />,
  current: <CircleDot className="size-3.5 text-primary" aria-hidden="true" />,
  upcoming: <Circle className="size-3.5" aria-hidden="true" />,
};

export const Steps = React.forwardRef<HTMLOListElement, StepsProps>(
  (
    {
      steps,
      current,
      orientation = "horizontal",
      variant = "default",
      optionalLabel: optionalLabelProp,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ steps: stepsMessages });
    const optionalLabel = optionalLabelProp === undefined ? m.steps.optional : optionalLabelProp;
    if (variant === "chips") {
      return (
        <ol ref={ref} className={cn("flex flex-wrap gap-2", className)} {...props}>
          {steps.map((step, index) => {
            const state = getStepState(index, current);
            return (
              <li
                key={index}
                aria-current={state === "current" ? "step" : undefined}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-200",
                  chipClasses[state],
                )}
              >
                {chipIcons[state]}
                <span>{step.label}</span>
              </li>
            );
          })}
        </ol>
      );
    }

    const emphasis = variant === "emphasis";

    const renderCircle = (state: StepState, index: number) => (
      <div className={cn(circleBase[variant], circleClasses[variant][state])}>
        {state === "done" ? <Check className="size-4" aria-hidden="true" /> : index + 1}
      </div>
    );

    const renderLabel = (step: StepItem, state: StepState) =>
      emphasis ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={cn("text-sm font-medium", labelClasses[state])}>{step.label}</span>
          {step.optional ? (
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              {optionalLabel}
            </span>
          ) : null}
        </div>
      ) : (
        <div className={cn("text-sm font-medium", labelClasses[state])}>
          {step.label}
          {step.optional ? (
            <span className="ms-1.5 text-xs font-normal text-muted-foreground">
              ({optionalLabel})
            </span>
          ) : null}
        </div>
      );

    if (orientation === "vertical") {
      return (
        <ol ref={ref} className={cn("flex flex-col", className)} {...props}>
          {steps.map((step, index) => {
            const state = getStepState(index, current);
            const isLast = index === steps.length - 1;
            return (
              <li
                key={index}
                aria-current={state === "current" ? "step" : undefined}
                className={cn("flex gap-3", !isLast && "pb-8")}
              >
                <div className="flex flex-col items-center">
                  {renderCircle(state, index)}
                  {!isLast ? (
                    <div
                      className={cn(
                        "mt-1 w-0.5 flex-1 rounded-full",
                        connectorTransition[variant],
                        state === "done" ? "bg-primary" : "bg-border",
                      )}
                    />
                  ) : null}
                </div>
                <div className="pt-1.5">
                  {renderLabel(step, state)}
                  {step.description ? (
                    <div
                      className={cn(
                        "text-muted-foreground",
                        emphasis ? "text-xs" : "text-sm",
                      )}
                    >
                      {step.description}
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      );
    }

    return (
      <ol ref={ref} className={cn("flex w-full", className)} {...props}>
        {steps.map((step, index) => {
          const state = getStepState(index, current);
          const isLast = index === steps.length - 1;
          return (
            <li
              key={index}
              aria-current={state === "current" ? "step" : undefined}
              className={cn("flex min-w-0 flex-col", !isLast && "flex-1")}
            >
              <div className="flex items-center">
                {renderCircle(state, index)}
                {!isLast ? (
                  <div
                    className={cn(
                      "mx-2 h-0.5 flex-1 rounded-full",
                      connectorTransition[variant],
                      state === "done" ? "bg-primary" : "bg-border",
                    )}
                  />
                ) : null}
              </div>
              {emphasis ? (
                /* Dar ekranda (0.7.5) default ile aynı: kelime kırılır, açıklama <sm'de gizlenir */
                <div className="mt-2 pe-2 [overflow-wrap:anywhere] sm:pe-4">
                  {renderLabel(step, state)}
                  {step.description ? (
                    <div className="hidden text-xs text-muted-foreground sm:block">{step.description}</div>
                  ) : null}
                </div>
              ) : (
                /* Dar ekranda metin kelime sınırında kırılır; açıklama <sm'de gizlenir */
                <div className="mt-2 pe-2 [overflow-wrap:anywhere] sm:pe-4">
                  {renderLabel(step, state)}
                  {step.description ? (
                    <div className="hidden text-sm text-muted-foreground sm:block">
                      {step.description}
                    </div>
                  ) : null}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    );
  },
);
Steps.displayName = "Steps";
