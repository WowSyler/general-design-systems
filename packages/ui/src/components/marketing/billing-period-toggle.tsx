"use client";

/**
 * BillingPeriodToggle — aylık / yıllık faturalama geçişi.
 * `SegmentedControl variant="compact"` üzerine ince sarmalayıcıdır (radiogroup, ok tuşları);
 * yıllık seçeneğe tasarruf rozeti ekler. Rozet seçeneğin erişilebilir adının parçasıdır.
 */
import * as React from "react";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { billingPeriodMessages } from "@/lib/dict/billingPeriod";
import { SegmentedControl } from "@/components/iconic/segmented-control";

export type BillingPeriod = "monthly" | "yearly";

export interface BillingPeriodToggleProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onChange" | "defaultValue"> {
  value?: BillingPeriod;
  /** Varsayılan "monthly". */
  defaultValue?: BillingPeriod;
  onValueChange?: (value: BillingPeriod) => void;
  monthlyLabel?: React.ReactNode;
  yearlyLabel?: React.ReactNode;
  /** Yıllık seçeneğin yanındaki tasarruf rozeti (ör. "2 ay bedava"). */
  savingsLabel?: React.ReactNode;
}

const BillingPeriodToggle = React.forwardRef<HTMLDivElement, BillingPeriodToggleProps>(
  (
    {
      value,
      defaultValue = "monthly",
      onValueChange,
      monthlyLabel,
      yearlyLabel,
      savingsLabel,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ billingPeriod: billingPeriodMessages }).billingPeriod;
    return (
      <SegmentedControl
        ref={ref}
        variant="compact"
        aria-label={ariaLabel ?? (props["aria-labelledby"] ? undefined : m.label)}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next as BillingPeriod)}
        options={[
          { value: "monthly", label: monthlyLabel ?? m.monthly },
          {
            value: "yearly",
            label: savingsLabel ? (
              <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5">
                <span>{yearlyLabel ?? m.yearly}</span>{" "}
                <span className="rounded-full bg-success/15 px-1.5 py-0.5 text-2xs font-semibold text-foreground">
                  {savingsLabel}
                </span>
              </span>
            ) : (
              (yearlyLabel ?? m.yearly)
            ),
          },
        ]}
        {...props}
      />
    );
  }
);
BillingPeriodToggle.displayName = "BillingPeriodToggle";

export { BillingPeriodToggle };
