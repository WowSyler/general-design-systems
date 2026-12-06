/**
 * CompareSlider (native) — önce/sonra karşılaştırması (ör. NovaDermIQ cilt
 * ilerlemesi). Web `CompareSlider` ile aynı ad ve katman API'si (`before`,
 * `after`, `beforeLabel`, `afterLabel`); konum sözleşmeye uygun
 * `value` / `defaultValue` / `onValueChange` üçlüsüyle 0–1 aralığında verilir
 * (önce katmanının görünen oranı; varsayılan 0.5).
 *
 * - Katmanlar: `before` / `after` düğümleri ya da `beforeSource` / `afterSource`
 *   görsel kaynakları (yer tutuculu `Image`). Önce katmanı başlangıç (start)
 *   tarafındadır — RTL'de sağda.
 * - Ayırıcı yüzeyin herhangi bir yerinden yatay sürüklenir (PanResponder;
 *   yalnız yatay hareket yakalanır, dikey kaydırma üst ScrollView'da kalır).
 * - Erişilebilirlik: yüzey `role="slider"` (native'de adjustable) + increment /
 *   decrement eylemleri (`step`, varsayılan 0.1), değer metni sözlükten;
 *   react-native-web'de ok tuşları (RTL'de ters) ve Home/End.
 */
