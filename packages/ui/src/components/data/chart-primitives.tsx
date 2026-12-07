"use client";

/**
 * Grafik primitive'leri — `components/data` altındaki grafiklerin ortak yapı taşları.
 *
 * - Renk: `chartColor(i)` → `hsl(var(--chartN))`, `chartBgClass(i)` → `bg-chart-N` (1–8);
 *   `resolveChartColorIndex` varsayılan döngüyü (1–5) korur.
 * - `ChartGrid` (SVG): yatay/dikey kılavuz çizgileri — `--chart-grid` token'ı.
 * - `ChartAxis` (SVG): eksen tik etiketleri — `--chart-axis` token'ı.
 * - `ChartLegend`: renk noktalı seri lejandı (`inline` satır ya da `list` + değer sütunu).
 * - `ChartTooltip`: veri noktası ipucu (bg-popover, z-tooltip, text-2xs/xs); konum
 *   kapsayıcıya göre yüzde, kenarlara yakınken içeri doğru döner (taşmaz).
 * - `useChartInteraction` + `ChartInteractionArea`: tek sekme durağı; ok tuşları,
 *   Home/End ile nokta gezinme, Esc ile kapatma; fare ile üzerine gelme; ekran okuyucu
 *   için canlı (aria-live) duyuru.
 * - `ChartDataTable`: grafiğin ekran okuyucuya yönelik (sr-only) tablo alternatifi.
 *
 * Ölçek matematiği (`linearScale`, `linearTicks`, `niceCeil`, `niceTicks`, `bandScale`,
 * `extent`) `lib/chart-scale` içindedir ve buradan da export edilir.
 */
import * as React from "react";

import { cn, isRtl } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { chartMessages } from "@/lib/dict/chart";

export {
  linearScale,
  linearTicks,
  niceCeil,
  niceTicks,
  bandScale,
  extent,
  type LinearScale,
  type NiceTicks,
  type BandScale,
  type BandScaleOptions,
} from "@/lib/chart-scale";

/* -------------------------------------------------------------------------- */
/*                                    Renk                                     */
/* -------------------------------------------------------------------------- */

/** Grafik renk sırası (token: chart1–chart8). */
export type ChartColorIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const chartColorVars: Record<ChartColorIndex, string> = {
  1: "hsl(var(--chart1))",
  2: "hsl(var(--chart2))",
  3: "hsl(var(--chart3))",
  4: "hsl(var(--chart4))",
  5: "hsl(var(--chart5))",
  6: "hsl(var(--chart6))",
  7: "hsl(var(--chart7))",
  8: "hsl(var(--chart8))",
};

// Tailwind JIT'in görmesi için sınıf adları literal yazılır.
const chartBgClasses: Record<ChartColorIndex, string> = {
  1: "bg-chart-1",
  2: "bg-chart-2",
  3: "bg-chart-3",
  4: "bg-chart-4",
  5: "bg-chart-5",
  6: "bg-chart-6",
  7: "bg-chart-7",
  8: "bg-chart-8",
};

/** Kılavuz çizgisi rengi (`--chart-grid`). */
export const CHART_GRID_COLOR = "hsl(var(--chart-grid))";
/** Eksen etiketi rengi (`--chart-axis`). */
export const CHART_AXIS_COLOR = "hsl(var(--chart-axis))";

/** `hsl(var(--chartN))` — SVG fill/stroke için. */
export function chartColor(index: ChartColorIndex): string {
  return chartColorVars[index];
}

/** `bg-chart-N` — HTML öğeleri (lejand noktası, CSS çubuk) için. */
export function chartBgClass(index: ChartColorIndex): string {
  return chartBgClasses[index];
}

/** Açık renk yoksa sıraya göre 1–5 döngüsü (mevcut grafik görünümü). */
export function resolveChartColorIndex(
  explicit: ChartColorIndex | undefined,
  position: number,
): ChartColorIndex {
  return explicit ?? (((position % 5) + 1) as ChartColorIndex);
}

/* -------------------------------------------------------------------------- */
/*                                   Izgara                                    */
/* -------------------------------------------------------------------------- */

export interface ChartGridLine {
  /** Çizginin konumu (yatayda y, dikeyde x; SVG birimi). */
  position: number;
  /** Bu çizgiye özel opaklık (varsayılan: `strokeOpacity`). */
  opacity?: number;
  /** Bu çizgiye özel kesikli desen (`false` = düz). */
  dashArray?: string | false;
}

