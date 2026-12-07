"use client";

/**
 * AreaChart — SVG alan grafigi.
 * Tek ya da coklu seri; her seri chart-1..5 renginden turetilen bir
 * linearGradient ile doldurulur ve ustune yumusak (Catmull-Rom) cizgi
 * cizilir. Opsiyonel yatay izgara, alt x etiketleri ve son-nokta vurgusu
 * bulunur. Grafik butunu role="figure" ve ozet aria-label ile etiketlenir;
 * sr-only veri tablosu ve (tooltip=true iken) klavye/fare ile nokta ipucu bulunur.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { areaChartMessages } from "@/lib/dict/areaChart";
import { chartMessages } from "@/lib/dict/chart";
import {
  CHART_AXIS_COLOR,
  ChartDataTable,
  ChartGrid,
  ChartInteractionArea,
  ChartLegend,
  ChartTooltip,
  chartColor,
  linearTicks,
  resolveChartColorIndex,
  useChartInteraction,
  type ChartColorIndex,
} from "./chart-primitives";

export interface AreaChartSeries {
  label: string;
  data: number[];
  /** 1-8 arasi chart rengi. Verilmezse sira ile (1-5) atanir. */
  colorIndex?: ChartColorIndex;
}

export interface AreaChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  series: AreaChartSeries[];
  /** X ekseni alt etiketleri (nokta sayisiyla hizali). */
  labels?: string[];
  /** Cizim alaninin piksel yuksekligi. Varsayilan 200. */
  height?: number;
  /** Yatay referans izgarasini goster. */
  showGrid?: boolean;
  /** Duz cizgi yerine yumusatilmis egri kullan. Varsayilan true. */
  smooth?: boolean;
  /** Her serinin son noktasini daire ile vurgula. */
  highlightLast?: boolean;
  /** Altta renk noktali seri lejandi goster. */
  showLegend?: boolean;
  /** Fare/klavye ile nokta ipucu (tek sekme duragi, ok tuslari). Varsayilan true. */
  tooltip?: boolean;
}

const VIEW_WIDTH = 100;
const GRID_ROWS = 4;

interface Point {
  x: number;
  y: number;
}

/** Catmull-Rom noktalarindan yumusak bir bezier "d" komutu uretir. */
function buildSmoothPath(points: Point[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    const p = points[0]!;
    return `M ${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  }

  let d = `M ${points[0]!.x.toFixed(2)} ${points[0]!.y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/** Duz cizgili "d" komutu uretir. */
function buildLinearPath(points: Point[]): string {
  if (points.length === 0) return "";
  return points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ");
}

const AreaChart = React.forwardRef<HTMLDivElement, AreaChartProps>(
  (
    {
      series,
      labels,
      height = 200,
      showGrid = false,
      smooth = true,
      highlightLast = false,
      showLegend = false,
      tooltip = true,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ areaChart: areaChartMessages, chart: chartMessages });
    const baseId = React.useId();

    const allValues = series.flatMap((s) => s.data);
    const min = allValues.length > 0 ? Math.min(...allValues) : 0;
    const max = allValues.length > 0 ? Math.max(...allValues) : 0;
    const range = max - min;
    const pad = 8;

    const toPoint = (value: number, index: number, length: number): Point => {
      const x = length > 1 ? (index / (length - 1)) * VIEW_WIDTH : VIEW_WIDTH / 2;
      const y =
        range > 0
          ? height - pad - ((value - min) / range) * (height - pad * 2)
          : height / 2;
      return { x, y };
    };

    const summary =
      series.length > 0
        ? m.areaChart.summary(
            series
              .map((s) => {
                const last = s.data[s.data.length - 1];
                return m.areaChart.series(s.label, s.data.length, last ?? m.areaChart.noValue);
              })
              .join("; ")
          )
        : m.areaChart.empty;

    const gridYs = linearTicks(pad, height - pad, GRID_ROWS);

    const pointCount = Math.max(0, ...series.map((s) => s.data.length));
    const interaction = useChartInteraction({ count: pointCount, enabled: tooltip });
    const active = interaction.activeIndex;
    const colorOf = (item: AreaChartSeries, i: number) =>
      resolveChartColorIndex(item.colorIndex, i);
    const xLabel = (i: number) => labels?.[i] ?? m.chart.point(i + 1);
    const step = pointCount > 1 ? VIEW_WIDTH / (pointCount - 1) : VIEW_WIDTH;
    const activeX =
      active !== null ? (pointCount > 1 ? active * step : VIEW_WIDTH / 2) : 0;
    const activeYs =
      active !== null
        ? series
            .filter((s) => s.data[active] !== undefined)
            .map((s) => toPoint(s.data[active]!, active, s.data.length).y)
        : [];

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
          className="block w-full overflow-visible"
          style={{ height }}
          aria-hidden="true"
        >
          <defs>
            {series.map((item, seriesIndex) => {
              const colorIndex = colorOf(item, seriesIndex);
              return (
                <linearGradient
                  key={seriesIndex}
                  id={`${baseId}-fill-${seriesIndex}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={chartColor(colorIndex)}
                    stopOpacity={0.32}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartColor(colorIndex)}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              );
            })}
          </defs>

          {showGrid ? (
            <ChartGrid lines={gridYs} start={0} end={VIEW_WIDTH} strokeOpacity={0.7} />
          ) : null}

          {series.map((item, seriesIndex) => {
            if (item.data.length === 0) return null;
            const color = chartColor(colorOf(item, seriesIndex));
            const points = item.data.map((value, index) =>
              toPoint(value, index, item.data.length)
            );
            const linePath = smooth
              ? buildSmoothPath(points)
              : buildLinearPath(points);
            const first = points[0]!;
            const last = points[points.length - 1]!;
            const areaPath = `${linePath} L ${last.x.toFixed(2)} ${height} L ${first.x.toFixed(2)} ${height} Z`;

            return (
              <g key={seriesIndex}>
                <path
                  d={areaPath}
                  fill={`url(#${baseId}-fill-${seriesIndex})`}
                  stroke="none"
                />
                <path
                  d={linePath}
                  fill="none"
                  stroke={color}
                  className="stroke-2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                {highlightLast ? (
                  <path
                    d={`M ${last.x.toFixed(2)} ${last.y.toFixed(2)} l 0.01 0`}
                    stroke={color}
                    strokeWidth={8}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                ) : null}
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

        {labels && labels.length > 0 ? (
          <div className="mt-1.5 flex gap-2">
            {labels.map((label, index) => (
              <div
                key={index}
                className="min-w-0 flex-1 truncate text-center text-xs tabular-nums text-muted-foreground"
              >
                {label}
              </div>
            ))}
          </div>
        ) : null}

        {showLegend ? (
          <ChartLegend
            items={series.map((item, i) => ({ label: item.label, colorIndex: colorOf(item, i) }))}
          />
        ) : null}
        <ChartDataTable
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
AreaChart.displayName = "AreaChart";

export { AreaChart };
