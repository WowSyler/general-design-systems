/**
 * Button — Pressable tabanlı buton bileşeni.
 * Varyantlar: primary/secondary/outline/ghost/destructive/cta; boyutlar sm(36)/md(44)/lg(52).
 * `cta`: temanın accent çifti (accent / accentForeground, kontrast testli ≥ 4.5) —
 * ör. GlowScan'de şeftali vurgu; web Button `variant="cta"` ile aynı ad.
 * Yükleme durumunda metin rengiyle eşleşen ActivityIndicator gösterir. Dış
 * Pressable dokunma kutusudur ve en az MIN_TOUCH_TARGET (44pt) yüksekliktedir;
 * görsel yüzey (zemin, kenarlık) içte boyut yüksekliğinde çizilir — sm (36)
 * görünümü değişmeden 44pt hedef sağlar. `style` dış kutuya uygulanır.
 *
 * Yerleşim: dış kutu varsayılan olarak `alignSelf: "flex-start"` alır (içerik
 * genişliğinde, üst kabın `alignItems`'ından bağımsız). `layout="auto"` bu
 * ayarı kaldırır ve üst kabı izler (ör. `alignItems: "stretch"` kapta tam
 * genişlik, `width: "100%"` olmadan); `fullWidth` her ikisini de ezer.
 *
 * 0.5.1 (hepsi isteğe bağlı, varsayılan görünüm değişmez):
 * - `numberOfLines` (varsayılan 1): 1 dışındaki değerde (0 = sınırsız) yüzey sabit
 *   `height` yerine `minHeight` + dikey boşluk kullanır; uzun çeviriler sarar.
 * - `tone` (ghost): `"primary"` metni `colors.link` ile (zemine ≥ 4.5) çizer.
 * - `pressScale`: basılıyken yüzey hafifçe küçülür (Animated, native driver);
 *   hareketi azalt açıkken uygulanmaz.
 * - `cta` varyantı temanın isteğe bağlı `cta` / `ctaForeground` çiftini kullanır,
 *   tanımlamayan temada `accent` / `accentForeground`'a düşer.
 *
 * 0.6 (hepsi isteğe bağlı): `minHeight` (≥ 44; ör. 48 Android önerisi), `destructiveOutline`
 * varyantı (zeminsiz, destructive kenarlık + metin), `align="start"` (içerik başa yaslı) ve
 * `pendingLabel` (yüklenirken spinner yanında görünen metin + erişilebilir ad).
 */
import * as React from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { MIN_TOUCH_TARGET, type NativeTheme } from "@wowsyler/ds-tokens/native";

