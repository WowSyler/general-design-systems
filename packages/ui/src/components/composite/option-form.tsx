/**
 * OptionForm / OptionField — sema guduml seçenek formu.
 * Her alan bir OptionFieldSpec'tir; tipe gore kontrol secilir:
 * enum → SegmentedControl (≤ 3 secenek) ya da Select, boolean → Switch,
 * number → NumberField (+ nullable ise "sinirsiz" Switch), string → Input/Textarea.
 * Alan etiketleri/aciklamalari tuketiciden gelir. "Daha fazla", legend ve
 * artir/azalt `labels` ile ezilebilir; verilmeyenler `useDsMessagesFor({ optionForm: optionFormMessages })` sozlugunden
 * (`m.optionForm`, `m.quantity`). Deger API'si sozlesmeye uyar: `value` /
 * `defaultValue` / `onValueChange(next, changedName)`.
 */
"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cva } from "class-variance-authority";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { optionFormMessages } from "@/lib/dict/optionForm";
import { useControllableState } from "@/hooks/use-controllable-state";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { SegmentedControl } from "@/components/iconic/segmented-control";
import { NumberField } from "@/components/ui-extras/number-field";

interface OptionFieldBase {
  name: string;
  label: string;
  description?: string;
}

export type OptionFieldSpec =
  | (OptionFieldBase & {
      type: "enum";
      choices: { value: string; label: string }[];
      /** auto: ≤ 3 secenek SegmentedControl, fazlasi Select. */
      control?: "auto" | "segmented" | "select";
    })
  | (OptionFieldBase & { type: "boolean" })
  | (OptionFieldBase & {
      type: "number";
      min: number;
      max: number;
      step?: number;
    } & ({ nullable: true; nullLabel: string } | { nullable?: false; nullLabel?: never }))
  | (OptionFieldBase & {
      type: "string";
      placeholder?: string;
      maxLength: number;
      multiline?: boolean;
    });

export interface OptionFieldLabels {
  increment: string;
  decrement: string;
}

export interface OptionFieldProps {
  spec: OptionFieldSpec;
  value: unknown;
  onValueChange: (value: unknown) => void;
  /** Sayfada benzersiz on ek; kontrol id'si `${idPrefix}-${spec.name}` olur. */
  idPrefix: string;
  /** NumberField artir/azalt dugmelerinin adlari; verilmezse `m.quantity` sozlugu. */
  labels?: Partial<OptionFieldLabels>;
  /**
   * Sayi bicimi icin Intl yerel ayari (or. "en-US", sayfa dili). NumberField'a
   * iletilir; verilmezse NumberField varsayilani ("tr-TR") gecerlidir.
   */
  locale?: string;
}

export interface OptionFormLabels extends OptionFieldLabels {
  more: string;
  less: string;
  legend: string;
}

export interface OptionFormProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Gorunurluk filtresi tuketicide uygulanmis olmalidir. */
  fields: OptionFieldSpec[];
  /** Alan adi → deger (kontrollu). */
  value?: Record<string, unknown>;
  /** Baslangic degerleri (kontrolsuz). Varsayilan `{}`. */
  defaultValue?: Record<string, unknown>;
  /** Bir alan degisince: yeni tam kayit + degisen alanin adi. */
  onValueChange?: (next: Record<string, unknown>, changed: string) => void;
  /** Ilk N alan satir icinde, kalani "Daha fazla" altinda. Varsayilan: hepsi gorunur. */
  primaryCount?: number;
  /** Metin ezmeleri; verilmeyenler sozlukten (`m.optionForm`, `m.quantity`). */
  labels?: Partial<OptionFormLabels>;
  idPrefix: string;
  /** Sayi alanlarinin Intl yerel ayari; her OptionField'a iletilir. */
  locale?: string;
}

const optionFieldVariants = cva("flex min-w-0 gap-2", {
  variants: {
    layout: {
      stacked: "flex-col",
      inline: "flex-row items-center justify-between gap-3",
    },
  },
  defaultVariants: { layout: "stacked" },
});

