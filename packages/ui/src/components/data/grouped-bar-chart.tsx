"use client";

/**
 * GroupedBarChart — Gruplu (yan yana) cubuk grafik.
 * Her x kategorisinde birden cok seri yan yana cubuk olarak SVG icinde cizilir;
 * cubuklar hsl(var(--chartN)) renkleriyle doldurulur, y ekseni izgarasi,
 * kategori etiketleri ve renk noktali seri lejandi eslik eder.
 * Grafik butunu role="figure" ve ozet aria-label ile etiketlenir; sr-only veri
 * tablosu ve (tooltip=true iken) klavye/fare ile kategori ipucu bulunur.
 * Uniform olcekli viewBox sayesinde metin bozulmadan responsive olur.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { chartMessages } from "@/lib/dict/chart";
import { groupedBarChartMessages } from "@/lib/dict/groupedBarChart";
import {
  ChartAxis,
  ChartDataTable,
  ChartGrid,
  ChartInteractionArea,
  ChartLegend,
  ChartTooltip,
  bandScale,
  chartColor,
  linearTicks,
  niceCeil,
  resolveChartColorIndex,
  useChartInteraction,
  type ChartColorIndex,
} from "./chart-primitives";

export interface GroupedBarChartSeries {
  label: string;
  /** categories ile ayni sirada, kategori basina bir deger. */
  data: number[];
  /** 1-8 arasi chart rengi. Verilmezse sira ile (1-5) atanir. */
  colorIndex?: ChartColorIndex;
}

export interface GroupedBarChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** X eksenindeki kategori adlari. */
  categories: string[];
  /** Yan yana cizilecek seriler. */
  series: GroupedBarChartSeries[];
  /** Cizim alaninin (user-unit) yuksekligi. Varsayilan 240. */
  height?: number;
  /** Cubuklarin ustunde degerleri goster. */
  showValues?: boolean;
  /** Altta renk noktali seri lejandi goster. Varsayilan true. */
  showLegend?: boolean;
  /** Y ekseni izgara cizgisi sayisi. Varsayilan 4. */
  tickCount?: number;
  /** Deger bicimlendirici (etiket, izgara ve ozet icin). */
  valueFormatter?: (value: number) => string;
  /**
   * Fare/klavye ile kategori ipucu (tek sekme duragi, ok tuslari). Varsayilan true.
   * Acikken cubuklardaki yerel SVG `<title>` ipuclari cizilmez.
   */
  tooltip?: boolean;
}

function resolveColorIndex(
  series: GroupedBarChartSeries,
  index: number
): ChartColorIndex {
  return resolveChartColorIndex(series.colorIndex, index);
}

