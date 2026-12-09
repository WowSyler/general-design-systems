/**
 * DatePicker — Select benzeri tetik alanı; dokununca `Calendar`'ı (./Calendar)
 * telefonda alt sayfada, tablette ortada açar; gün seçilince kapanır.
 */
import * as React from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { AdaptiveModal, type ModalPresentation } from "../internal/AdaptiveModal";
import { formatDateLong, localeMonthNames } from "../internal/date";
import { useDsIntlLocale, useDsMessages } from "../i18n/DsLocaleProvider";
import { DsText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { ariaState } from "../internal/a11y";
import { Calendar, type CalendarSharedProps } from "./Calendar";

export interface DatePickerProps extends Omit<CalendarSharedProps, "style"> {
  value: Date | null;
  onChange: (date: Date) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  /** Tetik alanında gösterilecek biçim; varsayılan "22 Eylül 2026". */
  formatDate?: (date: Date) => string;
  presentation?: ModalPresentation;
  style?: StyleProp<ViewStyle>;
}

export function DatePicker({
  value,
  onChange,
  label,
  placeholder: placeholderProp,
  error,
  disabled = false,
  formatDate,
  presentation = "auto",
  style,
  testID,
  ...calendarProps
}: DatePickerProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const placeholder = placeholderProp ?? m.datePicker.placeholder;
  const [open, setOpen] = React.useState(false);
  const hasError = error !== undefined && error.length > 0;
  const dsLocale = useDsIntlLocale();
  // Tetik metni takvimle aynı dilde (varsayılan tr → değişmez).
  const triggerMonths = calendarProps.monthNames ?? localeMonthNames(calendarProps.locale ?? dsLocale);
  const text = value ? (formatDate ?? ((d: Date) => formatDateLong(d, triggerMonths)))(value) : placeholder;

  return (
    <View testID={testID} style={[{ rowGap: theme.space.xs }, style]}>
      {label !== undefined ? (
        <DsText style={{ color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "500" }}>{label}</DsText>
      ) : null}
      <Pressable
        role="button"
        aria-label={`${label ?? m.datePicker.label}: ${value ? text : m.datePicker.notSelected}`}
        accessibilityHint={m.datePicker.openHint}
        {...ariaState({ disabled, expanded: open })}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.trigger,
          {
            minHeight: MIN_TOUCH_TARGET,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.space.md,
            backgroundColor: theme.colors.background,
            borderColor: hasError ? theme.colors.destructive : theme.colors.input,
            opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          },
        ]}
      >
        <DsText style={{ flex: 1, color: value ? theme.colors.foreground : theme.colors.mutedForeground, fontSize: theme.fontSize["base"] ?? 16 }}>
          {text}
        </DsText>
        <CalendarGlyph color={theme.colors.mutedForeground} />
      </Pressable>
      {hasError ? (
        <DsText aria-live="polite" style={{ color: theme.colors.destructiveText, fontSize: theme.fontSize["xs"] ?? 12 }}>
          {error}
        </DsText>
      ) : null}
      <AdaptiveModal visible={open} onClose={() => setOpen(false)} title={label ?? m.datePicker.placeholder} presentation={presentation} maxWidth={400}>
        <Calendar
          {...calendarProps}
          value={value}
          onValueChange={(d) => {
            onChange(d);
            setOpen(false);
          }}
        />
      </AdaptiveModal>
    </View>
  );
}

function CalendarGlyph({ color }: { color: string }): React.JSX.Element {
  return (
    <View aria-hidden importantForAccessibility="no" style={[styles.calGlyph, { borderColor: color }]}>
      <View style={{ height: 3, backgroundColor: color }} />
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: { flexDirection: "row", alignItems: "center", borderWidth: StyleSheet.hairlineWidth },
  calGlyph: { width: 16, height: 15, borderWidth: 1.5, borderRadius: 3, overflow: "hidden" },
});
