/**
 * AiBadge — küçük "AI" işareti (yapay zekâ ile üretilmiş içerik).
 * `variant`: `subtle` (varsayılan) · `solid`; `size`: `sm` · `md`.
 * Ekran okuyucu görünen "AI" yerine sözlükteki açıklamayı okur.
 * İkon: `IconProvider` varsa "sparkles", yoksa ✦ glifi.
 */
import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { DsText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { useIconRenderer } from "./Icon";

export type AiBadgeVariant = "subtle" | "solid";
export type AiBadgeSize = "sm" | "md";

export interface AiBadgeProps {
  variant?: AiBadgeVariant;
  size?: AiBadgeSize;
  /** Görünen kısa etiket; varsayılan "AI". */
  label?: string;
  /** Ekran okuyucu metni; varsayılan "Yapay zekâ ile oluşturuldu". */
  accessibilityLabel?: string;
  hideIcon?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function AiBadge({
  variant = "subtle",
  size = "sm",
  label,
  accessibilityLabel,
  hideIcon = false,
  style,
  testID,
}: AiBadgeProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const renderIcon = useIconRenderer();
  const solid = variant === "solid";
  const fg = solid ? theme.colors.primaryForeground : theme.colors.primarySubtleForeground;
  const fontSize = size === "sm" ? 11 : (theme.fontSize["xs"] ?? 12);
  const iconNode = hideIcon ? null : (renderIcon?.("sparkles", { size: fontSize, color: fg }) ?? (
    <DsText allowFontScaling={false} style={{ color: fg, fontSize, lineHeight: fontSize + 2 }}>✦</DsText>
  ));
  return (
    <View testID={testID}
      accessible
      role="img"
      aria-label={accessibilityLabel ?? m.aiBadge.description}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          alignSelf: "flex-start",
          columnGap: 3,
          height: size === "sm" ? 20 : 24,
          paddingHorizontal: size === "sm" ? 6 : theme.space.sm,
          borderRadius: theme.radius.pill,
          borderWidth: 1,
          borderColor: solid ? theme.colors.primary : theme.colors.primaryBorder,
          backgroundColor: solid ? theme.colors.primary : theme.colors.primarySubtle,
        },
        style,
      ]}
    >
      {iconNode}
      <DsText style={{ color: fg, fontSize, fontWeight: "700", letterSpacing: 0.4, lineHeight: fontSize + 4 }}>
        {label ?? m.aiBadge.label}
      </DsText>
    </View>
  );
}
