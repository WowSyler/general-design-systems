/**
 * Scheduler — gün / hafta planlayıcı (Faz 5d).
 *
 * - `view="day"`: seçili gün × `resources` sütunları (personel, oda, masa…); kaynak yoksa tek sütun.
 * - `view="week"`: 7 gün × tek kaynak (`resourceId`, kaynak yoksa tüm etkinlikler).
 * - Zaman ekseni `startHour`–`endHour`, satır = `slotMinutes`; çakışan etkinlikler yan yana dizilir.
 * - Düzenleme: işaretçiyle sürükle-taşı / alt kenardan boyutlandır (slot'a yapışır) ve klavye
 *   (↑/↓ taşı, Shift+↑/↓ süre, ←/→ komşu gün/kaynak). Her değişiklik `onEventChange` ile bildirilir;
 *   `events` veri prop'udur — yeni değeri üst bileşen yazar.
 * - Boş aralık seçimi: tıkla / sürükle (fare), Enter (klavye; Shift+↑/↓ ile genişlet) → `onSlotSelect`.
 * - Erişilebilirlik: `role="grid"` (satır = slot, sütun başlığı = gün/kaynak), etkinlikler tam
 *   `aria-label`'lı düğmeler, değişiklikler `aria-live` ile duyurulur. Dokunmatikte etkinlik gövdesi
 *   kaydırmaya bırakılır (taşıma klavye/menü ile); boyutlandırma tutamacı dokunmatikte de çalışır.
 */
"use client";

import * as React from "react";
import { addDays, isSameDay, startOfDay, startOfWeek } from "date-fns";

import { cn, logicalArrowKey } from "@/lib/utils";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useGridNavigation } from "@/hooks/use-grid-navigation";
import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { schedulerMessages } from "@/lib/dict/scheduler";
import {
  intlLocale,
  isWithinHours,
  layoutOverlaps,
  minutesOfDay,
  snapMinutes,
  weekdayKey,
  withMinutesOfDay,
  type WeeklyHours,
} from "@/lib/schedule";
import { Button } from "@/components/ui/button";
import { ContextMenu, type ContextMenuEntry } from "@/components/ui/context-menu";
import { Icon } from "@/components/ui/icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SchedulerView = "day" | "week";
export type SchedulerTone = "neutral" | "primary" | "success" | "warning" | "destructive" | "info";
/** Yerleşik etiketli durumlar; başka durumlar için `statusLabels` verin. */
export type SchedulerEventStatus =
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled"
  | "noshow"
  | (string & {});

export interface SchedulerEvent {
  id: string;
  /** Kaynak sütunu (gün görünümü) / kaynak filtresi (hafta görünümü). */
  resourceId?: string;
  start: Date;
  end: Date;
  title: string;
  /** Renk tonu; verilmezse duruma göre (onaylı → info, bekleyen → warning…). */
  tone?: SchedulerTone;
  status?: SchedulerEventStatus;
  /** `false` ise bu etkinlik taşınamaz / boyutlandırılamaz. */
  editable?: boolean;
}

export interface SchedulerResource {
  id: string;
  title: string;
  description?: string;
  avatar?: React.ReactNode;
  /** Kaynağa özel çalışma saatleri (verilmezse `businessHours`). */
  businessHours?: WeeklyHours;
}

export interface SchedulerEventChange {
  event: SchedulerEvent;
  start: Date;
  end: Date;
  resourceId?: string;
  kind: "move" | "resize";
  source: "pointer" | "keyboard";
}

export interface SchedulerSlotRange {
  start: Date;
  end: Date;
  resourceId?: string;
}

export interface SchedulerEventRenderContext {
  start: Date;
  end: Date;
  /** Biçimlenmiş saat aralığı, ör. "09:00–10:30". */
  timeLabel: string;
  resource?: SchedulerResource;
  dragging: boolean;
  /** Yükseklik tek satırlık içerik kadar mı? */
  compact: boolean;
}

