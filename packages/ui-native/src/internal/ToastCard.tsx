/**
 * ToastCard — Toast'un sunumsal kartı (ikon çipi + başlık/mesaj + opsiyonel
 * eylem + kapat). `Toast` (tekil, visible denetimli) ve `ToastProvider`
 * kuyruğu bu kartı paylaşır. Görsel değerler Toast'un v0.2 görünümüyle
 * birebir aynıdır; eylem düğmesi yalnızca `action` verilince eklenir.
 */
import * as React from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { MIN_TOUCH_TARGET, type NativeTheme } from "@wowsyler/ds-tokens/native";

import { withAlpha } from "./color";
import { touchOverhang } from "./touch";
import { elevationStyle } from "../components/Card";
import { DsText as RNText } from "./DsText";
import type { AnimatedViewStyle } from "./rnTypes";
import { useNativeTheme } from "../theme/ThemeProvider";
import type { ToastTone } from "./toastStore";

export type ToastVariant = "success" | "error" | "warning" | "info";

/** Kapat (✕) ikon alanının görsel boyutu. */
const CLOSE_VISUAL = 24;

/** Varyant → metin glifi. */
const VARIANT_GLYPH: Record<ToastVariant, string> = {
  success: "✓",
  error: "✕",
  warning: "!",
  info: "i",
};

/** Sözleşme tonunu (tone) Toast varyantına çevirir. */
export function toneToVariant(tone: ToastTone): ToastVariant {
  switch (tone) {
    case "success":
      return "success";
    case "destructive":
      return "error";
    case "warning":
      return "warning";
    default:
      return "info";
  }
}

function accentFor(theme: NativeTheme, variant: ToastVariant, tone?: ToastTone): string {
  const { colors } = theme;
  if (tone === "primary") return colors.primary;
  switch (variant) {
    case "success":
      return colors.success;
    case "error":
      return colors.destructive;
    case "warning":
      return colors.warning;
    case "info":
    default:
      return colors.info;
  }
}

export interface ToastCardAction {
  label: string;
  onPress: () => void;
}

export interface ToastCardProps {
  message?: string;
  title?: string;
  variant: ToastVariant;
  /** Yalnızca "primary" accent rengini değiştirir; diğer tonlar varyanttan gelir. */
  tone?: ToastTone;
  action?: ToastCardAction;
  showClose: boolean;
  closeLabel: string;
  onClose?: () => void;
  /** Animated opaklık/transform. */
  animatedStyle?: AnimatedViewStyle | StyleProp<ViewStyle>;
  /** Ek erişilebilirlik / test özellikleri kart köküne. */
  testID?: string;
}

export function ToastCard({
  message,
  title,
  variant,
  tone,
  action,
  showClose,
  closeLabel,
  onClose,
  animatedStyle,
  testID,
}: ToastCardProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const accent = accentFor(theme, variant, tone);
  // 0.7.4: ikon glifi metindir — hata tonunda dolgu yerine metin-güvenli destructiveText.
  const accentText = accent === theme.colors.destructive ? theme.colors.destructiveText : accent;
  const liveRegion = variant === "error" || variant === "warning" ? "assertive" : "polite";
  const label = [title, message].filter((s) => s !== undefined && s !== "").join(". ");

  return (
    <Animated.View
      testID={testID}
      role="alert"
      aria-live={liveRegion}
      aria-label={label}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.popover,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          borderStartColor: accent,
          // Yumuşak yükselti — Card "medium" önayarı, tema gölge rengiyle.
          ...elevationStyle("medium", theme.colors.shadowColor),
          paddingVertical: theme.space.md,
          paddingHorizontal: theme.space.md,
          columnGap: theme.space.md,
        },
        animatedStyle as StyleProp<ViewStyle>,
      ]}
    >
      <View
        style={[
          styles.iconChip,
          {
            backgroundColor: withAlpha(accent, 0.15),
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <RNText
          style={{
            color: accentText,
            fontSize: theme.fontSize["base"] ?? 16,
            fontWeight: "700",
            lineHeight: 20,
          }}
        >
          {VARIANT_GLYPH[variant]}
        </RNText>
      </View>

      <View style={styles.content}>
        {title !== undefined ? (
          <RNText
            style={{
              color: theme.colors.popoverForeground,
              fontSize: theme.fontSize["base"] ?? 16,
              fontWeight: "600",
              lineHeight: 22,
              marginBottom: message !== undefined ? 2 : 0,
            }}
            numberOfLines={1}
          >
            {title}
          </RNText>
        ) : null}
        {message !== undefined ? (
          <RNText
            style={{
              color: theme.colors.mutedForeground,
              fontSize: theme.fontSize["sm"] ?? 14,
              fontWeight: "400",
              lineHeight: 20,
            }}
          >
            {message}
          </RNText>
        ) : null}
      </View>

      {action !== undefined ? (
        <Pressable
          role="button"
          aria-label={action.label}
          onPress={action.onPress}
          style={({ pressed }) => [
            styles.action,
            { paddingHorizontal: theme.space.sm, borderRadius: theme.radius.md },
            pressed ? { opacity: 0.6 } : null,
          ]}
        >
          <RNText
            style={{
              color: theme.colors.primary,
              fontSize: theme.fontSize["sm"] ?? 14,
              fontWeight: "700",
              lineHeight: 20,
            }}
          >
            {action.label}
          </RNText>
        </Pressable>
      ) : null}

      {showClose ? (
        <Pressable
          role="button"
          aria-label={closeLabel}
          onPress={onClose}
          style={({ pressed }) => [
            styles.close,
            pressed ? { opacity: 0.6 } : null,
          ]}
        >
          <RNText
            style={{
              color: theme.colors.mutedForeground,
              fontSize: theme.fontSize["base"] ?? 16,
              fontWeight: "600",
              lineHeight: 20,
            }}
          >
            ✕
          </RNText>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    alignSelf: "stretch",
    maxWidth: 520,
    borderWidth: StyleSheet.hairlineWidth,
    borderStartWidth: 3,
  },
  iconChip: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  content: {
    flex: 1,
  },
  // Eylem: 44pt dokunma yüksekliği, yerleşimde satır yüksekliği kadar yer kaplar.
  action: {
    minHeight: MIN_TOUCH_TARGET,
    marginVertical: -touchOverhang(20),
    alignItems: "center",
    justifyContent: "center",
  },
  // Dokunma kutusu 44pt; negatif margin ile yerleşimde 24pt'lik ikon alanı
  // kadar yer kaplar (✕ glifi aynı yerde kalır).
  close: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    margin: -touchOverhang(CLOSE_VISUAL),
    alignItems: "center",
    justifyContent: "center",
  },
});
