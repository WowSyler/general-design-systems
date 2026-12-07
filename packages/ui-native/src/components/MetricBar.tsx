/**
 * MetricBar — 0-100 arası değeri yatay çubukla gösteren ilerleme/metric bileşeni.
 * Ray: 8pt yükseklik, colors.muted, pill yarıçap; dolgu genişliği %değer.
 * role="progressbar" + aria-value* ile ekran okuyucuya
 * sayısal değer bildirilir; showValue ile yüzde metni de gösterilir — etkin dile
 * göre Intl ile biçimlenir (tr "%72", en "72%", de "72 %"). `valueLabel` metni
 * doğrudan verir, `format` biçimlendiriciyi değiştirir.
 */
import * as React from "react";
import {
  StyleSheet,
  View,
  type ViewProps,
} from "react-native";

import type { NativeTheme } from "@wowsyler/ds-tokens/native";

import { useDsIntlLocale } from "../i18n/DsLocaleProvider";
import { intlLocale } from "../i18n/locale";
import { DsText as RNText } from "../internal/DsText";
import { formatPercent } from "../internal/format";
import { useNativeTheme } from "../theme/ThemeProvider";
import { ariaValue, consumerLabel } from "../internal/a11y";

export type MetricTone = "primary" | "success" | "warning" | "destructive";

export interface MetricBarProps extends ViewProps {
  /** Metrik etiketi. */
  label: string;
  /** 0-100 arası değer; aralık dışı değerler kırpılır. */
  value: number;
  /** Dolgu rengi tonu; varsayılan "primary". */
  tone?: MetricTone;
  /** Sağda yüzde metni gösterilsin mi; varsayılan true. */
  showValue?: boolean;
  /** Görünen değer metni (ör. "7/10"); verilirse `format`'ı ezer ve aria-valuetext olur. */
  valueLabel?: string;
  /** Kırpılmış 0-100 değerden metin üretir; varsayılan etkin dile göre yüzde. */
  format?: (value: number) => string;
}

function toneColor(theme: NativeTheme, tone: MetricTone): string {
  switch (tone) {
    case "success":
      return theme.colors.success;
    case "warning":
      return theme.colors.warning;
    case "destructive":
      return theme.colors.destructive;
    case "primary":
    default:
      return theme.colors.primary;
  }
}

function MetricBarImpl({
  label,
  value,
  tone = "primary",
  showValue = true,
  valueLabel,
  format,
  style,
  accessibilityLabel,
  "aria-label": ariaLabel,
  ...rest
}: MetricBarProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const locale = useDsIntlLocale();

  const clamped = Math.min(100, Math.max(0, value));
  const fillColor = toneColor(theme, tone);
  const valueText = valueLabel ?? (format ? format(clamped) : formatPercent(Math.round(clamped), intlLocale(locale)));

  return (
    <View
      role="progressbar"
      aria-label={consumerLabel(ariaLabel, accessibilityLabel, label)}
      {...ariaValue({ min: 0, max: 100, now: clamped, text: valueText })}
      {...rest}
      style={[{ rowGap: theme.space.xs }, style]}
    >
      <View style={styles.header}>
        <RNText
          style={{
            fontSize: theme.fontSize["sm"] ?? 14,
            fontWeight: "500",
            color: theme.colors.foreground,
          }}
          numberOfLines={1}
        >
          {label}
        </RNText>
        {showValue ? (
          <RNText
            style={{
              fontSize: theme.fontSize["sm"] ?? 14,
              fontWeight: "600",
              fontVariant: ["tabular-nums"],
              color: theme.colors.mutedForeground,
            }}
          >
            {valueText}
          </RNText>
        ) : null}
      </View>

      <View
        style={[
          styles.track,
          {
            backgroundColor: theme.colors.muted,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: fillColor,
              borderRadius: theme.radius.pill,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  track: {
    height: 8,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
  },
});

/** Saf sunum bileşeni: aynı prop'larla yeniden render edilmez (Faz 5f performans). */
export const MetricBar = React.memo(MetricBarImpl);
