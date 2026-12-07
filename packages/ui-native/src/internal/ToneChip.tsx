/** Faz 5c dahili tonlu çip (yumuşak zemin + kenarlık + metin). */
import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { useNativeTheme } from "../theme/ThemeProvider";
import { DsText } from "./DsText";
import { tonePalette, type DsTone } from "./levels";

export interface ToneChipProps {
  tone: DsTone;
  label: string;
  /** Metin öncesi düğüm (glif, spinner). */
  leading?: React.ReactNode;
  size?: "sm" | "md";
  /** Erişilebilir ad (görünen metinden farklıysa). */
  accessibilityLabel?: string;
  /**
   * Çip kendi erişilebilir öğesi mi; varsayılan true. Basılabilir bir kabın
   * içindeyken (QuotaBadge `onPress`) false verilir: ad kapta olur, çift durak oluşmaz.
   */
  accessible?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ToneChip({
  tone,
  label,
  leading,
  size = "sm",
  accessibilityLabel,
  accessible = true,
  style,
  testID,
}: ToneChipProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const p = tonePalette(theme, tone);
  return (
    <View
      testID={testID}
      accessible={accessible}
      aria-label={accessible ? (accessibilityLabel ?? label) : undefined}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          alignSelf: "flex-start",
          columnGap: theme.space.xs,
          height: size === "sm" ? 24 : 28,
          paddingHorizontal: size === "sm" ? theme.space.sm : theme.space.sm + 2,
          borderRadius: theme.radius.pill,
          borderWidth: 1,
          borderColor: p.border,
          backgroundColor: p.subtle,
        },
        style,
      ]}
    >
      {leading}
      <DsText
        numberOfLines={1}
        style={{ color: p.subtleForeground, fontSize: size === "sm" ? (theme.fontSize["xs"] ?? 12) : (theme.fontSize["sm"] ?? 14), fontWeight: "600", lineHeight: size === "sm" ? 16 : 18 }}
      >
        {label}
      </DsText>
    </View>
  );
}
