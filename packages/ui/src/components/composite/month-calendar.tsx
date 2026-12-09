/**
 * MonthCalendar — aylık takvim ızgarası (Faz 5d).
 *
 * - Gün başına etkinlik rozetleri (en çok `maxEvents`, fazlası "+3 daha"); mobilde nokta göstergesi.
 * - Gün seçimi: `value` + `defaultValue` + `onValueChange`; görüntülenen ay: `month` + `defaultMonth` + `onMonthChange`.
 * - WAI-ARIA grid klavyesi: ←/→ gün (RTL'de ters), ↑/↓ hafta, Home/End hafta başı/sonu,
 *   PageUp/PageDown ay, Shift+PageUp/PageDown yıl, Enter/Space seçer. Ay dışına çıkınca ay değişir.
 * - `renderDay` ile gün hücresi içeriği tamamen özelleştirilebilir.
 * - "Öğeyi tarihe ata": `onDropItem(date, payload)` — yerel HTML5 sürükle-bırak hedefi.
 *   Kaynak öğeye `monthCalendarDragSource(payload)` prop'larını yayın.
 */
"use client";

import * as React from "react";
import { addDays, addMonths, addYears, isSameDay, isSameMonth, startOfDay, startOfMonth, startOfWeek } from "date-fns";

import { cn, logicalArrowKey } from "@/lib/utils";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { monthCalendarMessages } from "@/lib/dict/monthCalendar";
import { dayKey, intlLocale, monthMatrix } from "@/lib/schedule";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { schedulerToneClasses, type SchedulerTone } from "./scheduler";

/** Varsayılan sürükle-bırak veri türü. */
export const MONTH_CALENDAR_DRAG_TYPE = "application/x-ds-calendar-item";

export interface MonthCalendarEvent {
  id: string;
  date: Date;
  title: string;
  tone?: SchedulerTone;
  /**
   * Etkinliğin günü, `YYYY-MM-DD` (0.7). Verilirse `date`/`timeZone`'dan türetilmez — tüm gün
   * etkinlikleri ve sunucunun hesapladığı gün için.
   */
  dayKey?: string;
}

export interface MonthCalendarDayContext {
  events: MonthCalendarEvent[];
  selected: boolean;
  today: boolean;
  /** Görüntülenen ayın dışında mı? */
  outside: boolean;
  disabled: boolean;
  /** Hücrenin takvim günü, `YYYY-MM-DD` (0.7). */
  dayKey: string;
}

export interface MonthCalendarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "onDrop"> {
  events?: MonthCalendarEvent[];
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (date: Date) => void;
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** 0 = pazar, 1 = pazartesi (varsayılan). */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Her zaman 6 hafta göster. */
  fixedWeeks?: boolean;
  /** Gün başına gösterilecek en fazla rozet. */
  maxEvents?: number;
  /** "Bugün" vurgusu için zaman. */
  now?: Date;
  /**
   * Gün hücresinin içeriği. 0.7.1: içerikteki etkileşimli öğelere (`button`, `a[href]`, `input`, `select`,
   * `textarea`, `label`, `[role=button]`, `[role=link]`, `[contenteditable]`) tıklama hücrenin seçimine kabarmaz;
   * öğe kendi işleyicisini çalıştırır, gün seçilmez. Düz metne tıklama günü seçer. Klavye gezinmesi hücrede
   * kaldığı için içerikteki düğmelere `tabIndex={-1}` verin (yerleşik etkinlik düğmeleri gibi).
   */
  renderDay?: (date: Date, context: MonthCalendarDayContext) => React.ReactNode;
  onEventClick?: (event: MonthCalendarEvent) => void;
  /** "+N daha" tıklanınca (verilmezse gün seçilir). */
  onMoreClick?: (date: Date, events: MonthCalendarEvent[]) => void;
  /** Bir öğe güne bırakıldığında. */
  onDropItem?: (date: Date, payload: string) => void;
  /** Okunacak `DataTransfer` türü (yoksa "text/plain"). */
  dropMimeType?: string;
  isDateDisabled?: (date: Date) => boolean;
  hideToolbar?: boolean;
  locale?: string;
  /**
   * IANA saat dilimi (0.7; ör. "Europe/Istanbul"). Verilirse etkinliklerin günü ve "bugün" bu
   * dilimde hesaplanır (`getDayKey(date, timeZone)`); ızgara takvim günleridir. Verilmezse
   * tarayıcının yerel saati (önceki davranış).
   */
  timeZone?: string;
  /**
   * Gün hücresinin erişilebilir adı (0.7). Varsayılan: "<tam tarih>, <n etkinlik>".
   * `context.dayKey` hücrenin `YYYY-MM-DD` anahtarıdır.
   */
  getDayLabel?: (date: Date, context: MonthCalendarDayContext) => string;
}

