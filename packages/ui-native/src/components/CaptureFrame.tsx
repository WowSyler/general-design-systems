/**
 * CaptureFrame — kamera önizlemesi üstüne binen çekim katmanı (Faz 5b, RN).
 *
 * DS kameraya (expo-camera vb.) bağımlı DEĞİLDİR: uygulama `CameraView`'ı
 * `children` olarak verir; bu bileşen üstüne hizalama kılavuzu, yönlendirme
 * metni, kalite uyarıları, isteğe bağlı tarama ışını ve kontrol çubuğu çizer.
 *
 * - `variant`: "face" (oval) · "document" (4 köşe; `documentAspect` A4 / fiş /
 *   kart ya da sayı) · "product" (yuvarlatılmış kare).
 * - `status`: idle · aligning · ready · capturing · error. Yönlendirme + uyarılar
 *   tek bir canlı bölgeden (`role="status"`, Android live region) duyurulur;
 *   iOS için ayrıca `AccessibilityInfo.announceForAccessibility`.
 * - Tarama ışını Animated ile; "hareketi azalt" açıkken çizilmez.
 * - Kontroller: deklanşör, flaş, kamera çevir, galeri (ikonlar IconProvider'dan;
 *   yoksa metin glifi).
 *
 * Kılavuz dışı karartma ve oval, react-native-svg olmadan View'larla çizilir.
 */
import * as React from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { ariaState } from "../internal/a11y";
import { SCRIM, withAlpha } from "../internal/color";
import { DsText } from "../internal/DsText";
import { MediaIcon } from "../internal/MediaIcon";
import { USE_NATIVE_DRIVER, useReducedMotion } from "../internal/useReducedMotion";
import { useNativeTheme } from "../theme/ThemeProvider";
import { IconButton } from "./IconButton";

export type CaptureFrameVariant = "face" | "document" | "product";
export type CaptureFrameStatus = "idle" | "aligning" | "ready" | "capturing" | "error";
export type CaptureFrameDocumentAspect = "a4" | "receipt" | "card";
export type CaptureFrameFlashMode = "off" | "on" | "auto";
export type CaptureFrameWarning =
  | "tooDark"
  | "tooBright"
  | "blurry"
  | "glare"
  | "tooFar"
  | "tooClose"
  | "notCentered";

/** Belge ön ayarlarının oranı (genişlik / yükseklik). */
export const captureDocumentAspects: Record<CaptureFrameDocumentAspect, number> = {
  /** ISO 216 A4: 210 × 297 mm. */
  a4: 210 / 297,
  /** Termal fiş: standart yok; 80 mm genişlikte tipik uzun fiş. */
  receipt: 80 / 200,
  /** ISO/IEC 7810 ID-1 kart: 85.6 × 53.98 mm. */
  card: 85.6 / 53.98,
};

export interface CaptureFrameProps {
  /** Kamera önizlemesi (ör. expo-camera `CameraView`). */
  children?: React.ReactNode;
  variant?: CaptureFrameVariant;
  status?: CaptureFrameStatus;
  documentAspect?: CaptureFrameDocumentAspect | number;
  /** Varsayılan yönlendirme metnini ezer. */
  guidance?: string;
  warnings?: ReadonlyArray<CaptureFrameWarning | (string & {})>;
  /** Tarama ışını; verilmezse yalnızca "capturing" iken. */
  scanBeam?: boolean;
  /** Kılavuz dışını karart. Varsayılan true. */
  dim?: boolean;
  /**
   * Kontrol çubuğu: verilmezse `onCapture` varsa çizilir; false gizler;
   * düğüm verilirse onun yerine kullanılır.
   */
  controls?: React.ReactNode | boolean;
  onCapture?: () => void;
  onFlipCamera?: () => void;
  onOpenGallery?: () => void;
  galleryThumbnail?: React.ReactNode;
  flash?: CaptureFrameFlashMode;
  onFlashToggle?: () => void;
  /** Deklanşör yalnızca "ready" iken etkin. */
  requireReady?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Önizleme alanının stili (varsayılan oran 3:4). */
  previewStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

interface Size {
  width: number;
  height: number;
}

function guideBox(
  variant: CaptureFrameVariant,
  documentAspect: CaptureFrameDocumentAspect | number,
  area: Size,
): { width: number; height: number; radius: number; ratio: number } {
  const spec =
    variant === "face"
      ? { ratio: 3 / 4, maxW: 0.62, maxH: 0.66, radius: 0 }
      : variant === "product"
        ? { ratio: 1, maxW: 0.74, maxH: 0.7, radius: 24 }
        : {
            ratio: typeof documentAspect === "number" ? documentAspect : captureDocumentAspects[documentAspect],
            maxW: 0.86,
            maxH: 0.76,
            radius: 8,
          };
  const width = Math.min(area.width * spec.maxW, area.height * spec.maxH * spec.ratio);
  return { width, height: width / spec.ratio, radius: spec.radius, ratio: spec.ratio };
}

export function CaptureFrame({
  children,
  variant = "face",
  status = "idle",
  documentAspect = "a4",
  guidance,
  warnings,
  scanBeam,
  dim = true,
  controls,
  onCapture,
  onFlipCamera,
  onOpenGallery,
  galleryThumbnail,
  flash,
  onFlashToggle,
  requireReady = false,
  disabled = false,
  style,
  previewStyle,
  testID,
}: CaptureFrameProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const t = m.captureFrame;
  const reducedMotion = useReducedMotion();
  const [area, setArea] = React.useState<Size>({ width: 0, height: 0 });

  // Önizleme üstünde açık renk: iki modda da açık kalan token.
  const light = theme.mode === "dark" ? theme.colors.foreground : theme.colors.background;
  const guideColor: Record<CaptureFrameStatus, string> = {
    idle: withAlpha(light, 0.85),
    aligning: theme.colors.warning,
    ready: theme.colors.success,
    capturing: theme.colors.primary,
    error: theme.colors.destructive,
  };
  const color = guideColor[status];

  const guidanceText = guidance ?? t.guidance[variant][status];
  const warningTexts = (warnings ?? []).map((w) =>
    w in t.warnings ? t.warnings[w as CaptureFrameWarning] : w,
  );
  const announcement = [guidanceText, ...warningTexts].filter(Boolean).join(". ");

  // iOS canlı bölgeleri desteklemez → açık duyuru.
  React.useEffect(() => {
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility?.(announcement);
  }, [announcement]);

  const beam = (scanBeam ?? status === "capturing") && !reducedMotion;
  const progress = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (!beam) return undefined;
    progress.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(progress, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [beam, progress]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== area.width || height !== area.height) setArea({ width, height });
  };

