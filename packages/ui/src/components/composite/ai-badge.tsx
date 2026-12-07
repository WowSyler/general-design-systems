"use client";

/**
 * AiBadge — küçük "AI" işareti (yapay zekâ ile üretilmiş içerik).
 *
 * - `variant`: `subtle` (varsayılan, tonlu yüzey) · `solid` (dolu marka rengi).
 * - `size`: `sm` · `md`.
 * - Görünen kısa etiket ("AI") ekran okuyucudan gizlenir; yerine sözlükteki
 *   açıklama ("Yapay zekâ ile oluşturuldu") okunur.
 */
import * as React from "react";
import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { aiBadgeMessages } from "@/lib/dict/aiBadge";
import { Icon } from "@/components/ui/icon";

export type AiBadgeVariant = "subtle" | "solid";
export type AiBadgeSize = "sm" | "md";

export interface AiBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: AiBadgeVariant;
  size?: AiBadgeSize;
  /** Görünen kısa etiket. Varsayılan sözlükten "AI". */
  label?: React.ReactNode;
  /** Ekran okuyucu metni. Varsayılan sözlükten "Yapay zekâ ile oluşturuldu". */
  description?: string;
  /** Parıltı ikonunu gizler. */
  hideIcon?: boolean;
}

const AiBadge = React.forwardRef<HTMLSpanElement, AiBadgeProps>(
  (
    { variant = "subtle", size = "sm", label, description, hideIcon = false, className, title, ...props },
    ref
  ) => {
    const m = useDsMessagesFor({ aiBadge: aiBadgeMessages });
    const text = description ?? m.aiBadge.description;
    return (
      <span
        ref={ref}
        data-slot="ai-badge"
        title={title ?? text}
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-full border font-semibold leading-none tracking-wide",
          size === "sm" ? "h-5 px-1.5 text-2xs" : "h-6 px-2 text-xs",
          variant === "solid"
            ? "border-transparent bg-primary text-primary-foreground"
            : "border-primary-border bg-primary-subtle text-primary-subtle-foreground",
          className
        )}
        {...props}
      >
        {!hideIcon ? <Icon as={Sparkles} size="xs" /> : null}
        <span aria-hidden="true">{label ?? m.aiBadge.label}</span>
        <span className="sr-only">{text}</span>
      </span>
    );
  }
);
AiBadge.displayName = "AiBadge";

export { AiBadge };
