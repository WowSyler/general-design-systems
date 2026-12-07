/**
 * StatusChip — nokta + etiketli durum hapı (sipariş/senkron/randevu durumu).
 * Tonlar: success, warning, destructive, info, neutral, pending. Renk tek başına
 * sinyal değildir; etiket her zaman görünür. `pulse` ile canlı durum noktası
 * yanıp söner (hareketi azalt açıkken sabit).
 *
 * Renkler (0.4.2, AA düzeltmesi): zemin `${tone}Subtle`, metin `${tone}SubtleForeground`
 * (token testinde ≥ 4.5:1); `pending` primary çiftini, `neutral` muted + foreground
 * kullanır. Nokta ham ton rengindedir (metin dışı gösterge).
 */
import * as React from "react";
import { Animated, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";

import type { NativeTheme } from "@wowsyler/ds-tokens/native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { consumerLabel } from "../internal/a11y";
import { DsText } from "../internal/DsText";
import { USE_NATIVE_DRIVER, useReducedMotion } from "../internal/useReducedMotion";
import { useNativeTheme } from "../theme/ThemeProvider";

export type StatusTone = "success" | "warning" | "destructive" | "info" | "neutral" | "pending";

export interface StatusChipProps extends Omit<ViewProps, "children" | "style"> {
  label: string;
  tone?: StatusTone;
  /** Canlı durum göstergesi (nokta nabız atar). */
  pulse?: boolean;
  size?: "sm" | "md";
  style?: StyleProp<ViewStyle>;
}

export function statusColor(theme: NativeTheme, tone: StatusTone): string {
  switch (tone) {
    case "success":
      return theme.colors.success;
    case "warning":
      return theme.colors.warning;
    case "destructive":
      return theme.colors.destructive;
    case "info":
      return theme.colors.info;
    case "pending":
      return theme.colors.primary;
    case "neutral":
    default:
      return theme.colors.mutedForeground;
  }
}

/** Hap zemini ve metin rengi — AA garantili token çiftleri. */
export function statusChipColors(theme: NativeTheme, tone: StatusTone): { background: string; text: string } {
  const c = theme.colors;
  switch (tone) {
    case "success":
      return { background: c.successSubtle, text: c.successSubtleForeground };
    case "warning":
      return { background: c.warningSubtle, text: c.warningSubtleForeground };
    case "destructive":
      return { background: c.destructiveSubtle, text: c.destructiveSubtleForeground };
    case "info":
      return { background: c.infoSubtle, text: c.infoSubtleForeground };
    case "pending":
      return { background: c.primarySubtle, text: c.primarySubtleForeground };
    case "neutral":
    default:
      return { background: c.muted, text: c.foreground };
  }
}

function StatusChipImpl({
  label,
  tone = "neutral",
  pulse = false,
  size = "md",
  style,
  accessibilityLabel,
  "aria-label": ariaLabel,
  ...rest
}: StatusChipProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const reducedMotion = useReducedMotion();
  const color = statusColor(theme, tone);
  const pair = statusChipColors(theme, tone);
  const opacity = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (!pulse || reducedMotion) {
      opacity.setValue(1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.3, duration: 700, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: USE_NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion, opacity]);

  const dot = size === "sm" ? 6 : 8;
  return (
    <View
      accessible
      aria-label={consumerLabel(ariaLabel, accessibilityLabel, m.statusChip.label(label))}
      {...rest}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          alignSelf: "flex-start",
          columnGap: 6,
          paddingHorizontal: size === "sm" ? 8 : 10,
          height: size === "sm" ? 22 : 26,
          borderRadius: theme.radius.pill,
          backgroundColor: pair.background,
        },
        style,
      ]}
    >
      <Animated.View style={{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor: color, opacity }} />
      <DsText style={{ color: pair.text, fontSize: size === "sm" ? 11 : 12, fontWeight: "600" }}>
        {label}
      </DsText>
    </View>
  );
}

/** Saf sunum bileşeni: aynı prop'larla yeniden render edilmez (Faz 5f performans). */
export const StatusChip = React.memo(StatusChipImpl);