/**
 * Bir anın verilen IANA saat dilimindeki takvim günü, `YYYY-MM-DD` (0.7). `timeZone` verilmezse
 * yerel saat. Yalnız `Intl` kullanır; geçersiz dilimde yerel güne düşer.
 */
export function getDayKey(date: Date, timeZone?: string): string {
  if (!timeZone) return dayKey(date);
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
    const year = get("year").padStart(4, "0");
    return `${year}-${get("month")}-${get("day")}`;
  } catch {
    return dayKey(date);
  }
}

/** Hücre seçimine kabarmayan etkileşimli içerik (0.7.1, `renderDay`). */
const INTERACTIVE_IN_CELL =
  'button, a[href], input, select, textarea, label, [role="button"], [role="link"], [contenteditable]:not([contenteditable="false"])';

/** `YYYY-MM-DD` → yerel gece yarısı. */
function dateFromDayKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** Sürüklenebilir kaynak öğe prop'ları (yerel HTML5 sürükle-bırak). */
export function monthCalendarDragSource(payload: string, mimeType: string = MONTH_CALENDAR_DRAG_TYPE) {
  return {
    draggable: true as const,
    onDragStart: (event: React.DragEvent) => {
      event.dataTransfer.setData(mimeType, payload);
      event.dataTransfer.setData("text/plain", payload);
      event.dataTransfer.effectAllowed = "copyMove";
    },
  };
}