import * as React from "react";
import {
  PanResponder,
  Platform,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { ariaState, ariaValue } from "../internal/a11y";
import { DsText } from "../internal/DsText";
import { Chevron } from "../internal/Glyphs";
import { shadowStyle } from "../internal/shadow";
import { useControllableState } from "../internal/useControllableState";
import { useIsRTL, useNativeTheme } from "../theme/ThemeProvider";
import { Image } from "./Image";

export interface CompareSliderProps {
  /** Başlangıç tarafında (kırpılan katman) gösterilen içerik. */
  before?: React.ReactNode;
  /** Zemin katmanı (bitiş tarafında görünen) içerik. */
  after?: React.ReactNode;
  /** `before` yerine görsel kaynağı. */
  beforeSource?: ImageSourcePropType;
  /** `after` yerine görsel kaynağı. */
  afterSource?: ImageSourcePropType;
  /** Önce katmanının görünen oranı (0–1). */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Sürükleme bırakılınca son değer. */
  onSlidingComplete?: (value: number) => void;
  /** Erişilebilirlik eylemi adımı. Varsayılan 0.1. */
  step?: number;
  beforeLabel?: string;
  afterLabel?: string;
  /** Köşe rozetleri. Varsayılan true. */
  showLabels?: boolean;
  /** Genişlik / yükseklik. Varsayılan 1. */
  aspectRatio?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const HANDLE = 32;

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

export function CompareSlider({
  before,
  after,
  beforeSource,
  afterSource,
  value: valueProp,
  defaultValue = 0.5,
  onValueChange,
  onSlidingComplete,
  step = 0.1,
  beforeLabel,
  afterLabel,
  showLabels = true,
  aspectRatio = 1,
  disabled = false,
  accessibilityLabel,
  style,
  testID,
}: CompareSliderProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const isRTL = useIsRTL();
  const [raw, setValue] = useControllableState({
    value: valueProp === undefined ? undefined : clamp01(valueProp),
    defaultValue: clamp01(defaultValue),
    onValueChange,
  });
  const value = clamp01(raw);
  const [width, setWidth] = React.useState(0);
  const startValue = React.useRef(value);
  const latest = React.useRef({ value, width, isRTL, disabled, setValue, onSlidingComplete });
  latest.current = { value, width, isRTL, disabled, setValue, onSlidingComplete };

  const beforeText = beforeLabel ?? m.compareSlider.before;
  const afterText = afterLabel ?? m.compareSlider.after;

  const responder = React.useMemo(() => {
    const at = (dx: number): number => {
      const s = latest.current;
      if (s.width <= 0) return s.value;
      const delta = (s.isRTL ? -dx : dx) / s.width;
      return clamp01(startValue.current + delta);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_e, g) =>
        !latest.current.disabled && Math.abs(g.dx) > 4 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        startValue.current = latest.current.value;
      },
      onPanResponderMove: (_e, g) => latest.current.setValue(at(g.dx)),
      onPanResponderRelease: (_e, g) => latest.current.onSlidingComplete?.(at(g.dx)),
      onPanResponderTerminate: (_e, g) => latest.current.onSlidingComplete?.(at(g.dx)),
    });
  }, []);

  const commit = (next: number) => {
    const v = clamp01(Number(next.toFixed(4)));
    setValue(v);
    onSlidingComplete?.(v);
  };

  const onAction = (e: AccessibilityActionEvent) => {
    if (disabled) return;
    const name = e.nativeEvent.actionName;
    const delta = name === "increment" ? step : name === "decrement" ? -step : 0;
    if (delta !== 0) commit(value + delta);
  };

  // react-native-web: ok tuşları (RTL'de yön ters), Home/End (native'de prop yok sayılır).
  const webKeyboard =
    Platform.OS === "web"
      ? {
          focusable: !disabled,
          onKeyDown: (e: { key?: string; preventDefault?: () => void; nativeEvent?: { key?: string } }) => {
            if (disabled) return;
            const key = e.key ?? e.nativeEvent?.key;
            const forward = isRTL ? "ArrowLeft" : "ArrowRight";
            const back = isRTL ? "ArrowRight" : "ArrowLeft";
            let next: number | null = null;
            if (key === forward || key === "ArrowUp") next = value + step;
            else if (key === back || key === "ArrowDown") next = value - step;
            else if (key === "Home") next = 0;
            else if (key === "End") next = 1;
            if (next === null) return;
            e.preventDefault?.();
            commit(next);
          },
        }
      : {};

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const percent = Math.round(value * 100);
  const offset = value * width;
  const handleShadow = shadowStyle({ color: theme.colors.shadowColor, ...theme.elevation["3"].native });
  const badge = {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.space.sm + 2,
    paddingVertical: theme.space.xs,
    top: theme.space.md,
  };
  const badgeText = { color: theme.colors.foreground, fontSize: theme.fontSize["xs"] ?? 12, fontWeight: "500" as const };

  const beforeLayer =
    before ?? (beforeSource !== undefined ? <Image source={beforeSource} alt="" radius="none" style={StyleSheet.absoluteFill} /> : null);
  const afterLayer =
    after ?? (afterSource !== undefined ? <Image source={afterSource} alt="" radius="none" style={StyleSheet.absoluteFill} /> : null);

  return (
    <View
      testID={testID}
      accessible
      role="slider"
      aria-label={accessibilityLabel ?? m.compareSlider.label(beforeText, afterText)}
      {...ariaValue({ min: 0, max: 100, now: percent, text: m.compareSlider.value(percent, beforeText) })}
      {...ariaState({ disabled })}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={onAction}
      onLayout={onLayout}
      {...webKeyboard}
      {...responder.panHandlers}
      style={[
        styles.root,
        {
          aspectRatio,
          borderRadius: theme.radius.lg,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.muted,
          opacity: disabled ? theme.opacity.disabled : 1,
        },
        style,
      ]}
    >
      {/* Zemin katmanı: sonra */}
      <View style={[StyleSheet.absoluteFill, styles.noPointer]}>{afterLayer}</View>
      {/* Kırpılan katman: önce (başlangıç tarafına sabit, sabit genişlikte içerik) */}
      <View style={[styles.clip, styles.noPointer, { width: offset }]}>
        <View style={[styles.layer, { width }]}>{beforeLayer}</View>
      </View>
      {/* Ayırıcı + tutamak */}
      <View
        style={[styles.divider, styles.noPointer, { start: offset - 1, backgroundColor: theme.colors.background }]}
      />
      <View
        style={[
          styles.handle,
          styles.noPointer,
          { start: offset - HANDLE / 2, backgroundColor: theme.colors.background },
          handleShadow,
        ]}
      >
        <Chevron direction="back" color={theme.colors.mutedForeground} size={14} />
        <Chevron direction="forward" color={theme.colors.mutedForeground} size={14} />
      </View>
      {showLabels ? (
        <>
          <View style={[styles.badge, styles.noPointer, badge, { start: theme.space.md }]}>
            <DsText numberOfLines={1} style={badgeText}>
              {beforeText}
            </DsText>
          </View>
          <View style={[styles.badge, styles.noPointer, badge, { end: theme.space.md }]}>
            <DsText numberOfLines={1} style={badgeText}>
              {afterText}
            </DsText>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: "100%", overflow: "hidden", borderWidth: StyleSheet.hairlineWidth, position: "relative" },
  noPointer: { pointerEvents: "none" },
  clip: { position: "absolute", top: 0, bottom: 0, start: 0, overflow: "hidden" },
  layer: { position: "absolute", top: 0, bottom: 0, start: 0 },
  divider: { position: "absolute", top: 0, bottom: 0, width: 2 },
  handle: {
    position: "absolute",
    top: "50%",
    marginTop: -HANDLE / 2,
    width: HANDLE,
    height: HANDLE,
    borderRadius: HANDLE / 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: { position: "absolute", maxWidth: "45%" },
});
