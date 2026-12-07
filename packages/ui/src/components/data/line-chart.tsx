"use client";

/**
 * LineChart — Cok serili cizgi grafik.
 * Her seri normalize edilmis noktalarla SVG polyline olarak cizilir;
 * renkler chart-1..8 token'larindan (chart-primitives) secilir.
 * Grafik butunu role="figure" ve ozet aria-label ile etiketlenir; sr-only veri
 * tablosu ve (tooltip=true iken) klavye/fare ile gezilen nokta ipucu bulunur.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { chartMessages } from "@/lib/dict/chart";
import { lineChartMessages } from "@/lib/dict/lineChart";
import {
  CHART_AXIS_COLOR,
  ChartDataTable,
  ChartInteractionArea,
  ChartLegend,
  ChartTooltip,
  chartColor,
  resolveChartColorIndex,
  useChartInteraction,
  type ChartColorIndex,
} from "./chart-primitives";

export interface LineChartSeries {
  label: string;
  data: number[];
  /** 1-8 arasi chart rengi. Verilmezse sira ile (1-5) atanir. */
  colorIndex?: ChartColorIndex;
}

export interface LineChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  series: LineChartSeries[];
  /** Cizim alaninin piksel yuksekligi. Varsayilan 200. */
  height?: number;
  /** Veri noktalarinda daire isaretleri goster. */
  showDots?: boolean;
  /** Altta renk noktali seri lejandi goster. */
  showLegend?: boolean;
  /** Fare/klavye ile nokta ipucu (tek sekme duragi, ok tuslari). Varsayilan true. */
  tooltip?: boolean;
  /** Tooltip ve veri tablosundaki x etiketleri (verilmezse "Nokta n"). */
  labels?: string[];
}

const VIEW_WIDTH = 100;

const LineChart = React.forwardRef<HTMLDivElement, LineChartProps>(
  (
    {
      series,
      height = 200,
      showDots = false,
      showLegend = false,
      tooltip = true,
      labels,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ chart: chartMessages, lineChart: lineChartMessages });
    const allValues = series.flatMap((s) => s.data);
    const min = allValues.length > 0 ? Math.min(...allValues) : 0;
    const max = allValues.length > 0 ? Math.max(...allValues) : 0;
    const range = max - min;
    const pad = 6;
    const pointCount = Math.max(0, ...series.map((s) => s.data.length));

    const toPoint = (value: number, index: number, length: number) => {
      const x =
        length > 1 ? (index / (length - 1)) * VIEW_WIDTH : VIEW_WIDTH / 2;
      const y =
        range > 0
          ? height - pad - ((value - min) / range) * (height - pad * 2)
          : height / 2;
      return { x, y };
    };

    const summary =
      series.length > 0
        ? m.lineChart.summary(
            series
              .map((s) => {
                const last = s.data[s.data.length - 1];
                return m.lineChart.series(s.label, s.data.length, last ?? m.lineChart.noValue);
              })
              .join("; ")
          )
        : m.lineChart.empty;

    const interaction = useChartInteraction({ count: pointCount, enabled: tooltip });
    const active = interaction.activeIndex;
    const xLabel = (i: number) => labels?.[i] ?? m.chart.point(i + 1);
    const colorOf = (item: LineChartSeries, i: number) =>
      resolveChartColorIndex(item.colorIndex, i);

    const activeX =
      active !== null
        ? pointCount > 1
          ? (active / (pointCount - 1)) * VIEW_WIDTH
          : VIEW_WIDTH / 2
        : 0;
    const activeYs =
      active !== null
        ? series
            .filter((s) => s.data[active] !== undefined)
            .map((s) => toPoint(s.data[active]!, active, s.data.length).y)
        : [];
    const step = pointCount > 1 ? VIEW_WIDTH / (pointCount - 1) : VIEW_WIDTH;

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
          announcement={
            active !== null
              ? `${xLabel(active)}: ${series
                  .map((s) => `${s.label} ${s.data[active] ?? "-"}`)
                  .join(", ")}`
              : undefined
          }
        >
          <svg
            viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
            preserveAspectRatio="none"
            className="block w-full"
            style={{ height }}
            aria-hidden="true"
          >
            {series.map((item, seriesIndex) => {
              const color = chartColor(colorOf(item, seriesIndex));
              const points = item.data.map((value, index) =>
                toPoint(value, index, item.data.length)
              );

              return (
                <g key={seriesIndex}>
                  <polyline
                    points={points
                      .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
                      .join(" ")}
                    fill="none"
                    stroke={color}
                    className="stroke-2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  {showDots
                    ? points.map((p, pointIndex) => (
                        <path
                          key={pointIndex}
                          d={`M ${p.x.toFixed(2)} ${p.y.toFixed(2)} l 0.01 0`}
                          stroke={color}
                          strokeWidth={6}
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      ))
                    : null}
                </g>
              );
            })}
            {active !== null ? (
              <g>
                <line
                  x1={activeX}
                  y1={0}
                  x2={activeX}
                  y2={height}
                  stroke={CHART_AXIS_COLOR}
                  strokeOpacity={0.4}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
                {series.map((item, seriesIndex) => {
                  const value = item.data[active];
                  if (value === undefined) return null;
                  const p = toPoint(value, active, item.data.length);
                  return (
                    <path
                      key={seriesIndex}
                      d={`M ${p.x.toFixed(2)} ${p.y.toFixed(2)} l 0.01 0`}
                      stroke={chartColor(colorOf(item, seriesIndex))}
                      strokeWidth={9}
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                })}
              </g>
            ) : null}
            {interaction.enabled
              ? Array.from({ length: pointCount }, (_, i) => {
                  const cx = pointCount > 1 ? i * step : VIEW_WIDTH / 2;
                  const x0 = Math.max(0, cx - step / 2);
                  const x1 = Math.min(VIEW_WIDTH, cx + step / 2);
                  return (
                    <rect
                      key={`hit-${i}`}
                      x={x0}
                      y={0}
                      width={x1 - x0}
                      height={height}
                      fill="transparent"
                      {...interaction.getPointerProps(i)}
                    />
                  );
                })
              : null}
          </svg>
          {active !== null ? (
            <ChartTooltip
              x={activeX}
              y={activeYs.length > 0 ? (Math.min(...activeYs) / height) * 100 : 50}
              title={xLabel(active)}
              items={series.map((s, i) => ({
                label: s.label,
                value: s.data[active] ?? "-",
                colorIndex: colorOf(s, i),
              }))}
            />
          ) : null}
        </ChartInteractionArea>
        {showLegend ? (
          <ChartLegend
            items={series.map((item, i) => ({ label: item.label, colorIndex: colorOf(item, i) }))}
          />
        ) : null}
        <ChartDataTable
          rowHeader={m.chart.label}
          columns={series.map((s) => s.label)}
          rows={Array.from({ length: pointCount }, (_, i) => ({
            label: xLabel(i),
            values: series.map((s) => s.data[i] ?? ""),
          }))}
        />
      </div>
    );
  }
);
LineChart.displayName = "LineChart";

export { LineChart };