export interface SchedulerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  events: SchedulerEvent[];
  resources?: SchedulerResource[];
  view?: SchedulerView;
  defaultView?: SchedulerView;
  onViewChange?: (view: SchedulerView) => void;
  /** Araç çubuğunda sunulan görünümler. */
  views?: SchedulerView[];
  /** Görüntülenen gün (hafta görünümünde haftayı belirler). */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  /** Hafta görünümünde gösterilen kaynak (varsayılan: ilk kaynak). */
  resourceId?: string;
  defaultResourceId?: string;
  onResourceIdChange?: (resourceId: string) => void;
  startHour?: number;
  endHour?: number;
  slotMinutes?: number;
  /** Slot satır yüksekliği (px). */
  slotHeight?: number;
  /** 0 = pazar, 1 = pazartesi (varsayılan). */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Çalışma saatleri dışı gölgelenir (`WeeklyHoursEditor` değeriyle aynı şekil). */
  businessHours?: WeeklyHours;
  /** "Şimdi" çizgisi için zaman (varsayılan: dakikada bir güncellenen saat). */
  now?: Date;
  showNowIndicator?: boolean;
  /** Varsayılan: `onEventChange` verildiyse `true`. */
  editable?: boolean;
  onEventChange?: (change: SchedulerEventChange) => void;
  onSlotSelect?: (range: SchedulerSlotRange) => void;
  onEventClick?: (event: SchedulerEvent) => void;
  /** Etkinlik düğmesinin içeriği. */
  renderEvent?: (event: SchedulerEvent, context: SchedulerEventRenderContext) => React.ReactNode;
  /** Sağ tık / Shift+F10 menüsü (ör. durum eylemleri). */
  eventMenuItems?: (event: SchedulerEvent) => ContextMenuEntry[];
  /** Durum etiketleri (yerleşik sözlüğü ezer / genişletir). */
  statusLabels?: Record<string, string>;
  hideToolbar?: boolean;
  /** Intl yerel ayarı (varsayılan: DsLocaleProvider). */
  locale?: string;
}

export const schedulerToneClasses: Record<SchedulerTone, string> = {
  neutral: "border-border bg-muted text-foreground",
  primary: "border-primary-border bg-primary-subtle text-primary-subtle-foreground",
  success: "border-success-border bg-success-subtle text-success-subtle-foreground",
  warning: "border-warning-border bg-warning-subtle text-warning-subtle-foreground",
  destructive: "border-destructive-border bg-destructive-subtle text-destructive-subtle-foreground",
  info: "border-info-border bg-info-subtle text-info-subtle-foreground",
};

const statusTone: Record<string, SchedulerTone> = {
  confirmed: "info",
  pending: "warning",
  completed: "success",
  cancelled: "neutral",
  noshow: "destructive",
};

/** Etkinliğin etkin tonu (açık `tone` → durum → primary). */
export function schedulerEventTone(event: { tone?: SchedulerTone; status?: string }): SchedulerTone {
  return event.tone ?? (event.status ? statusTone[event.status] : undefined) ?? "primary";
}

interface Column {
  key: string;
  date: Date;
  resource?: SchedulerResource;
}

interface Placement {
  event: SchedulerEvent;
  col: number;
  startMin: number;
  endMin: number;
}

type DragState =
  | {
      kind: "event";
      id: string;
      mode: "move" | "resize";
      originX: number;
      originY: number;
      col: number;
      startMin: number;
      endMin: number;
      durationMin: number;
      colRects: { left: number; right: number }[];
      moved: boolean;
    }
  | { kind: "select"; col: number; anchor: number };

const DRAG_THRESHOLD = 4;

