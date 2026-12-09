"use client";

/**
 * HeatCalendar — GitHub katki izgarasi tarzinda yogunluk takvimi.
 * 0-4 arasi yogunluk kademeleri hafta x 7 sutun akisiyla dizilir;
 * kademe renkleri bg-muted -> bg-primary literal haritasindan gelir.
 * Izgara role="img" ve ozet aria-label ile etiketlenir; yaninda sr-only veri
 * tablosu (hafta x gun yogunluk) bulunur.
 *
 * 0.7 — tarihli kip (`days`): her gun `{ date, value, tooltip? }`; izgara `weekStartsOn`dan
 * baslayan haftalara dizilir, araligin (`start`/`end`, verilmezse ilk/son gun) disindaki hucreler
 * bos kalir, hucre ipucu (`title`) tarih + deger, veri tablosu tarih satirlidir. `thresholds` ile
 * ham degerler kademelere cevrilir (iki kipte de); verilmezse degerler 0-4 kademedir (onceki gibi).
 */
import * as React from "react";
import { addDays, differenceInCalendarDays, startOfDay, startOfWeek } from "date-fns";

import { cn } from "@/lib/utils";
import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { chartMessages } from "@/lib/dict/chart";
import { heatCalendarMessages } from "@/lib/dict/heatCalendar";
import { dayKey } from "@/lib/schedule";
import { ChartDataTable } from "./chart-primitives";

type HeatLevel = 0 | 1 | 2 | 3 | 4;

/** Tarihli kipte bir gun (0.7). */
export interface HeatCalendarDay {
  /** Gun: `Date` ya da `"YYYY-MM-DD"` (yerel takvim gunu). */
  date: Date | string;
  /** Deger: `thresholds` yoksa 0-4 kademe, varsa ham deger (orn. gonderi sayisi). */
  value: number;
  /** Hucre ipucu ve veri tablosundaki metin. Varsayilan "<tarih>: <deger>". */
  tooltip?: string;
}

export interface HeatCalendarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * 0-4 arasi yogunluk degerleri; her 7 deger bir hafta sutunu olusturur. `thresholds` verilirse
   * ham degerdir. `days` verilince yok sayilir.
   */
  values?: number[];
  /** Gosterilecek hafta (sutun) sayisi (`values` kipi). Varsayilan 12. */
  weeks?: number;
  /** Izgaranin ustunde gosterilen aciklama etiketi. */
  label?: string;
  /** Tarihli gunler (0.7). Verilince izgara tarihlerden kurulur; ayni gun iki kez verilirse sonuncusu. */
  days?: HeatCalendarDay[];
  /** Araligin ilk gunu (0.7; `days`). Verilmezse en erken gun. Oncesi bos hucredir. */
  start?: Date | string;
  /** Araligin son gunu (0.7; `days`). Verilmezse en gec gun. Sonrasi bos hucredir. */
  end?: Date | string;
  /** Haftanin ilk gunu (0.7; `days`): 0 = pazar, 1 = pazartesi (varsayilan). */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Ham degerden kademeye esikler (0.7). Dort artan sayi: `[1, 3, 6, 10]` → 1-2 kademe 1, 3-5
   * kademe 2, 6-9 kademe 3, 10+ kademe 4; ilk esigin alti 0. `"auto"`: en yuksek degere gore
   * dort esit dilim (0 disindaki her deger en az kademe 1). Verilmezse degerler 0-4 kademedir.
   */
  thresholds?: readonly number[] | "auto";
  /**
   * Izgaranin ozet adini (`role="img"` `aria-label`) degistirir (0.7.1). Varsayilan ozet ve sayilarla cagrilir;
   * ek deger eklemek icin: `(summary, { total }) => \`${summary}, ${total} yayin\``. Verilmezse ozet degismez.
   */
  formatSummary?: (summary: string, stats: HeatCalendarSummaryStats) => string;
}

/** `formatSummary` sayilari (0.7.1). */
export interface HeatCalendarSummaryStats {
  /** Gorunen ad (`label` ya da sozluk). */
  label: string;
  /** Hafta (sutun) sayisi. */
  weeks: number;
  /** Araliktaki gun sayisi. */
  days: number;
  /** Kademesi 0'dan buyuk gun sayisi. */
  activeDays: number;
  /** Araliktaki ham degerlerin toplami (orn. toplam yayin). */
  total: number;
}

const levelClasses: Record<HeatLevel, string> = {
  0: "bg-muted",
  1: "bg-primary/25",
  2: "bg-primary/50",
  3: "bg-primary/75",
  4: "bg-primary",
};

