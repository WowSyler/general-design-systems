/**
 * ImageViewer — yakınlaştırılabilir görsel (Faz 5b, RN). Ek bağımlılık yok:
 * PanResponder + Animated.
 *
 * - İki parmak sıkıştırma yakınlaştırır; çift dokunma 1× ↔ `doubleTapZoom`.
 * - Yakınken tek parmak kaydırır (kenarlar sınırlı). Yakın DEĞİLKEN tek parmak
 *   hareketi sahiplenilmez: üst ScrollView / FlatList kaydırması bozulmaz.
 * - `zoom` + `defaultZoom` + `onZoomChange`; ekran okuyucu için "adjustable"
 *   (artır / azalt eylemleri) ve isteğe bağlı +/−/sıfırla düğmeleri.
 */
import * as React from "react";
import {
  AccessibilityInfo,
  Animated,
  PanResponder,
  Platform,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { withAlpha } from "../internal/color";
import { DsText } from "../internal/DsText";
import { MediaIcon } from "../internal/MediaIcon";
import { USE_NATIVE_DRIVER, useReducedMotion } from "../internal/useReducedMotion";
import { useNativeTheme } from "../theme/ThemeProvider";
import { IconButton } from "./IconButton";
import { Image } from "./Image";

export interface ImageViewerProps {
  source?: ImageSourcePropType | null;
  alt: string;
  zoom?: number;
  defaultZoom?: number;
  onZoomChange?: (zoom: number) => void;
  /** Varsayılan 1. */
  minZoom?: number;
  /** Varsayılan 4. */
  maxZoom?: number;
  /** Düğme / erişilebilirlik adımı. Varsayılan 0.5. */
  step?: number;
  /** Çift dokunmada gidilecek düzey. Varsayılan 2. */
  doubleTapZoom?: number;
  /** +/−/sıfırla düğmeleri. Varsayılan true. */
  controls?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const round2 = (v: number) => Math.round(v * 100) / 100;

function touchDistance(e: GestureResponderEvent): number {
  const [a, b] = e.nativeEvent.touches;
  if (!a || !b) return 0;
  return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
}

export function ImageViewer({
  source,
  alt,
  zoom: zoomProp,
  defaultZoom = 1,
  onZoomChange,
  minZoom = 1,
  maxZoom = 4,
  step = 0.5,
  doubleTapZoom = 2,
  controls = true,
  style,
  testID,
}: ImageViewerProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const reducedMotion = useReducedMotion();

  const [inner, setInner] = React.useState(defaultZoom);
  const controlled = zoomProp !== undefined;
  const zoom = clamp(controlled ? zoomProp : inner, minZoom, maxZoom);

  const scale = React.useRef(new Animated.Value(zoom)).current;
  const tx = React.useRef(new Animated.Value(0)).current;
  const ty = React.useRef(new Animated.Value(0)).current;
  const live = React.useRef({ scale: zoom, x: 0, y: 0 });
  const size = React.useRef({ width: 0, height: 0 });
  const zoomRef = React.useRef(zoom);
  zoomRef.current = zoom;

  const onChangeRef = React.useRef(onZoomChange);
  onChangeRef.current = onZoomChange;
  const setZoom = React.useCallback(
    (next: number) => {
      const z = round2(clamp(next, minZoom, maxZoom));
      if (z === zoomRef.current) return;
      if (!controlled) setInner(z);
      onChangeRef.current?.(z);
    },
    [controlled, maxZoom, minZoom],
  );

  const bound = (z: number) => ({
    x: ((z - 1) * size.current.width) / 2,
    y: ((z - 1) * size.current.height) / 2,
  });

  const animate = React.useCallback(
    (z: number, x: number, y: number) => {
      live.current = { scale: z, x, y };
      if (reducedMotion) {
        scale.setValue(z);
        tx.setValue(x);
        ty.setValue(y);
        return;
      }
      const cfg = { useNativeDriver: USE_NATIVE_DRIVER, bounciness: 0, speed: 20 };
      Animated.parallel([
        Animated.spring(scale, { toValue: z, ...cfg }),
        Animated.spring(tx, { toValue: x, ...cfg }),
        Animated.spring(ty, { toValue: y, ...cfg }),
      ]).start();
    },
    [reducedMotion, scale, tx, ty],
  );

  // Düzey değişince (dışarıdan da) ölçek + kaydırma sınırına otur.
  React.useEffect(() => {
    const b = bound(zoom);
    const x = zoom <= minZoom ? 0 : clamp(live.current.x, -b.x, b.x);
    const y = zoom <= minZoom ? 0 : clamp(live.current.y, -b.y, b.y);
    animate(zoom, x, y);
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility?.(m.imageViewer.zoomLevel(Math.round(zoom * 100)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, minZoom, animate]);

  const gesture = React.useRef({ startDist: 0, startScale: 1, startX: 0, startY: 0, lastTap: 0, moved: false });

  const responder = React.useMemo(
    () =>
      PanResponder.create({
        // Dokunuşu (çift dokunma için) al; hareket yalnız sıkıştırma ya da yakınken.
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (e) => e.nativeEvent.touches.length >= 2 || zoomRef.current > minZoom,
        onPanResponderTerminationRequest: () => zoomRef.current <= minZoom,
        onPanResponderGrant: (e) => {
          const g = gesture.current;
          g.startDist = touchDistance(e);
          g.startScale = live.current.scale;
          g.startX = live.current.x;
          g.startY = live.current.y;
          g.moved = false;
        },
        onPanResponderMove: (e, gs) => {
          const g = gesture.current;
          if (Math.abs(gs.dx) > 6 || Math.abs(gs.dy) > 6) g.moved = true;
          if (e.nativeEvent.touches.length >= 2) {
            g.moved = true;
            const d = touchDistance(e);
            if (g.startDist === 0) {
              g.startDist = d;
              g.startScale = live.current.scale;
              return;
            }
            const z = clamp((g.startScale * d) / g.startDist, minZoom, maxZoom);
            live.current.scale = z;
            scale.setValue(z);
            return;
          }
          if (live.current.scale <= minZoom) return;
          const b = bound(live.current.scale);
          const x = clamp(g.startX + gs.dx, -b.x, b.x);
          const y = clamp(g.startY + gs.dy, -b.y, b.y);
          live.current.x = x;
          live.current.y = y;
          tx.setValue(x);
          ty.setValue(y);
        },
        onPanResponderRelease: () => {
          const g = gesture.current;
          if (!g.moved) {
            const now = Date.now();
            if (now - g.lastTap < 300) {
              g.lastTap = 0;
              setZoom(zoomRef.current > minZoom ? minZoom : doubleTapZoom);
              return;
            }
            g.lastTap = now;
            return;
          }
          const z = round2(live.current.scale);
          if (z !== zoomRef.current) setZoom(z);
          else animate(z, live.current.x, live.current.y);
        },
        onPanResponderTerminate: () => animate(zoomRef.current, live.current.x, live.current.y),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [minZoom, maxZoom, doubleTapZoom, setZoom, animate],
  );

  const onLayout = (e: LayoutChangeEvent) => {
    size.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height };
  };

  const onA11yAction = (e: AccessibilityActionEvent) => {
    if (e.nativeEvent.actionName === "increment") setZoom(zoomRef.current + step);
    else if (e.nativeEvent.actionName === "decrement") setZoom(zoomRef.current - step);
  };

  const percent = Math.round(zoom * 100);
  const label = alt ? `${m.imageViewer.label}: ${alt}` : m.imageViewer.label;

  return (
    <View testID={testID} style={[styles.root, { backgroundColor: theme.colors.muted, borderRadius: theme.radius.lg }, style]}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label={label}
        accessibilityHint={m.imageViewer.hint}
        aria-valuemin={Math.round(minZoom * 100)}
        aria-valuemax={Math.round(maxZoom * 100)}
        aria-valuenow={percent}
        aria-valuetext={m.imageViewer.zoomLevel(percent)}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={onA11yAction}
        onLayout={onLayout}
        style={styles.viewport}
        {...responder.panHandlers}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ translateX: tx }, { translateY: ty }, { scale }] },
          ]}
        >
          <Image source={source} alt="" fit="contain" radius="none" placeholderColor="transparent" style={StyleSheet.absoluteFill} />
        </Animated.View>
      </View>

      {/* Canlı bölge (Android / web); iOS'ta açık duyuru */}
      <DsText
        role="status"
        aria-live="polite"
        accessibilityLiveRegion="polite"
        style={styles.srOnly}
      >
        {m.imageViewer.zoomLevel(percent)}
      </DsText>

      {controls ? (
        <View
          role="group"
          aria-label={m.imageViewer.label}
          style={[styles.controls, { backgroundColor: withAlpha(theme.colors.background, 0.92), borderColor: theme.colors.border }]}
        >
          <IconButton
            accessibilityLabel={m.imageViewer.zoomOut}
            size="sm"
            disabled={zoom <= minZoom}
            onPress={() => setZoom(zoom - step)}
            icon={({ color, size: s }) => <MediaIcon name="minus" glyph="−" color={color} size={s} />}
          />
          <DsText aria-hidden style={{ color: theme.colors.foreground, fontSize: 12, fontWeight: "600", minWidth: 40, textAlign: "center" }}>
            {percent}%
          </DsText>
          <IconButton
            accessibilityLabel={m.imageViewer.zoomIn}
            size="sm"
            disabled={zoom >= maxZoom}
            onPress={() => setZoom(zoom + step)}
            icon={({ color, size: s }) => <MediaIcon name="plus" glyph="+" color={color} size={s} />}
          />
          <IconButton
            accessibilityLabel={m.imageViewer.reset}
            size="sm"
            disabled={zoom <= minZoom}
            onPress={() => setZoom(minZoom)}
            icon={({ color, size: s }) => <MediaIcon name="rotate-ccw" glyph="↺" color={color} size={s} />}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { overflow: "hidden", width: "100%", aspectRatio: 1, position: "relative" },
  viewport: { flex: 1, overflow: "hidden" },
  srOnly: { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 },
  controls: {
    position: "absolute",
    right: 12,
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 4,
  },
});
