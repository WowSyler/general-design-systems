"use client";

/**
 * ScatterPlot — SVG dagilim grafigi.
 * X-Y nokta bulutu; bir ya da coklu seri, her seri hsl(var(--chartN))
 * renginden turetilir. Eksenler, es-araliklarla yatay/dikey izgara ve
 * sayisal eksen etiketleri cizilir. Noktalarda opsiyonel r degeri varsa
 * kabarcik (bubble) olarak boyutlandirilir. Grafik butunu role="figure" ve
 * ozet aria-label ile etiketlenir; sr-only veri tablosu ve (tooltip=true iken)
 * klavye/fare ile nokta ipucu bulunur. DeployLens performans dagilimi ve
 * korelasyon incelemesi cekirdegi.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { chartMessages } from "@/lib/dict/chart";
import { scatterPlotMessages } from "@/lib/dict/scatterPlot";
import {
  CHART_GRID_COLOR,
  ChartAxis,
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

export interface ScatterPlotPoint {
  x: number;
  y: number;
  /** Kabarcik yaricapi icin ham deger; verilirse noktalar boyutlandirilir. */
  r?: number;
}

export interface ScatterPlotSeries {
  label: string;
  points: ScatterPlotPoint[];
  /** 1-8 arasi chart rengi. Verilmezse sira ile (1-5) atanir. */
  colorIndex?: ChartColorIndex;
}

export interface ScatterPlotProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  series: ScatterPlotSeries[];
  /** X ekseni basligi. */
  xLabel?: string;
  /** Y ekseni basligi. */
  yLabel?: string;
  /** Cizim alaninin piksel yuksekligi. Varsayilan 260. */
  height?: number;
  /** Yatay/dikey referans izgarasini goster. Varsayilan true. */
  showGrid?: boolean;
  /** Altta renk noktali seri lejandi goster. Varsayilan true. */
  showLegend?: boolean;
  /** Fare/klavye ile nokta ipucu (tek sekme duragi, ok tuslari). Varsayilan true. */
  tooltip?: boolean;
}

const VIEW_WIDTH = 360;
const PAD_LEFT = 46;
const PAD_RIGHT = 14;
const PAD_TOP = 14;
const PAD_BOTTOM = 40;
const GRID = 4;
const DOT_RADIUS = 4.5;
const BUBBLE_MIN = 4;
const BUBBLE_MAX = 15;

function resolveColorIndex(series: ScatterPlotSeries, index: number): ChartColorIndex {
  return resolveChartColorIndex(series.colorIndex, index);
}

/** Eksen etiketleri icin sade sayisal bicimleme. */
function formatTick(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1000) return Math.round(value).toLocaleString("tr-TR");
  if (abs >= 10 || Number.isInteger(value)) return String(Math.round(value));
  return value.toFixed(1);
}

