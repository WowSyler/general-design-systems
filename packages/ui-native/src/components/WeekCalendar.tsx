/**
 * WeekCalendar (native) — yatay hafta şeridi: 7 gün (kısa gün adı + tarih),
 * önceki/sonraki hafta okları ve yatay kaydırma (PanResponder) ile hafta
 * değiştirme. İşaretli günlerde (`markedDates` / `isDateMarked`) altta nokta.
 * Seçim sözleşme v2: `value` + `defaultValue` + `onValueChange`.
 *
 * Not: web paketindeki `WeekCalendar` saat ızgaralı bir etkinlik (randevu)
 * görünümüdür; native `WeekCalendar` ise gün seçen bir şerittir (Dolap kombin
 * planı, NovaDermIQ rutin günleri). Ad eşlemesi docs/migration-0.2.md'de.
 */
import * as React from "react";
import {
  PanResponder,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import {
  addDays,
  dayKey,
  formatDateLong,
  isSameDay,
  isWithin,
  localeMonthNames,
  localeWeekdayNames,
  startOfWeek,
} from "../internal/date";
import { DsText } from "../internal/DsText";
import { Chevron } from "../internal/Glyphs";
import { useControllableState } from "../internal/useControllableState";
import { useIsRTL, useNativeTheme } from "../theme/ThemeProvider";
import { useDsIntlLocale, useDsMessages } from "../i18n/DsLocaleProvider";
import { IconButton } from "./IconButton";
import { ariaState, pressedState } from "../internal/a11y";

/** Hafta değiştirmek için gereken yatay kaydırma mesafesi (pt). */
const SWIPE_THRESHOLD = 48;

export interface WeekCalendarProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date) => void;
  /** Görünen hafta değişince (haftanın ilk günü). */
  onWeekChange?: (weekStart: Date) => void;
  /** Başlangıçta gösterilecek haftadan bir gün; varsayılan seçili gün ya da bugün. */
  initialDate?: Date;
  /** Altında nokta gösterilecek günler. */
  markedDates?: readonly Date[];
  /** İşaret için yüklem (markedDates ile birlikte kullanılabilir). */
  isDateMarked?: (date: Date) => boolean;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  /** 1 = Pazartesi (varsayılan), 0 = Pazar. */
  weekStartsOn?: 0 | 1;
  /** BCP 47 dil etiketi; varsayılan DsLocaleProvider dili. */
  locale?: string;
  /** Önceki/sonraki hafta oklarını gizle (yalnız kaydırma). */
  hideArrows?: boolean;
  today?: Date;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function WeekCalendar({
  value,
  defaultValue = null,
  onValueChange,
  onWeekChange,
  initialDate,
  markedDates,
  isDateMarked,
  minDate,
  maxDate,
  isDateDisabled,
  weekStartsOn = 1,
  locale,
  hideArrows = false,
  today = new Date(),
  style,
  testID,
}: WeekCalendarProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const dsLocale = useDsIntlLocale();
  const isRTL = useIsRTL();
  const lang = locale ?? dsLocale;
  const monthNames = React.useMemo(() => localeMonthNames(lang), [lang]);
  const dayNames = React.useMemo(() => localeWeekdayNames(lang, weekStartsOn), [lang, weekStartsOn]);

  const [selected, setSelected] = useControllableState<Date | null>({
    value,
    defaultValue,
    onValueChange: (d) => {
      if (d !== null) onValueChange?.(d);
    },
  });
  const [weekStart, setWeekStart] = React.useState(() =>
    startOfWeek(initialDate ?? selected ?? today, weekStartsOn),
  );

  // Seçili gün (kontrollü değer dahil) görünen haftanın dışına çıkarsa o haftaya geç.
  const selectedTime = selected?.getTime();
  const mounted = React.useRef(false);
  React.useEffect(() => {
    // İlk render'da `initialDate` geçerlidir.
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (selected === null) return;
    const start = startOfWeek(selected, weekStartsOn);
    if (start.getTime() !== weekStart.getTime()) {
      setWeekStart(start);
      onWeekChange?.(start);
    }
    // weekStart bilerek bağımlılık değil: yalnız seçim değişince eşitlenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTime, weekStartsOn]);

  const marked = React.useMemo(() => new Set((markedDates ?? []).map(dayKey)), [markedDates]);
  const days = React.useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const weekEnd = days[6]!;
  // Önceki haftanın son günü min'den önce değilse geri gidilebilir.
  const canPrev = !minDate || isWithin(addDays(weekStart, -1), minDate);
  const canNext = !maxDate || isWithin(addDays(weekEnd, 1), undefined, maxDate);

  const shiftRef = React.useRef<(dir: 1 | -1) => void>(() => undefined);
  shiftRef.current = (dir) => {
    if ((dir === -1 && !canPrev) || (dir === 1 && !canNext)) return;
    const next = addDays(weekStart, dir * 7);
    setWeekStart(next);
    onWeekChange?.(next);
  };

  const pan = React.useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) < SWIPE_THRESHOLD) return;
          // Sola kaydırma (dx<0) LTR'de sonraki hafta; RTL'de tersi.
          const forward = isRTL ? g.dx > 0 : g.dx < 0;
          shiftRef.current(forward ? 1 : -1);
        },
      }),
    [isRTL],
  );

  const rangeTitle = `${weekStart.getDate()} ${monthNames[weekStart.getMonth()] ?? ""} – ${weekEnd.getDate()} ${monthNames[weekEnd.getMonth()] ?? ""} ${weekEnd.getFullYear()}`;

  return (
    <View testID={testID} style={[{ rowGap: theme.space.xs }, style]}>
      <View style={styles.header}>
        {!hideArrows ? (
          <IconButton
            size="sm"
            accessibilityLabel={m.weekCalendar.previousWeek}
            disabled={!canPrev}
            onPress={() => shiftRef.current(-1)}
            icon={({ color }) => <Chevron direction="back" color={color} size={20} />}
          />
        ) : null}
        <DsText
          role="heading"
          aria-live="polite"
          style={{ flex: 1, textAlign: "center", color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "600" }}
        >
          {rangeTitle}
        </DsText>
        {!hideArrows ? (
          <IconButton
            size="sm"
            accessibilityLabel={m.weekCalendar.nextWeek}
            disabled={!canNext}
            onPress={() => shiftRef.current(1)}
            icon={({ color }) => <Chevron direction="forward" color={color} size={20} />}
          />
        ) : null}
      </View>
      <View {...pan.panHandlers} role="group" aria-label={m.weekCalendar.label} style={styles.strip}>
        {days.map((day, i) => {
          const isSelected = isSameDay(day, selected);
          const isToday = isSameDay(day, today);
          const isMarked = marked.has(dayKey(day)) || isDateMarked?.(day) === true;
          const disabled = !isWithin(day, minDate, maxDate) || isDateDisabled?.(day) === true;
          const label =
            formatDateLong(day, monthNames) +
            (isToday ? `, ${m.calendar.today}` : "") +
            (isMarked ? `, ${m.weekCalendar.marked}` : "");
          const fg = isSelected ? theme.colors.primaryForeground : theme.colors.foreground;
          return (
            <Pressable
              key={dayKey(day)}
              role="button"
              aria-label={label}
              {...ariaState({ disabled })}
              {...pressedState(isSelected)}
              disabled={disabled}
              onPress={() => setSelected(day)}
              testID="ds-touch-dense:week-day"
              style={styles.cell}
            >
              {({ pressed }) => (
                <View
                  style={[
                    styles.day,
                    {
                      borderRadius: theme.radius.lg,
                      backgroundColor: isSelected ? theme.colors.primary : pressed ? theme.colors.muted : "transparent",
                      borderWidth: isToday && !isSelected ? 1 : 0,
                      borderColor: theme.colors.primary,
                      opacity: disabled ? 0.45 : 1,
                    },
                  ]}
                >
                  <DsText style={{ color: isSelected ? fg : theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12, fontWeight: "500" }}>
                    {dayNames[i]}
                  </DsText>
                  <DsText style={{ color: fg, fontSize: theme.fontSize["base"] ?? 16, fontWeight: isSelected || isToday ? "700" : "500", fontVariant: ["tabular-nums"] }}>
                    {day.getDate()}
                  </DsText>
                  <View
                    aria-hidden
                    style={[
                      styles.dot,
                      { backgroundColor: isMarked ? (isSelected ? theme.colors.primaryForeground : theme.colors.primary) : "transparent" },
                    ]}
                  />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center" },
  strip: { flexDirection: "row" },
  cell: { flex: 1, minWidth: 0, minHeight: MIN_TOUCH_TARGET, alignItems: "center" },
  day: { width: "92%", maxWidth: 48, alignItems: "center", paddingVertical: 6, rowGap: 2 },
  dot: { width: 5, height: 5, borderRadius: 3 },
});
