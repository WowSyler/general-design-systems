"use client";

/**
 * BarChart — Basit dikey cubuk grafik.
 * CSS-only cubuklar: bg-chart-1..5 dongusu, yukseklik degere gore.
 * Grafik butunu role="figure" ve ozet aria-label ile etiketlenir; sr-only veri
 * tablosu ve (tooltip=true iken) klavye/fare ile gezilen cubuk ipucu bulunur.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { chartMessages } from "@/lib/dict/chart";
import {
  ChartDataTable,
  ChartInteractionArea,
  ChartTooltip,
  chartBgClass,
  resolveChartColorIndex,
  useChartInteraction,
} from "./chart-primitives";

export interface BarChartDatum {
  label: string;
  value: number;
}

export interface BarChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  data: BarChartDatum[];
  /** Cubuk alaninin piksel yuksekligi. Varsayilan 160. */
  height?: number;
  /** Cubuklarin ustunde degerleri goster. */
  showValues?: boolean;
  /** Fare/klavye ile cubuk ipucu (tek sekme duragi, ok tuslari). Varsayilan true. */
  tooltip?: boolean;
  /**
   * Değer biçimlendirici (0.5.3): `showValues` etiketi, özet adı ve ipucu duyurusu bununla yazılır.
   * Varsayılan etkin dile göre `Intl.NumberFormat` (`12.5` → tr "12,5").
   */
  formatValue?: (value: number) => string;
}

const BarChart = React.forwardRef<HTMLDivElement, BarChartProps>(
  ({ data, height = 160, showValues = false, tooltip = true, formatValue, className, ...props }, ref) => {
    const m = useDsMessagesFor({ chart: chartMessages });
    const intlLocale = useDsIntlLocale();
    const fmt = formatValue ?? ((v: number) => new Intl.NumberFormat(intlLocale).format(v));
    const max = Math.max(...data.map((d) => d.value), 0);
    const valueReserve = showValues ? 20 : 0;
    const summary = m.chart.barSummary(data.map((d) => `${d.label} ${fmt(d.value)}`).join(", "));

    const interaction = useChartInteraction({
      count: data.length,
      enabled: tooltip,
      mirrorInRtl: true,
    });
    const active = interaction.activeIndex;
    const barHeightOf = (value: number) => {
      const ratio = max > 0 ? value / max : 0;
      return Math.max(4, Math.round(ratio * (height - valueReserve)));
    };
    const activeItem = active !== null ? data[active] : undefined;

    return (
      <div
        ref={ref}
        role="figure"
        aria-label={summary}
        className={cn("w-full", className)}
        {...props}
      >
        <ChartInteractionArea
          interaction={interaction}
          announcement={activeItem ? `${activeItem.label}: ${fmt(activeItem.value)}` : undefined}
        >
          <div className="flex items-end gap-2" style={{ height }}>
            {data.map((item, index) => {
              const colorIndex = resolveChartColorIndex(undefined, index);
              const barHeight = barHeightOf(item.value);
              return (
                <div
                  key={index}
                  className="flex h-full min-w-0 flex-1 flex-col items-stretch justify-end gap-1"
                  {...interaction.getPointerProps(index)}
                >
                  {showValues ? (
                    <span className="truncate text-center text-xs tabular-nums text-muted-foreground">
                      {fmt(item.value)}
                    </span>
                  ) : null}
                  <div
                    className={cn(
                      "w-full rounded-t-md transition-[height] duration-300",
                      chartBgClass(colorIndex),
                      active !== null && active !== index && "opacity-60"
                    )}
                    style={{ height: barHeight }}
                  />
                </div>
              );
            })}
          </div>
          {activeItem && active !== null ? (
            <ChartTooltip
              logical
              x={((active + 0.5) / data.length) * 100}
              y={((height - barHeightOf(activeItem.value)) / height) * 100}
              items={[
                {
                  label: activeItem.label,
                  value: activeItem.value,
                  colorIndex: resolveChartColorIndex(undefined, active),
                },
              ]}
            />
          ) : null}
        </ChartInteractionArea>
        <div className="mt-1.5 flex gap-2">
          {data.map((item, index) => (
            <div
              key={index}
              className="min-w-0 flex-1 truncate text-center text-xs text-muted-foreground"
            >
              {item.label}
            </div>
          ))}
        </div>
        <ChartDataTable
          columns={[m.chart.value]}
          rows={data.map((d) => ({ label: d.label, values: [d.value] }))}
        />
      </div>
    );
  }
);
BarChart.displayName = "BarChart";

export { BarChart };
