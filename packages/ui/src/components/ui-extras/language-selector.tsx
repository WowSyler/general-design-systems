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
 * olmadan, ayri modulde: ./language-selector-trigger); menu tembel
 * yuklenirken ayni isaretlemeyi gostermek icin tek basina kullanilabilir.
 */
import * as React from "react";
import { Check } from "lucide-react";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { languageSelectorMessages } from "@/lib/dict/languageSelector";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
// Not re-exported here: the package index exports it from its own module, so
// a consumer importing only the trigger does not load DropdownMenu.
import { LanguageSelectorTrigger } from "./language-selector-trigger";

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
  /**
   * Yerel adin BCP 47 dil etiketi (0.7) — menudeki `nativeName` satirina `lang` olarak yazilir,
   * ekran okuyucu adi kendi dilinin sesiyle okur. Verilmezse `value` kullanilir; `value` bir dil
   * etiketi degilse (orn. "turkce") burada gecerli etiketi verin.
   */
  lang?: string;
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
  /** Menu basligi; varsayilan tetik aria-label'inin da on ekidir. Varsayilan `m.languageSelector.label` ("Dil seçin"). */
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
  /**
   * Menu modal mi (0.7; Radix `DropdownMenu modal`). Varsayilan true: acikken disaridaki icerik
   * etkilesime kapali ve kaydirma kilitli. `false`: ust cubukta kaydirma/odak kilidi olmadan acilir.
   */
  modal?: boolean;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
}

/** DeployLens/Dolap/Randevu/GlowScan/Fisly icin dengeli bir on tanimli dil seti. */
export const languageSelectorPresets: LanguageSelectorOption[] = [
  { value: "tr", flag: "🇹🇷", name: "Türkçe", nativeName: "Türkçe", code: "TR" },
  { value: "en", flag: "🇬🇧", name: "İngilizce", nativeName: "English", code: "EN" },
  { value: "de", flag: "🇩🇪", name: "Almanca", nativeName: "Deutsch", code: "DE" },
  { value: "fr", flag: "🇫🇷", name: "Fransızca", nativeName: "Français", code: "FR" },
  { value: "es", flag: "🇪🇸", name: "İspanyolca", nativeName: "Español", code: "ES" },
  { value: "ar", flag: "🇸🇦", name: "Arapça", nativeName: "العربية", code: "AR" },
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
      label: labelProp,
      triggerAriaLabel,
      align = "end",
      defaultOpen = false,
      modal = true,
      disabled,
      className,
      contentClassName,
    },
    ref
  ) => {
    const m = useDsMessagesFor({ languageSelector: languageSelectorMessages });
    const label = labelProp ?? m.languageSelector.label;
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
      <DropdownMenu open={open} onOpenChange={setOpen} modal={modal}>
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
                // 0.7: secili dil ekran okuyucuya bildirilir (onceden yalniz gorsel onay isareti).
                role="menuitemradio"
                aria-checked={isActive}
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
                  <span lang={lang.lang ?? lang.value} className="truncate text-xs text-muted-foreground">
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

export { LanguageSelector };