export const Scheduler = React.forwardRef<HTMLDivElement, SchedulerProps>(
  (
    {
      events,
      resources,
      view: viewProp,
      defaultView = "day",
      onViewChange,
      views = ["day", "week"],
      date: dateProp,
      defaultDate,
      onDateChange,
      resourceId: resourceIdProp,
      defaultResourceId,
      onResourceIdChange,
      startHour = 8,
      endHour = 20,
      slotMinutes = 30,
      slotHeight = 40,
      weekStartsOn = 1,
      businessHours,
      now: nowProp,
      showNowIndicator = true,
      editable: editableProp,
      onEventChange,
      onSlotSelect,
      onEventClick,
      renderEvent,
      eventMenuItems,
      statusLabels,
      hideToolbar = false,
      locale: localeProp,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ scheduler: schedulerMessages });
    const dsIntlLocale = useDsIntlLocale();
    const loc = localeProp ? intlLocale(localeProp) : dsIntlLocale;
    const instructionsId = React.useId();

    const [view, setView] = useControllableState<SchedulerView>({
      value: viewProp,
      defaultValue: defaultView,
      onValueChange: onViewChange,
    });
    const [date, setDate] = useControllableState<Date>({
      value: dateProp,
      defaultValue: defaultDate ?? startOfDay(new Date()),
      onValueChange: onDateChange,
    });
    const [activeResourceId, setActiveResourceId] = useControllableState<string | undefined>({
      value: resourceIdProp,
      defaultValue: defaultResourceId ?? resources?.[0]?.id,
      onValueChange: onResourceIdChange as ((next: string | undefined) => void) | undefined,
    });

    const [tick, setTick] = React.useState(() => new Date());
    React.useEffect(() => {
      if (nowProp) return;
      const id = window.setInterval(() => setTick(new Date()), 60_000);
      return () => window.clearInterval(id);
    }, [nowProp]);
    const now = nowProp ?? tick;

    const editableAll = editableProp ?? Boolean(onEventChange);
    const canEdit = (event: SchedulerEvent) => editableAll && event.editable !== false;

    // ---- Biçimlendiriciler ----
    const fmt = React.useMemo(
      () => ({
        time: new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit" }),
        weekday: new Intl.DateTimeFormat(loc, { weekday: "short" }),
        weekdayLong: new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" }),
        day: new Intl.DateTimeFormat(loc, { day: "numeric" }),
        title: new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
        range: new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric" }),
      }),
      [loc],
    );
    const timeLabel = (s: Date, e: Date) => `${fmt.time.format(s)}–${fmt.time.format(e)}`;
    const statusLabel = (status?: string) =>
      status
        ? (statusLabels?.[status] ?? (m.scheduler.status as Record<string, string>)[status] ?? status)
        : undefined;

    // ---- Sütunlar ----
    const day = startOfDay(date);
    const weekStart = startOfWeek(day, { weekStartsOn });
    const activeResource = resources?.find((r) => r.id === activeResourceId) ?? resources?.[0];
    const columns: Column[] =
      view === "week"
        ? Array.from({ length: 7 }, (_, i) => {
            const d = addDays(weekStart, i);
            return { key: d.toISOString(), date: d, resource: activeResource };
          })
        : resources && resources.length > 0
          ? resources.map((r) => ({ key: r.id, date: day, resource: r }))
          : [{ key: "day", date: day }];

    const rangeStart = startHour * 60;
    const rangeEnd = endHour * 60;
    const slotCount = Math.max(1, Math.ceil((rangeEnd - rangeStart) / slotMinutes));
    const pxPerMin = slotHeight / slotMinutes;

    // ---- Etkinlik yerleşimi ----
    const basePlacements: Placement[] = [];
    for (const event of events) {
      const col = columns.findIndex(
        (c) =>
          isSameDay(c.date, event.start) &&
          (!c.resource || event.resourceId === c.resource.id),
      );
      if (col === -1) continue;
      const startMin = minutesOfDay(event.start);
      const endMin = isSameDay(event.start, event.end) ? minutesOfDay(event.end) : 24 * 60;
      basePlacements.push({ event, col, startMin, endMin });
    }

    const [preview, setPreviewState] = React.useState<{ id: string; col: number; startMin: number; endMin: number } | null>(null);
    const previewRef = React.useRef(preview);
    const setPreview = (next: typeof preview) => {
      previewRef.current = next;
      setPreviewState(next);
    };
    const placements = basePlacements.map((p) =>
      preview && p.event.id === preview.id ? { ...p, ...preview } : p,
    );
    const lanesByCol = columns.map((_, col) =>
      layoutOverlaps(
        placements
          .filter((p) => p.col === col)
          .map((p) => ({ id: p.event.id, start: p.startMin, end: p.endMin })),
      ),
    );

    // ---- Duyurular ----
    const [announcement, setAnnouncement] = React.useState("");
    const pendingFocus = React.useRef<string | null>(null);
    const rootRef = React.useRef<HTMLDivElement | null>(null);

    React.useLayoutEffect(() => {
      const id = pendingFocus.current;
      if (!id) return;
      pendingFocus.current = null;
      const el = Array.from(
        rootRef.current?.querySelectorAll<HTMLElement>("[data-event-id]") ?? [],
      ).find((node) => node.dataset.eventId === id);
      if (el && document.activeElement !== el) el.focus();
    });

    const emitChange = (
      placement: Placement,
      col: number,
      startMin: number,
      endMin: number,
      kind: "move" | "resize",
      source: "pointer" | "keyboard",
    ) => {
      const column = columns[col];
      if (!column || !onEventChange) return;
      const { event } = placement;
      const start = kind === "move" ? withMinutesOfDay(column.date, startMin) : event.start;
      const end =
        kind === "move"
          ? new Date(start.getTime() + (event.end.getTime() - event.start.getTime()))
          : withMinutesOfDay(column.date, endMin);
      if (start.getTime() === event.start.getTime() && end.getTime() === event.end.getTime() && (column.resource?.id ?? event.resourceId) === event.resourceId) {
        return;
      }
      onEventChange({
        event,
        start,
        end,
        resourceId: column.resource?.id ?? event.resourceId,
        kind,
        source,
      });
      const label = [event.title, timeLabel(start, end), column.resource?.title].filter(Boolean).join(", ");
      setAnnouncement(kind === "move" ? m.scheduler.moved(label) : m.scheduler.resized(label));
      pendingFocus.current = event.id;
    };

    // ---- Izgara gezinmesi + seçim ----
    const nav = useGridNavigation({
      rowCount: slotCount,
      colCount: columns.length,
      pageRows: Math.max(1, Math.round(60 / slotMinutes)),
    });
    type Selection = { col: number; anchor: number; focus: number } | null;
    const [selection, setSelectionState] = React.useState<Selection>(null);
    const selectionRef = React.useRef<Selection>(null);
    const setSelection = (next: Selection | ((prev: Selection) => Selection)) => {
      const resolved = typeof next === "function" ? next(selectionRef.current) : next;
      selectionRef.current = resolved;
      setSelectionState(resolved);
    };

    const emitSlots = (col: number, fromRow: number, toRow: number) => {
      const column = columns[col];
      if (!column || !onSlotSelect) return;
      const a = Math.min(fromRow, toRow);
      const b = Math.max(fromRow, toRow);
      const start = withMinutesOfDay(column.date, rangeStart + a * slotMinutes);
      const end = withMinutesOfDay(column.date, Math.min(rangeEnd, rangeStart + (b + 1) * slotMinutes));
      onSlotSelect({ start, end, resourceId: column.resource?.id });
      const label = [timeLabel(start, end), column.resource?.title].filter(Boolean).join(", ");
      setAnnouncement(m.scheduler.selected(label));
    };

    // ---- Pencere düzeyinde işaretçi takibi ----
    const dragRef = React.useRef<DragState | null>(null);
    const suppressClick = React.useRef(false);

    const onWindowMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.kind !== "event") return;
      const dx = e.clientX - drag.originX;
      const dy = e.clientY - drag.originY;
      if (!drag.moved && Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      const deltaMin = dy / pxPerMin;
      if (drag.mode === "move") {
        const span = Math.min(drag.durationMin, rangeEnd - rangeStart);
        const startMin = Math.max(rangeStart, Math.min(rangeEnd - span, snapMinutes(drag.startMin + deltaMin, slotMinutes)));
        let col = drag.col;
        const hit = drag.colRects.findIndex((r) => r.right > r.left && e.clientX >= r.left && e.clientX < r.right);
        if (hit !== -1) col = hit;
        setPreview({ id: drag.id, col, startMin, endMin: startMin + Math.min(drag.endMin - drag.startMin, span) });
      } else {
        const endMin = Math.max(drag.startMin + slotMinutes, Math.min(rangeEnd, snapMinutes(drag.endMin + deltaMin, slotMinutes)));
        setPreview({ id: drag.id, col: drag.col, startMin: drag.startMin, endMin });
      }
    };

    const onWindowUp = (e: PointerEvent) => {
      const drag = dragRef.current;
      dragRef.current = null;
      stopListening();
      if (!drag) return;
      const cancelled = e.type === "pointercancel";
      if (drag.kind === "select") {
        const sel = selectionRef.current;
        setSelection(null);
        if (sel && !cancelled) emitSlots(sel.col, sel.anchor, sel.focus);
        return;
      }
      const placement = basePlacements.find((p) => p.event.id === drag.id);
      if (drag.moved) {
        suppressClick.current = true;
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 0);
      }
      const pv = previewRef.current;
      setPreview(null);
      if (drag.moved && !cancelled && pv && placement) {
        emitChange(placement, pv.col, pv.startMin, pv.endMin, drag.mode, "pointer");
      }
    };

    const handlersRef = React.useRef({ move: onWindowMove, up: onWindowUp });
    handlersRef.current = { move: onWindowMove, up: onWindowUp };
    const stableMove = React.useCallback((e: PointerEvent) => handlersRef.current.move(e), []);
    const stableUp = React.useCallback((e: PointerEvent) => handlersRef.current.up(e), []);
    const startListening = () => {
      window.addEventListener("pointermove", stableMove);
      window.addEventListener("pointerup", stableUp);
      window.addEventListener("pointercancel", stableUp);
    };
    function stopListening() {
      window.removeEventListener("pointermove", stableMove);
      window.removeEventListener("pointerup", stableUp);
      window.removeEventListener("pointercancel", stableUp);
    }
    React.useEffect(() => stopListening, []); // eslint-disable-line react-hooks/exhaustive-deps

    const beginEventDrag = (e: React.PointerEvent, placement: Placement, mode: "move" | "resize") => {
      if (e.button !== 0 || !canEdit(placement.event)) return;
      if (mode === "move" && e.pointerType === "touch") return;
      e.stopPropagation();
      const colRects = Array.from(
        rootRef.current?.querySelectorAll<HTMLElement>("[data-scheduler-col]") ?? [],
      ).map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right };
      });
      dragRef.current = {
        kind: "event",
        id: placement.event.id,
        mode,
        originX: e.clientX,
        originY: e.clientY,
        col: placement.col,
        startMin: placement.startMin,
        endMin: placement.endMin,
        durationMin: (placement.event.end.getTime() - placement.event.start.getTime()) / 60_000,
        colRects,
        moved: false,
      };
      startListening();
    };

    // ---- Etkinlik klavyesi ----
    const onEventKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, placement: Placement) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        (e.currentTarget.closest("[role=gridcell]") as HTMLElement | null)?.focus();
        return;
      }
      if (!canEdit(placement.event)) return;
      const key = logicalArrowKey(e.key, e.currentTarget);
      const { startMin, endMin, col } = placement;
      const duration = (placement.event.end.getTime() - placement.event.start.getTime()) / 60_000;
      const span = Math.min(duration, rangeEnd - rangeStart);
      let handled = true;
      if (e.shiftKey && (key === "ArrowDown" || key === "ArrowUp")) {
        const next =
          key === "ArrowDown"
            ? Math.floor(endMin / slotMinutes) * slotMinutes + slotMinutes
            : Math.ceil(endMin / slotMinutes) * slotMinutes - slotMinutes;
        const endNext = Math.max(startMin + slotMinutes, Math.min(rangeEnd, next));
        emitChange(placement, col, startMin, endNext, "resize", "keyboard");
      } else if (!e.shiftKey && (key === "ArrowDown" || key === "ArrowUp")) {
        const next =
          key === "ArrowDown"
            ? Math.floor(startMin / slotMinutes) * slotMinutes + slotMinutes
            : Math.ceil(startMin / slotMinutes) * slotMinutes - slotMinutes;
        const startNext = Math.max(rangeStart, Math.min(rangeEnd - span, next));
        emitChange(placement, col, startNext, startNext + span, "move", "keyboard");
      } else if (!e.shiftKey && (key === "ArrowLeft" || key === "ArrowRight")) {
        const nextCol = col + (key === "ArrowRight" ? 1 : -1);
        if (nextCol >= 0 && nextCol < columns.length) {
          emitChange(placement, nextCol, startMin, endMin, "move", "keyboard");
        }
      } else {
        handled = false;
      }
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // ---- Hücre etkileşimleri ----
    const isFromEvent = (target: EventTarget) =>
      target instanceof Element && Boolean(target.closest("[data-event-id]"));

    const onCellKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, row: number, col: number) => {
      if (isFromEvent(e.target)) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (selection && selection.col === col) emitSlots(col, selection.anchor, selection.focus);
        else emitSlots(col, row, row);
        setSelection(null);
        return;
      }
      if (e.key === "Escape") {
        setSelection(null);
        return;
      }
      const next = nav.handleKeyDown(e);
      if (!next) return;
      if (e.shiftKey && (e.key === "ArrowDown" || e.key === "ArrowUp") && next.col === col) {
        setSelection((sel) =>
          sel && sel.col === col ? { ...sel, focus: next.row } : { col, anchor: row, focus: next.row },
        );
      } else {
        setSelection(null);
      }
    };

    const lastPointerType = React.useRef<string>("");
    const onCellPointerDown = (e: React.PointerEvent<HTMLDivElement>, row: number, col: number) => {
      lastPointerType.current = e.pointerType;
      if (isFromEvent(e.target) || e.button !== 0 || !onSlotSelect) return;
      if (e.pointerType !== "mouse") return; // dokunmatik: tıklama ile tek slot
      dragRef.current = { kind: "select", col, anchor: row };
      setSelection({ col, anchor: row, focus: row });
      startListening();
    };

    const onCellPointerEnter = (row: number, col: number) => {
      const drag = dragRef.current;
      if (!drag || drag.kind !== "select" || drag.col !== col) return;
      setSelection({ col, anchor: drag.anchor, focus: row });
    };

    const onCellClick = (e: React.MouseEvent<HTMLDivElement>, row: number, col: number) => {
      if (isFromEvent(e.target)) return;
      // Fare seçimi pointerup'ta yapılır; dokunmatik / kalem dokunuşu burada tek slot seçer.
      // (Her motorda `click` bir PointerEvent değildir → tür pointerdown'da saklanır.)
      const type = lastPointerType.current;
      lastPointerType.current = "";
      if (type === "touch" || type === "pen") emitSlots(col, row, row);
    };

    // ---- Araç çubuğu ----
    const step = view === "week" ? 7 : 1;
    const title =
      view === "week"
        ? fmt.range.formatRange(weekStart, addDays(weekStart, 6))
        : fmt.title.format(day);

    const columnLabel = (c: Column) =>
      view === "week" ? fmt.weekdayLong.format(c.date) : (c.resource?.title ?? fmt.weekdayLong.format(c.date));

    const nowMin = minutesOfDay(now);
    const showNow = showNowIndicator && nowMin >= rangeStart && nowMin < rangeEnd;
    const nowRow = Math.floor((nowMin - rangeStart) / slotMinutes);

    const gridTemplateColumns = `4rem repeat(${columns.length}, minmax(8rem, 1fr))`;
    const selRange = selection
      ? { col: selection.col, a: Math.min(selection.anchor, selection.focus), b: Math.max(selection.anchor, selection.focus) }
      : null;

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          nav.rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn("flex flex-col overflow-hidden rounded-lg border bg-card text-card-foreground", className)}
        {...props}
      >
        {hideToolbar ? null : (
          <div
            role="toolbar"
            aria-label={m.scheduler.toolbar}
            className="flex flex-wrap items-center gap-2 border-b p-2"
          >
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                aria-label={view === "week" ? m.scheduler.previousWeek : m.scheduler.previousDay}
                onClick={() => setDate(addDays(day, -step))}
              >
                <Icon name="chevron-left" className="rtl:-scale-x-100" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDate(startOfDay(now))}>
                {m.scheduler.today}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                aria-label={view === "week" ? m.scheduler.nextWeek : m.scheduler.nextDay}
                onClick={() => setDate(addDays(day, step))}
              >
                <Icon name="chevron-right" className="rtl:-scale-x-100" />
              </Button>
            </div>
            <div className="min-w-0 flex-1 truncate text-sm font-semibold" aria-live="polite">
              {title}
            </div>
            {view === "week" && resources && resources.length > 0 ? (
              <Select value={activeResource?.id} onValueChange={setActiveResourceId}>
                <SelectTrigger aria-label={m.scheduler.resource} className="h-8 w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {resources.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
            {views.length > 1 ? (
              <div role="group" aria-label={m.scheduler.view} className="inline-flex rounded-md border p-0.5">
                {views.map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                    className={cn(
                      "rounded-sm px-3 py-1 text-xs font-medium transition-colors duration-fast pointer-coarse:min-h-11",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent",
                    )}
                  >
                    {m.scheduler.views[v]}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        )}

        <span id={instructionsId} className="sr-only">
          {m.scheduler.instructions}
        </span>
        <div className="sr-only" aria-live="polite" role="status">
          {announcement}
        </div>

        <div className="relative min-h-0 flex-1 overflow-auto">
          <div
            role="grid"
            aria-label={ariaLabel ?? m.scheduler.label}
            aria-multiselectable={onSlotSelect ? true : undefined}
            className="min-w-max"
          >
            {/* Başlık satırı */}
            <div
              role="row"
              className="sticky top-0 z-sticky grid border-b bg-card"
              style={{ gridTemplateColumns }}
            >
              <div role="columnheader" className="sticky start-0 z-raised bg-card">
                <span className="sr-only">{m.scheduler.time}</span>
              </div>
              {columns.map((c, i) => {
                const isToday = isSameDay(c.date, now);
                return (
                  <div
                    key={c.key}
                    role="columnheader"
                    data-scheduler-col={i}
                    aria-label={columnLabel(c)}
                    className="flex min-w-0 items-center justify-center gap-2 border-s px-2 py-2 text-center text-sm"
                  >
                    {view === "week" ? (
                      <span className="flex flex-col items-center leading-tight" aria-hidden="true">
                        <span className="text-xs text-muted-foreground">{fmt.weekday.format(c.date)}</span>
                        <span
                          className={cn(
                            "mt-0.5 inline-flex size-7 items-center justify-center rounded-full font-semibold tabular-nums",
                            isToday && "bg-primary text-primary-foreground",
                          )}
                        >
                          {fmt.day.format(c.date)}
                        </span>
                      </span>
                    ) : c.resource ? (
                      <span className="flex min-w-0 items-center gap-2" aria-hidden="true">
                        {c.resource.avatar}
                        <span className="flex min-w-0 flex-col text-start leading-tight">
                          <span className="truncate font-medium">{c.resource.title}</span>
                          {c.resource.description ? (
                            <span className="truncate text-xs text-muted-foreground">{c.resource.description}</span>
                          ) : null}
                        </span>
                      </span>
                    ) : (
                      <span aria-hidden="true" className="font-medium">
                        {fmt.weekdayLong.format(c.date)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Slot satırları */}
            {Array.from({ length: slotCount }, (_, row) => {
              const slotStart = rangeStart + row * slotMinutes;
              const slotEnd = Math.min(rangeEnd, slotStart + slotMinutes);
              const isHour = slotStart % 60 === 0;
              const isHourEnd = slotEnd % 60 === 0;
              const rowTime = fmt.time.format(withMinutesOfDay(day, slotStart));
              return (
                <div key={row} role="row" className="grid" style={{ gridTemplateColumns, height: slotHeight }}>
                  <div
                    role="rowheader"
                    className="sticky start-0 z-raised flex items-start justify-end border-e bg-card pe-2"
                  >
                    <span
                      className={cn(
                        "text-xs tabular-nums text-muted-foreground",
                        !isHour ? "sr-only" : row === 0 ? "pt-0.5" : "-translate-y-1/2",
                      )}
                    >
                      {rowTime}
                    </span>
                  </div>
                  {columns.map((c, col) => {
                    const hours = c.resource?.businessHours ?? businessHours;
                    const closed = hours ? !isWithinHours(hours, weekdayKey(c.date), slotStart, slotEnd) : false;
                    const selected = Boolean(selRange && selRange.col === col && row >= selRange.a && row <= selRange.b);
                    const cellEvents = placements.filter(
                      (p) =>
                        p.col === col &&
                        Math.max(rangeStart, p.startMin) >= slotStart &&
                        Math.max(rangeStart, p.startMin) < slotEnd &&
                        p.endMin > rangeStart,
                    );
                    const nowHere = showNow && nowRow === row && isSameDay(c.date, now);
                    return (
                      <div
                        key={c.key}
                        role="gridcell"
                        aria-label={`${columnLabel(c)}, ${rowTime}`}
                        aria-selected={onSlotSelect ? selected : undefined}
                        {...nav.cellProps(row, col)}
                        onKeyDown={(e) => onCellKeyDown(e, row, col)}
                        onPointerDown={(e) => onCellPointerDown(e, row, col)}
                        onPointerEnter={() => onCellPointerEnter(row, col)}
                        onClick={(e) => onCellClick(e, row, col)}
                        data-closed={closed || undefined}
                        className={cn(
                          "border-s border-b outline-none",
                          isHourEnd ? "border-b-border/70" : "border-b-border/30 border-dashed",
                          closed && "bg-muted/60",
                          selected && "bg-primary-subtle",
                          onSlotSelect && "cursor-cell",
                          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                        )}
                      >
                        {cellEvents.length > 0 || nowHere ? (
                          <div className="relative h-0">
                            {nowHere ? (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 h-0.5 bg-destructive"
                                style={{ top: (nowMin - slotStart) * pxPerMin }}
                              >
                                <span className="absolute -start-1 -top-1 size-2.5 rounded-full bg-destructive" />
                              </div>
                            ) : null}
                            {cellEvents.map((p) => {
                              const layout = lanesByCol[col]?.get(p.event.id) ?? { lane: 0, lanes: 1 };
                              const visibleStart = Math.max(rangeStart, p.startMin);
                              const visibleEnd = Math.min(rangeEnd, p.endMin);
                              const height = Math.max(slotHeight / 2, (visibleEnd - visibleStart) * pxPerMin - 2);
                              const dragging = preview?.id === p.event.id;
                              const pStart = withMinutesOfDay(c.date, p.startMin);
                              const pEnd = new Date(pStart.getTime() + (p.endMin - p.startMin) * 60_000);
                              const tl = timeLabel(pStart, pEnd);
                              const editable = canEdit(p.event);
                              const tone = schedulerEventTone(p.event);
                              const status = statusLabel(p.event.status);
                              const compact = height < 36;
                              const label = [
                                p.event.title,
                                fmt.weekdayLong.format(c.date),
                                tl,
                                c.resource?.title,
                                status,
                              ]
                                .filter(Boolean)
                                .join(", ");
                              const button = (
                                <button
                                  type="button"
                                  data-event-id={p.event.id}
                                  aria-label={label}
                                  aria-describedby={editable ? instructionsId : undefined}
                                  onPointerDown={(e) => beginEventDrag(e, p, "move")}
                                  onKeyDown={(e) => onEventKeyDown(e, p)}
                                  onClick={() => {
                                    if (suppressClick.current) return;
                                    onEventClick?.(p.event);
                                  }}
                                  className={cn(
                                    // Kırpma içteki span'da (bkz. ResourceTimeline): touch-hitbox ::after kırpılmasın
                                    "flex h-full w-full touch-hitbox rounded-md border px-2 py-1 text-start text-xs shadow-sm",
                                    "transition-shadow duration-fast ease-standard hover:shadow",
                                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                                    schedulerToneClasses[tone],
                                    p.event.status === "cancelled" && "line-through opacity-muted",
                                    editable && "cursor-grab select-none",
                                    dragging && "cursor-grabbing shadow-md ring-2 ring-ring",
                                  )}
                                >
                                  <span className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                                    {renderEvent ? (
                                      renderEvent(p.event, {
                                        start: pStart,
                                        end: pEnd,
                                        timeLabel: tl,
                                        resource: c.resource,
                                        dragging,
                                        compact,
                                      })
                                    ) : compact ? (
                                      <span className="truncate">
                                        <span className="font-medium">{p.event.title}</span>
                                        <span className="opacity-muted"> · {tl}</span>
                                      </span>
                                    ) : (
                                      <>
                                        <span className="truncate font-medium">{p.event.title}</span>
                                        <span className="truncate tabular-nums opacity-muted">{tl}</span>
                                        {status && height >= 64 ? (
                                          <span className="truncate text-2xs opacity-muted">{status}</span>
                                        ) : null}
                                      </>
                                    )}
                                  </span>
                                </button>
                              );
                              const menuItems = eventMenuItems?.(p.event);
                              return (
                                <div
                                  key={p.event.id}
                                  className={cn("absolute", dragging && "z-raised")}
                                  style={{
                                    top: (visibleStart - slotStart) * pxPerMin + 1,
                                    height,
                                    insetInlineStart: `calc(${(layout.lane / layout.lanes) * 100}% + 2px)`,
                                    width: `calc(${100 / layout.lanes}% - 4px)`,
                                  }}
                                >
                                  {menuItems && menuItems.length > 0 ? (
                                    <ContextMenu items={menuItems} className="h-full w-full">
                                      {button}
                                    </ContextMenu>
                                  ) : (
                                    button
                                  )}
                                  {editable ? (
                                    <span
                                      aria-hidden="true"
                                      data-resize-handle=""
                                      title={m.scheduler.resizeHandle}
                                      onPointerDown={(e) => beginEventDrag(e, p, "resize")}
                                      className="absolute inset-x-2 bottom-0 h-2 cursor-ns-resize touch-none rounded-b-md after:absolute after:inset-x-1/3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-current after:opacity-muted"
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
      </div>
    );
  },
);
Scheduler.displayName = "Scheduler";