import { DsText as RNText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { ariaState, consumerLabel } from "../internal/a11y";
import { USE_NATIVE_DRIVER, useReducedMotion } from "../internal/useReducedMotion";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "destructiveOutline"
  | "cta";

export type ButtonSize = "sm" | "md" | "lg";

/** Zeminsiz (ghost) varyantın metin tonu. */
export type ButtonTone = "neutral" | "primary";

/** Dış kutunun yerleşimi: "start" (varsayılan, alignSelf flex-start) ya da "auto" (üst kabı izler). */
export type ButtonLayout = "start" | "auto";

/** `pressScale={true}` iken basılı ölçek. */
export const BUTTON_PRESS_SCALE = 0.97;

export interface ButtonProps
  extends Omit<PressableProps, "children" | "style"> {
  /** Buton üzerinde gösterilecek metin. */
  title: string;
  /** Görsel varyant; varsayılan "primary". */
  variant?: ButtonVariant;
  /** Boyut; varsayılan "md" (44pt). */
  size?: ButtonSize;
  /** Yükleniyor durumu — metin yerine ActivityIndicator gösterilir. */
  loading?: boolean;
  /** Metnin solunda gösterilecek ikon. */
  leftIcon?: React.ReactNode;
  /** Metnin sağında gösterilecek ikon. */
  rightIcon?: React.ReactNode;
  /** Kapsayıcının tüm genişliğini kaplar. */
  fullWidth?: boolean;
  /** Hap (pill) köşe yarıçapı kullanır; aksi halde radius.md. */
  pill?: boolean;
  /**
   * Metin satır sınırı; varsayılan 1 (tek satır, sabit yükseklik). 0 sınırsızdır.
   * 1 dışındaki değerde yüzey `minHeight` kullanır ve metin sarar.
   */
  numberOfLines?: number;
  /** `variant="ghost"` metin tonu; varsayılan "neutral" (foreground). Diğer varyantlarda yok sayılır. */
  tone?: ButtonTone;
  /** Yerleşim; varsayılan "start" (`alignSelf: "flex-start"`). "auto" üst kabı izler. */
  layout?: ButtonLayout;
  /**
   * Basılıyken ölçek geri bildirimi; varsayılan kapalı. `true` → 0.97, sayı → o ölçek.
   * Hareketi azalt açıkken uygulanmaz.
   */
  pressScale?: boolean | number;
  /**
   * Asgari yükseklik (0.6), ör. 48 (Android dokunma önerisi). Görsel yüzey `size` yüksekliğinin
   * altına inmez; dokunma kutusu da en az bu kadardır (her durumda ≥ 44pt).
   */
  minHeight?: number;
  /** İçerik hizası (0.6); varsayılan "center". "start": ikon + metin başa yaslanır (tam genişlik liste eylemleri). */
  align?: "center" | "start";
  /**
   * Yüklenirken spinner'ın yanında görünen metin (0.6), ör. "Kaydediliyor…". Erişilebilir ad da bu
   * olur (tüketicinin `aria-label` / `accessibilityLabel`'ı yine önceliklidir). Verilmezse yalnız spinner.
   */
  pendingLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const SIZE_HEIGHT: Record<ButtonSize, number> = {
  sm: 36,
  md: 44,
  lg: 52,
};

interface VariantColors {
  background: string;
  text: string;
  borderColor?: string;
}

function variantColors(
  theme: NativeTheme,
  variant: ButtonVariant,
  tone: ButtonTone = "neutral",
): VariantColors {
  const { colors } = theme;
  switch (variant) {
    case "secondary":
      return { background: colors.secondary, text: colors.secondaryForeground };
    case "outline":
      return {
        background: "transparent",
        text: colors.foreground,
        borderColor: colors.input,
      };
    case "ghost":
      return { background: "transparent", text: tone === "primary" ? colors.link : colors.foreground };
    case "destructive":
      return {
        background: colors.destructive,
        text: colors.destructiveForeground,
      };
    case "destructiveOutline":
      // Metin destructiveSubtleForeground: zemin/kart üzerinde ≥ 4.5 (destructive yalnız ≥ 3 garantili);
      // kenarlık destructive (metin dışı ≥ 3).
      return {
        background: "transparent",
        text: colors.destructiveSubtleForeground,
        borderColor: colors.destructive,
      };
    case "cta":
      return { background: colors.cta ?? colors.accent, text: colors.ctaForeground ?? colors.accentForeground };
    case "primary":
    default:
      return { background: colors.primary, text: colors.primaryForeground };
  }
}

export function Button({
  title,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  pill = false,
  numberOfLines = 1,
  tone,
  layout = "start",
  pressScale = false,
  minHeight,
  align = "center",
  pendingLabel,
  style,
  accessibilityLabel,
  "aria-label": ariaLabel,
  onPressIn,
  onPressOut,
  ...rest
}: ButtonProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const palette = variantColors(theme, variant, tone);
  const height = Math.max(SIZE_HEIGHT[size], minHeight ?? 0);
  const isDisabled = disabled === true || loading;
  const wraps = numberOfLines !== 1;
  const reducedMotion = useReducedMotion();
  const pressedScale = pressScale === false ? 1 : pressScale === true ? BUTTON_PRESS_SCALE : pressScale;
  const scaleOn = pressedScale !== 1 && !reducedMotion;
  const scale = React.useRef(new Animated.Value(1)).current;

  const animateScale = React.useCallback(
    (to: number) => {
      Animated.timing(scale, {
        toValue: to,
        duration: theme.motion.duration.fast,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start();
    },
    [scale, theme.motion.duration.fast],
  );

  const handlePressIn = React.useCallback<NonNullable<PressableProps["onPressIn"]>>(
    (event) => {
      if (scaleOn) animateScale(pressedScale);
      onPressIn?.(event);
    },
    [scaleOn, animateScale, pressedScale, onPressIn],
  );
  const handlePressOut = React.useCallback<NonNullable<PressableProps["onPressOut"]>>(
    (event) => {
      if (scaleOn) animateScale(1);
      onPressOut?.(event);
    },
    [scaleOn, animateScale, onPressOut],
  );

  // Hareketi azalt sonradan açılırsa ölçeği sıfırla.
  React.useEffect(() => {
    if (!scaleOn) scale.setValue(1);
  }, [scaleOn, scale]);

  const fontSize =
    size === "sm"
      ? (theme.fontSize["sm"] ?? 14)
      : (theme.fontSize["base"] ?? 16);

  return (
    <Pressable
      role="button"
      aria-label={consumerLabel(ariaLabel, accessibilityLabel, loading && pendingLabel ? pendingLabel : title)}
      {...ariaState({ disabled: isDisabled, busy: loading })}
      disabled={isDisabled}
      onPressIn={scaleOn || onPressIn !== undefined ? handlePressIn : undefined}
      onPressOut={scaleOn || onPressOut !== undefined ? handlePressOut : undefined}
      {...rest}
      style={[
        styles.target,
        minHeight !== undefined && minHeight > MIN_TOUCH_TARGET ? { minHeight } : null,
        layout === "auto" ? styles.layoutAuto : null,
        fullWidth ? styles.fullWidth : null,
        style,
      ]}
    >
      {({ pressed }) => {
        const face = (
        <View
          style={[
            styles.face,
            align === "start" ? styles.faceStart : null,
            {
              ...(wraps
                ? { minHeight: height, paddingVertical: size === "sm" ? theme.space.xs : theme.space.sm }
                : { height }),
              paddingHorizontal: size === "sm" ? theme.space.md : theme.space.lg,
              borderRadius: pill ? theme.radius.pill : theme.radius.md,
              backgroundColor: palette.background,
              columnGap: theme.space.sm,
            },
            palette.borderColor !== undefined
              ? {
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: palette.borderColor,
                }
              : null,
            isDisabled ? styles.disabled : null,
            pressed && !isDisabled ? styles.pressed : null,
          ]}
        >
          {loading ? (
            <>
              {/* Durum butonun aria-busy'sinden okunur; gösterge dekoratiftir. */}
              <View aria-hidden importantForAccessibility="no-hide-descendants">
                <ActivityIndicator size="small" color={palette.text} />
              </View>
              {pendingLabel !== undefined ? (
                <RNText
                  style={
                    wraps
                      ? { color: palette.text, fontSize, fontWeight: "600", flexShrink: 1, textAlign: align === "start" ? "auto" : "center" }
                      : { color: palette.text, fontSize, fontWeight: "600" }
                  }
                  numberOfLines={numberOfLines}
                >
                  {pendingLabel}
                </RNText>
              ) : null}
            </>
          ) : (
            <>
              {leftIcon !== undefined && leftIcon !== null ? (
                <View>{leftIcon}</View>
              ) : null}
              <RNText
                style={
                  wraps
                    ? { color: palette.text, fontSize, fontWeight: "600", flexShrink: 1, textAlign: align === "start" ? "auto" : "center" }
                    : { color: palette.text, fontSize, fontWeight: "600" }
                }
                numberOfLines={numberOfLines}
              >
                {title}
              </RNText>
              {rightIcon !== undefined && rightIcon !== null ? (
                <View>{rightIcon}</View>
              ) : null}
            </>
          )}
        </View>
        );
        return scaleOn ? (
          <Animated.View testID="ds-button-scale" style={{ transform: [{ scale }] }}>{face}</Animated.View>
        ) : (
          face
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Dokunma kutusu: görsel yüzeyi dikeyde ortalar, en az 44pt yükseklik.
  target: {
    alignSelf: "flex-start",
    justifyContent: "center",
    minHeight: MIN_TOUCH_TARGET,
  },
  face: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  // align="start": içerik başa (RTL'de sağa) yaslanır.
  faceStart: {
    justifyContent: "flex-start",
  },
  // layout="auto": üst kabın alignItems'ını izler (alignSelf yok).
  layoutAuto: {
    alignSelf: "auto",
  },
  fullWidth: {
    alignSelf: "stretch",
    width: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
});