  const box = guideBox(variant, documentAspect, area);
  const left = (area.width - box.width) / 2;
  const top = (area.height - box.height) / 2;
  const measured = area.width > 0 && area.height > 0;
  const B = Math.max(area.width, area.height) * 1.5;
  const oval = variant === "face";
  /** Oval: daire (w×w) dikeyde h/w ölçeklenir. */
  const ovalScale = box.height / Math.max(1, box.width);

  const showControls = controls === undefined ? Boolean(onCapture) : controls !== false;
  const customControls = controls !== undefined && typeof controls !== "boolean" ? controls : null;
  const shutterDisabled = disabled || status === "capturing" || (requireReady && status !== "ready");

  return (
    <View
      testID={testID}
      role="group"
      aria-label={`${t.label}: ${t.variants[variant]}`}
      style={[styles.root, { backgroundColor: theme.colors.muted, borderRadius: theme.radius.xl }, style]}
    >
      <View style={[styles.preview, previewStyle]} onLayout={onLayout}>
        <View style={StyleSheet.absoluteFill}>{children}</View>

        {measured ? (
          <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
            {dim ? (
              oval ? (
                <View
                  testID={testID ? `${testID}-scrim` : undefined}
                  style={{
                    position: "absolute",
                    left: left - B,
                    top: area.height / 2 - box.width / 2 - B,
                    width: box.width + 2 * B,
                    height: box.width + 2 * B,
                    borderRadius: box.width / 2 + B,
                    borderWidth: B,
                    borderColor: SCRIM,
                    transform: [{ scaleY: ovalScale }],
                  }}
                />
              ) : (
                <View
                  testID={testID ? `${testID}-scrim` : undefined}
                  style={{
                    position: "absolute",
                    left: left - B,
                    top: top - B,
                    width: box.width + 2 * B,
                    height: box.height + 2 * B,
                    borderRadius: box.radius + B,
                    borderWidth: B,
                    borderColor: SCRIM,
                  }}
                />
              )
            ) : null}

            {/* Çerçeve */}
            {oval ? (
              <View
                testID={testID ? `${testID}-guide` : undefined}
                style={{
                  position: "absolute",
                  left,
                  top: area.height / 2 - box.width / 2,
                  width: box.width,
                  height: box.width,
                  borderRadius: box.width / 2,
                  borderWidth: 2,
                  borderColor: color,
                  transform: [{ scaleY: ovalScale }],
                }}
              />
            ) : (
              <View
                testID={testID ? `${testID}-guide` : undefined}
                style={{
                  position: "absolute",
                  left,
                  top,
                  width: box.width,
                  height: box.height,
                  borderRadius: box.radius,
                  borderWidth: variant === "document" ? 1 : 2,
                  borderStyle: variant === "product" ? "dashed" : "solid",
                  borderColor: variant === "document" ? withAlpha(color, 0.5) : color,
                }}
              >
                {(["tl", "tr", "bl", "br"] as const).map((c) => (
                  <View
                    key={c}
                    style={[
                      styles.corner,
                      { borderColor: color },
                      c === "tl" && { left: -3, top: -3, borderLeftWidth: 4, borderTopWidth: 4, borderTopLeftRadius: 8 },
                      c === "tr" && { right: -3, top: -3, borderRightWidth: 4, borderTopWidth: 4, borderTopRightRadius: 8 },
                      c === "bl" && { left: -3, bottom: -3, borderLeftWidth: 4, borderBottomWidth: 4, borderBottomLeftRadius: 8 },
                      c === "br" && { right: -3, bottom: -3, borderRightWidth: 4, borderBottomWidth: 4, borderBottomRightRadius: 8 },
                    ]}
                  />
                ))}
              </View>
            )}

            {/* Tarama ışını */}
            {beam ? (
              <View
                testID={testID ? `${testID}-beam` : undefined}
                style={{
                  position: "absolute",
                  left,
                  top,
                  width: box.width,
                  height: box.height,
                  overflow: "hidden",
                  borderRadius: oval ? box.width / 2 : box.radius,
                }}
              >
                <Animated.View
                  style={{
                    height: 40,
                    justifyContent: "center",
                    backgroundColor: withAlpha(color, 0.18),
                    transform: [
                      { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, box.height - 40)] }) },
                    ],
                  }}
                >
                  <View style={{ height: 2, marginHorizontal: "6%", backgroundColor: color }} />
                </Animated.View>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Uyarılar */}
        {warningTexts.length > 0 ? (
          <View style={styles.warnings} aria-hidden importantForAccessibility="no-hide-descendants">
            {warningTexts.map((text, i) => (
              <View
                key={`${i}-${text}`}
                style={[
                  styles.chip,
                  { backgroundColor: withAlpha(theme.colors.background, 0.92), borderColor: withAlpha(theme.colors.warning, 0.5) },
                ]}
              >
                <DsText style={{ color: theme.colors.warning, fontSize: 12, fontWeight: "700" }}>!</DsText>
                <DsText style={{ color: theme.colors.foreground, fontSize: 12, fontWeight: "500" }}>{text}</DsText>
              </View>
            ))}
          </View>
        ) : null}

