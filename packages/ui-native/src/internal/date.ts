/**
 * Takvim yardımcıları — saf JS, yerel saat. DatePicker ve TimeSlotPicker kullanır.
 */

export const TR_MONTHS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
] as const;

/** Pazartesi'den başlayan kısa gün adları. */
export const TR_WEEKDAYS_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

/** Tarih [min, max] aralığında mı (gün hassasiyetinde). */
export function isWithin(d: Date, min?: Date, max?: Date): boolean {
  const t = startOfDay(d).getTime();
  if (min && t < startOfDay(min).getTime()) return false;
  if (max && t > startOfDay(max).getTime()) return false;
  return true;
}

/**
 * Ay ızgarası: haftalar × 7 hücre. Ay dışındaki hücreler null.
 * weekStartsOn: 0 = Pazar, 1 = Pazartesi (varsayılan).
 */
export function monthGrid(month: Date, weekStartsOn: 0 | 1 = 1): (Date | null)[][] {
  const year = month.getFullYear();
  const m = month.getMonth();
  const first = new Date(year, m, 1);
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const offset = (first.getDay() - weekStartsOn + 7) % 7;
  const cells: (Date | null)[] = [];
  for (let i = 0; i < offset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(new Date(year, m, day));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** "22 Eylül 2026" */
export function formatDateLong(d: Date, months: readonly string[] = TR_MONTHS): string {
  return `${d.getDate()} ${months[d.getMonth()] ?? ""} ${d.getFullYear()}`;
}

/** "22.09.2026" */
export function formatDateShort(d: Date): string {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mm}.${d.getFullYear()}`;
}

// --- Faz 5f: aralık seçimi, hafta şeridi ve Intl tabanlı adlar ---

export const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Pazartesi'den başlayan kısa gün adları (İngilizce). */
export const EN_WEEKDAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Haftanın ilk günü (weekStartsOn: 0 = Pazar, 1 = Pazartesi). */
export function startOfWeek(d: Date, weekStartsOn: 0 | 1 = 1): Date {
  const offset = (d.getDay() - weekStartsOn + 7) % 7;
  return addDays(startOfDay(d), -offset);
}

/** Gün hassasiyetinde karşılaştırma: a < b → negatif. */
export function compareDay(a: Date, b: Date): number {
  return startOfDay(a).getTime() - startOfDay(b).getTime();
}

/** Yerel tarih anahtarı "YYYY-MM-DD" (işaretli gün eşlemesi için). */
export function dayKey(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Intl.DateTimeFormat'i güvenle çalıştırır; Hermes'te eksik Intl için null döner. */
function intlFormat(locale: string, options: Intl.DateTimeFormatOptions, date: Date): string | null {
  try {
    if (typeof Intl === "undefined" || typeof Intl.DateTimeFormat !== "function") return null;
    const out = new Intl.DateTimeFormat(locale, options).format(date);
    return out.length > 0 ? out : null;
  } catch {
    return null;
  }
}

function capitalize(s: string, locale: string): string {
  return s.length > 0 ? s.charAt(0).toLocaleUpperCase(locale) + s.slice(1) : s;
}

/**
 * Yerel ay adları (12). `tr`/`en` için yerleşik listeler kullanılır (Hermes ve
 * Node ICU sürümleri arasında birebir aynı çıktı); diğer diller Intl'den gelir,
 * Intl yoksa İngilizce'ye düşer.
 */
export function localeMonthNames(locale: string): readonly string[] {
  const base = locale.toLowerCase().split("-")[0];
  if (base === "tr") return TR_MONTHS;
  if (base === "en") return EN_MONTHS;
  const out: string[] = [];
  for (let m = 0; m < 12; m += 1) {
    const name = intlFormat(locale, { month: "long" }, new Date(2024, m, 1));
    if (name === null) return EN_MONTHS;
    out.push(capitalize(name, locale));
  }
  return out;
}

/** Yerel kısa gün adları, haftanın ilk gününden başlayarak (7). */
export function localeWeekdayNames(locale: string, weekStartsOn: 0 | 1 = 1): readonly string[] {
  const base = locale.toLowerCase().split("-")[0];
  let mondayFirst: readonly string[];
  if (base === "tr") mondayFirst = TR_WEEKDAYS_SHORT;
  else if (base === "en") mondayFirst = EN_WEEKDAYS_SHORT;
  else {
    const out: string[] = [];
    // 2024-01-01 Pazartesi
    for (let i = 0; i < 7; i += 1) {
      const name = intlFormat(locale, { weekday: "short" }, new Date(2024, 0, 1 + i));
      if (name === null) {
        out.length = 0;
        break;
      }
      out.push(capitalize(name, locale));
    }
    mondayFirst = out.length === 7 ? out : EN_WEEKDAYS_SHORT;
  }
  return weekStartsOn === 1 ? mondayFirst : [mondayFirst[6]!, ...mondayFirst.slice(0, 6)];
}