export const MonthCalendar = React.forwardRef<HTMLDivElement, MonthCalendarProps>(
  (
    {
      events = [],
      value: valueProp,
      defaultValue,
      onValueChange,
      month: monthProp,
      defaultMonth,
      onMonthChange,
      weekStartsOn = 1,
      fixedWeeks = false,
      maxEvents = 3,
      now: nowProp,
      renderDay,
      onEventClick,
      onMoreClick,
      onDropItem,
      dropMimeType = MONTH_CALENDAR_DRAG_TYPE,
      isDateDisabled,
      hideToolbar = false,
      locale: localeProp,
      timeZone,
      getDayLabel,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ monthCalendar: monthCalendarMessages });
    const dsIntlLocale = useDsIntlLocale();
    const loc = localeProp ? intlLocale(localeProp) : dsIntlLocale;
    const now = nowProp ?? new Date();

    const [value, setValue] = useControllableState<Date | undefined>({
      value: valueProp,
      defaultValue,
      onValueChange: onValueChange as ((next: Date | undefined) => void) | undefined,
    });
    const [month, setMonthRaw] = useControllableState<Date>({
      value: monthProp,
      defaultValue: startOfMonth(defaultMonth ?? value ?? now),
      onValueChange: onMonthChange,
    });
    const setMonth = (d: Date) => {
      const next = startOfMonth(d);
      if (!isSameMonth(next, month)) setMonthRaw(next);
    };

    const [focused, setFocused] = React.useState<Date>(() => startOfDay(value ?? now));
    const focusDate = isSameMonth(focused, month) ? focused : value && isSameMonth(value, month) ? value : startOfMonth(month);
    const focusPending = React.useRef(false);
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const [dragOver, setDragOver] = React.useState<string | null>(null);
    const [announcement, setAnnouncement] = React.useState("");

    React.useLayoutEffect(() => {
      if (!focusPending.current) return;
      focusPending.current = false;
      rootRef.current?.querySelector<HTMLElement>(`[data-date="${dayKey(focusDate)}"]`)?.focus();
    });

    const fmt = React.useMemo(
      () => ({
        title: new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" }),
        weekdayShort: new Intl.DateTimeFormat(loc, { weekday: "short" }),
        weekdayLong: new Intl.DateTimeFormat(loc, { weekday: "long" }),
        full: new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
        day: new Intl.DateTimeFormat(loc, { day: "numeric" }),
      }),
      [loc],
    );

    const weeks = monthMatrix(month, weekStartsOn, fixedWeeks);
    const todayKey = getDayKey(now, timeZone);
    // "Bugün" düğmesi: saat dilimindeki bugünün takvim günü (yerel gece yarısı olarak).
    const todayDate = timeZone ? dateFromDayKey(todayKey) : now;
    const eventsByDay = React.useMemo(() => {
      const map = new Map<string, MonthCalendarEvent[]>();
      for (const e of events) {
        const k = e.dayKey ?? getDayKey(e.date, timeZone);
        const list = map.get(k);
        if (list) list.push(e);
        else map.set(k, [e]);
      }
      return map;
    }, [events, timeZone]);

    const moveFocus = (next: Date) => {
      const d = startOfDay(next);
      setFocused(d);
      setMonth(d);
      focusPending.current = true;
    };

    const select = (d: Date) => {
      if (isDateDisabled?.(d)) return;
      setValue(startOfDay(d));
      moveFocus(d);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, d: Date) => {
      if (e.target !== e.currentTarget) return;
      const key = logicalArrowKey(e.key, e.currentTarget);
      let next: Date | undefined;
      switch (key) {
        case "ArrowRight":
          next = addDays(d, 1);
          break;
        case "ArrowLeft":
          next = addDays(d, -1);
          break;
        case "ArrowDown":
          next = addDays(d, 7);
          break;
        case "ArrowUp":
          next = addDays(d, -7);
          break;
        case "Home":
          next = startOfWeek(d, { weekStartsOn });
          break;
        case "End":
          next = addDays(startOfWeek(d, { weekStartsOn }), 6);
          break;
        case "PageDown":
          next = e.shiftKey ? addYears(d, 1) : addMonths(d, 1);
          break;
        case "PageUp":
          next = e.shiftKey ? addYears(d, -1) : addMonths(d, -1);
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          select(d);
          return;
        default:
          return;
      }
      e.preventDefault();
      moveFocus(next);
    };

    const weekdayCells = weeks[0] ?? [];

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn("flex flex-col overflow-hidden rounded-lg border bg-card text-card-foreground", className)}
        {...props}
      >
        {hideToolbar ? null : (
          <div className="flex items-center gap-2 border-b p-2">
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              aria-label={m.monthCalendar.previous}
              onClick={() => setMonthRaw(addMonths(month, -1))}
            >
              <Icon name="chevron-left" className="rtl:-scale-x-100" />
            </Button>
            <div className="min-w-0 flex-1 truncate text-center text-sm font-semibold capitalize" aria-live="polite">
              {fmt.title.format(month)}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFocused(startOfDay(todayDate));
                setMonth(todayDate);
              }}
            >
              {m.monthCalendar.today}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              aria-label={m.monthCalendar.next}
              onClick={() => setMonthRaw(addMonths(month, 1))}
            >
              <Icon name="chevron-right" className="rtl:-scale-x-100" />
            </Button>
          </div>
        )}
        <div className="sr-only" role="status" aria-live="polite">
          {announcement}
        </div>
        <div role="grid" aria-label={ariaLabel ?? `${m.monthCalendar.label}, ${fmt.title.format(month)}`}>
          <div role="row" className="grid grid-cols-7 border-b">
            {weekdayCells.map((d) => (
              <div
                key={d.getDay()}
                role="columnheader"
                className="py-1.5 text-center text-xs font-medium text-muted-foreground"
              >
                <span aria-hidden="true">{fmt.weekdayShort.format(d)}</span>
                <span className="sr-only">{fmt.weekdayLong.format(d)}</span>
              </div>
            ))}
          </div>
          {weeks.map((week) => (
            <div key={dayKey(week[0]!)} role="row" className="grid grid-cols-7">
              {week.map((d) => {
                const k = dayKey(d);
                const dayEvents = eventsByDay.get(k) ?? [];
                const selected = Boolean(value && isSameDay(value, d));
                const today = k === todayKey;
                const outside = !isSameMonth(d, month);
                const disabled = Boolean(isDateDisabled?.(d));
                const isFocus = isSameDay(d, focusDate);
                const visible = dayEvents.length > maxEvents ? dayEvents.slice(0, maxEvents) : dayEvents;
                const hidden = dayEvents.length - visible.length;
                const context: MonthCalendarDayContext = { events: dayEvents, selected, today, outside, disabled, dayKey: k };
                const label = getDayLabel
                  ? getDayLabel(d, context)
                  : `${fmt.full.format(d)}, ${m.monthCalendar.events(dayEvents.length)}`;
                return (
                  <div
                    key={k}
                    role="gridcell"
                    data-date={k}
                    tabIndex={isFocus ? 0 : -1}
                    aria-label={label}
                    aria-selected={selected}
                    aria-disabled={disabled || undefined}
                    aria-current={today ? "date" : undefined}
                    data-outside={outside || undefined}
                    data-drop-target={dragOver === k || undefined}
                    onKeyDown={(e) => onKeyDown(e, d)}
                    onClick={(e) => {
                      // 0.7.1: renderDay içeriğindeki etkileşimli öğeye tıklama seçime kabarmaz.
                      const hit = (e.target as Element).closest?.(INTERACTIVE_IN_CELL);
                      if (hit && hit !== e.currentTarget && e.currentTarget.contains(hit)) return;
                      select(d);
                    }}
                    onFocus={(e) => {
                      if (e.target === e.currentTarget && !isSameDay(focused, d)) setFocused(startOfDay(d));
                    }}
                    onDragOver={
                      onDropItem && !disabled
                        ? (e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "copy";
                            if (dragOver !== k) setDragOver(k);
                          }
                        : undefined
                    }
                    onDragLeave={
                      onDropItem
                        ? (e) => {
                            const related = e.relatedTarget as Node | null;
                            if (!related || !e.currentTarget.contains(related)) setDragOver(null);
                          }
                        : undefined
                    }
                    onDrop={
                      onDropItem && !disabled
                        ? (e) => {
                            e.preventDefault();
                            setDragOver(null);
                            const payload = e.dataTransfer.getData(dropMimeType) || e.dataTransfer.getData("text/plain");
                            if (!payload) return;
                            onDropItem(startOfDay(d), payload);
                            setAnnouncement(m.monthCalendar.dropped(fmt.full.format(d)));
                          }
                        : undefined
                    }
                    className={cn(
                      "relative flex min-h-16 min-w-0 cursor-pointer flex-col gap-1 border-b border-s p-1 text-start outline-none sm:min-h-24 sm:p-1.5",
                      "transition-colors duration-fast hover:bg-accent/50",
                      "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                      outside && "bg-muted/40 text-muted-foreground",
                      selected && "bg-primary-subtle hover:bg-primary-subtle",
                      disabled && "cursor-not-allowed opacity-disabled",
                      dragOver === k && "bg-primary-subtle ring-2 ring-inset ring-primary",
                    )}
                  >
                    {renderDay ? (
                      renderDay(d, context)
                    ) : (
                      <>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "inline-flex size-6 items-center justify-center self-start rounded-full text-xs tabular-nums",
                            today && "bg-primary font-semibold text-primary-foreground",
                            selected && !today && "font-semibold text-primary-subtle-foreground",
                          )}
                        >
                          {fmt.day.format(d)}
                        </span>
                        {dayEvents.length > 0 ? (
                          <>
                            <span aria-hidden="true" className="flex flex-wrap gap-0.5 sm:hidden">
                              {dayEvents.slice(0, 4).map((ev) => (
                                <span
                                  key={ev.id}
                                  className={cn("size-1.5 rounded-full border", schedulerToneClasses[ev.tone ?? "primary"])}
                                />
                              ))}
                            </span>
                            <ul className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                              {visible.map((ev) => (
                                <li key={ev.id} className="min-w-0">
                                  {onEventClick ? (
                                    <button
                                      type="button"
                                      tabIndex={-1}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onEventClick(ev);
                                      }}
                                      className={cn(
                                        "block w-full truncate rounded-sm border px-1.5 py-0.5 text-start text-2xs font-medium",
                                        schedulerToneClasses[ev.tone ?? "primary"],
                                      )}
                                    >
                                      {ev.title}
                                    </button>
                                  ) : (
                                    <span
                                      className={cn(
                                        "block truncate rounded-sm border px-1.5 py-0.5 text-2xs font-medium",
                                        schedulerToneClasses[ev.tone ?? "primary"],
                                      )}
                                    >
                                      {ev.title}
                                    </span>
                                  )}
                                </li>
                              ))}
                              {hidden > 0 ? (
                                <li>
                                  <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (onMoreClick) onMoreClick(startOfDay(d), dayEvents);
                                      else select(d);
                                    }}
                                    className="w-full truncate rounded-sm px-1.5 text-start text-2xs font-medium text-muted-foreground hover:text-foreground"
                                  >
                                    {m.monthCalendar.more(hidden)}
                                  </button>
                                </li>
                              ) : null}
                            </ul>
                          </>
                        ) : null}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  },
);
MonthCalendar.displayName = "MonthCalendar";