        {/* Yönlendirme — tek canlı bölge */}
        <View style={styles.guidanceWrap} pointerEvents="none">
          <View
            accessible
            role="status"
            aria-live={status === "error" ? "assertive" : "polite"}
            accessibilityLiveRegion={status === "error" ? "assertive" : "polite"}
            aria-label={announcement}
            style={[styles.pill, { backgroundColor: withAlpha(theme.colors.background, 0.92), borderColor: theme.colors.border }]}
          >
            <DsText numberOfLines={2} style={{ color: theme.colors.foreground, fontSize: 14, fontWeight: "500", textAlign: "center" }}>
              {guidanceText}
            </DsText>
          </View>
        </View>
      </View>

      {showControls
        ? (customControls ?? (
            <View role="toolbar" aria-label={t.controls} style={[styles.controls, { backgroundColor: theme.colors.background }]}>
              {flash !== undefined ? (
                <Pressable
                  role="button"
                  aria-label={t.flash[flash]}
                  {...ariaState({ disabled })}
                  disabled={disabled}
                  onPress={onFlashToggle}
                  style={[
                    styles.flash,
                    {
                      backgroundColor: flash === "off" ? theme.colors.muted : withAlpha(theme.colors.warning, 0.15),
                    },
                  ]}
                >
                  <MediaIcon
                    name={flash === "off" ? "flash-off" : "flash"}
                    glyph="⚡"
                    size={16}
                    color={flash === "off" ? theme.colors.mutedForeground : theme.colors.warning}
                  />
                </Pressable>
              ) : null}
              <View style={styles.controlsRow}>
                <IconButton
                  accessibilityLabel={t.gallery}
                  variant="soft"
                  size="lg"
                  disabled={disabled}
                  onPress={onOpenGallery}
                  icon={({ color: c, size }) =>
                    galleryThumbnail ?? <MediaIcon name="images" glyph="▦" color={c} size={size} />
                  }
                />
                <Pressable
                  role="button"
                  aria-label={t.capture}
                  {...ariaState({ disabled: shutterDisabled })}
                  disabled={shutterDisabled}
                  onPress={onCapture}
                  style={({ pressed }) => [
                    styles.shutter,
                    {
                      backgroundColor: theme.colors.primary,
                      borderColor: withAlpha(theme.colors.primary, 0.25),
                      opacity: shutterDisabled ? 0.5 : 1,
                      transform: [{ scale: pressed && !shutterDisabled ? 0.94 : 1 }],
                    },
                  ]}
                >
                  <View style={[styles.shutterInner, { borderColor: withAlpha(theme.colors.primaryForeground, 0.6) }]} />
                </Pressable>
                <IconButton
                  accessibilityLabel={t.flip}
                  variant="soft"
                  size="lg"
                  disabled={disabled}
                  onPress={onFlipCamera}
                  icon={({ color: c, size }) => <MediaIcon name="switch-camera" glyph="⟲" color={c} size={size} />}
                />
              </View>
            </View>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { overflow: "hidden", width: "100%" },
  preview: { width: "100%", aspectRatio: 3 / 4, overflow: "hidden", position: "relative" },
  corner: { position: "absolute", width: 28, height: 28 },
  warnings: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  guidanceWrap: { position: "absolute", left: 0, right: 0, bottom: 0, padding: 16, alignItems: "center" },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    maxWidth: "100%",
  },
  controls: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 20, gap: 12 },
  controlsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  flash: {
    alignSelf: "center",
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: { width: 52, height: 52, borderRadius: 26, borderWidth: 2 },
});
