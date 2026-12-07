/**
 * WeeklyHoursEditor — haftalık çalışma saatleri düzenleyici (Faz 5d).
 *
 * Değer şekli (`WeeklyHours`, JSON dostu; `Scheduler.businessHours` ile aynı):
 * ```ts
 * {
 *   mon: { open: true,  ranges: [{ start: "09:00", end: "12:30" }, { start: "13:30", end: "18:00" }] },
 *   sat: { open: true,  ranges: [{ start: "10:00", end: "16:00" }] },
 *   sun: { open: false, ranges: [] },
 *   …
 * }
 * ```
 * - Gün başına açık/kapalı anahtarı + birden çok saat aralığı (ekle / kaldır), "tüm günlere kopyala".
 * - Doğrulama (`validateWeeklyHours`): geçersiz saat, bitiş ≤ başlangıç, çakışan aralık — alan altında
 *   mesaj + `aria-invalid`; sonuç `onValidationChange(issues)` ile bildirilir (boş dizi = geçerli).
 * - `value` + `defaultValue` + `onValueChange`.
 */
"use client";

import * as React from "react";
import { Copy, Plus, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { weeklyHoursMessages } from "@/lib/dict/weeklyHours";
import {
  DEFAULT_WEEKLY_HOURS,
  WEEKDAY_KEYS,
  formatTimeOfDay,
  intlLocale,
  parseTimeOfDay,
  orderedWeekdays,
  validateWeeklyHours,
  type DayHours,
  type TimeRange,
  type WeekdayKey,
  type WeeklyHours,
  type WeeklyHoursIssue,
} from "@/lib/schedule";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export interface WeeklyHoursEditorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  value?: WeeklyHours;
  /** Varsayılan: hafta içi 09:00–18:00, hafta sonu kapalı. */
  defaultValue?: WeeklyHours;
  onValueChange?: (value: WeeklyHours) => void;
  /** Doğrulama sonucu değiştiğinde (boş dizi = geçerli). */
  onValidationChange?: (issues: WeeklyHoursIssue[]) => void;
  /** 0 = pazar, 1 = pazartesi (varsayılan). */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Saat alanı adımı (dakika). */
  minuteStep?: number;
  /** Gün açıldığında / aralık eklendiğinde kullanılan aralık. */
  defaultRange?: TimeRange;
  /** Gün başına en fazla aralık. */
  maxRanges?: number;
  disabled?: boolean;
  locale?: string;
}

/** 4 Ocak 2026 pazar → hafta günü adları için referans. */
const REFERENCE_SUNDAY = new Date(2026, 0, 4);