export interface ChartGridProps
  extends Omit<React.SVGProps<SVGGElement>, "ref" | "children"> {
  /** `horizontal`: y konumlarında yatay; `vertical`: x konumlarında dikey çizgiler. */
  orientation?: "horizontal" | "vertical";
  lines: ReadonlyArray<number | ChartGridLine>;
  /** Çizgilerin diğer eksendeki başlangıcı. */
  start: number;
  /** Çizgilerin diğer eksendeki bitişi. */
  end: number;
  /** Varsayılan çizgi opaklığı. Varsayılan 1. */
  strokeOpacity?: number;
  /** Varsayılan kesikli desen. */
  dashArray?: string;
  /** `vector-effect: non-scaling-stroke` (ölçeklenen viewBox'ta 1px kalır). Varsayılan true. */
  nonScalingStroke?: boolean;
  /** Çizgi rengi. Varsayılan `--chart-grid`. */
  color?: string;
}

const ChartGrid = React.forwardRef<SVGGElement, ChartGridProps>(
  (
    {
      orientation = "horizontal",
      lines,
      start,
      end,
      strokeOpacity = 1,
      dashArray,
      nonScalingStroke = true,
      color = CHART_GRID_COLOR,
      ...props
    },
    ref,
  ) => (
    <g ref={ref} {...props}>
      {lines.map((line, index) => {
        const item = typeof line === "number" ? { position: line } : line;
        const dash = item.dashArray === false ? undefined : (item.dashArray ?? dashArray);
        const horizontal = orientation === "horizontal";
        return (
          <line
            key={index}
            x1={horizontal ? start : item.position}
            y1={horizontal ? item.position : start}
            x2={horizontal ? end : item.position}
            y2={horizontal ? item.position : end}
            stroke={color}
            strokeWidth={1}
            strokeOpacity={item.opacity ?? strokeOpacity}
            strokeDasharray={dash}
            vectorEffect={nonScalingStroke ? "non-scaling-stroke" : undefined}
          />
        );
      })}
    </g>
  ),
);
ChartGrid.displayName = "ChartGrid";

/* -------------------------------------------------------------------------- */
/*                                    Eksen                                    */
/* -------------------------------------------------------------------------- */

export interface ChartAxisTick {
  /** Tik konumu (solda y, altta x; SVG birimi). */
  position: number;
  label: React.ReactNode;
}

export interface ChartAxisProps
  extends Omit<React.SVGProps<SVGGElement>, "ref" | "children"> {
  /** `left`: sağa hizalı y ekseni etiketleri; `bottom`: ortalı x ekseni etiketleri. */
  orientation?: "left" | "bottom";
  ticks: ReadonlyArray<ChartAxisTick>;
  /** Etiketlerin sabit koordinatı (solda x, altta y). */
  offset: number;
  /** Piksel yazı boyutu; verilmezse `text-2xs` sınıfı kullanılır. */
  fontSize?: number;
  /** Sol eksende dikey hizalama. Varsayılan "middle". */
  baseline?: "middle" | "central";
  /** Etiket metni sınıfı. Varsayılan "tabular-nums". */
  textClassName?: string;
  /** Etiket rengi. Varsayılan `--chart-axis`. */
  color?: string;
}

const ChartAxis = React.forwardRef<SVGGElement, ChartAxisProps>(
  (
    {
      orientation = "left",
      ticks,
      offset,
      fontSize,
      baseline = "middle",
      textClassName = "tabular-nums",
      color = CHART_AXIS_COLOR,
      ...props
    },
    ref,
  ) => (
    <g ref={ref} {...props}>
      {ticks.map((tick, index) =>
        orientation === "left" ? (
          <text
            key={index}
            x={offset}
            y={tick.position}
            textAnchor="end"
            dominantBaseline={baseline}
            fontSize={fontSize}
            fill={color}
            className={cn(fontSize === undefined && "text-2xs", textClassName) || undefined}
          >
            {tick.label}
          </text>
        ) : (
          <text
            key={index}
            x={tick.position}
            y={offset}
            textAnchor="middle"
            fontSize={fontSize}
            fill={color}
            className={cn(fontSize === undefined && "text-2xs", textClassName) || undefined}
          >
            {tick.label}
          </text>
        ),
      )}
    </g>
  ),
);
ChartAxis.displayName = "ChartAxis";