const ScatterPlot = React.forwardRef<HTMLDivElement, ScatterPlotProps>(
  (
    {
      series,
      xLabel,
      yLabel,
      height = 260,
      showGrid = true,
      showLegend = true,
      tooltip = true,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ chart: chartMessages, scatterPlot: scatterPlotMessages });
    const allPoints = series.flatMap((s) => s.points);
    const xs = allPoints.map((p) => p.x);
    const ys = allPoints.map((p) => p.y);
    const rValues = allPoints
      .map((p) => p.r)
      .filter((r): r is number => typeof r === "number");
    const hasBubble = rValues.length > 0;
    const rMax = hasBubble ? Math.max(...rValues) : 0;

    const rawXMin = xs.length > 0 ? Math.min(...xs) : 0;
    const rawXMax = xs.length > 0 ? Math.max(...xs) : 0;
    const rawYMin = ys.length > 0 ? Math.min(...ys) : 0;
    const rawYMax = ys.length > 0 ? Math.max(...ys) : 0;

    // Noktalar kenara yapismasin diye alan adini %8 genislet.
    const xSpan = rawXMax - rawXMin || 1;
    const ySpan = rawYMax - rawYMin || 1;
    const xMin = rawXMin - xSpan * 0.08;
    const xMax = rawXMax + xSpan * 0.08;
    const yMin = rawYMin - ySpan * 0.08;
    const yMax = rawYMax + ySpan * 0.08;
    const xRange = xMax - xMin;
    const yRange = yMax - yMin;

    const plotW = VIEW_WIDTH - PAD_LEFT - PAD_RIGHT;
    const plotH = height - PAD_TOP - PAD_BOTTOM;

    const toX = (x: number) =>
      PAD_LEFT + (xRange > 0 ? (x - xMin) / xRange : 0.5) * plotW;
    const toY = (y: number) =>
      PAD_TOP + (yRange > 0 ? 1 - (y - yMin) / yRange : 0.5) * plotH;

    const radiusFor = (r?: number) => {
      if (!hasBubble || typeof r !== "number" || rMax <= 0) return DOT_RADIUS;
      const t = Math.max(0, r) / rMax;
      return BUBBLE_MIN + t * (BUBBLE_MAX - BUBBLE_MIN);
    };

    const ticks = linearTicks(0, 1, GRID);

    // Gezinme sirasi: seri seri, nokta nokta.
    const flat = series.flatMap((item, seriesIndex) =>
      item.points.map((point) => ({ item, seriesIndex, point }))
    );
    const interaction = useChartInteraction({ count: flat.length, enabled: tooltip });
    const active = interaction.activeIndex !== null ? flat[interaction.activeIndex] : undefined;
    const xName = xLabel ?? m.chart.x;
    const yName = yLabel ?? m.chart.y;
    const describe = (entry: (typeof flat)[number]) =>
      `${entry.item.label}: ${xName} ${formatTick(entry.point.x)}, ${yName} ${formatTick(entry.point.y)}` +
      (typeof entry.point.r === "number" ? `, ${m.chart.size} ${entry.point.r}` : "");

    const summary =
      series.length > 0
        ? m.scatterPlot.summary(
            xLabel && yLabel ? ` (${xLabel} - ${yLabel})` : "",
            series.map((s) => m.scatterPlot.series(s.label, s.points.length)).join(", ")
          )
        : m.scatterPlot.empty;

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
          announcement={active ? describe(active) : undefined}
        >
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
          className="block w-full"
          aria-hidden="true"
        >
          {/* Izgara + eksen etiketleri */}
          {showGrid ? (
            <ChartGrid
              lines={ticks.map((t, i) => ({
                position: PAD_TOP + t * plotH,
                opacity: i === GRID ? 1 : 0.55,
              }))}
              start={PAD_LEFT}
              end={VIEW_WIDTH - PAD_RIGHT}
            />
          ) : null}
          <ChartAxis
            ticks={ticks.map((t) => ({
              position: PAD_TOP + t * plotH,
              label: formatTick(yMax - t * yRange),
            }))}
            offset={PAD_LEFT - 8}
            fontSize={9}
          />
          {showGrid ? (
            <ChartGrid
              orientation="vertical"
              lines={ticks.slice(1).map((t) => PAD_LEFT + t * plotW)}
              start={PAD_TOP}
              end={PAD_TOP + plotH}
              strokeOpacity={0.35}
            />
          ) : null}
          <ChartAxis
            orientation="bottom"
            ticks={ticks.map((t) => ({
              position: PAD_LEFT + t * plotW,
              label: formatTick(xMin + t * xRange),
            }))}
            offset={PAD_TOP + plotH + 14}
            fontSize={9}
          />

          {/* Sol dikey eksen */}
          <line
            x1={PAD_LEFT}
            y1={PAD_TOP}
            x2={PAD_LEFT}
            y2={PAD_TOP + plotH}
            stroke={CHART_GRID_COLOR}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />

          {/* Eksen basliklari */}
          {xLabel ? (
            <text
              x={PAD_LEFT + plotW / 2}
              y={height - 6}
              textAnchor="middle"
              fontSize={10}
              fontWeight={600}
              fill="hsl(var(--foreground))"
            >
              {xLabel}
            </text>
          ) : null}
          {yLabel ? (
            <text
              x={12}
              y={PAD_TOP + plotH / 2}
              textAnchor="middle"
              fontSize={10}
              fontWeight={600}
              fill="hsl(var(--foreground))"
              transform={`rotate(-90 12 ${PAD_TOP + plotH / 2})`}
            >
              {yLabel}
            </text>
          ) : null}

          {/* Nokta bulutu */}
          {series.map((item, seriesIndex) => {
            const colorIndex = resolveColorIndex(item, seriesIndex);
            const color = chartColor(colorIndex);
            const offset = flat.findIndex((f) => f.seriesIndex === seriesIndex);
            return (
              <g key={seriesIndex}>
                {item.points.map((point, pointIndex) => (
                  <circle
                    key={pointIndex}
                    cx={toX(point.x)}
                    cy={toY(point.y)}
                    r={radiusFor(point.r)}
                    fill={color}
                    fillOpacity={0.72}
                    stroke={color}
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                    {...(interaction.enabled
                      ? interaction.getPointerProps(offset + pointIndex)
                      : {})}
                  />
                ))}
              </g>
            );
          })}
          {active ? (
            <circle
              cx={toX(active.point.x)}
              cy={toY(active.point.y)}
              r={radiusFor(active.point.r) + 3}
              fill="none"
              stroke={chartColor(resolveColorIndex(active.item, active.seriesIndex))}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
          ) : null}
        </svg>
          {active ? (
            <ChartTooltip
              x={(toX(active.point.x) / VIEW_WIDTH) * 100}
              y={(toY(active.point.y) / height) * 100}
              title={active.item.label}
              items={[
                { label: xName, value: formatTick(active.point.x) },
                { label: yName, value: formatTick(active.point.y) },
                ...(typeof active.point.r === "number"
                  ? [{ label: m.chart.size, value: active.point.r }]
                  : []),
              ]}
            />
          ) : null}
        </ChartInteractionArea>

        {showLegend && series.length > 0 ? (
          <ChartLegend
            className="mt-3"
            items={series.map((item, i) => ({
              label: item.label,
              colorIndex: resolveColorIndex(item, i),
            }))}
          />
        ) : null}
        <ChartDataTable
          rowHeader={m.chart.series}
          columns={[xName, yName, ...(hasBubble ? [m.chart.size] : [])]}
          rows={flat.map(({ item, point }) => ({
            label: item.label,
            values: [point.x, point.y, ...(hasBubble ? [point.r ?? ""] : [])],
          }))}
        />
      </div>
    );
  }
);
ScatterPlot.displayName = "ScatterPlot";

export { ScatterPlot };
