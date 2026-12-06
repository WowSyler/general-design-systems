/**
 * EmptyState — boş liste/sonuç durumu bileşeni. Ortalanmış sütun düzeninde
 * muted daire içinde ikon (56pt), başlık, opsiyonel açıklama ve aksiyon alanı.
 *
 * 0.4.2: `iconTone` daireyi `${tone}Subtle` zemine alır ve ikon render fonksiyonuna
 * `${tone}SubtleForeground` rengini verir (`icon={(color) => <Icon color={color} />}`);
 * `iconBackground` token dışı zemin içindir. `actionLayout="stretch"` aksiyonu tam
 * genişliğe yayar (varsayılan "center": içerik genişliğinde, ortalı).
 */
import * as React from "react";
import {
  StyleSheet,
  View,
  type ViewProps,
} from "react-native";

import { DsText as RNText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { tonePalette, type DsTone } from "../internal/levels";

const ICON_CIRCLE_SIZE = 56;

export interface EmptyStateProps extends ViewProps {
  /** Daire içinde gösterilecek ikon; fonksiyon verilirse ton ön plan rengini alır. */
  icon?: React.ReactNode | ((color: string) => React.ReactNode);
  /** İkon dairesinin tonu (0.4.2); varsayılan "neutral" (muted zemin). */
  iconTone?: DsTone;
  /** İkon dairesinin özel zemini — `iconTone`un zeminini ezer. */
  iconBackground?: string;
  /** Aksiyon yerleşimi (0.4.2): "center" (varsayılan) ya da "stretch" (tam genişlik). */
  actionLayout?: "center" | "stretch";
  /** Başlık. */
  title: string;
  /** Opsiyonel açıklama metni. */
  description?: string;
  /** Opsiyonel aksiyon (ör. <Button />). */
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  iconTone = "neutral",
  iconBackground,
  actionLayout = "center",
  style,
  ...rest
}: EmptyStateProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const palette = tonePalette(theme, iconTone);
  const iconNode = typeof icon === "function" ? icon(palette.subtleForeground) : icon;

  return (
    <View
      {...rest}
      style={[
        styles.base,
        {
          rowGap: theme.space.md,
          paddingVertical: theme.space.xxl,
          paddingHorizontal: theme.space.lg,
        },
        style,
      ]}
    >
      {iconNode !== undefined && iconNode !== null ? (
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: iconBackground ?? palette.subtle },
          ]}
        >
          {iconNode}
        </View>
      ) : null}

      <RNText
        role="heading"
        style={{
          fontSize: theme.fontSize["lg"] ?? 18,
          lineHeight: 24,
          fontWeight: "600",
          color: theme.colors.foreground,
          textAlign: "center",
        }}
      >
        {title}
      </RNText>

      {description !== undefined ? (
        <RNText
          style={{
            fontSize: theme.fontSize["sm"] ?? 14,
            lineHeight: 20,
            color: theme.colors.mutedForeground,
            textAlign: "center",
          }}
        >
          {description}
        </RNText>
      ) : null}

      {action !== undefined && action !== null ? (
        <View style={actionLayout === "stretch" ? styles.actionStretch : null}>{action}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
  },
  actionStretch: {
    alignSelf: "stretch",
  },
  iconCircle: {
    width: ICON_CIRCLE_SIZE,
    height: ICON_CIRCLE_SIZE,
    borderRadius: ICON_CIRCLE_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
