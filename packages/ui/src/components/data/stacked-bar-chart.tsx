"use client";

/**
 * StackedBarChart — SVG yiginlanmis cubuk grafik.
 * Her kategori (x ekseni) icin seriler ust uste segmentler olarak cizilir;
 * renkler hsl(var(--chartN)) token'larindan literal harita ile secilir.
 * stackMode="percent" ile her cubuk yuzde-100 dolar (yigin orani);
 * "absolute" ile en yuksek toplam olcegi belirler.
 * Renk noktali lejand, y/x eksen etiketleri ve ince kilavuz cizgileri icerir.
 * Grafik butunu role="figure" ve ozet aria-label ile etiketlenir; sr-only veri
 * tablosu ve (tooltip=true iken) klavye/fare ile kategori ipucu bulunur.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { chartMessages } from "@/lib/dict/chart";
import { stackedBarChartMessages } from "@/lib/dict/stackedBarChart";
import {
  ChartDataTable,
  ChartGrid,
  ChartInteractionArea,
  ChartLegend,
  ChartTooltip,
  bandScale,
  chartColor,
  resolveChartColorIndex,
  useChartInteraction,
  type ChartColorIndex,
} from "./chart-primitives";

export type StackedBarChartMode = "absolute" | "percent";

export interface StackedBarChartSeries {
  label: string;
  /** Her kategori icin bir deger; categories ile ayni sirada. */
  data: number[];
  /** 1-8 arasi chart rengi. Verilmezse sira ile (1-5) atanir. */
  colorIndex?: ChartColorIndex;
}

export interface StackedBarChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** X ekseni kategori etiketleri. */
  categories: string[];
  /** Yiginlanacak seriler. */
  series: StackedBarChartSeries[];
  /** "absolute" gercek degerler, "percent" yuzde-100 yigin. Varsayilan "absolute". */
  stackMode?: StackedBarChartMode;
  /** Cizim alaninin piksel yuksekligi. Varsayilan 220. */
  height?: number;
  /** Altta renk noktali seri lejandi goster. Varsayilan true. */
  showLegend?: boolean;
  /** Sol y ekseni etiketlerini goster. Varsayilan true. */
  showAxis?: boolean;
  /** Her cubugun ustunde toplam degeri goster. */
  showValues?: boolean;
  /** Fare/klavye ile kategori ipucu (tek sekme duragi, ok tuslari). Varsayilan true. */
  tooltip?: boolean;
}

const GRID_LEVELS = [1, 0.75, 0.5, 0.25, 0] as const;
const VIEW_WIDTH = 100;

function resolveColorIndex(
  series: StackedBarChartSeries,
  index: number
): ChartColorIndex {
  return resolveChartColorIndex(series.colorIndex, index);
}

