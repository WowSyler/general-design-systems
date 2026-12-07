/**
 * Calendar — saf RN ay ızgarası (ek bağımlılık yok).
 * - `mode="single"` (varsayılan): tek gün; `mode="range"`: başlangıç–bitiş aralığı.
 * - Sözleşme v2: `value` + `defaultValue` + `onValueChange` (kontrollü / kontrolsüz).
 * - Önceki/sonraki ay okları (RTL'de aynalanır), bugün çerçeveli, seçili gün
 *   primary dolgulu; min/max dışı ve `isDateDisabled` günleri devre dışı.
 * - Ay/gün adları `locale`'den (varsayılan DsLocaleProvider dili) üretilir:
 *   tr/en yerleşik listelerden, diğer diller `Intl.DateTimeFormat`'ten.
 *   `monthNames` / `weekdayNames` ile ezilebilir.
 * Aralık modunda: ilk dokunuş başlangıcı, ikinci dokunuş bitişi seçer; bitiş
 * başlangıçtan önceyse yeni başlangıç olur; tam aralık varken dokunuş yeniden başlatır.
 */
import * as React from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import {
  addMonths,
  compareDay,
  formatDateLong,
  isSameDay,
  isWithin,
  localeMonthNames,
  localeWeekdayNames,
  monthGrid,
  startOfDay,
} from "../internal/date";
import { DsText } from "../internal/DsText";
import { Chevron } from "../internal/Glyphs";
import { useControllableState } from "../internal/useControllableState";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsIntlLocale, useDsMessages } from "../i18n/DsLocaleProvider";
import { IconButton } from "./IconButton";
import { ariaState, pressedState } from "../internal/a11y";

/** Aralık seçimi değeri; bitiş seçilene kadar `end` null'dır. */
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export type CalendarMode = "single" | "range";

/** Her iki modda ortak takvim prop'ları (DatePicker de bunları kullanır). */
export interface CalendarSharedProps {
  minDate?: Date;
  maxDate?: Date;
  /** Belirli günleri devre dışı bırak (ör. kapalı günler). */
  isDateDisabled?: (date: Date) => boolean;
  /** Başlangıçta gösterilecek ay; varsayılan seçili değer ya da bugün. */
  initialMonth?: Date;
  /** 1 = Pazartesi (varsayılan), 0 = Pazar. */
  weekStartsOn?: 0 | 1;
  /** BCP 47 dil etiketi (ör. "de-DE"); varsayılan DsLocaleProvider dili. */
  locale?: string;
  monthNames?: readonly string[];
  /** Haftanın ilk gününden başlayan kısa gün adları. */
  weekdayNames?: readonly string[];
  /** Bugünün tarihi (test/önizleme için sabitlenebilir). */
  today?: Date;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export interface CalendarSingleProps extends CalendarSharedProps {
  mode?: "single";
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date) => void;
}

