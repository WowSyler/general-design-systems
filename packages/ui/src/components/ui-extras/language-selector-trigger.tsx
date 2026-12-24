"use client";

/**
 * LanguageSelectorTrigger — LanguageSelector'in tetik dugmesi, dropdown kodu
 * olmadan. Kendi modulundedir: yalnizca tetigi import eden tuketici
 * (orn. menu tembel yuklenirken ayni isaretlemeyi gosteren yer tutucu)
 * Radix DropdownMenu'yu yuklemez. LanguageSelector bunu buradan alir.
 */
import * as React from "react";
import { ChevronDown, Globe } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface LanguageSelectorTriggerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /**
   * Dilin gorunen adi. "full" varyantta gorunur (LanguageSelector burada
   * `nativeName` verir); "compact" varyantta yalniz varsayilan aria-label'da
   * kullanilir.
   */
  label: string;
  /** Tetikte gorunen kisa kod, orn. "DE". */
  code: string;
  /** compact: Globe + kod; full: bayrak + ad + kod. Varsayilan "compact". */
  variant?: "compact" | "full";
  /** "full" varyantta adin onundeki bayrak emojisi (aria-hidden). */
  flag?: string;
  /**
   * Erisilebilir ad. Gorunen metni (compact'ta kod, full'da ad + kod)
   * icermelidir (WCAG 2.5.3). Varsayilan: compact `"{label} ({code})"`,
   * full `"{label} {code}"`.
   */
  ariaLabel?: string;
}

/**
 * LanguageSelector'in tetik dugmesi: ayni Button varyanti, siniflar, icerik
 * ve ARIA. Menu acikken chevron `data-state="open"` ile doner (Radix
 * DropdownMenuTrigger bu ozelligi verir); tek basina kapali gorunur.
 * Ek button ozellikleri (`aria-haspopup`, `data-state`, olay yoneticileri)
 * ve ref butona iner.
 */
export const LanguageSelectorTrigger = React.forwardRef<
  HTMLButtonElement,
  LanguageSelectorTriggerProps
>(
  (
    { label, code, variant = "compact", flag, ariaLabel, className, type = "button", ...props },
    ref
  ) => (
    <Button
      ref={ref}
      type={type}
      variant="outline"
      size={variant === "compact" ? "sm" : "md"}
      aria-label={
        ariaLabel ?? (variant === "full" ? `${label} ${code}` : `${label} (${code})`)
      }
      className={cn(
        "group/lang-trigger gap-2 font-medium",
        variant === "full" && "min-w-[10rem] justify-between",
        className
      )}
      {...props}
    >
      {variant === "full" ? (
        <span className="flex min-w-0 items-center gap-2">
          {flag ? (
            <span className="text-base leading-none" aria-hidden="true">
              {flag}
            </span>
          ) : null}
          {/* Boşluk metni: ad ile kod arasında (flex içinde çizilmez) — "EnglishEN" değil "English EN" (WCAG 2.5.3). */}
          <span className="truncate">{label}</span>{" "}
          <span className="tabular-nums text-xs text-muted-foreground">
            {code}
          </span>
        </span>
      ) : (
        <span className="flex items-center gap-2">
          <Globe className="size-4 shrink-0 opacity-70" aria-hidden="true" />
          <span className="tabular-nums">{code}</span>
        </span>
      )}
      <ChevronDown
        className="size-4 shrink-0 opacity-60 transition-transform duration-200 group-data-[state=open]/lang-trigger:rotate-180"
        aria-hidden="true"
      />
    </Button>
  )
);
LanguageSelectorTrigger.displayName = "LanguageSelectorTrigger";
