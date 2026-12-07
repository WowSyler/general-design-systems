"use client";

/**
 * StatusDot — Durum noktasi (DeployLens dagitim durumu / Randevu musaitlik).
 * cva ile renklendirilmis kucuk bir daire; cevrimici, mesgul, hata gibi
 * durumlari semantik tokenlarla gosterir. "running" varyantinda halka ve
 * nabiz animasyonu (animate-glow-pulse) ile canli surec belirtilir.
 * Opsiyonel gorunur etiket alir; her durum ekran okuyuculara duyurulur.
 */
import * as React from "react";
import type { VariantProps } from "class-variance-authority";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { statusDotMessages } from "@/lib/dict/statusDot";
import { cn } from "@/lib/utils";
import { statusDotVariants } from "./status-dot-variants";

type StatusDotVariant = NonNullable<
  VariantProps<typeof statusDotVariants>["variant"]
>;

export interface StatusDotProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children">,
    VariantProps<typeof statusDotVariants> {
  /** Noktanin yaninda gosterilecek opsiyonel gorunur etiket. */
  label?: React.ReactNode;
  /** Ekran okuyucu aciklamasi. Verilmezse varyanttan turetilir. */
  srLabel?: string;
}

const StatusDot = React.forwardRef<HTMLSpanElement, StatusDotProps>(
  (
    { variant, size, label, srLabel, className, ...props },
    ref
  ) => {
    const m = useDsMessagesFor({ statusDot: statusDotMessages });
    const resolvedVariant: StatusDotVariant = variant ?? "online";
    const accessibleLabel =
      srLabel ??
      (typeof label === "string" ? label : m.statusDot.status[resolvedVariant]);

    return (
      <span
        ref={ref}
        role="status"
        className={cn("inline-flex items-center gap-2 align-middle", className)}
        {...props}
      >
        <span
          className={cn(statusDotVariants({ variant: resolvedVariant, size }))}
          aria-hidden="true"
        />
        {label != null ? (
          <span className="text-sm font-medium text-foreground tabular-nums">
            {label}
          </span>
        ) : null}
        <span className="sr-only">{accessibleLabel}</span>
      </span>
    );
  }
);
StatusDot.displayName = "StatusDot";

export { StatusDot };
