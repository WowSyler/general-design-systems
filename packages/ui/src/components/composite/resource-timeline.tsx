/**
 * ResourceTimeline — kaynak × gün zaman çizelgesi (Gantt benzeri; otel konaklamaları, kiralama) — Faz 5d.
 *
 * - Satırlar = kaynaklar (oda, masa, araç…), sütunlar = `startDate`'ten itibaren `days` gün.
 * - Çubuklar günleri kaplar: `end` HARİÇ gündür (otelde çıkış günü) → `start` 5 Ara, `end` 8 Ara = 3 gece.
 * - Aynı kaynakta çakışan öğeler alt alta şeritlere dizilir (satır yüksekliği büyür).
 * - Düzenleme: işaretçiyle taşı (gün + kaynak) / bitiş kenarından boyutlandır; klavyede ←/→ gün
 *   (RTL'de ters), ↑/↓ kaynak, Shift+←/→ bitiş. Her değişiklik `onItemChange` ile bildirilir.
 * - Bugün sütunu işaretlenir; kaynak sütunu yatay kaydırmada yapışkandır.
 * - `role="grid"`: satır = kaynak (rowheader), hücre = gün; boş hücrede Enter → `onCellSelect`.
 */
"use client";

import * as React from "react";
import { addDays, differenceInCalendarDays, isSameDay, isWeekend, startOfDay } from "date-fns";

import { cn, isRtl, logicalArrowKey } from "@/lib/utils";
import { useGridNavigation } from "@/hooks/use-grid-navigation";
import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { resourceTimelineMessages } from "@/lib/dict/resourceTimeline";
import { schedulerMessages } from "@/lib/dict/scheduler";
import { intlLocale, layoutOverlaps } from "@/lib/schedule";
import { ContextMenu, type ContextMenuEntry } from "@/components/ui/context-menu";
import { schedulerEventTone, schedulerToneClasses, type SchedulerTone } from "./scheduler";

export interface ResourceTimelineResource {
  id: string;
  title: string;
  description?: string;
  avatar?: React.ReactNode;
}

export interface ResourceTimelineItem {
  id: string;
  resourceId: string;
  /** İlk gün (giriş). */
  start: Date;
  /** Bitiş günü — HARİÇ (çıkış). */
  end: Date;
  title: string;
  tone?: SchedulerTone;
  status?: string;
  editable?: boolean;
}

export interface ResourceTimelineChange {
  item: ResourceTimelineItem;
  start: Date;
  end: Date;
  resourceId: string;
  kind: "move" | "resize";
  source: "pointer" | "keyboard";
}

export interface ResourceTimelineItemRenderContext {
  nights: number;
  resource: ResourceTimelineResource;
  dragging: boolean;
}

export interface ResourceTimelineProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  resources: ResourceTimelineResource[];
  items: ResourceTimelineItem[];
  /** İlk gösterilen gün (varsayılan: bugün). */
  startDate?: Date;
  /** Gösterilen gün sayısı. */
  days?: number;
  /** Gün sütunu genişliği (px). */
  dayWidth?: number;
  /** Şerit (çubuk) yüksekliği (px). */
  laneHeight?: number;
  now?: Date;
  /** Varsayılan: `onItemChange` verildiyse `true`. */
  editable?: boolean;
  onItemChange?: (change: ResourceTimelineChange) => void;
  onItemClick?: (item: ResourceTimelineItem) => void;
  /** Boş hücre seçimi (tıklama / Enter). */
  onCellSelect?: (cell: { resourceId: string; date: Date }) => void;
  renderItem?: (item: ResourceTimelineItem, context: ResourceTimelineItemRenderContext) => React.ReactNode;
  itemMenuItems?: (item: ResourceTimelineItem) => ContextMenuEntry[];
  statusLabels?: Record<string, string>;
  locale?: string;
}

interface Placement {
  item: ResourceTimelineItem;
  row: number;
  /** Aralık başına göre gün indisleri (bitiş hariç). */
  s: number;
  e: number;
}

