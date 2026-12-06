/**
 * QuantityStepper — − değer + adım denetimi (sepet adedi, kişi sayısı).
 * Sınırlarda ilgili buton devre dışı kalır. −/+ butonlarının dokunma kutusu
 * 44pt'dir (görsel boyut aynı; `bleed` ile hap yüksekliği değişmez).
 * Erişilebilirlik: native'de değer kapsayıcısı "adjustable" (slider) rolünde,
 * increment/decrement eylemleriyle çalışır. Web'de bu eylemler desteklenmediği
 * için (klavyeyle ayarlanamayan bir slider yanıltıcı olur) değer, adıyla
 * birlikte değişimi duyuran bir durum bölgesidir (role="status"); ayarlama
 * −/+ butonlarıyla yapılır.
 *
 * Faz 5f: kontrolsüz kullanım (`defaultValue`) ve basılı tutunca tekrar
 * (`repeatDelay` sonra her `repeatInterval` ms'de bir adım; sınırda durur).
 * Web'deki `QuantityStepper` ile aynı ad; genel amaçlı "Stepper" budur.
 */
import * as React from "react";
import {
  Platform,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "react-native";

import { DsText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { IconButton } from "./IconButton";
import { ariaValue } from "../internal/a11y";
import { useControllableState } from "../internal/useControllableState";

export interface QuantityStepperProps {
  /** Kontrollü değer. */
  value?: number;
  /** Kontrolsüz başlangıç değeri; varsayılan `min`. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: "sm" | "md";
  disabled?: boolean;
  /** Ekran okuyucu etiketi (ör. "Adet"). */
  accessibilityLabel?: string;
  /** Basılı tutunca tekrar; varsayılan true. */
  repeatOnLongPress?: boolean;
  /** Tekrarın başlaması için basılı tutma süresi (ms); varsayılan 400. */
  repeatDelay?: number;
  /** Tekrar aralığı (ms); varsayılan 100. */
  repeatInterval?: number;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function QuantityStepper({
  value: valueProp,
  defaultValue,
  onValueChange,
  min = 0,
  max = 99,
  step = 1,
  size = "md",
  disabled = false,
  accessibilityLabel: accessibilityLabelProp,
  repeatOnLongPress = true,
  repeatDelay = 400,
  repeatInterval = 100,
  style,
  testID,
}: QuantityStepperProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const accessibilityLabel = accessibilityLabelProp ?? m.quantity.label;
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const [value, setValue] = useControllableState<number>({
    value: valueProp,
    defaultValue: defaultValue ?? min,
    onValueChange,
  });
  const canDec = !disabled && value - step >= min;
  const canInc = !disabled && value + step <= max;
  const set = (v: number) => setValue(clamp(v));

  // Basılı tutunca tekrar: gecikme → aralıklı adım; sınırda, bırakınca ya da
  // unmount'ta durur. Tekrar olduysa bırakıştaki onPress yeni adım atmaz.
  const timers = React.useRef<{ delay?: ReturnType<typeof setTimeout>; repeat?: ReturnType<typeof setInterval>; repeated: boolean }>({ repeated: false });
  const stopRepeat = React.useCallback(() => {
    const t = timers.current;
    if (t.delay !== undefined) clearTimeout(t.delay);
    if (t.repeat !== undefined) clearInterval(t.repeat);
    t.delay = undefined;
    t.repeat = undefined;
  }, []);
  React.useEffect(() => stopRepeat, [stopRepeat]);
  const startRepeat = (dir: 1 | -1) => {
    timers.current.repeated = false;
    if (!repeatOnLongPress) return;
    stopRepeat();
    timers.current.delay = setTimeout(() => {
      timers.current.repeat = setInterval(() => {
        timers.current.repeated = true;
        setValue((prev) => {
          const next = prev + dir * step;
          if (next < min || next > max) {
            stopRepeat();
            return prev;
          }
          return next;
        });
      }, repeatInterval);
    }, repeatDelay);
  };
  const pressHandlers = (dir: 1 | -1) => ({
    onPressIn: () => startRepeat(dir),
    onPressOut: stopRepeat,
    onPress: () => {
      if (timers.current.repeated) {
        timers.current.repeated = false;
        return;
      }
      set(value + dir * step);
    },
  });

  const onAction = (e: AccessibilityActionEvent) => {
    if (e.nativeEvent.actionName === "increment" && canInc) set(value + step);
    if (e.nativeEvent.actionName === "decrement" && canDec) set(value - step);
  };

  const valueA11y: ViewProps =
    Platform.OS === "web"
      ? { role: "status", "aria-live": "polite", "aria-label": accessibilityLabel }
      : {
          accessible: true,
          role: "slider",
          "aria-label": accessibilityLabel,
          ...ariaValue({ min, max, now: value }),
          accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
          onAccessibilityAction: onAction,
        };

  const glyph = (ch: string) => ({ color }: { color: string }) => (
    <DsText allowFontScaling={false} style={{ color, fontSize: 20, lineHeight: 22, fontWeight: "500" }}>
      {ch}
    </DsText>
  );

  return (
    <View testID={testID}
      style={[
        styles.row,
        {
          borderRadius: theme.radius.pill,
          borderColor: theme.colors.input,
          backgroundColor: theme.colors.background,
          padding: 2,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <IconButton
        size={size === "sm" ? "sm" : "md"}
        bleed
        accessibilityLabel={m.quantity.decrement}
        disabled={!canDec}
        {...pressHandlers(-1)}
        icon={glyph("−")}
      />
      <View
        {...valueA11y}
        // Butonların taşan dokunma alanını yutmasın: dokunuşlar alttaki butona geçer.
        style={{ minWidth: size === "sm" ? 28 : 36, alignItems: "center", pointerEvents: "none" }}
      >
        <DsText style={{ color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "600", fontVariant: ["tabular-nums"] }}>
          {value}
        </DsText>
      </View>
      <IconButton
        size={size === "sm" ? "sm" : "md"}
        bleed
        accessibilityLabel={m.quantity.increment}
        disabled={!canInc}
        {...pressHandlers(1)}
        icon={glyph("+")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderWidth: StyleSheet.hairlineWidth,
  },
});