export const WeeklyHoursEditor = React.forwardRef<HTMLDivElement, WeeklyHoursEditorProps>(
  (
    {
      value: valueProp,
      defaultValue = DEFAULT_WEEKLY_HOURS,
      onValueChange,
      onValidationChange,
      weekStartsOn = 1,
      minuteStep = 15,
      defaultRange = { start: "09:00", end: "18:00" },
      maxRanges = 4,
      disabled = false,
      locale: localeProp,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ weeklyHours: weeklyHoursMessages });
    const dsIntlLocale = useDsIntlLocale();
    const loc = localeProp ? intlLocale(localeProp) : dsIntlLocale;
    const baseId = React.useId();

    const [value, setValue] = useControllableState<WeeklyHours>({
      value: valueProp,
      defaultValue,
      onValueChange,
    });

    const dayNames = React.useMemo(() => {
      const f = new Intl.DateTimeFormat(loc, { weekday: "long" });
      return Object.fromEntries(
        WEEKDAY_KEYS.map((k, i) => [
          k,
          f.format(new Date(REFERENCE_SUNDAY.getFullYear(), REFERENCE_SUNDAY.getMonth(), REFERENCE_SUNDAY.getDate() + i)),
        ]),
      ) as Record<WeekdayKey, string>;
    }, [loc]);

    const issues = React.useMemo(() => validateWeeklyHours(value), [value]);
    const issuesKey = JSON.stringify(issues);
    const onValidationRef = React.useRef(onValidationChange);
    onValidationRef.current = onValidationChange;
    React.useEffect(() => {
      onValidationRef.current?.(issues);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [issuesKey]);

    const getDay = (day: WeekdayKey): DayHours => value[day] ?? { open: false, ranges: [] };
    const updateDay = (day: WeekdayKey, next: DayHours) => setValue({ ...value, [day]: next });

    const copyToAll = (from: WeekdayKey) => {
      const src = getDay(from);
      const next: WeeklyHours = { ...value };
      for (const k of WEEKDAY_KEYS) {
        next[k] = { open: src.open, ranges: src.ranges.map((r) => ({ ...r })) };
      }
      setValue(next);
    };

    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel ?? m.weeklyHours.label}
        className={cn("divide-y rounded-lg border bg-card text-card-foreground", className)}
        {...props}
      >
        {orderedWeekdays(weekStartsOn).map((day) => {
          const hours = getDay(day);
          const name = dayNames[day];
          const switchId = `${baseId}-${day}`;
          const dayIssues = issues.filter((i) => i.day === day);
          return (
            <div
              key={day}
              data-day={day}
              className="grid gap-3 p-3 sm:grid-cols-[11rem_1fr] sm:items-start"
            >
              <div className="flex min-h-9 items-center gap-3">
                <Switch
                  id={switchId}
                  checked={hours.open}
                  disabled={disabled}
                  aria-label={m.weeklyHours.openDay(name)}
                  onCheckedChange={(open) =>
                    updateDay(day, {
                      open,
                      ranges: open && hours.ranges.length === 0 ? [{ ...defaultRange }] : hours.ranges,
                    })
                  }
                />
                <label htmlFor={switchId} className="text-sm font-medium capitalize">
                  {name}
                </label>
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                {hours.open ? (
                  <>
                    {hours.ranges.map((range, index) => {
                      const issue = dayIssues.find((i) => i.index === index);
                      const errorId = `${switchId}-err-${index}`;
                      const n = index + 1;
                      const setRange = (patch: Partial<TimeRange>) =>
                        updateDay(day, {
                          ...hours,
                          ranges: hours.ranges.map((r, j) => (j === index ? { ...r, ...patch } : r)),
                        });
                      return (
                        <div key={index} className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Input
                              type="time"
                              step={minuteStep * 60}
                              value={range.start}
                              disabled={disabled}
                              aria-label={m.weeklyHours.start(name, n)}
                              aria-invalid={issue ? true : undefined}
                              aria-describedby={issue ? errorId : undefined}
                              onChange={(e) => setRange({ start: e.target.value })}
                              className="h-9 w-32 tabular-nums"
                            />
                            <span aria-hidden="true" className="text-muted-foreground">
                              –
                            </span>
                            <Input
                              type="time"
                              step={minuteStep * 60}
                              value={range.end}
                              disabled={disabled}
                              aria-label={m.weeklyHours.end(name, n)}
                              aria-invalid={issue ? true : undefined}
                              aria-describedby={issue ? errorId : undefined}
                              onChange={(e) => setRange({ end: e.target.value })}
                              className="h-9 w-32 tabular-nums"
                            />
                            {hours.ranges.length > 1 ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                disabled={disabled}
                                aria-label={m.weeklyHours.removeRange(name, n)}
                                onClick={() =>
                                  updateDay(day, { ...hours, ranges: hours.ranges.filter((_, j) => j !== index) })
                                }
                              >
                                <Icon as={X} size="sm" />
                              </Button>
                            ) : null}
                          </div>
                          {issue ? (
                            <p id={errorId} className="text-xs text-destructive">
                              {m.weeklyHours.errors[issue.code]}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                    <div className="flex flex-wrap gap-1">
                      {hours.ranges.length < maxRanges ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={disabled}
                          aria-label={m.weeklyHours.addRangeFor(name)}
                          onClick={() => {
                            const last = hours.ranges[hours.ranges.length - 1];
                            const next: TimeRange = last ? { start: last.end, end: last.end } : { ...defaultRange };
                            updateDay(day, { ...hours, ranges: [...hours.ranges, last ? nextAfter(next) : next] });
                          }}
                        >
                          <Icon as={Plus} size="sm" />
                          {m.weeklyHours.addRange}
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        aria-label={m.weeklyHours.copyToAllFrom(name)}
                        onClick={() => copyToAll(day)}
                      >
                        <Icon as={Copy} size="sm" />
                        {m.weeklyHours.copyToAll}
                      </Button>
                    </div>
                  </>
                ) : (
                  <p className="flex min-h-9 items-center text-sm text-muted-foreground">{m.weeklyHours.closed}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  },
);
WeeklyHoursEditor.displayName = "WeeklyHoursEditor";

/** Yeni aralık: öncekinin bitişinden 1 saat sonra başlar, 1 saat sürer (gün sonunu aşmaz). */
function nextAfter(seed: TimeRange): TimeRange {
  const base = parseTimeOfDay(seed.start);
  const start = Math.min(23 * 60, (Number.isNaN(base) ? 9 * 60 : base) + 60);
  return { start: formatTimeOfDay(start), end: formatTimeOfDay(Math.min(24 * 60 - 1, start + 60)) };
}
