/**
 * ChartTooltip — grafik seçimi için ipucu balonu. Bir noktanın (x, y)
 * üstünde ortalanır ve kap genişliği içinde kalacak şekilde kenarlara
 * sıkıştırılır. Popover renkleri, elevation 3 ve zIndex.tooltip tokenları.
 * Dokunmayı engellemez (pointerEvents none); içerik "polite" duyurulur.
 * Grafikler bunu kendisi çizer; özel grafiklerde de kullanılabilir.
 */
import * as React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { DsText } from "../internal/DsText";
import { shadowStyle } from "../internal/shadow";
import { useNativeTheme } from "../theme/ThemeProvider";

export interface ChartTooltipProps {
  /** Değer metni (biçimlendirilmiş). */
  value: string;
  /** Üst satır etiketi (ör. ay, kategori). */
  label?: string;
  /** Seri rengi (küçük işaret). */
  color?: string;
  /** Çapa noktası (kaba göre px). */
  x: number;
  y: number;
  /** Kap genişliği; verilirse balon taşmaz. */
  containerWidth?: number;
  /** "top" (varsayılan): noktanın üstünde; "bottom": altında. */
  placement?: "top" | "bottom";
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

const GAP = 8;

export function ChartTooltip({
  value,
  label,
  color,
  x,
  y,
  containerWidth,
  placement = "top",
  style,
  testID,
}: ChartTooltipProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  let left = x - size.w / 2;
  if (containerWidth !== undefined && containerWidth > 0) {
    left = Math.max(0, Math.min(containerWidth - size.w, left));
  }
  const top = placement === "top" ? y - size.h - GAP : y + GAP;
  const e = theme.elevation["3"].native;

  return (
    <View testID={testID}
      aria-live="polite"
      onLayout={(ev) => {
        const { width, height } = ev.nativeEvent.layout;
        if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
      }}
      style={[
        styles.bubble,
        {
          left,
          top,
          // Ölçülmeden önce görünmez (ilk karede sıçrama olmasın).
          opacity: size.w > 0 ? 1 : 0,
          zIndex: theme.zIndex.tooltip,
          backgroundColor: theme.colors.popover,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.space.sm,
          paddingVertical: theme.space.xs,
          columnGap: theme.space.xs,
        },
        shadowStyle({ color: theme.colors.shadowColor, ...e }),
        style,
      ]}
    >
      {color !== undefined ? <View style={[styles.swatch, { backgroundColor: color }]} /> : null}
      <View>
        {label !== undefined ? (
          <DsText numberOfLines={1} style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12, lineHeight: 16 }}>
            {label}
          </DsText>
        ) : null}
        <DsText
          numberOfLines={1}
          style={{ color: theme.colors.popoverForeground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "700", lineHeight: 18, fontVariant: ["tabular-nums"] }}
        >
          {value}
        </DsText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: "absolute",
    pointerEvents: "none",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  swatch: { width: 8, height: 8, borderRadius: 2 },
});