const clampLevel = (value: number): HeatLevel => {
  if (value <= 0) return 0;
  if (value >= 4) return 4;
  return Math.round(value) as HeatLevel;
};

/** Ham degeri kademeye cevirir (0.7). */
export function heatCalendarLevel(
  value: number,
  thresholds: readonly number[] | "auto" | undefined,
  max = 0,
): HeatLevel {
  if (thresholds === undefined) return clampLevel(value);
  if (!(value > 0)) return 0;
  if (thresholds === "auto") {
    if (max <= 0) return 0;
    return Math.min(4, Math.max(1, Math.ceil((value / max) * 4))) as HeatLevel;
  }
  let level = 0;
  for (const t of thresholds.slice(0, 4)) if (value >= t) level += 1;
  return level as HeatLevel;
}

function toDay(input: Date | string): Date {
  if (typeof input !== "string") return startOfDay(input);
  const [y, m, d] = input.slice(0, 10).split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

interface DatedCell {
  key: string;
  date: Date;
  /** null: aralik disi (bos hucre). */
  level: HeatLevel | null;
  value: number | null;
  tooltip?: string;
}

const HeatCalendar = React.forwardRef<HTMLDivElement, HeatCalendarProps>(
  (
    {
      values = [],
      weeks = 12,
      label,
      days,
      start,
      end,
      weekStartsOn = 1,
      thresholds,
      formatSummary,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ chart: chartMessages, heatCalendar: heatCalendarMessages });
    const intlLocale = useDsIntlLocale();

    if (days) {
      return (
        <DatedHeatCalendar
          ref={ref}
          days={days}
          start={start}
          end={end}
          weekStartsOn={weekStartsOn}
          thresholds={thresholds}
          formatSummary={formatSummary}
          label={label}
          intlLocale={intlLocale}
          m={m}
          className={className}
          {...props}
        />
      );
    }

    const raw = values.slice(0, weeks * 7);
    const max = Math.max(0, ...raw);
    const cells = raw.map((v) => heatCalendarLevel(v, thresholds, max));
    const columns: HeatLevel[][] = [];
    for (let week = 0; week < weeks; week += 1) {
      const column = cells.slice(week * 7, week * 7 + 7);
      if (column.length === 0) break;
      columns.push(column);
    }

    const activeDays = cells.filter((level) => level > 0).length;
    const baseSummary = m.heatCalendar.summary(
      label ?? m.heatCalendar.label,
      columns.length,
      cells.length,
      activeDays
    );
    const summary = formatSummary
      ? formatSummary(baseSummary, {
          label: label ?? m.heatCalendar.label,
          weeks: columns.length,
          days: cells.length,
          activeDays,
          total: raw.reduce((sum, v) => sum + (Number.isFinite(v) ? v : 0), 0),
        })
      : baseSummary;

    return (
      <div ref={ref} className={cn("inline-flex flex-col gap-2", className)} {...props}>
        {label ? (
          <span className="text-xs font-medium text-muted-foreground">
            {label}
          </span>
        ) : null}
        <div role="img" aria-label={summary} className="flex gap-1">
          {columns.map((column, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {column.map((level, dayIndex) => (
                <div
                  key={dayIndex}
                  className={cn("size-3 rounded-[3px]", levelClasses[level])}
                />
              ))}
            </div>
          ))}
        </div>
        <Legend less={m.heatCalendar.less} more={m.heatCalendar.more} />
        <ChartDataTable
          caption={label}
          rowHeader={m.chart.week}
          columns={Array.from({ length: 7 }, (_, i) => `${m.chart.day} ${i + 1}`)}
          rows={columns.map((column, weekIndex) => ({
            label: `${m.chart.week} ${weekIndex + 1}`,
            // thresholds yoksa tablo kademeyi gosterir (onceki gibi); varsa ham degeri.
            values: thresholds === undefined ? column : raw.slice(weekIndex * 7, weekIndex * 7 + 7),
          }))}
        />
      </div>
    );
  }
);
HeatCalendar.displayName = "HeatCalendar";

function Legend({ less, more }: { less: string; more: string }) {
  return (
    <div
      className="flex items-center gap-1 text-[10px] text-muted-foreground"
      aria-hidden="true"
    >
      <span>{less}</span>
      <div className="size-3 rounded-[3px] bg-muted" />
      <div className="size-3 rounded-[3px] bg-primary/25" />
      <div className="size-3 rounded-[3px] bg-primary/50" />
      <div className="size-3 rounded-[3px] bg-primary/75" />
      <div className="size-3 rounded-[3px] bg-primary" />
      <span>{more}</span>
    </div>
  );
}

