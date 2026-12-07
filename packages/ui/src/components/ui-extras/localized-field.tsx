"use client";

/**
 * LocalizedField — Çok dilli metin alanı (ürün adı, menü açıklaması vb.).
 *
 * - Dil sekmeleri (`locales`: kod ya da `{ code, label, flag }`), her dil için ayrı değer:
 *   `value` = `{ tr: "…", en: "…" }` + `defaultValue` + `onValueChange`.
 * - Boş diller sekmede nokta + ekran okuyucu metniyle ("çeviri eksik") işaretlenir; başlıkta
 *   eksik dil sayısı gösterilir.
 * - `requiredLocales` (varsayılan: ilk dil) boşsa alana `aria-invalid` + hata metni (alan
 *   ziyaret edildikten sonra ya da `showValidation` ile hemen).
 * - `onTranslate(from, to, text) => Promise<string>` verilirse kaynak dil dışındaki sekmelerde
 *   "Çevir" eylemi; beklerken düğme pasif, hata durumunda ileti.
 * - `multiline` → Textarea, aksi halde Input.
 */
import * as React from "react";
import { Languages, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { localizedFieldMessages } from "@/lib/dict/localizedField";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type LocalizedValue = Record<string, string>;

export interface LocalizedFieldLocale {
  /** Dil kodu (BCP 47, ör. "tr", "en", "ar"). */
  code: string;
  /** Sekme etiketi; verilmezse büyük harfli kod. */
  label?: string;
  /** Bayrak/ikon (dekoratif). */
  flag?: React.ReactNode;
}

/** Boş (yalnız boşluk dahil) dillerin kodları. */
export function getMissingLocales(value: LocalizedValue, codes: readonly string[]): string[] {
  return codes.filter((code) => !(value[code] ?? "").trim());
}

export interface LocalizedFieldProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  locales: Array<string | LocalizedFieldLocale>;
  value?: LocalizedValue;
  defaultValue?: LocalizedValue;
  onValueChange?: (value: LocalizedValue) => void;
  /** Etkin dil sekmesi (kontrollü). */
  activeLocale?: string;
  defaultActiveLocale?: string;
  onActiveLocaleChange?: (code: string) => void;
  /** Zorunlu diller; varsayılan ilk dil. Boş dizi → hiçbiri. */
  requiredLocales?: string[];
  /** Çeviri kaynağı; varsayılan ilk dil. */
  sourceLocale?: string;
  onTranslate?: (from: string, to: string, text: string) => Promise<string>;
  /** Zorunlu dil hatalarını hemen göster (form gönderiminde). */
  showValidation?: boolean;
  multiline?: boolean;
  rows?: number;
  label?: React.ReactNode;
  description?: React.ReactNode;
  placeholder?: string | ((locale: LocalizedFieldLocale) => string);
  maxLength?: number;
  disabled?: boolean;
  /** Alan adı öneki; her dil (etkin sekmeden bağımsız) gizli `${name}.${code}` alanı olarak gönderilir. */
  name?: string;
}

const normalizeLocale = (locale: string | LocalizedFieldLocale): LocalizedFieldLocale =>
  typeof locale === "string" ? { code: locale } : locale;