/* -------------------------------------------------------------------------- */
/*                                   Lejand                                    */
/* -------------------------------------------------------------------------- */

export interface ChartLegendItem {
  label: React.ReactNode;
  /** chart1–8 rengi. */
  colorIndex?: ChartColorIndex;
  /** colorIndex yerine özel nokta sınıfı (ör. `bg-success`). */
  colorClassName?: string;
  /** Yalnız `list`: sağdaki değer (ör. yüzde). */
  value?: React.ReactNode;
}

export interface ChartLegendProps extends React.HTMLAttributes<HTMLElement> {
  items: ReadonlyArray<ChartLegendItem>;
  /** `inline`: sarmalanan satır (çizgi/çubuk). `list`: dikey liste + değer (halka/pasta). */
  variant?: "inline" | "list";
}

const ChartLegend = React.forwardRef<HTMLElement, ChartLegendProps>(
  ({ items, variant = "inline", className, ...props }, ref) => {
    const dot = (item: ChartLegendItem, extra?: string) => (
      <span
        className={cn(
          "size-2.5 rounded-full",
          extra,
          item.colorClassName ?? (item.colorIndex ? chartBgClass(item.colorIndex) : undefined),
        )}
        aria-hidden="true"
      />
    );

    if (variant === "list") {
      return (
        <ul
          ref={ref as React.Ref<HTMLUListElement>}
          className={cn("min-w-0 space-y-2", className)}
          {...(props as React.HTMLAttributes<HTMLUListElement>)}
        >
          {items.map((item, index) => (
            <li key={index} className="flex items-center gap-2 text-sm">
              {dot(item, "shrink-0")}
              <span className="min-w-0 flex-1 truncate text-foreground">{item.label}</span>
              {item.value !== undefined ? (
                <span className="tabular-nums text-muted-foreground">{item.value}</span>
              ) : null}
            </li>
          ))}
        </ul>
      );
    }

    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        className={cn("mt-2 flex flex-wrap items-center gap-x-4 gap-y-1", className)}
        {...props}
      >
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-1.5">
            {dot(item)}
            <span className="text-xs text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    );
  },
);
ChartLegend.displayName = "ChartLegend";

/* -------------------------------------------------------------------------- */
/*                                   Tooltip                                   */
/* -------------------------------------------------------------------------- */

export interface ChartTooltipItem {
  label: React.ReactNode;
  value: React.ReactNode;
  colorIndex?: ChartColorIndex;
  /** colorIndex yerine özel nokta sınıfı. */
  colorClassName?: string;
}

export interface ChartTooltipProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Görünür mü. Varsayılan true (kapalıyken hiçbir şey render edilmez). */
  open?: boolean;
  /** Bağlantı noktası: konumlu kapsayıcının genişliğine göre yüzde (0–100, fiziksel sol). */
  x: number;
  /** Bağlantı noktası: kapsayıcının yüksekliğine göre yüzde (0–100). */
  y: number;
  /** `auto`: üst kenara yakınsa altta, değilse üstte. Varsayılan "auto". */
  placement?: "auto" | "top" | "bottom";
  /** Başlık satırı (ör. kategori). */
  title?: React.ReactNode;
  /** Renk noktalı değer satırları. */
  items?: ReadonlyArray<ChartTooltipItem>;
  /**
   * `x` mantıksal başlangıçtan (inset-inline-start) ölçülür: RTL'de aynalanan HTML
   * (flex sütun) grafikler için. Varsayılan false (SVG: fiziksel sol).
   */
  logical?: boolean;
}

