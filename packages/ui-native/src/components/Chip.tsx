/**
 * Chip — seçilebilir hap (pill) filtre/etiket bileşeni.
 * Seçili değilken colors.muted zemin + colors.foreground metin; seçiliyken
 * colors.primary zemin + colors.primaryForeground metin. aria-pressed (web) / selected (native)
 * ile seçim durumu bildirilir. Dış Pressable dokunma kutusu en az
 * MIN_TOUCH_TARGET (44pt) yüksekliktedir; 32pt'lik hap yüzey içte ortalanır.
 * `style` dış kutuya uygulanır.
 *
 * 0.6: `role="checkbox"` (çoklu seçim filtresi) ya da `role="radio"` (tek seçim; kabı
 * `role="radiogroup"` yapın) ile seçim durumu `aria-checked` olarak bildirilir (varsayılan
 * `button` + basılı durum). Ad: `aria-label` → `accessibilityLabel` → `label`.
 */
import * as React from "react";
import {
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { DsText as RNText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { ariaState, consumerLabel, pressedState } from "../internal/a11y";

const CHIP_MIN_HEIGHT = 32;

export interface ChipProps extends Omit<PressableProps, "children" | "style"> {
  /** Chip metni. */
  label: string;
  /** Seçili durum. */
  selected?: boolean;
  /** Metnin solunda gösterilecek ikon. */
  icon?: React.ReactNode;
  /**
   * Erişilebilirlik rolü (0.6). Varsayılan: basılabilirse `button` (seçim `aria-pressed` /
   * selected). `checkbox` / `radio`: seçim `aria-checked` ile okunur (filtre grubu, tek seçim).
   */
  role?: "button" | "checkbox" | "radio";
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  selected = false,
  icon,
  onPress,
  role,
  style,
  accessibilityLabel,
  "aria-label": ariaLabel,
  ...rest
}: ChipProps): React.JSX.Element {
  const { theme } = useNativeTheme();

  const backgroundColor = selected ? theme.colors.primary : theme.colors.muted;
  const textColor = selected
    ? theme.colors.primaryForeground
    : theme.colors.foreground;
  const interactive = onPress !== undefined && onPress !== null;
  const checkable = role === "checkbox" || role === "radio";
  // Tüketici çipi genişlettiyse (eşit genişlikli satırlar) hap önceki gibi kutuyu doldurur.
  const flat = (StyleSheet.flatten(style) ?? {}) as ViewStyle;
  const widened =
    flat.width !== undefined ||
    flat.flex !== undefined ||
    flat.flexGrow !== undefined ||
    flat.minWidth !== undefined ||
    flat.alignSelf === "stretch" ||
    flat.alignItems !== undefined;

  return (
    <Pressable
      role={role ?? (interactive ? "button" : undefined)}
      aria-label={consumerLabel(ariaLabel, accessibilityLabel, label)}
      {...ariaState({ disabled: rest.disabled === true, checked: checkable ? selected : undefined })}
      {...(checkable ? null : pressedState(interactive ? selected : undefined))}
      onPress={onPress}
      disabled={!interactive}
      {...rest}
      style={[
        styles.target,
        interactive ? styles.touch : null,
        interactive && !widened ? styles.touchCenter : null,
        style,
      ]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.base,
            {
              backgroundColor,
              borderRadius: theme.radius.pill,
              paddingHorizontal: theme.space.md,
              columnGap: theme.space.xs,
            },
            pressed ? styles.pressed : null,
          ]}
        >
          {icon !== undefined && icon !== null ? <View>{icon}</View> : null}
          <RNText
            style={{
              color: textColor,
              fontSize: theme.fontSize["sm"] ?? 14,
              fontWeight: "500",
            }}
            numberOfLines={1}
          >
            {label}
          </RNText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: {
    alignSelf: "flex-start",
    justifyContent: "center",
  },
  // Dokunma kutusu ≥ 44×44 (0.6: genişlik de — tek harfli "S"/"M" çipleri 31–35 pt kalıyordu);
  // hap yüzey ortalanır, görsel boyutu değişmez.
  touch: { minHeight: MIN_TOUCH_TARGET, minWidth: MIN_TOUCH_TARGET },
  // Kısa çipte hap içerik genişliğinde kalsın diye ortalanır — tüketici çipi genişletmediyse.
  touchCenter: { alignItems: "center" },
  base: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: CHIP_MIN_HEIGHT,
  },
  pressed: {
    opacity: 0.85,
  },
});
