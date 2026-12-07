"use client";

/**
 * DonutChart — Halka grafik.
 * SVG stroke-dasharray dilimleri hsl(var(--chartN)) renkleriyle cizilir;
 * ic yaricap bos kalir, yaninda renk noktali legend bulunur.
 * Grafik butunu role="figure" ile etiketlenir; sr-only veri tablosu ve
 * (tooltip=true iken) klavye/fare ile dilim ipucu bulunur.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { chartMessages } from "@/lib/dict/chart";
import { donutChartMessages } from "@/lib/dict/donutChart";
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

export interface DonutChartSegment {
  label: string;
  value: number;
  colorIndex?: ChartColorIndex;
}

export interface DonutChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  segments: DonutChartSegment[];
  /** Piksel cinsinden cap. Varsayilan 160. */
  size?: number;
  /** Halkanin ortasinda gosterilecek icerik. */
  centerLabel?: React.ReactNode;
  /** Fare/klavye ile dilim ipucu (tek sekme duragi, ok tuslari). Varsayilan true. */
  tooltip?: boolean;
}

function resolveColorIndex(segment: DonutChartSegment, index: number): ChartColorIndex {
  return resolveChartColorIndex(segment.colorIndex, index);
}

const DonutChart = React.forwardRef<HTMLDivElement, DonutChartProps>(
  ({ segments, size = 160, centerLabel, tooltip = true, className, ...props }, ref) => {
    const m = useDsMessagesFor({ chart: chartMessages, donutChart: donutChartMessages });
    const strokeWidth = Math.max(12, Math.round(size / 8));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);

    const percents = segments.map((s) =>
      total > 0 ? (Math.max(0, s.value) / total) * 100 : 0
    );
    const summary = m.donutChart.summary(
      segments
        .map((s, i) => m.donutChart.segment(s.label, Math.round(percents[i] ?? 0)))
        .join(", ")
    );

    let accumulated = 0;

    const interaction = useChartInteraction({ count: segments.length, enabled: tooltip });
    const active = interaction.activeIndex;
    const percentLabel = (i: number) => `%${Math.round(percents[i] ?? 0)}`;
    // Etkin dilimin orta noktasi (tepeden saat yonunde).
    const centroid = (() => {
      if (active === null || total <= 0) return { x: 50, y: 50 };
      const before = segments
        .slice(0, active)
        .reduce((sum, s) => sum + Math.max(0, s.value), 0);
      const mid = (before + Math.max(0, segments[active]!.value) / 2) / total;
      const angle = ((-90 + mid * 360) * Math.PI) / 180;
      return {
        x: ((size / 2 + radius * Math.cos(angle)) / size) * 100,
        y: ((size / 2 + radius * Math.sin(angle)) / size) * 100,
      };
    })();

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
          className="shrink-0"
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
            className="-rotate-90"
            aria-hidden="true"
          >
            {segments.map((segment, index) => {
              const fraction = total > 0 ? Math.max(0, segment.value) / total : 0;
              const dash = fraction * circumference;
              const offset = -accumulated * circumference;
              accumulated += fraction;
              return (
                <circle
                  key={index}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={chartColor(resolveColorIndex(segment, index))}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={offset}
                  strokeOpacity={active !== null && active !== index ? 0.55 : undefined}
                  {...interaction.getPointerProps(index)}
                />
              );
            })}
          </svg>
          {centerLabel !== undefined ? (
            <div className="absolute inset-0 flex items-center justify-center text-center text-sm font-semibold text-foreground">
              {centerLabel}
            </div>
          ) : null}
          {active !== null ? (
            <ChartTooltip
              x={centroid.x}
              y={centroid.y}
              items={[
                {
                  label: segments[active]?.label,
                  value: `${segments[active]?.value} (${percentLabel(active)})`,
                  colorIndex: resolveColorIndex(segments[active]!, active),
                },
              ]}
            />
          ) : null}
        </ChartInteractionArea>
        <ChartLegend
          variant="list"
          items={segments.map((segment, index) => ({
            label: segment.label,
            colorIndex: resolveColorIndex(segment, index),
            value: percentLabel(index),
          }))}
        />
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
DonutChart.displayName = "DonutChart";

export { DonutChart };
