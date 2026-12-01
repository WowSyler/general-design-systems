"use client";

/**
 * LanguageSelector — Dil/bolge secici.
 * DropdownMenu tabanli; her secenekte bayrak emojisi, dilin arayuz dilindeki
 * adi (`name`, birincil satir) ve kendi dilindeki adi (`nativeName`, alt
 * satir) bulunur, aktif dilde Check gorunur. Tetik dugmesi Globe ikonu +
 * kisa kod (orn. TR) tasir. Iki tetik varyanti vardir: "compact" yalnizca
 * Globe + kod gosterir, "full" bayrak + yerel ad + kod gosterir. Kontrollu/
 * kontrolsuz calisir. Cok dilli urun akislarinda (DeployLens, Dolap, Randevu,
 * GlowScan, Fisly) arayuz dilini degistirmek icin kullanilir.
 * `LanguageSelectorTrigger` tetik dugmesinin kendisidir (dropdown kodu
 * olmadan); menu tembel yuklenirken ayni isaretlemeyi gostermek icin
 * tek basina kullanilabilir.
 */
import * as React from "react";
import { Check, ChevronDown, Globe } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Tek bir dil/bolge secenegi. */
export interface LanguageSelectorOption {
  /** Benzersiz dil kodu, orn. "tr", "en". */
  value: string;
  /** Bayrak emojisi, orn. bayrak sembolu. */
  flag: string;
  /**
   * Dilin, su anki ARAYUZ dilindeki adi (kullanicinin okudugu dil).
   * Menude birincil (ust) satirda ve varsayilan tetik aria-label'inda
   * gorunur. Orn. arayuz Ingilizce ise Almanca icin "German"; arayuz
   * Turkce ise "Almanca".
   */
  name: string;
  /**
   * Dilin KENDI dilindeki adi (endonim), arayuz dilinden bagimsizdir.
   * Menude alt satirda (soluk) ve "full" tetikte gorunur. Orn. "Deutsch",
   * "Türkçe", "中文".
   */
  nativeName: string;
  /** Tetikte gorunen kisa kod; verilmezse value buyuk harfe cevrilir. */
  code?: string;
}

export interface LanguageSelectorProps {
  /** Listelenecek diller. Verilmezse on tanimli set kullanilir. */
  languages?: LanguageSelectorOption[];
  /** Kontrollu secili dil kodu. */
  value?: string;
  /** Kontrolsuz baslangic dil kodu. Verilmezse ilk dil secilir. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Tetik gorunumu. compact: Globe + kod; full: bayrak + yerel ad + kod. */
  variant?: "compact" | "full";
  /** Menu basligi; varsayilan tetik aria-label'inin da on ekidir. Varsayilan "Dil secin". */
  label?: string;
  /**
   * Tetik dugmesinin aria-label'i. String ya da secili dilden etiket ureten
   * fonksiyon. Fonksiyon yalnizca secili bir dil varsa cagrilir (aksi halde
   * `label` kullanilir). Etiket, tetikte GORUNEN metni icermelidir (WCAG
   * 2.5.3): compact'ta kod (orn. "DE"), full'da `nativeName` + kod.
   * Varsayilan: compact `"{label}: {name} ({code})"`, full
   * `"{label}: {nativeName} {code}"`.
   */
  triggerAriaLabel?: string | ((selected: LanguageSelectorOption) => string);
  /** Menu hizalamasi. Varsayilan "end". */
  align?: "start" | "center" | "end";
  /** Statik onizleme icin menuyu acik baslatir. */
  defaultOpen?: boolean;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
}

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
const LanguageSelectorTrigger = React.forwardRef<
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
      size={variant === "compact" ? "sm" : "default"}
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
          <span className="truncate">{label}</span>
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

/** DeployLens/Dolap/Randevu/GlowScan/Fisly icin dengeli bir on tanimli dil seti. */
export const languageSelectorPresets: LanguageSelectorOption[] = [
  { value: "tr", flag: "🇹🇷", name: "Turkce", nativeName: "Türkçe", code: "TR" },
  { value: "en", flag: "🇬🇧", name: "Ingilizce", nativeName: "English", code: "EN" },
  { value: "de", flag: "🇩🇪", name: "Almanca", nativeName: "Deutsch", code: "DE" },
  { value: "fr", flag: "🇫🇷", name: "Fransizca", nativeName: "Français", code: "FR" },
  { value: "es", flag: "🇪🇸", name: "Ispanyolca", nativeName: "Español", code: "ES" },
  { value: "ar", flag: "🇸🇦", name: "Arapca", nativeName: "العربية", code: "AR" },
];

function shortCodeOf(lang: LanguageSelectorOption): string {
  return lang.code ?? lang.value.toUpperCase();
}

/** Tetik aria-label'i: gorunen metni (kod / yerel ad + kod) her zaman icerir. */
function triggerLabelOf(
  selected: LanguageSelectorOption | undefined,
  variant: "compact" | "full",
  label: string,
  custom: LanguageSelectorProps["triggerAriaLabel"]
): string {
  if (typeof custom === "string") return custom;
  if (!selected) return label;
  if (custom) return custom(selected);
  const code = shortCodeOf(selected);
  return variant === "full"
    ? `${label}: ${selected.nativeName} ${code}`
    : `${label}: ${selected.name} (${code})`;
}

const LanguageSelector = React.forwardRef<
  HTMLButtonElement,
  LanguageSelectorProps
>(
  (
    {
      languages = languageSelectorPresets,
      value,
      defaultValue,
      onValueChange,
      variant = "compact",
      label = "Dil secin",
      triggerAriaLabel,
      align = "end",
      defaultOpen = false,
      disabled,
      className,
      contentClassName,
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(defaultOpen);
    const [internalValue, setInternalValue] = React.useState(
      () => defaultValue ?? languages[0]?.value ?? ""
    );
    const currentValue = value ?? internalValue;
    const selected =
      languages.find((lang) => lang.value === currentValue) ?? languages[0];

    const handleSelect = (next: string) => {
      setInternalValue(next);
      onValueChange?.(next);
    };

    return (
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <LanguageSelectorTrigger
            ref={ref}
            variant={variant}
            label={selected ? (variant === "full" ? selected.nativeName : selected.name) : label}
            code={selected ? shortCodeOf(selected) : "--"}
            flag={selected?.flag}
            disabled={disabled}
            ariaLabel={triggerLabelOf(selected, variant, label, triggerAriaLabel)}
            className={className}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align={align}
          className={cn("min-w-[15rem]", contentClassName)}
        >
          <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
            {label}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {languages.map((lang) => {
            const isActive = lang.value === currentValue;
            return (
              <DropdownMenuItem
                key={lang.value}
                onSelect={() => handleSelect(lang.value)}
                className={cn("gap-3", isActive && "font-medium")}
              >
                <span
                  className="text-base leading-none"
                  aria-hidden="true"
                >
                  {lang.flag}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm text-foreground">
                    {lang.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {lang.nativeName}
                  </span>
                </span>
                <span className="tabular-nums text-xs text-muted-foreground">
                  {shortCodeOf(lang)}
                </span>
                <Check
                  className={cn(
                    "size-4 shrink-0 text-primary",
                    isActive ? "opacity-100" : "opacity-0"
                  )}
                  aria-hidden="true"
                />
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
);
LanguageSelector.displayName = "LanguageSelector";

export { LanguageSelector, LanguageSelectorTrigger };