type HeatMessages = {
  chart: (typeof chartMessages)["tr"];
  heatCalendar: (typeof heatCalendarMessages)["tr"];
};

interface DatedHeatCalendarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  days: HeatCalendarDay[];
  start?: Date | string;
  end?: Date | string;
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  thresholds?: readonly number[] | "auto";
  formatSummary?: HeatCalendarProps["formatSummary"];
  label?: string;
  intlLocale: string;
  m: HeatMessages;
}

const DatedHeatCalendar = React.forwardRef<HTMLDivElement, DatedHeatCalendarProps>(
  ({ days, start, end, weekStartsOn, thresholds, formatSummary, label, intlLocale, m, className, ...props }, ref) => {
    const byKey = new Map<string, HeatCalendarDay>();
    for (const d of days) byKey.set(dayKey(toDay(d.date)), d);
    const dates = [...byKey.keys()].sort();
    const first = start !== undefined ? toDay(start) : dates[0] ? toDay(dates[0]) : startOfDay(new Date());
    const last = end !== undefined ? toDay(end) : dates.length > 0 ? toDay(dates[dates.length - 1]!) : first;
    const gridStart = startOfWeek(first, { weekStartsOn });
    const span = Math.max(0, differenceInCalendarDays(last, gridStart)) + 1;
    const weekCount = Math.ceil(span / 7);
    const max = Math.max(0, ...days.map((d) => d.value));

    const fullDate = new Intl.DateTimeFormat(intlLocale, { day: "numeric", month: "long", year: "numeric" });
    const number = new Intl.NumberFormat(intlLocale);

    const columns: DatedCell[][] = [];
    let inRange = 0;
    let activeDays = 0;
    let total = 0;
    for (let w = 0; w < weekCount; w += 1) {
      const column: DatedCell[] = [];
      for (let i = 0; i < 7; i += 1) {
        const date = addDays(gridStart, w * 7 + i);
        const key = dayKey(date);
        if (date < first || date > last) {
          column.push({ key, date, level: null, value: null });
          continue;
        }
        inRange += 1;
        const entry = byKey.get(key);
        const value = entry?.value ?? 0;
        if (Number.isFinite(value)) total += value;
        const level = heatCalendarLevel(value, thresholds, max);
        if (level > 0) activeDays += 1;
        column.push({ key, date, level, value, tooltip: entry?.tooltip });
      }
      columns.push(column);
    }

    const tooltipOf = (cell: DatedCell) =>
      cell.tooltip ?? `${fullDate.format(cell.date)}: ${number.format(cell.value ?? 0)}`;
    const baseSummary = m.heatCalendar.summary(label ?? m.heatCalendar.label, weekCount, inRange, activeDays);
    const summary = formatSummary
      ? formatSummary(baseSummary, {
          label: label ?? m.heatCalendar.label,
          weeks: weekCount,
          days: inRange,
          activeDays,
          total,
        })
      : baseSummary;
    const rows = columns
      .flat()
      .filter((cell) => cell.level !== null)
      .map((cell) => ({
        label: fullDate.format(cell.date),
        values: [cell.tooltip ?? number.format(cell.value ?? 0)],
      }));

    return (
      <div ref={ref} className={cn("inline-flex flex-col gap-2", className)} {...props}>
        {label ? (
          <span className="text-xs font-medium text-muted-foreground">
            {label}
          </span>
        ) : null}
        <div role="img" aria-label={summary} className="flex gap-1">
          {columns.map((column) => (
            <div key={column[0]!.key} className="flex flex-col gap-1">
              {column.map((cell) =>
                cell.level === null ? (
                  <div key={cell.key} data-date={cell.key} data-outside="" className="size-3" />
                ) : (
                  <div
                    key={cell.key}
                    data-date={cell.key}
                    data-level={cell.level}
                    title={tooltipOf(cell)}
                    className={cn("size-3 rounded-[3px]", levelClasses[cell.level])}
                  />
                )
              )}
            </div>
          ))}
        </div>
        <Legend less={m.heatCalendar.less} more={m.heatCalendar.more} />
        <ChartDataTable caption={label} rowHeader={m.chart.date} columns={[m.chart.value]} rows={rows} />
      </div>
    );
  }
);
DatedHeatCalendar.displayName = "DatedHeatCalendar";

export { HeatCalendar };
