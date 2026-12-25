"use client";

/**
 * PlanComparisonTable — planların özellik karşılaştırması; gerçek `<table>`.
 *
 * `PricingTable`'dan farkı: fiyat ve CTA zorunlu değildir, satırlar gruplanabilir, ilk sütun
 * yatay kaydırmada sabit kalır, mevcut plan işaretlenir ve eylemler en alttaki satırdadır.
 * Fiyat kartı da istiyorsanız `PricingTable` kullanın.
 */
import * as React from "react";
import { Check, Minus } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { planComparisonMessages } from "@/lib/dict/planComparison";
import { Badge } from "@/components/ui/badge";

export interface PlanComparisonPlan {
  id: string;
  name: React.ReactNode;
  /** Plan adının altındaki metin (ör. fiyat). */
  price?: React.ReactNode;
  /** Plan adının yanındaki rozet (ör. "En popüler"). */
  badge?: React.ReactNode;
  /** Kullanıcının planı: sütun vurgulanır, "Mevcut planınız" rozeti eklenir. */
  current?: boolean;
  /** Öne çıkan plan: sütun vurgulanır. */
  highlighted?: boolean;
  /** Son satırdaki eylem (düğme/bağlantı). */
  action?: React.ReactNode;
}

/** `true` → işaret, `false`/boş → eksik çizgisi (ikisinin de ekran okuyucu metni var); diğerleri olduğu gibi. */
export type PlanComparisonValue = React.ReactNode;

export interface PlanComparisonRow {
  id: string;
  label: React.ReactNode;
  /** Etiketin altındaki açıklama. */
  hint?: React.ReactNode;
  /** Plan kimliği → değer. */
  values: Record<string, PlanComparisonValue>;
}

export interface PlanComparisonGroup {
  id: string;
  /** Grup başlığı satırı; verilmezse başlıksız. */
  label?: React.ReactNode;
  rows: PlanComparisonRow[];
}

export interface PlanComparisonTableProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  plans: PlanComparisonPlan[];
  /** Tek gruplu tablo için satırlar. */
  rows?: PlanComparisonRow[];
  /** Başlıklı satır grupları; `rows`'tan sonra gelir. */
  groups?: PlanComparisonGroup[];
  /** Tablo başlığı. Varsayılan sözlükten ve yalnız ekran okuyucuya. */
  caption?: React.ReactNode;
  /** Başlığı görünür yapar. */
  captionVisible?: boolean;
  /** İlk sütunun başlığı. Varsayılan sözlükten "Özellik". */
  featureColumnLabel?: React.ReactNode;
  /** Mevcut plan rozetinin metni. */
  currentLabel?: React.ReactNode;
  /** `true` değerinin ekran okuyucu metni. Varsayılan sözlükten "Dahil". */
  includedLabel?: React.ReactNode;
  /** `false`/boş değerin ekran okuyucu metni. Varsayılan sözlükten "Dahil değil". */
  notIncludedLabel?: React.ReactNode;
  /** Eylem satırının başlığı. Varsayılan sözlükten ve yalnız ekran okuyucuya. */
  actionsLabel?: React.ReactNode;
  /** Eylem satırının başlığını görünür yapar. */
  actionsLabelVisible?: boolean;
  /**
   * Dar alan: `scroll` (varsayılan) sütunları okunur genişlikte tutar, tablo yana kayar. `fit`, tablonun durduğu
   * alan 640px'ten darsa (pencere değil, kap) sütun alt sınırını kaldırıp boşlukları daraltır: kısa değerli üç plan
   * 360px'e sığar. `fit` genişliği kaptan alır; içeriğine göre daralan bir kaba (`w-fit`, `inline-block`) koymayın.
   */
  narrow?: "scroll" | "fit";
  /** Tablonun altındaki dipnot. */
  footnote?: React.ReactNode;
  density?: "compact" | "comfortable";
}