export interface CalendarRangeProps extends CalendarSharedProps {
  mode: "range";
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

const EMPTY_RANGE: DateRange = { start: null, end: null };

/** Aralık seçiminde bir sonraki değer (saf; test edilebilir). */
export function nextRange(range: DateRange, day: Date): DateRange {
  const { start, end } = range;
  if (start === null || end !== null) return { start: day, end: null };
  if (compareDay(day, start) < 0) return { start: day, end: null };
  return { start, end: day };
}

export function Calendar(props: CalendarProps): React.JSX.Element {
  const isRange = props.mode === "range";
  // Mod değişmeyeceği varsayılır; iki durum da her render'da aynı sırayla çağrılır.
  const [single, setSingle] = useControllableState<Date | null>({
    value: isRange ? undefined : (props as CalendarSingleProps).value,
    defaultValue: isRange ? null : ((props as CalendarSingleProps).defaultValue ?? null),
    onValueChange: isRange
      ? undefined
      : (d) => {
          if (d !== null) (props as CalendarSingleProps).onValueChange?.(d);
        },
  });
  const [range, setRange] = useControllableState<DateRange>({
    value: isRange ? (props as CalendarRangeProps).value : undefined,
    defaultValue: isRange ? ((props as CalendarRangeProps).defaultValue ?? EMPTY_RANGE) : EMPTY_RANGE,
    onValueChange: isRange ? (r) => (props as CalendarRangeProps).onValueChange?.(r) : undefined,
  });

  const {
    minDate,
    maxDate,
    isDateDisabled,
    initialMonth,
    weekStartsOn = 1,
    locale,
    monthNames: monthNamesProp,
    weekdayNames,
    today = new Date(),
    style,
  } = props;

  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const dsLocale = useDsIntlLocale();
  const lang = locale ?? dsLocale;
  const monthNames = React.useMemo(() => monthNamesProp ?? localeMonthNames(lang), [monthNamesProp, lang]);
  const names = React.useMemo(
    () => weekdayNames ?? localeWeekdayNames(lang, weekStartsOn),
    [weekdayNames, lang, weekStartsOn],
  );

  const [month, setMonth] = React.useState(() => {
    const base = initialMonth ?? (isRange ? range.start : single) ?? today;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const weeks = monthGrid(month, weekStartsOn);

  const prevMonth = addMonths(month, -1);
  const nextMonth = addMonths(month, 1);
  const canPrev = !minDate || new Date(month.getFullYear(), month.getMonth(), 0) >= startOfDay(minDate);
  const canNext = !maxDate || nextMonth <= startOfDay(maxDate);

  const select = (day: Date) => {
    if (isRange) setRange((prev) => nextRange(prev, day));
    else setSingle(day);
  };

  return (
    <View testID={props.testID} style={[{ rowGap: theme.space.sm }, style]}>
      <View style={styles.header}>
        <IconButton
          accessibilityLabel={m.datePicker.previousMonth}
          disabled={!canPrev}
          onPress={() => setMonth(prevMonth)}
          icon={({ color }) => <Chevron direction="back" color={color} size={22} />}
        />
        <DsText
          role="heading"
          aria-live="polite"
          style={{ flex: 1, textAlign: "center", color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "600" }}
        >
          {`${monthNames[month.getMonth()] ?? ""} ${month.getFullYear()}`}
        </DsText>
        <IconButton
          accessibilityLabel={m.datePicker.nextMonth}
          disabled={!canNext}
          onPress={() => setMonth(nextMonth)}
          icon={({ color }) => <Chevron direction="forward" color={color} size={22} />}
        />
      </View>
      <View style={styles.week} aria-hidden importantForAccessibility="no-hide-descendants">
        {names.map((n) => (
          <DsText key={n} style={[styles.cell, { color: theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12, fontWeight: "600", textAlign: "center" }]}>
            {n}
          </DsText>
        ))}
      </View>
      {weeks.map((week, wi) => (
        <View key={wi} style={styles.week}>
          {week.map((day, di) => {
            if (day === null) return <View key={di} style={styles.cell} />;
            const isStart = isRange && isSameDay(day, range.start);
            const isEnd = isRange && isSameDay(day, range.end);
            const between =
              isRange &&
              range.start !== null &&
              range.end !== null &&
              compareDay(day, range.start) > 0 &&
              compareDay(day, range.end) < 0;
            const selected = isRange ? isStart || isEnd : isSameDay(day, single);
            const isToday = isSameDay(day, today);
            const disabled = !isWithin(day, minDate, maxDate) || isDateDisabled?.(day) === true;
            let label = formatDateLong(day, monthNames) + (isToday ? `, ${m.calendar.today}` : "");
            if (isStart) label += `, ${m.calendar.rangeStart}`;
            if (isEnd) label += `, ${m.calendar.rangeEnd}`;
            if (between) label += `, ${m.calendar.inRange}`;
            // Aralık bandı yalnızca aralık modunda; tek gün modunda görünüm değişmez.
            const band =
              isRange && range.end !== null && (between || ((isStart || isEnd) && !isSameDay(range.start, range.end)))
                ? {
                    backgroundColor: theme.colors.primarySubtle,
                    ...(isStart ? { borderTopStartRadius: theme.radius.pill, borderBottomStartRadius: theme.radius.pill } : null),
                    ...(isEnd ? { borderTopEndRadius: theme.radius.pill, borderBottomEndRadius: theme.radius.pill } : null),
                  }
                : null;
            // Hücrenin tamamı dokunma hedefidir (esnek genişlik × en az 44pt);
            // 40pt'lik daire yalnızca görsel vurgudur.
            return (
              <Pressable
                key={di}
                role="button"
                aria-label={label}
                {...ariaState({ disabled })}
                {...pressedState(selected || between)}
                disabled={disabled}
                onPress={() => select(day)}
                // Yoğun ızgara: 320pt ekranda 7 sütun 44pt'e sığmaz; hücre 44pt yüksek,
                // genişlik ≥24pt (WCAG 2.5.8 AA). Denetim bu işareti tanır.
                testID="ds-touch-dense:calendar-day"
                style={[styles.cell, styles.dayCell, band]}
              >
                {({ pressed }) => (
                  <View
                    style={[
                      styles.day,
                      {
                        borderRadius: theme.radius.pill,
                        backgroundColor: selected ? theme.colors.primary : pressed ? theme.colors.muted : "transparent",
                        borderWidth: isToday && !selected ? 1 : 0,
                        borderColor: theme.colors.primary,
                      },
                    ]}
                  >
                    <DsText
                      style={{
                        color: selected
                          ? theme.colors.primaryForeground
                          : disabled
                            ? theme.colors.mutedForeground
                            : between
                              ? theme.colors.primarySubtleForeground
                              : theme.colors.foreground,
                        opacity: disabled ? 0.45 : 1,
                        fontSize: theme.fontSize["sm"] ?? 14,
                        fontWeight: selected || isToday ? "700" : "400",
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {day.getDate()}
                    </DsText>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center" },
  week: { flexDirection: "row" },
  cell: { flex: 1, minWidth: 0, minHeight: MIN_TOUCH_TARGET, justifyContent: "center" },
  dayCell: { alignItems: "center" },
  // Dar ekranda hücre 40pt'den darsa daire hücreye sığacak kadar küçülür.
  day: { width: 40, maxWidth: "100%", aspectRatio: 1, alignItems: "center", justifyContent: "center" },
});