const GroupedBarChart = React.forwardRef<HTMLDivElement, GroupedBarChartProps>(
  (
    {
      categories,
      series,
      height = 240,
      showValues = false,
      showLegend = true,
      tickCount = 4,
      valueFormatter,
      tooltip = true,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ chart: chartMessages, groupedBarChart: groupedBarChartMessages });
    const formatValue = React.useCallback(
      (value: number) =>
        valueFormatter ? valueFormatter(value) : String(value),
      [valueFormatter]
    );

    // Geometri (user-unit). viewBox uniform olcekle responsive olur.
    const marginLeft = 44;
    const marginRight = 14;
    const marginTop = 18;
    const marginBottom = 30;
    const groupWidth = 60;

    const categoryCount = Math.max(categories.length, 1);
    const seriesCount = Math.max(series.length, 1);

    const plotWidth = categoryCount * groupWidth;
    const totalWidth = marginLeft + plotWidth + marginRight;
    const plotHeight = height - marginTop - marginBottom;
    const baselineY = marginTop + plotHeight;

    const rawMax = Math.max(
      0,
      ...series.flatMap((s) => s.data.map((v) => Math.max(0, v)))
    );
    const niceMax = niceCeil(rawMax) || 1;

    const innerPad = groupWidth * 0.16;
    const barGap = seriesCount > 1 ? 3 : 0;
    const barsAreaWidth = groupWidth - innerPad * 2;
    const barWidth = Math.max(
      2,
      (barsAreaWidth - barGap * (seriesCount - 1)) / seriesCount
    );

    const ticks = linearTicks(0, niceMax, tickCount).map((value) => ({
      value,
      y: baselineY - (value / niceMax) * plotHeight,
    }));
    const groups = bandScale(categories.length, { start: marginLeft, step: groupWidth });

    const interaction = useChartInteraction({
      count: categories.length,
      enabled: tooltip,
    });
    const active = interaction.activeIndex;
    const barTop = (value: number) => {
      const v = Math.max(0, value);
      const ratio = niceMax > 0 ? v / niceMax : 0;
      return baselineY - Math.max(v > 0 ? 1.5 : 0, ratio * plotHeight);
    };
    const describe = (categoryIndex: number) =>
      `${categories[categoryIndex]}: ${series
        .map((s) => `${s.label} ${formatValue(s.data[categoryIndex] ?? 0)}`)
        .join(", ")}`;

    const summary =
      series.length > 0 && categories.length > 0
        ? m.groupedBarChart.summary(
            categories.join(", "),
            series
              .map((s) =>
                m.groupedBarChart.series(s.label, s.data.map((v) => formatValue(v)).join(", "))
              )
              .join("; ")
          )
        : m.groupedBarChart.empty;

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
          announcement={active !== null ? describe(active) : undefined}
        >
        <svg
          viewBox={`0 0 ${totalWidth} ${height}`}
          className="block w-full"
          aria-hidden="true"
        >
          {/* Y ekseni izgarasi ve etiketleri */}
          <ChartGrid
            lines={ticks.map((tick, index) => ({
              position: tick.y,
              opacity: index === 0 ? 1 : 0.6,
            }))}
            start={marginLeft}
            end={marginLeft + plotWidth}
          />
          <ChartAxis
            ticks={ticks.map((tick) => ({
              position: tick.y,
              label: formatValue(tick.value),
            }))}
            offset={marginLeft - 8}
          />

          {/* Cubuklar */}
          {categories.map((category, categoryIndex) => {
            const groupX = groups.start(categoryIndex);
            return (
              <g key={categoryIndex}>
                {series.map((item, seriesIndex) => {
                  const value = Math.max(0, item.data[categoryIndex] ?? 0);
                  const ratio = niceMax > 0 ? value / niceMax : 0;
                  const barHeight = Math.max(
                    value > 0 ? 1.5 : 0,
                    ratio * plotHeight
                  );
                  const x =
                    groupX + innerPad + seriesIndex * (barWidth + barGap);
                  const y = baselineY - barHeight;
                  const colorIndex = resolveColorIndex(item, seriesIndex);
                  return (
                    <rect
                      key={seriesIndex}
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx={2}
                      fill={chartColor(colorIndex)}
                      className="transition-opacity duration-200 hover:opacity-80"
                    >
                      {interaction.enabled ? null : (
                        <title>{`${item.label} - ${category}: ${formatValue(
                          item.data[categoryIndex] ?? 0
                        )}`}</title>
                      )}
                    </rect>
                  );
                })}

                {/* Deger etiketleri */}
                {showValues
                  ? series.map((item, seriesIndex) => {
                      const value = Math.max(0, item.data[categoryIndex] ?? 0);
                      const ratio = niceMax > 0 ? value / niceMax : 0;
                      const barHeight = Math.max(
                        value > 0 ? 1.5 : 0,
                        ratio * plotHeight
                      );
                      const cx =
                        groupX +
                        innerPad +
                        seriesIndex * (barWidth + barGap) +
                        barWidth / 2;
                      return (
                        <text
                          key={seriesIndex}
                          x={cx}
                          y={baselineY - barHeight - 5}
                          textAnchor="middle"
                          className="fill-foreground text-[9px] font-medium tabular-nums"
                        >
                          {formatValue(item.data[categoryIndex] ?? 0)}
                        </text>
                      );
                    })
                  : null}

                {interaction.enabled ? (
                  <rect
                    x={groupX}
                    y={marginTop}
                    width={groupWidth}
                    height={plotHeight}
                    fill="transparent"
                    {...interaction.getPointerProps(categoryIndex)}
                  />
                ) : null}
              </g>
            );
          })}

          {/* Kategori etiketleri */}
          <ChartAxis
            orientation="bottom"
            ticks={categories.map((category, categoryIndex) => ({
              position: groups.center(categoryIndex),
              label: category,
            }))}
            offset={baselineY + 18}
            textClassName=""
          />
        </svg>
          {active !== null ? (
            <ChartTooltip
              x={(groups.center(active) / totalWidth) * 100}
              y={
                (Math.min(baselineY, ...series.map((s) => barTop(s.data[active] ?? 0))) /
                  height) *
                100
              }
              title={categories[active]}
              items={series.map((s, i) => ({
                label: s.label,
                value: formatValue(s.data[active] ?? 0),
                colorIndex: resolveColorIndex(s, i),
              }))}
            />
          ) : null}
        </ChartInteractionArea>

        {showLegend ? (
          <ChartLegend
            className="gap-y-1.5"
            items={series.map((item, i) => ({
              label: item.label,
              colorIndex: resolveColorIndex(item, i),
            }))}
          />
        ) : null}
        <ChartDataTable
          rowHeader={m.chart.category}
          columns={series.map((s) => s.label)}
          rows={categories.map((category, i) => ({
            label: category,
            values: series.map((s) => formatValue(s.data[i] ?? 0)),
          }))}
        />
      </div>
    );
  }
);
GroupedBarChart.displayName = "GroupedBarChart";

export { GroupedBarChart };
