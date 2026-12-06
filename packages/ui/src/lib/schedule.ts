/**
 * Planlama bileşenlerinin (Scheduler, ResourceTimeline, MonthCalendar,
 * WeeklyHoursEditor, DateExceptionList) ortak saf yardımcıları — Faz 5d.
 *
 * - Dakika hesapları yerel saatle yapılır (`getHours()*60 + getMinutes()`), böylece
 *   yaz saati geçişleri slot konumlarını kaydırmaz.
 * - Saat değerleri "HH:mm" (24 saat) dizeleridir; JSON'a doğrudan yazılabilir.
 */
import { addDays, differenceInCalendarDays, startOfDay, startOfMonth, startOfWeek } from "date-fns";

import type { DsLocale } from "./messages";

export const MINUTES_PER_DAY = 24 * 60;

/** Haftanın günü anahtarları (JSON dostu). */
export type WeekdayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

/** `Date#getDay()` sırası (0 = pazar). */
export const WEEKDAY_KEYS: readonly WeekdayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** "HH:mm" — "HH:mm" saat aralığı (bitiş hariç). */
export interface TimeRange {
  start: string;
  end: string;
}

/** Bir günün çalışma saatleri. `open: false` iken `ranges` yok sayılır. */
export interface DayHours {
  open: boolean;
  ranges: TimeRange[];
}

/**
 * Haftalık çalışma saatleri — `WeeklyHoursEditor` değeri ve `Scheduler.businessHours`.
 * Örnek: `{ mon: { open: true, ranges: [{ start: "09:00", end: "18:00" }] }, sun: { open: false, ranges: [] }, … }`.
 * Eksik gün kapalı sayılır.
 */
export type WeeklyHours = Partial<Record<WeekdayKey, DayHours>>;

/** Hafta içi 09:00–18:00 açık, hafta sonu kapalı. */
export const DEFAULT_WEEKLY_HOURS: Record<WeekdayKey, DayHours> = {
  mon: { open: true, ranges: [{ start: "09:00", end: "18:00" }] },
  tue: { open: true, ranges: [{ start: "09:00", end: "18:00" }] },
  wed: { open: true, ranges: [{ start: "09:00", end: "18:00" }] },
  thu: { open: true, ranges: [{ start: "09:00", end: "18:00" }] },
  fri: { open: true, ranges: [{ start: "09:00", end: "18:00" }] },
  sat: { open: false, ranges: [] },
  sun: { open: false, ranges: [] },
};

/** DsLocale → Intl yerel ayarı. */
export function intlLocale(locale: DsLocale | string): string {
  if (locale === "tr") return "tr-TR";
  if (locale === "en") return "en-US";
  return locale;
}

/** "HH:mm" → gün başından dakika. Geçersizse `NaN`. "24:00" = 1440. */
export function parseTimeOfDay(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return Number.NaN;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 24 || m > 59 || (h === 24 && m !== 0)) return Number.NaN;
  return h * 60 + m;
}

