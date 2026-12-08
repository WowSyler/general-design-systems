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
 *
 * 0.7 (Dolap):
 *  - `trailing` — çipin sonunda ayrı bir öğe (ör. kendi `aria-label`'ı ve ≥ 44 pt kutusu olan ×
 *    kaldırma düğmesi). Verilince öğe çipin basılabilir alanının İÇİNE değil yanına çizilir (iç içe
 *    basılabilir öğe VoiceOver'da ulaşılamaz olurdu): dış satır `style`'ı alır, hap zemini arkada
 *    mutlak konumlu bir katmandır, ana Pressable (ikon + metin) rolünü ve `onPress`'i korur.
 *    `trailing` verilmeyen çipin ağacı ve görünümü değişmez.
 *  - `size="sm"` — 12 pt metin, daha alçak hap (28 pt); dokunma kutusu yine ≥ 44 pt. Varsayılan `md`.
 *  - `disabled` iken hap yüzeyi `opacity.disabled` ile soluklaşır (önceden etkin gibi görünüyordu).
 *  - `announceSelected` (`role="radio"`): seçim `aria-checked`'in yanında native'de
 *    accessibilityState.selected olarak da bildirilir ("seçili"). Web'de radio rolünde
 *    `aria-selected` geçersiz olduğundan eklenmez.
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
import { ariaState, consumerLabel, pressedState, selectedState } from "../internal/a11y";

const CHIP_MIN_HEIGHT = 32;
const CHIP_MIN_HEIGHT_SM = 28;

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
  /**
   * Çipin sonundaki ayrı öğe (0.7), ör. kendi adı ve ≥ 44 pt dokunma kutusu olan × kaldırma
   * düğmesi. Ana basılabilir alanın dışında (yanında) çizilir; kendi rolü/adı korunur.
   */
  trailing?: React.ReactNode;
  /** Boyut (0.7): `sm` 12 pt metin, 28 pt hap; `md` (varsayılan) 14 pt metin, 32 pt hap. Dokunma kutusu ikisinde de ≥ 44 pt. */
  size?: "sm" | "md";
  /**
   * `role="radio"` ile seçimi `aria-checked`'in yanında native'de `selected` olarak da bildir (0.7;
   * bazı ekran okuyucu ayarlarında "seçili" duyurusu için). Varsayılan false.
   */
  announceSelected?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  selected = false,
  icon,
  onPress,
  role,
  trailing,
  size = "md",
  announceSelected = false,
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

  const isDisabled = rest.disabled === true;
  const sm = size === "sm";
  const surfaceStyle: StyleProp<ViewStyle> = [
    styles.base,
    {
      backgroundColor,
      borderRadius: theme.radius.pill,
      paddingHorizontal: sm ? theme.space.sm : theme.space.md,
      columnGap: theme.space.xs,
    },
    sm ? styles.baseSm : null,
  ];
  const labelNode = (
    <RNText
      style={{
        color: textColor,
        fontSize: sm ? (theme.fontSize["xs"] ?? 12) : (theme.fontSize["sm"] ?? 14),
        fontWeight: "500",
      }}
      numberOfLines={1}
    >
      {label}
    </RNText>
  );
  const iconNode = icon !== undefined && icon !== null ? <View>{icon}</View> : null;
  const a11yProps = {
    role: role ?? (interactive ? "button" : undefined),
    "aria-label": consumerLabel(ariaLabel, accessibilityLabel, label),
    ...ariaState({ disabled: isDisabled, checked: checkable ? selected : undefined }),
    ...(checkable ? null : pressedState(interactive ? selected : undefined)),
    ...(role === "radio" && announceSelected ? selectedState(selected) : null),
  } as const;

  const hasTrailing = trailing !== undefined && trailing !== null && trailing !== false;
  if (hasTrailing) {
    // 0.7: ayrı (basılabilir) son öğe — ana Pressable'ın içine değil yanına; hap zemini arkada katman.
    return (
      <View
        style={[styles.target, styles.row, styles.touchRow, isDisabled ? { opacity: theme.opacity.disabled } : null, style]}
      >
        <View style={styles.surfaceLayer}>
          <View
            style={{
              minHeight: sm ? CHIP_MIN_HEIGHT_SM : CHIP_MIN_HEIGHT,
              backgroundColor,
              borderRadius: theme.radius.pill,
            }}
          />
        </View>
        <Pressable
          {...a11yProps}
          onPress={onPress}
          disabled={!interactive}
          {...rest}
          style={[
            styles.row,
            styles.mainTouch,
            interactive ? styles.mainTouchWidth : null,
            {
              paddingStart: sm ? theme.space.sm : theme.space.md,
              paddingEnd: theme.space.xs,
              columnGap: theme.space.xs,
            },
          ]}
        >
          {({ pressed }) => (
            <View style={[styles.row, { columnGap: theme.space.xs }, pressed ? styles.pressed : null]}>
              {iconNode}
              {labelNode}
            </View>
          )}
        </Pressable>
        <View style={styles.row}>{trailing}</View>
      </View>
    );
  }

  return (
    <Pressable
      {...a11yProps}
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
            surfaceStyle,
            pressed ? styles.pressed : null,
            isDisabled ? { opacity: theme.opacity.disabled } : null,
          ]}
        >
          {iconNode}
          {labelNode}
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
  baseSm: { minHeight: CHIP_MIN_HEIGHT_SM },
  pressed: {
    opacity: 0.85,
  },
  // 0.7 trailing düzeni
  row: { flexDirection: "row", alignItems: "center" },
  touchRow: { minHeight: MIN_TOUCH_TARGET },
  surfaceLayer: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, justifyContent: "center", pointerEvents: "none" },
  mainTouch: { minHeight: MIN_TOUCH_TARGET, justifyContent: "center" },
  mainTouchWidth: { minWidth: MIN_TOUCH_TARGET },
});