const DRAG_THRESHOLD = 4;

export const ResourceTimeline = React.forwardRef<HTMLDivElement, ResourceTimelineProps>(
  (
    {
      resources,
      items,
      startDate,
      days = 14,
      dayWidth = 48,
      laneHeight = 32,
      now: nowProp,
      editable: editableProp,
      onItemChange,
      onItemClick,
      onCellSelect,
      renderItem,
      itemMenuItems,
      statusLabels,
      locale: localeProp,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ resourceTimeline: resourceTimelineMessages, scheduler: schedulerMessages });
    const dsIntlLocale = useDsIntlLocale();
    const loc = localeProp ? intlLocale(localeProp) : dsIntlLocale;
    const instructionsId = React.useId();
    const now = nowProp ?? new Date();
    const rangeStart = startOfDay(startDate ?? now);
    const dates = Array.from({ length: days }, (_, i) => addDays(rangeStart, i));

    const editableAll = editableProp ?? Boolean(onItemChange);
    const canEdit = (item: ResourceTimelineItem) => editableAll && item.editable !== false;

    const fmt = React.useMemo(
      () => ({
        weekday: new Intl.DateTimeFormat(loc, { weekday: "narrow" }),
        day: new Intl.DateTimeFormat(loc, { day: "numeric" }),
        full: new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
        short: new Intl.DateTimeFormat(loc, { day: "numeric", month: "short" }),
      }),
      [loc],
    );
    const rangeLabel = (s: Date, e: Date) => `${fmt.short.format(s)}–${fmt.short.format(e)}`;
    const statusLabel = (status?: string) =>
      status
        ? (statusLabels?.[status] ?? (m.scheduler.status as Record<string, string>)[status] ?? status)
        : undefined;

    // ---- Yerleşim ----
    const base: Placement[] = [];
    for (const item of items) {
      const row = resources.findIndex((r) => r.id === item.resourceId);
      if (row === -1) continue;
      const s = differenceInCalendarDays(item.start, rangeStart);
      const e = Math.max(s + 1, differenceInCalendarDays(item.end, rangeStart));
      if (e <= 0 || s >= days) continue;
      base.push({ item, row, s, e });
    }
    const [preview, setPreviewState] = React.useState<{ id: string; row: number; s: number; e: number } | null>(null);
    const previewRef = React.useRef(preview);
    const setPreview = (next: typeof preview) => {
      previewRef.current = next;
      setPreviewState(next);
    };
    const placements = base.map((p) => (preview && p.item.id === preview.id ? { ...p, ...preview } : p));
    const lanes = resources.map((_, row) =>
      layoutOverlaps(placements.filter((p) => p.row === row).map((p) => ({ id: p.item.id, start: p.s, end: p.e }))),
    );
    const laneCount = lanes.map((map) => Math.max(1, ...Array.from(map.values(), (l) => l.lanes)));

    // ---- Değişiklik bildirimi ----
    const [announcement, setAnnouncement] = React.useState("");
    const pendingFocus = React.useRef<string | null>(null);
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    React.useLayoutEffect(() => {
      const id = pendingFocus.current;
      if (!id) return;
      pendingFocus.current = null;
      const el = Array.from(rootRef.current?.querySelectorAll<HTMLElement>("[data-item-id]") ?? []).find(
        (node) => node.dataset.itemId === id,
      );
      if (el && document.activeElement !== el) el.focus();
    });

    const emitChange = (
      p: Placement,
      row: number,
      s: number,
      e: number,
      kind: "move" | "resize",
      source: "pointer" | "keyboard",
    ) => {
      const resource = resources[row];
      if (!resource || !onItemChange) return;
      const start = addDays(rangeStart, s);
      const end = addDays(rangeStart, e);
      if (isSameDay(start, p.item.start) && isSameDay(end, p.item.end) && resource.id === p.item.resourceId) return;
      // Saat bileşenini koru (ör. 14:00 giriş).
      const keepTime = (d: Date, from: Date) => {
        const out = new Date(d);
        out.setHours(from.getHours(), from.getMinutes(), 0, 0);
        return out;
      };
      const nextStart = keepTime(start, p.item.start);
      const nextEnd = keepTime(end, p.item.end);
      onItemChange({ item: p.item, start: nextStart, end: nextEnd, resourceId: resource.id, kind, source });
      const label = [p.item.title, resource.title, rangeLabel(nextStart, nextEnd)].join(", ");
      setAnnouncement(kind === "move" ? m.resourceTimeline.moved(label) : m.resourceTimeline.resized(label));
      pendingFocus.current = p.item.id;
    };

    // ---- İşaretçi ----
    const dragRef = React.useRef<{
      id: string;
      mode: "move" | "resize";
      originX: number;
      originY: number;
      row: number;
      s: number;
      e: number;
      rowRects: { top: number; bottom: number }[];
      rtl: boolean;
      moved: boolean;
    } | null>(null);
    const suppressClick = React.useRef(false);

    const onWindowMove = (ev: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = ev.clientX - drag.originX;
      const dy = ev.clientY - drag.originY;
      if (!drag.moved && Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      const delta = Math.round((drag.rtl ? -dx : dx) / dayWidth);
      if (drag.mode === "move") {
        let row = drag.row;
        const hit = drag.rowRects.findIndex((r) => r.bottom > r.top && ev.clientY >= r.top && ev.clientY < r.bottom);
        if (hit !== -1) row = hit;
        setPreview({ id: drag.id, row, s: drag.s + delta, e: drag.e + delta });
      } else {
        setPreview({ id: drag.id, row: drag.row, s: drag.s, e: Math.max(drag.s + 1, drag.e + delta) });
      }
    };
    const onWindowUp = (ev: PointerEvent) => {
      const drag = dragRef.current;
      dragRef.current = null;
      stopListening();
      if (!drag) return;
      const p = base.find((x) => x.item.id === drag.id);
      const pv = previewRef.current;
      setPreview(null);
      if (drag.moved && ev.type !== "pointercancel") {
        suppressClick.current = true;
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 0);
        if (pv && p) emitChange(p, pv.row, pv.s, pv.e, drag.mode, "pointer");
      }
    };
    const handlersRef = React.useRef({ move: onWindowMove, up: onWindowUp });
    handlersRef.current = { move: onWindowMove, up: onWindowUp };
    const stableMove = React.useCallback((e: PointerEvent) => handlersRef.current.move(e), []);
    const stableUp = React.useCallback((e: PointerEvent) => handlersRef.current.up(e), []);
    function stopListening() {
      window.removeEventListener("pointermove", stableMove);
      window.removeEventListener("pointerup", stableUp);
      window.removeEventListener("pointercancel", stableUp);
    }
    React.useEffect(() => stopListening, []); // eslint-disable-line react-hooks/exhaustive-deps

    const beginDrag = (e: React.PointerEvent, p: Placement, mode: "move" | "resize") => {
      if (e.button !== 0 || !canEdit(p.item)) return;
      if (mode === "move" && e.pointerType === "touch") return;
      e.stopPropagation();
      const rowRects = Array.from(rootRef.current?.querySelectorAll<HTMLElement>("[data-timeline-row]") ?? []).map(
        (el) => {
          const r = el.getBoundingClientRect();
          return { top: r.top, bottom: r.bottom };
        },
      );
      dragRef.current = {
        id: p.item.id,
        mode,
        originX: e.clientX,
        originY: e.clientY,
        row: p.row,
        s: p.s,
        e: p.e,
        rowRects,
        rtl: isRtl(rootRef.current),
        moved: false,
      };
      window.addEventListener("pointermove", stableMove);
      window.addEventListener("pointerup", stableUp);
      window.addEventListener("pointercancel", stableUp);
    };

    const onItemKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, p: Placement) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        (e.currentTarget.closest("[role=gridcell]") as HTMLElement | null)?.focus();
        return;
      }
      if (!canEdit(p.item)) return;
      const key = logicalArrowKey(e.key, e.currentTarget);
      const dir = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
      if (e.shiftKey && dir !== 0) {
        emitChange(p, p.row, p.s, Math.max(p.s + 1, p.e + dir), "resize", "keyboard");
      } else if (dir !== 0) {
        emitChange(p, p.row, p.s + dir, p.e + dir, "move", "keyboard");
      } else if (key === "ArrowUp" || key === "ArrowDown") {
        const row = p.row + (key === "ArrowDown" ? 1 : -1);
        if (row < 0 || row >= resources.length) return;
        emitChange(p, row, p.s, p.e, "move", "keyboard");
      } else {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };

    // ---- Izgara gezinmesi ----
    const nav = useGridNavigation({ rowCount: resources.length, colCount: days, pageRows: 5 });
    const isFromItem = (t: EventTarget) => t instanceof Element && Boolean(t.closest("[data-item-id]"));
    const selectCell = (row: number, col: number) => {
      const r = resources[row];
      const d = dates[col];
      if (r && d) onCellSelect?.({ resourceId: r.id, date: d });
    };

    const gridTemplateColumns = `minmax(9rem, 12rem) repeat(${days}, ${dayWidth}px)`;

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          nav.rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn("relative overflow-auto rounded-lg border bg-card text-card-foreground", className)}
        {...props}
      >
        <span id={instructionsId} className="sr-only">
          {m.resourceTimeline.instructions}
        </span>
        <div className="sr-only" role="status" aria-live="polite">
          {announcement}
        </div>
        <div role="grid" aria-label={ariaLabel ?? m.resourceTimeline.label} className="min-w-max">
          <div role="row" className="sticky top-0 z-sticky grid border-b bg-card" style={{ gridTemplateColumns }}>
            <div role="columnheader" className="sticky start-0 z-raised flex items-end border-e bg-card px-3 py-2 text-xs font-medium text-muted-foreground">
              {m.resourceTimeline.resource}
            </div>
            {dates.map((d) => {
              const today = isSameDay(d, now);
              return (
                <div
                  key={d.toISOString()}
                  role="columnheader"
                  aria-label={fmt.full.format(d)}
                  className={cn(
                    "flex flex-col items-center justify-center border-s py-1.5 text-xs leading-tight",
                    isWeekend(d) && "bg-muted/50",
                  )}
                >
                  <span aria-hidden="true" className="text-muted-foreground">
                    {fmt.weekday.format(d)}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 inline-flex size-6 items-center justify-center rounded-full font-semibold tabular-nums",
                      today && "bg-primary text-primary-foreground",
                    )}
                  >
                    {fmt.day.format(d)}
                  </span>
                </div>
              );
            })}
          </div>

          {resources.map((resource, row) => {
            const height = laneCount[row]! * laneHeight + 8;
            return (
              <div key={resource.id} role="row" className="grid border-b" style={{ gridTemplateColumns, height }}>
                <div
                  role="rowheader"
                  data-timeline-row={row}
                  className="sticky start-0 z-raised flex min-w-0 items-center gap-2 border-e bg-card px-3"
                >
                  {resource.avatar}
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate text-sm font-medium">{resource.title}</span>
                    {resource.description ? (
                      <span className="truncate text-xs text-muted-foreground">{resource.description}</span>
                    ) : null}
                  </span>
                </div>
                {dates.map((d, col) => {
                  const today = isSameDay(d, now);
                  const cellItems = placements.filter((p) => p.row === row && Math.max(0, p.s) === col);
                  return (
                    <div
                      key={d.toISOString()}
                      role="gridcell"
                      aria-label={`${resource.title}, ${fmt.full.format(d)}`}
                      aria-current={today ? "date" : undefined}
                      {...nav.cellProps(row, col)}
                      onKeyDown={(e) => {
                        if (isFromItem(e.target)) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          selectCell(row, col);
                          return;
                        }
                        nav.handleKeyDown(e);
                      }}
                      onClick={(e) => {
                        if (!isFromItem(e.target)) selectCell(row, col);
                      }}
                      className={cn(
                        "border-s outline-none",
                        isWeekend(d) && "bg-muted/50",
                        today && "border-s-2 border-s-primary bg-primary-subtle/40",
                        onCellSelect && "cursor-pointer",
                        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                      )}
                    >
                      {cellItems.length > 0 ? (
                        <div className="relative h-0">
                          {cellItems.map((p) => {
                            const layout = lanes[row]?.get(p.item.id) ?? { lane: 0, lanes: 1 };
                            const vs = Math.max(0, p.s);
                            const ve = Math.min(days, p.e);
                            const nights = p.e - p.s;
                            const dragging = preview?.id === p.item.id;
                            const start = addDays(rangeStart, p.s);
                            const end = addDays(rangeStart, p.e);
                            const editable = canEdit(p.item);
                            const status = statusLabel(p.item.status);
                            const label = [
                              p.item.title,
                              resource.title,
                              rangeLabel(start, end),
                              m.resourceTimeline.nights(nights),
                              status,
                            ]
                              .filter(Boolean)
                              .join(", ");
                            const button = (
                              <button
                                type="button"
                                data-item-id={p.item.id}
                                aria-label={label}
                                aria-describedby={editable ? instructionsId : undefined}
                                onPointerDown={(e) => beginDrag(e, p, "move")}
                                onKeyDown={(e) => onItemKeyDown(e, p)}
                                onClick={() => {
                                  if (!suppressClick.current) onItemClick?.(p.item);
                                }}
                                className={cn(
                                  // Kırpma (overflow-hidden) içteki span'da: butonun kendisi kırpmazsa
                                  // touch-hitbox'ın ::after'ı dokunmatikte ≥44px dokunma alanı açar.
                                  "flex h-full w-full touch-hitbox rounded-md border px-2 text-start text-xs font-medium shadow-sm",
                                  "transition-shadow duration-fast ease-standard hover:shadow",
                                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                                  schedulerToneClasses[schedulerEventTone(p.item)],
                                  p.item.status === "cancelled" && "line-through opacity-muted",
                                  editable && "cursor-grab select-none",
                                  dragging && "cursor-grabbing shadow-md ring-2 ring-ring",
                                  p.s < 0 && "rounded-s-none border-s-0",
                                  p.e > days && "rounded-e-none border-e-0",
                                )}
                              >
                                <span className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
                                  {renderItem ? (
                                    renderItem(p.item, { nights, resource, dragging })
                                  ) : (
                                    <span className="truncate">{p.item.title}</span>
                                  )}
                                </span>
                              </button>
                            );
                            const menuItems = itemMenuItems?.(p.item);
                            return (
                              <div
                                key={p.item.id}
                                className={cn("absolute", dragging && "z-raised")}
                                style={{
                                  top: 4 + layout.lane * laneHeight,
                                  height: laneHeight - 4,
                                  insetInlineStart: 2,
                                  width: (ve - vs) * dayWidth - 4,
                                }}
                              >
                                {menuItems && menuItems.length > 0 ? (
                                  <ContextMenu items={menuItems} className="h-full w-full">
                                    {button}
                                  </ContextMenu>
                                ) : (
                                  button
                                )}
                                {editable && p.e <= days ? (
                                  <span
                                    aria-hidden="true"
                                    data-resize-handle=""
                                    title={m.resourceTimeline.resizeHandle}
                                    onPointerDown={(e) => beginDrag(e, p, "resize")}
                                    className="absolute inset-y-1 end-0 w-2 cursor-ew-resize touch-none rounded-e-md"
                                  />
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);
ResourceTimeline.displayName = "ResourceTimeline";