/** Dakika → "HH:mm". */
export function formatTimeOfDay(minutes: number): string {
  const clamped = Math.max(0, Math.min(MINUTES_PER_DAY, Math.round(minutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Tarihin gün içindeki dakikası (yerel saat). */
export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** Aynı gün, verilen dakikaya ayarlanmış yeni tarih (yerel saat). */
export function withMinutesOfDay(date: Date, minutes: number): Date {
  const d = startOfDay(date);
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
}

/** En yakın adım katına yuvarlar (`step` dakika). */
export function snapMinutes(minutes: number, step: number): number {
  if (step <= 0) return minutes;
  return Math.round(minutes / step) * step;
}

/** Tarihin haftanın günü anahtarı. */
export function weekdayKey(date: Date): WeekdayKey {
  return WEEKDAY_KEYS[date.getDay()]!;
}

/** `weekStartsOn`'dan başlayarak 7 gün anahtarı (0 = pazar, 1 = pazartesi). */
export function orderedWeekdays(weekStartsOn: number = 1): WeekdayKey[] {
  return Array.from({ length: 7 }, (_, i) => WEEKDAY_KEYS[(weekStartsOn + i) % 7]!);
}

/** Bir dakika [start, end) aralığı haftalık saatlerde açık mı? (`hours` yoksa `true`.) */
export function isWithinHours(
  hours: WeeklyHours | undefined,
  day: WeekdayKey,
  start: number,
  end: number,
): boolean {
  if (!hours) return true;
  const dayHours = hours[day];
  if (!dayHours || !dayHours.open) return false;
  return dayHours.ranges.some((r) => {
    const rs = parseTimeOfDay(r.start);
    const re = parseTimeOfDay(r.end);
    return start >= rs && end <= re;
  });
}

/** İki [start, end) aralığı çakışıyor mu? */
export function rangesOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export interface OverlapLayout {
  /** Çakışma kümesindeki sütun sırası (0'dan). */
  lane: number;
  /** Kümedeki toplam sütun sayısı. */
  lanes: number;
}

/**
 * Çakışan etkinlikleri yan yana sütunlara yerleştirir (takvim "lane" düzeni).
 * Birbirine geçişli olarak çakışan etkinlikler bir küme oluşturur; küme içinde her
 * etkinlik ilk boş sütuna yerleşir ve kümenin sütun sayısını paylaşır.
 */
export function layoutOverlaps<T extends { id: string; start: number; end: number }>(
  items: readonly T[],
): Map<string, OverlapLayout> {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end || a.id.localeCompare(b.id));
  const result = new Map<string, OverlapLayout>();
  let cluster: { id: string; lane: number }[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -Infinity;

  const flush = () => {
    const lanes = Math.max(1, laneEnds.length);
    for (const c of cluster) result.set(c.id, { lane: c.lane, lanes });
    cluster = [];
    laneEnds = [];
  };

  for (const item of sorted) {
    const end = Math.max(item.end, item.start + 1);
    if (item.start >= clusterEnd && cluster.length > 0) flush();
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= item.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(end);
    } else {
      laneEnds[lane] = end;
    }
    cluster.push({ id: item.id, lane });
    clusterEnd = cluster.length === 1 ? end : Math.max(clusterEnd, end);
  }
  if (cluster.length > 0) flush();
  return result;
}

/**
 * Ay ızgarası: `month`'u içeren haftalar (her biri 7 gün). `fixedWeeks` ile her zaman 6 hafta.
 */
export function monthMatrix(month: Date, weekStartsOn: number = 1, fixedWeeks = false): Date[][] {
  const first = startOfMonth(month);
  const gridStart = startOfWeek(first, { weekStartsOn: weekStartsOn as 0 | 1 | 2 | 3 | 4 | 5 | 6 });
  const nextMonth = new Date(first.getFullYear(), first.getMonth() + 1, 1);
  const weeks = fixedWeeks ? 6 : Math.ceil((differenceInCalendarDays(nextMonth, gridStart)) / 7);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => addDays(gridStart, w * 7 + d)),
  );
}

/** Takvim günü anahtarı "yyyy-MM-dd" (yerel). */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export type TimeRangeIssueCode = "invalid" | "endBeforeStart" | "overlap";

export interface TimeRangeIssue {
  /** Aralığın dizideki sırası. */
  index: number;
  code: TimeRangeIssueCode;
}

/** Bir günün saat aralıklarını doğrular: geçersiz biçim, bitiş ≤ başlangıç, çakışma. */
export function validateTimeRanges(ranges: readonly TimeRange[]): TimeRangeIssue[] {
  const issues: TimeRangeIssue[] = [];
  const parsed = ranges.map((r) => ({ start: parseTimeOfDay(r.start), end: parseTimeOfDay(r.end) }));
  parsed.forEach((r, index) => {
    if (Number.isNaN(r.start) || Number.isNaN(r.end)) issues.push({ index, code: "invalid" });
    else if (r.end <= r.start) issues.push({ index, code: "endBeforeStart" });
  });
  const bad = new Set(issues.map((i) => i.index));
  parsed.forEach((r, index) => {
    if (bad.has(index)) return;
    const clash = parsed.some(
      (o, j) => j !== index && !bad.has(j) && rangesOverlap(r.start, r.end, o.start, o.end),
    );
    if (clash) issues.push({ index, code: "overlap" });
  });
  return issues.sort((a, b) => a.index - b.index);
}

export interface WeeklyHoursIssue extends TimeRangeIssue {
  day: WeekdayKey;
}

/** Haftalık saatleri doğrular (yalnızca açık günler). Boş dizi = geçerli. */
export function validateWeeklyHours(value: WeeklyHours): WeeklyHoursIssue[] {
  const issues: WeeklyHoursIssue[] = [];
  for (const day of orderedWeekdays(1)) {
    const hours = value[day];
    if (!hours || !hours.open) continue;
    for (const issue of validateTimeRanges(hours.ranges)) issues.push({ day, ...issue });
  }
  return issues;
}

/** `date` gününden `days` gün ilerisi, gün başı. */
export function addCalendarDays(date: Date, days: number): Date {
  return addDays(startOfDay(date), days);
}