const StackedBarChart = React.forwardRef<HTMLDivElement, StackedBarChartProps>(
  (
    {
      categories,
      series,
      stackMode = "absolute",
      height = 220,
      showLegend = true,
      showAxis = true,
      showValues = false,
      tooltip = true,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ chart: chartMessages, stackedBarChart: stackedBarChartMessages });
    const columns = bandScale(categories.length, { width: VIEW_WIDTH, fraction: 0.62 });
    const columnWidth = columns.step;
    const barWidth = columns.bandwidth;
    const isPercent = stackMode === "percent";

    // Kategori bazli toplamlar (negatifler 0'a sabitlenir).
    const totals = categories.map((_, colIndex) =>
      series.reduce((sum, s) => sum + Math.max(0, s.data[colIndex] ?? 0), 0)
    );
    const globalMax = Math.max(...totals, 0);

    // Yukseklik olcegi: absolute -> globalMax; percent -> her sutun kendi toplami.
    const heightDenom = (colIndex: number) =>
      isPercent ? totals[colIndex] || 0 : globalMax;

    const axisLabel = (level: number) =>
      isPercent
        ? `%${Math.round(level * 100)}`
        : `${Math.round(globalMax * level).toLocaleString("tr-TR")}`;

    const summary =
      series.length > 0 && categories.length > 0
        ? m.stackedBarChart.summary(
            isPercent ? m.stackedBarChart.percentMode : m.stackedBarChart.absoluteMode,
            series.map((s) => s.label).join(", "),
            categories
              .map((c, i) => m.stackedBarChart.categoryTotal(c, Math.round(totals[i] ?? 0)))
              .join("; ")
          )
        : m.stackedBarChart.empty;

    const interaction = useChartInteraction({ count: categories.length, enabled: tooltip });
    const active = interaction.activeIndex;
    const formatTotal = (v: number) => Math.round(v).toLocaleString("tr-TR");
    const describe = (colIndex: number) =>
      `${categories[colIndex]}: ${series
        .map((s) => `${s.label} ${s.data[colIndex] ?? 0}`)
        .join(", ")}; ${m.chart.total} ${formatTotal(totals[colIndex] ?? 0)}`;

    return (
      <div
        ref={ref}
        role="figure"
        aria-label={summary}
        className={cn("w-full", className)}
        {...props}
      >
        <div className="flex gap-2">
          {showAxis ? (
            <div
              className="flex w-10 shrink-0 flex-col justify-between py-0 text-end text-[10px] tabular-nums text-muted-foreground"
              style={{ height }}
              aria-hidden="true"
            >
              {GRID_LEVELS.map((level) => (
                <span key={level} className="-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0">
                  {axisLabel(level)}
                </span>
              ))}
            </div>
          ) : null}

          <div className="min-w-0 flex-1">
            <ChartInteractionArea
              interaction={interaction}
              style={{ height }}
              announcement={active !== null ? describe(active) : undefined}
            >
              <svg
                viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
                preserveAspectRatio="none"
                className="absolute inset-0 block h-full w-full overflow-visible"
                aria-hidden="true"
              >
                {/* Kilavuz cizgileri */}
                <ChartGrid
                  lines={GRID_LEVELS.map((level) => ({
                    position: height * (1 - level),
                    opacity: level === 0 ? 1 : 0.5,
                  }))}
                  start={0}
                  end={VIEW_WIDTH}
                />

                {/* Yiginlanmis segmentler */}
                {categories.map((_, colIndex) => {
                  const denom = heightDenom(colIndex);
                  const x = columns.position(colIndex);
                  let cumulative = 0;

                  return (
                    <g key={colIndex}>
                      {series.map((s, seriesIndex) => {
                        const value = Math.max(0, s.data[colIndex] ?? 0);
                        if (value <= 0 || denom <= 0) return null;
                        const segHeight = (value / denom) * height;
                        const y = height - cumulative - segHeight;
                        cumulative += segHeight;
                        return (
                          <rect
                            key={seriesIndex}
                            x={x}
                            y={y}
                            width={barWidth}
                            height={segHeight}
                            fill={chartColor(resolveColorIndex(s, seriesIndex))}
                            fillOpacity={
                              active !== null && active !== colIndex ? 0.6 : undefined
                            }
                            stroke="hsl(var(--background))"
                            strokeWidth={1.5}
                            vectorEffect="non-scaling-stroke"
                          />
                        );
                      })}
                      {interaction.enabled ? (
                        <rect
                          x={columns.start(colIndex)}
                          y={0}
                          width={columnWidth}
                          height={height}
                          fill="transparent"
                          {...interaction.getPointerProps(colIndex)}
                        />
                      ) : null}
                    </g>
                  );
                })}
              </svg>

              {/* Toplam deger etiketleri */}
              {showValues ? (
                <div className="pointer-events-none absolute inset-0 flex">
                  {categories.map((_, colIndex) => {
                    const fill =
                      globalMax > 0 ? (totals[colIndex] ?? 0) / globalMax : 0;
                    const bottom = isPercent ? 100 : Math.min(100, fill * 100);
                    return (
                      <div key={colIndex} className="relative min-w-0 flex-1">
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -translate-y-1 whitespace-nowrap text-2xs font-semibold tabular-nums text-foreground"
                          style={{ bottom: `${bottom}%` }}
                        >
                          {Math.round(totals[colIndex] ?? 0).toLocaleString(
                            "tr-TR"
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : null}
              {active !== null ? (
                <ChartTooltip
                  x={columns.center(active)}
                  y={
                    isPercent || globalMax <= 0
                      ? 0
                      : (1 - (totals[active] ?? 0) / globalMax) * 100
                  }
                  title={categories[active]}
                  items={[
                    ...series.map((s, i) => ({
                      label: s.label,
                      value: (s.data[active] ?? 0).toLocaleString("tr-TR"),
                      colorIndex: resolveColorIndex(s, i),
                    })),
                    { label: m.chart.total, value: formatTotal(totals[active] ?? 0) },
                  ]}
                />
              ) : null}
            </ChartInteractionArea>

            {/* X ekseni kategori etiketleri */}
            <div className="mt-1.5 flex">
              {categories.map((category, colIndex) => (
                <div
                  key={colIndex}
                  className="min-w-0 flex-1 truncate px-0.5 text-center text-xs text-muted-foreground"
                >
                  {category}
                </div>
              ))}
            </div>
          </div>
        </div>

        {showLegend ? (
          <ChartLegend
            className={cn("mt-3 gap-y-1.5", showAxis && "ps-12")}
            items={series.map((s, i) => ({
              label: s.label,
              colorIndex: resolveColorIndex(s, i),
            }))}
          />
        ) : null}
        <ChartDataTable
          rowHeader={m.chart.category}
          columns={[...series.map((s) => s.label), m.chart.total]}
          rows={categories.map((category, i) => ({
            label: category,
            values: [...series.map((s) => s.data[i] ?? 0), formatTotal(totals[i] ?? 0)],
          }))}
        />
      </div>
    );
  }
);
StackedBarChart.displayName = "StackedBarChart";

export { StackedBarChart };