/**
 * Sütun sayısı ekranın değil formun kendi genişliğinden çıkar: en çok üç sütun,
 * her biri en az 16rem. Dar bir panelde (ör. üç panelden biri) alanlar taşmaz.
 * 2rem = iki sütun arası (gap-4).
 */
const optionGridVariants = cva(
  "grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,max(16rem,calc((100%_-_2rem)/3))),1fr))]",
);

function clampNumber(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

const OptionField = React.forwardRef<HTMLDivElement, OptionFieldProps>(
  ({ spec, value, onValueChange, idPrefix, labels, locale }, ref) => {
    const controlId = `${idPrefix}-${spec.name}`;
    const labelId = `${controlId}-label`;
    const descId = spec.description ? `${controlId}-desc` : undefined;

    // nullable number: switch kapaninca donulecek son sayi
    const lastNumber = React.useRef<number | null>(null);
    if (spec.type === "number" && typeof value === "number") lastNumber.current = value;
    // Yazilirken min altinda kalan (henuz yayilmamis) sayi; alandan cikinca min'e kirpilir.
    const pendingBelowMin = React.useRef<number | null>(null);

    const description = spec.description ? (
      <p id={descId} className="text-xs text-muted-foreground">
        {spec.description}
      </p>
    ) : null;

    if (spec.type === "boolean") {
      return (
        <div ref={ref} className={optionFieldVariants()}>
          <div className={optionFieldVariants({ layout: "inline" })}>
            <Label id={labelId} htmlFor={controlId}>
              {spec.label}
            </Label>
            <Switch
              id={controlId}
              checked={value === true}
              onCheckedChange={(checked) => onValueChange(checked)}
              aria-describedby={descId}
            />
          </div>
          {description}
        </div>
      );
    }

    let control: React.ReactNode;
    // SegmentedControl bir div role=radiogroup; htmlFor hedefleyemez → aria-labelledby.
    let labelFor: string | undefined = controlId;

    if (spec.type === "enum") {
      const current = typeof value === "string" ? value : "";
      const mode =
        spec.control === "segmented" || spec.control === "select"
          ? spec.control
          : spec.choices.length <= 3
            ? "segmented"
            : "select";
      if (mode === "segmented") {
        labelFor = undefined;
        control = (
          <SegmentedControl
            id={controlId}
            options={spec.choices}
            value={current}
            onValueChange={onValueChange}
            aria-label={undefined}
            aria-labelledby={labelId}
            aria-describedby={descId}
            className="w-full"
          />
        );
      } else {
        control = (
          <Select value={current} onValueChange={onValueChange}>
            <SelectTrigger id={controlId} aria-describedby={descId}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {spec.choices.map((choice) => (
                <SelectItem key={choice.value} value={choice.value}>
                  {choice.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      }
    } else if (spec.type === "number") {
      const current = typeof value === "number" && Number.isFinite(value) ? value : null;
      const isNull = spec.nullable === true && value === null;
      const nullId = `${controlId}-null`;
      const { min, max } = spec;
      control = (
        <div className="flex flex-wrap items-center gap-3">
          {/* NumberField onBlur iletmez; focusout input'tan bu kaba kabarcikla ulasir. */}
          <div
            className="contents"
            onBlur={() => {
              const pending = pendingBelowMin.current;
              pendingBelowMin.current = null;
              if (pending !== null) onValueChange(min);
            }}
          >
            <NumberField
              id={controlId}
              value={isNull ? null : current}
              min={min}
              max={max}
              step={spec.step}
              locale={locale}
              disabled={isNull}
              onValueChange={(next) => {
                // Bos alan ara durumdur; null sadece "sinirsiz" switch'iyle uretilir.
                if (next === null) {
                  pendingBelowMin.current = null;
                  return;
                }
                // Yazarken min'e kirpma: "50" yazmak (min 10) once 10 yaymasin.
                // Min alti deger hic yayilmaz; alandan cikinca min'e kirpilir.
                if (next < min) {
                  pendingBelowMin.current = next;
                  return;
                }
                pendingBelowMin.current = null;
                onValueChange(clampNumber(next, min, max));
              }}
              aria-describedby={descId}
              incrementLabel={labels?.increment}
              decrementLabel={labels?.decrement}
              className="w-36"
            />
          </div>
          {spec.nullable === true ? (
            <div className="flex items-center gap-2">
              <Switch
                id={nullId}
                checked={isNull}
                aria-describedby={descId}
                onCheckedChange={(checked) =>
                  onValueChange(checked ? null : clampNumber(lastNumber.current ?? spec.min, spec.min, spec.max))
                }
              />
              <Label htmlFor={nullId}>{spec.nullLabel}</Label>
            </div>
          ) : null}
        </div>
      );
    } else {
      const current = typeof value === "string" ? value : "";
      control = spec.multiline ? (
        <Textarea
          id={controlId}
          value={current}
          maxLength={spec.maxLength}
          placeholder={spec.placeholder}
          onChange={(e) => onValueChange(e.target.value)}
          aria-describedby={descId}
          rows={3}
        />
      ) : (
        <Input
          id={controlId}
          value={current}
          maxLength={spec.maxLength}
          placeholder={spec.placeholder}
          onChange={(e) => onValueChange(e.target.value)}
          aria-describedby={descId}
        />
      );
    }

    return (
      <div ref={ref} className={optionFieldVariants()}>
        <Label id={labelId} htmlFor={labelFor}>
          {spec.label}
        </Label>
        {control}
        {description}
      </div>
    );
  }
);
OptionField.displayName = "OptionField";

const OptionForm = React.forwardRef<HTMLDivElement, OptionFormProps>(
  (
    {
      fields,
      value: valueProp,
      defaultValue,
      onValueChange,
      primaryCount,
      labels,
      idPrefix,
      locale,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ optionForm: optionFormMessages });
    const [values, setValues] = useControllableState<Record<string, unknown>>({
      value: valueProp,
      defaultValue: defaultValue ?? {},
    });
    const [open, setOpen] = React.useState(false);
    const split =
      primaryCount !== undefined && primaryCount >= 0 && primaryCount < fields.length
        ? primaryCount
        : fields.length;
    const primary = fields.slice(0, split);
    const secondary = fields.slice(split);
    const fieldLabels = { increment: labels?.increment, decrement: labels?.decrement };
    // "--" ayiraci: `more` adli bir alanin kontrol id'siyle carpismaz.
    const moreId = `${idPrefix}--more`;

    const renderField = (spec: OptionFieldSpec) => (
      <OptionField
        key={spec.name}
        spec={spec}
        value={values[spec.name]}
        idPrefix={idPrefix}
        labels={fieldLabels}
        locale={locale}
        onValueChange={(v) => {
          const next = { ...values, [spec.name]: v };
          setValues(next);
          onValueChange?.(next, spec.name);
        }}
      />
    );

    return (
      <div ref={ref} className={cn("w-full", className)} {...props}>
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">{labels?.legend ?? m.optionForm.legend}</legend>
          <div className={optionGridVariants()}>{primary.map(renderField)}</div>
          {secondary.length > 0 ? (
            <Collapsible open={open} onOpenChange={setOpen} className="mt-4">
              {/* Radix aria-controls'u sadece acikken verir. Kap forceMount + hidden ile
                  hep DOM'da (SSR'da da), boylece aria-controls hep gecerli. Kapta display
                  sinifi yok: .grid, [hidden]'in display:none'unu ezerdi. */}
              <CollapsibleTrigger asChild>
                <Button type="button" variant="ghost" size="sm" className="-ms-3" aria-controls={moreId}>
                  {open ? (labels?.less ?? m.optionForm.less) : (labels?.more ?? m.optionForm.more)}
                  <ChevronDown
                    aria-hidden="true"
                    className={cn("transition-transform motion-reduce:transition-none", open && "rotate-180")}
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent forceMount id={moreId} hidden={!open} className="mt-4">
                <div className={optionGridVariants()}>{secondary.map(renderField)}</div>
              </CollapsibleContent>
            </Collapsible>
          ) : null}
        </fieldset>
      </div>
    );
  }
);
OptionForm.displayName = "OptionForm";

export { OptionField, OptionForm, optionFieldVariants };