const ChartTooltip = React.forwardRef<HTMLDivElement, ChartTooltipProps>(
  (
    {
      open = true,
      x,
      y,
      placement = "auto",
      title,
      items,
      logical = false,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    if (!open) return null;
    const px = Math.min(100, Math.max(0, x));
    const py = Math.min(100, Math.max(0, y));
    const below = placement === "bottom" || (placement === "auto" && py < 35);
    return (
      <div
        ref={ref}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-tooltip w-max max-w-[16rem] rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md",
          "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95",
          // Kenara yakınken içeri doğru hizala → kapsayıcıdan taşmaz.
          logical
            ? px < 20
              ? "translate-x-0"
              : px > 80
                ? "-translate-x-full rtl:translate-x-full"
                : "-translate-x-1/2 rtl:translate-x-1/2"
            : px < 20
              ? "translate-x-0"
              : px > 80
                ? "-translate-x-full"
                : "-translate-x-1/2",
          below ? "mt-2" : "-mt-2 -translate-y-full",
          className,
        )}
        style={{ [logical ? "insetInlineStart" : "left"]: `${px}%`, top: `${py}%`, ...style }}
        {...props}
      >
        {title !== undefined ? (
          <div className="mb-1 text-2xs font-medium text-muted-foreground">{title}</div>
        ) : null}
        {items && items.length > 0 ? (
          <div className="space-y-0.5">
            {items.map((item, index) => {
              const dot =
                item.colorClassName ?? (item.colorIndex ? chartBgClass(item.colorIndex) : undefined);
              return (
                <div key={index} className="flex items-center gap-2">
                  {dot ? <span className={cn("size-2 shrink-0 rounded-full", dot)} aria-hidden="true" /> : null}
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="ms-auto ps-3 font-semibold tabular-nums text-foreground">
                    {item.value}
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}
        {children}
      </div>
    );
  },
);
ChartTooltip.displayName = "ChartTooltip";

/* -------------------------------------------------------------------------- */
/*                         Etkileşim (fare + klavye)                           */
/* -------------------------------------------------------------------------- */

export interface UseChartInteractionOptions {
  /** Gezilebilir veri noktası sayısı. */
  count: number;
  /** Kapalıyken hiçbir olay bağlanmaz. Varsayılan true. */
  enabled?: boolean;
  /**
   * Noktalar RTL'de aynalanan bir HTML düzeninde mi (flex sütunlar)? Öyleyse
   * RTL'de ← / → yer değiştirir. SVG grafikler aynalanmaz (varsayılan false).
   */
  mirrorInRtl?: boolean;
  /** Etkin nokta değişince. */
  onActiveIndexChange?: (index: number | null) => void;
}

export interface ChartInteraction {
  enabled: boolean;
  /** Fare ya da klavyeyle etkin nokta (yoksa null). */
  activeIndex: number | null;
  setActiveIndex: (index: number | null) => void;
  /** Odaklanabilir kapsayıcıya verilecek olaylar. */
  containerHandlers: {
    onKeyDown: React.KeyboardEventHandler<HTMLElement>;
    onFocus: React.FocusEventHandler<HTMLElement>;
    onBlur: React.FocusEventHandler<HTMLElement>;
    onMouseLeave: React.MouseEventHandler<HTMLElement>;
  };
  /** Bir işarete (SVG şekli / sütun) fare ile üzerine gelme olayları. */
  getPointerProps: (index: number) => {
    onMouseEnter: React.MouseEventHandler<Element>;
  };
}

/** Grafik veri noktaları için tek sekme duraklı fare + klavye etkileşimi. */
export function useChartInteraction({
  count,
  enabled = true,
  mirrorInRtl = false,
  onActiveIndexChange,
}: UseChartInteractionOptions): ChartInteraction {
  const [activeIndex, setActive] = React.useState<number | null>(null);
  const lastIndex = React.useRef(0);
  const focused = React.useRef(false);
  const onChangeRef = React.useRef(onActiveIndexChange);
  onChangeRef.current = onActiveIndexChange;

  const setActiveIndex = React.useCallback((index: number | null) => {
    if (index !== null) lastIndex.current = index;
    setActive((prev) => {
      if (prev !== index) onChangeRef.current?.(index);
      return index;
    });
  }, []);

  const on = enabled && count > 0;
  const clamp = (i: number) => Math.min(count - 1, Math.max(0, i));

  const containerHandlers: ChartInteraction["containerHandlers"] = {
    onKeyDown: (event) => {
      if (!on) return;
      const current = activeIndex ?? clamp(lastIndex.current);
      const rtl = mirrorInRtl && isRtl(event.currentTarget);
      let next: number | null | undefined;
      switch (event.key) {
        case "ArrowRight":
          next = clamp(current + (rtl ? -1 : 1));
          break;
        case "ArrowLeft":
          next = clamp(current + (rtl ? 1 : -1));
          break;
        case "ArrowDown":
          next = clamp(current + 1);
          break;
        case "ArrowUp":
          next = clamp(current - 1);
          break;
        case "Home":
          next = 0;
          break;
        case "End":
          next = count - 1;
          break;
        case "Escape":
          if (activeIndex === null) return;
          next = null;
          break;
        default:
          return;
      }
      event.preventDefault();
      setActiveIndex(next);
    },
    onFocus: (event) => {
      if (!on || event.target !== event.currentTarget) return;
      focused.current = true;
      setActiveIndex(clamp(lastIndex.current));
    },
    onBlur: (event) => {
      if (event.target !== event.currentTarget) return;
      focused.current = false;
      setActiveIndex(null);
    },
    onMouseLeave: () => {
      if (!focused.current) setActiveIndex(null);
    },
  };

  const getPointerProps = (index: number) => ({
    onMouseEnter: () => {
      if (on) setActiveIndex(index);
    },
  });

  return {
    enabled: on,
    activeIndex: on ? activeIndex : null,
    setActiveIndex,
    containerHandlers,
    getPointerProps,
  };
}

export interface ChartInteractionAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  interaction: ChartInteraction;
  /** Etkin noktanın ekran okuyucu duyurusu (aria-live). */
  announcement?: string;
}

/**
 * Grafiğin çizim alanını saran konumlu kapsayıcı. Etkileşim açıkken tek sekme
 * durağıdır (`role="group"`, ok tuşları); kapalıyken yalnız `relative` bir div'dir.
 */
const ChartInteractionArea = React.forwardRef<HTMLDivElement, ChartInteractionAreaProps>(
  ({ interaction, announcement, className, children, ...props }, ref) => {
    const m = useDsMessagesFor({ chart: chartMessages });
    if (!interaction.enabled) {
      return (
        <div ref={ref} className={cn("relative", className)} {...props}>
          {children}
        </div>
      );
    }
    return (
      <div
        ref={ref}
        role="group"
        tabIndex={0}
        aria-label={m.chart.points}
        className={cn(
          "relative rounded-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          className,
        )}
        {...interaction.containerHandlers}
        {...props}
      >
        {children}
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {interaction.activeIndex !== null ? announcement : ""}
        </span>
      </div>
    );
  },
);
ChartInteractionArea.displayName = "ChartInteractionArea";

/* -------------------------------------------------------------------------- */
/*                               Veri tablosu                                  */
/* -------------------------------------------------------------------------- */

export interface ChartDataTableRow {
  /** Satır başlığı (ilk sütun). */
  label: React.ReactNode;
  values: ReadonlyArray<React.ReactNode>;
}

export interface ChartDataTableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Tablo başlığı. Varsayılan: sözlükten "Grafik verileri". */
  caption?: React.ReactNode;
  /** İlk (satır başlığı) sütununun başlığı. Varsayılan: "Etiket". */
  rowHeader?: React.ReactNode;
  /** Değer sütunlarının başlıkları. */
  columns: ReadonlyArray<React.ReactNode>;
  rows: ReadonlyArray<ChartDataTableRow>;
  /** true ise görünür tablo (varsayılan: yalnız ekran okuyucu, sr-only). */
  visible?: boolean;
}

/** Grafiğin veri tablosu alternatifi; varsayılan olarak yalnız ekran okuyuculara görünür. */
const ChartDataTable = React.forwardRef<HTMLTableElement, ChartDataTableProps>(
  ({ caption, rowHeader, columns, rows, visible = false, className, ...props }, ref) => {
    const m = useDsMessagesFor({ chart: chartMessages });
    const table = (
      <table ref={ref} className={cn(visible && "w-full text-start text-xs", className)} {...props}>
        <caption>{caption ?? m.chart.dataTable}</caption>
        <thead>
          <tr>
            <th scope="col">{rowHeader ?? m.chart.label}</th>
            {columns.map((column, index) => (
              <th key={index} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              <th scope="row">{row.label}</th>
              {columns.map((_, colIndex) => (
                <td key={colIndex}>{row.values[colIndex] ?? ""}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
    // sr-only bir SARMALAYICIYA uygulanır: <table> 1px genişliğe sıkışmaz, içerik
    // genişliğine büyür; sr-only doğrudan tabloda olsaydı dar ekranda (320px)
    // kırpılmadan viewport dışına taşar ve yatay kaydırma üretirdi.
    return visible ? table : <div className="sr-only">{table}</div>;
  },
);
ChartDataTable.displayName = "ChartDataTable";

export { ChartGrid, ChartAxis, ChartLegend, ChartTooltip, ChartInteractionArea, ChartDataTable };