const PlanComparisonTable = React.forwardRef<HTMLDivElement, PlanComparisonTableProps>(
  (
    {
      plans,
      rows,
      groups,
      caption,
      captionVisible = false,
      featureColumnLabel,
      currentLabel,
      includedLabel,
      notIncludedLabel,
      actionsLabel,
      actionsLabelVisible = false,
      narrow = "scroll",
      footnote,
      density = "comfortable",
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ planComparison: planComparisonMessages }).planComparison;
    const captionId = React.useId();
    const allGroups: PlanComparisonGroup[] = [
      ...(rows && rows.length > 0 ? [{ id: "rows", rows }] : []),
      ...(groups ?? []),
    ];
    const fit = narrow === "fit";
    const cell = cn(
      density === "compact" ? "px-3 py-2" : "px-4 py-3",
      fit && "break-words px-1.5",
      fit && (density === "compact" ? "[@container_(min-width:640px)]:px-3" : "[@container_(min-width:640px)]:px-4")
    );
    // Rozet metni tek satırdır; dar sütunda sütunu genişletmesin.
    const badge = fit ? "max-w-full whitespace-normal text-center" : undefined;
    // Sabit sütun altından kayan içeriği göstermesin: zemini opak.
    const sticky = "sticky start-0 z-raised bg-card";
    const tint = (plan: PlanComparisonPlan) =>
      plan.current || plan.highlighted ? "bg-primary/[0.06]" : undefined;

    const hasActions = plans.some((plan) => plan.action);

    const renderValue = (value: PlanComparisonValue) => {
      if (value === true) {
        return (
          <>
            <Check className="mx-auto size-4 text-success" aria-hidden="true" />
            <span className="sr-only">{includedLabel ?? m.included}</span>
          </>
        );
      }
      if (value === false || value === null || value === undefined) {
        return (
          <>
            <Minus className="mx-auto size-4 text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">{notIncludedLabel ?? m.notIncluded}</span>
          </>
        );
      }
      return value;
    };

    return (
      <div ref={ref} className={cn("w-full", className)} {...props}>
        <div
          role="region"
          aria-labelledby={captionId}
          // Yatay kaydırılabilir bölge klavyeyle de odaklanıp kaydırılabilsin.
          tabIndex={0}
          className={cn(
            "relative w-full overflow-x-auto rounded-xl border border-border bg-card text-card-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            // Kap sorgusunun kabı. Tailwind 3 ve 4'te aynı kuralı veren biçim; `@container` sınıfı 3'te yoktur.
            fit && "[container-type:inline-size]"
          )}
        >
          <table className="w-full border-separate border-spacing-0 text-sm">
            <caption
              id={captionId}
              className={captionVisible ? cn(cell, "text-start text-base font-semibold text-foreground") : "sr-only"}
            >
              {caption ?? m.caption}
            </caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className={cn(cell, sticky, fit ? "[@container_(min-width:640px)]:min-w-32" : "min-w-32", "border-b border-border text-start align-bottom font-medium text-muted-foreground")}
                >
                  {featureColumnLabel ?? m.feature}
                </th>
                {plans.map((plan) => (
                  <th
                    key={plan.id}
                    scope="col"
                    className={cn(cell, tint(plan), fit ? "[@container_(min-width:640px)]:min-w-28" : "min-w-28", "border-b border-border text-center align-bottom font-normal")}
                  >
                    <span className="flex flex-col items-center gap-1">
                      {plan.current ? <Badge className={badge}>{currentLabel ?? m.current}</Badge> : null}
                      {plan.badge ? <Badge variant="secondary" className={badge}>{plan.badge}</Badge> : null}
                      <span className="font-semibold text-foreground">{plan.name}</span>
                      {plan.price ? <span className="tabular-nums text-muted-foreground">{plan.price}</span> : null}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            {allGroups.map((group, groupIndex) => (
              <tbody
                key={group.id}
                // Son satırın çizgisi dış çerçeveyle üst üste binmesin.
                className={cn(
                  !hasActions && groupIndex === allGroups.length - 1 && "[&>tr:last-child>*]:border-b-0"
                )}
              >
                {group.label ? (
                  <tr>
                    <th
                      scope="rowgroup"
                      colSpan={plans.length + 1}
                      className="border-b border-border bg-muted p-0 text-start text-xs font-semibold text-foreground"
                    >
                      <span className={cn(cell, "sticky start-0 inline-block")}>{group.label}</span>
                    </th>
                  </tr>
                ) : null}
                {group.rows.map((row) => (
                  <tr key={row.id}>
                    <th
                      scope="row"
                      className={cn(cell, sticky, "max-w-48 border-b border-border text-start font-medium text-foreground")}
                    >
                      {row.label}
                      {row.hint ? (
                        <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{row.hint}</span>
                      ) : null}
                    </th>
                    {plans.map((plan) => (
                      <td
                        key={plan.id}
                        className={cn(cell, tint(plan), "border-b border-border text-center tabular-nums text-foreground")}
                      >
                        {renderValue(row.values[plan.id])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
            {hasActions ? (
              <tfoot>
                <tr>
                  <th scope="row" className={cn(cell, sticky, "text-start font-normal")}>
                    <span className={actionsLabelVisible ? "font-medium text-foreground" : "sr-only"}>{actionsLabel ?? m.actions}</span>
                  </th>
                  {plans.map((plan) => (
                    <td key={plan.id} className={cn(cell, tint(plan), "text-center")}>
                      {plan.action}
                    </td>
                  ))}
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>
        {footnote ? <p className="mt-3 text-xs text-muted-foreground">{footnote}</p> : null}
      </div>
    );
  }
);
PlanComparisonTable.displayName = "PlanComparisonTable";

export { PlanComparisonTable };