const LocalizedField = React.forwardRef<HTMLDivElement, LocalizedFieldProps>(
  (
    {
      locales: localesProp,
      value,
      defaultValue,
      onValueChange,
      activeLocale,
      defaultActiveLocale,
      onActiveLocaleChange,
      requiredLocales,
      sourceLocale,
      onTranslate,
      showValidation = false,
      multiline = false,
      rows = 3,
      label,
      description,
      placeholder,
      maxLength,
      disabled = false,
      name,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ localizedField: localizedFieldMessages });
    const uid = React.useId();
    const locales = React.useMemo(() => localesProp.map(normalizeLocale), [localesProp]);
    const codes = locales.map((l) => l.code);
    const first = codes[0] ?? "";
    const source = sourceLocale ?? first;
    const required = requiredLocales ?? (first ? [first] : []);
    const labelOf = (code: string) =>
      locales.find((l) => l.code === code)?.label ?? code.toLocaleUpperCase("tr-TR");

    const [values, setValues] = useControllableState<LocalizedValue>({
      value,
      defaultValue: defaultValue ?? {},
      onValueChange,
    });
    const [active, setActive] = useControllableState<string>({
      value: activeLocale,
      defaultValue: defaultActiveLocale ?? first,
      onValueChange: onActiveLocaleChange,
    });
    const [touched, setTouched] = React.useState<Set<string>>(() => new Set());
    const [pending, setPending] = React.useState<string | null>(null);
    const [translateError, setTranslateError] = React.useState<string | null>(null);

    const missing = getMissingLocales(values, codes);
    const missingSet = new Set(missing);
    const labelId = `${uid}-label`;
    const descriptionId = `${uid}-description`;
    const summaryId = `${uid}-summary`;

    const setLocaleValue = (code: string, text: string) => {
      setValues((prev) => ({ ...prev, [code]: text }));
    };

    const translate = async (to: string) => {
      if (!onTranslate) return;
      const text = values[source] ?? "";
      if (!text.trim()) return;
      setPending(to);
      setTranslateError(null);
      try {
        const result = await onTranslate(source, to, text);
        setLocaleValue(to, result);
      } catch {
        setTranslateError(to);
      } finally {
        setPending((p) => (p === to ? null : p));
      }
    };

    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel}
        className={cn("space-y-2", className)}
        {...props}
      >
        {label || missing.length > 0 ? (
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            {label ? (
              <label
                id={labelId}
                htmlFor={`${uid}-${active}`}
                className="text-sm font-medium leading-none text-foreground"
              >
                {label}
              </label>
            ) : (
              <span />
            )}
            {missing.length > 0 ? (
              <span id={summaryId} className="text-xs text-warning">
                {m.localizedField.missingCount(missing.length)}
              </span>
            ) : null}
          </div>
        ) : null}
        {description ? (
          <p id={descriptionId} className="text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}
        {name
          ? codes.map((code) => (
              <input key={code} type="hidden" name={`${name}.${code}`} value={values[code] ?? ""} />
            ))
          : null}
        <Tabs value={active} onValueChange={setActive}>
          <TabsList aria-label={m.localizedField.languages} className="h-auto flex-wrap justify-start">
            {locales.map((locale) => {
              const isMissing = missingSet.has(locale.code);
              return (
                <TabsTrigger key={locale.code} value={locale.code} className="gap-1.5">
                  {locale.flag ? <span aria-hidden="true">{locale.flag}</span> : null}
                  <span>{locale.label ?? locale.code.toLocaleUpperCase("tr-TR")}</span>
                  {isMissing ? (
                    <>
                      <span
                        aria-hidden="true"
                        data-missing-indicator=""
                        className={cn(
                          "size-1.5 rounded-full",
                          required.includes(locale.code) ? "bg-destructive" : "bg-warning"
                        )}
                      />
                      <span className="sr-only">, {m.localizedField.missing}</span>
                    </>
                  ) : null}
                </TabsTrigger>
              );
            })}
          </TabsList>
          {locales.map((locale) => {
            const code = locale.code;
            const inputId = `${uid}-${code}`;
            const errorId = `${uid}-${code}-error`;
            const isRequired = required.includes(code);
            const showError =
              isRequired && missingSet.has(code) && (showValidation || touched.has(code));
            const canTranslate =
              onTranslate !== undefined && code !== source && (values[source] ?? "").trim() !== "";
            const ph = typeof placeholder === "function" ? placeholder(locale) : placeholder;
            const describedBy =
              [description ? descriptionId : null, showError ? errorId : null]
                .filter(Boolean)
                .join(" ") || undefined;
            const fieldProps = {
              id: inputId,
              lang: code,
              dir: "auto" as const,
              value: values[code] ?? "",
              placeholder: ph,
              maxLength,
              disabled: disabled || pending === code,
              "aria-required": isRequired || undefined,
              "aria-invalid": showError || undefined,
              "aria-describedby": describedBy,
              "aria-label": label ? undefined : `${ariaLabel ? `${ariaLabel} ` : ""}(${labelOf(code)})`,
              onBlur: () => setTouched((prev) => (prev.has(code) ? prev : new Set(prev).add(code))),
            };
            return (
              <TabsContent key={code} value={code} className="mt-2 space-y-2">
                {multiline ? (
                  <Textarea
                    {...fieldProps}
                    rows={rows}
                    onChange={(e) => setLocaleValue(code, e.target.value)}
                  />
                ) : (
                  <Input {...fieldProps} onChange={(e) => setLocaleValue(code, e.target.value)} />
                )}
                {showError || canTranslate || translateError === code ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 text-xs">
                      {showError ? (
                        <p id={errorId} className="text-destructive">
                          {m.localizedField.required}
                        </p>
                      ) : null}
                      {translateError === code ? (
                        <p role="alert" className="text-destructive">
                          {m.localizedField.translateError}
                        </p>
                      ) : null}
                    </div>
                    {canTranslate ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={disabled || pending !== null}
                        aria-label={m.localizedField.translate(labelOf(source), labelOf(code))}
                        aria-busy={pending === code || undefined}
                        onClick={() => void translate(code)}
                      >
                        {pending === code ? (
                          <Icon as={Loader2} size="sm" className="motion-safe:animate-spin" />
                        ) : (
                          <Icon as={Languages} size="sm" />
                        )}
                        {pending === code ? m.localizedField.translating : m.localizedField.translateShort}
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    );
  }
);
LocalizedField.displayName = "LocalizedField";

export { LocalizedField };
