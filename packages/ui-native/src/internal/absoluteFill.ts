import type { ViewStyle } from "react-native";

/**
 * `StyleSheet.absoluteFillObject` RN 0.86'da kaldırıldı; tüm sürümlerde çalışan eşdeğeri.
 */
export const ABSOLUTE_FILL = {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
} as const satisfies ViewStyle;
