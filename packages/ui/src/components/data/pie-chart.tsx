"use client";

/**
 * PieChart — Tam pasta grafik (donut'tan farkli: ic delik yok).
 * SVG icinde her dilim dolu bir daire kesiti (arc path) olarak
 * hsl(var(--chartN)) renkleriyle cizilir; istege bagli padAngle ile
 * dilimler birbirinden ayrilir. Yuzde etiketleri dilim uzerine
 * (hap seklinde) ya da legend'de gosterilir. Grafik butunu role="figure"
 * ve ozet aria-label ile etiketlenir; sr-only veri tablosu ve (tooltip=true
 * iken) klavye/fare ile dilim ipucu bulunur.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { chartMessages } from "@/lib/dict/chart";
import { pieChartMessages } from "@/lib/dict/pieChart";
import {
  ChartDataTable,
  ChartInteractionArea,
  ChartLegend,
  ChartTooltip,
  chartColor,
  resolveChartColorIndex,
  useChartInteraction,
  type ChartColorIndex,
} from "./chart-primitives";

export interface PieChartSegment {
  label: string;
  value: number;
  colorIndex?: ChartColorIndex;
}

export interface PieChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  segments: PieChartSegment[];
  /** Piksel cinsinden cap. Varsayilan 180. */
  size?: number;
  /** Dilimler arasi bosluk (derece). Varsayilan 0. */
  padAngle?: number;
  /** Yuzde etiketlerini dilim uzerinde goster. Varsayilan false. */
  showSliceLabels?: boolean;
  /** Yandaki renkli legend'i goster. Varsayilan true. */
  showLegend?: boolean;
  /** Fare/klavye ile dilim ipucu (tek sekme duragi, ok tuslari). Varsayilan true. */
  tooltip?: boolean;
}

function resolveColorIndex(segment: PieChartSegment, index: number): ChartColorIndex {
  return resolveChartColorIndex(segment.colorIndex, index);
}

/** Kutupsal aciyi (derece, tepe = -90) SVG kartezyen noktasina cevirir. */
function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/** Merkezden cizilen dolu dilim (wedge) path'i uretir. */
function wedgePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

const PieChart = React.forwardRef<HTMLDivElement, PieChartProps>(
  (
    {
      segments,
      size = 180,
      padAngle = 0,
      showSliceLabels = false,
      showLegend = true,
      tooltip = true,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ chart: chartMessages, pieChart: pieChartMessages });
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2;
    const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);

    const percents = segments.map((s) =>
      total > 0 ? (Math.max(0, s.value) / total) * 100 : 0
    );
    const summary = m.pieChart.summary(
      segments
        .map((s, i) => m.pieChart.segment(s.label, Math.round(percents[i] ?? 0)))
        .join(", ")
    );

    // Dilimlerin acilarini onceden hesapla (tepeden, saat yonunde).
    let cursor = -90;
    const slices = segments.map((segment, index) => {
      const fraction = total > 0 ? Math.max(0, segment.value) / total : 0;
      const startAngle = cursor;
      const endAngle = cursor + fraction * 360;
      cursor = endAngle;
      return { segment, index, fraction, startAngle, endAngle };
    });

    const interaction = useChartInteraction({ count: segments.length, enabled: tooltip });
    const active = interaction.activeIndex;
    const percentLabel = (i: number) => `%${Math.round(percents[i] ?? 0)}`;
    const activeSlice = active !== null ? slices[active] : undefined;
    const activePos = activeSlice
      ? polarToCartesian(
          cx,
          cy,
          radius * 0.62,
          (activeSlice.startAngle + activeSlice.endAngle) / 2
        )
      : { x: cx, y: cy };

    return (
      <div
        ref={ref}
        role="figure"
        aria-label={summary}
        className={cn("flex flex-wrap items-center gap-6", className)}
        {...props}
      >
        <ChartInteractionArea
          interaction={interaction}
          className="max-w-full shrink-0"
          style={{ width: size, height: size }}
          announcement={
            active !== null
              ? `${segments[active]?.label}: ${segments[active]?.value} (${percentLabel(active)})`
              : undefined
          }
        >
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="h-auto max-w-full overflow-visible drop-shadow-sm"
            aria-hidden="true"
          >
            {slices.map(({ segment, index, startAngle, endAngle }) => {
              const fill = chartColor(resolveColorIndex(segment, index));
              const dim = active !== null && active !== index ? 0.6 : undefined;
              const sweep = endAngle - startAngle;
              // Tek dilim tum daireyi kaplarsa arc yerine daire ciz.
              if (sweep >= 359.999) {
                return (
                  <circle
                    key={index}
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill={fill}
                    fillOpacity={dim}
                    className="transition-opacity duration-300 hover:opacity-90"
                    {...interaction.getPointerProps(index)}
                  />
                );
              }
              const drawStart = startAngle + padAngle / 2;
              const drawEnd = endAngle - padAngle / 2;
              if (drawEnd <= drawStart) return null;
              return (
                <path
                  key={index}
                  d={wedgePath(cx, cy, radius, drawStart, drawEnd)}
                  fill={fill}
                  fillOpacity={dim}
                  className="transition-opacity duration-300 hover:opacity-90"
                  {...interaction.getPointerProps(index)}
                />
              );
            })}
          </svg>

          {showSliceLabels
            ? slices.map(({ index, fraction, startAngle, endAngle }) => {
                // Cok kucuk dilimlerde etiket gosterme (karisiklik olmasin).
                if (fraction < 0.06) return null;
                const mid = (startAngle + endAngle) / 2;
                const pos = polarToCartesian(cx, cy, radius * 0.62, mid);
                return (
                  <span
                    key={index}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-background/85 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-foreground shadow-sm ring-1 ring-border/50"
                    style={{ left: pos.x, top: pos.y }}
                  >
                    %{Math.round(percents[index] ?? 0)}
                  </span>
                );
              })
            : null}
          {activeSlice && active !== null ? (
            <ChartTooltip
              x={(activePos.x / size) * 100}
              y={(activePos.y / size) * 100}
              items={[
                {
                  label: activeSlice.segment.label,
                  value: `${activeSlice.segment.value} (${percentLabel(active)})`,
                  colorIndex: resolveColorIndex(activeSlice.segment, active),
                },
              ]}
            />
          ) : null}
        </ChartInteractionArea>

        {showLegend ? (
          <ChartLegend
            variant="list"
            items={segments.map((segment, index) => ({
              label: segment.label,
              colorIndex: resolveColorIndex(segment, index),
              value: percentLabel(index),
            }))}
          />
        ) : null}
        <ChartDataTable
          columns={[m.chart.value, m.chart.percent]}
          rows={segments.map((segment, index) => ({
            label: segment.label,
            values: [segment.value, percentLabel(index)],
          }))}
        />
      </div>
    );
  }
);
PieChart.displayName = "PieChart";

export { PieChart };
