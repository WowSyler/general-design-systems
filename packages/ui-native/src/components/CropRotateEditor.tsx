/**
 * CropRotateEditor — kırpma dikdörtgeni + 90° döndürme (Faz 5b, RN).
 *
 * DS piksel işlemez: `onValueChange({ crop: { x, y, width, height }, rotation })`;
 * kırpma 0–1 aralığında ve DÖNDÜRÜLMÜŞ görselin çerçevesine göredir
 * (expo-image-manipulator vb. ile önce döndürün, sonra kırpın).
 *
 * - Kutuyu sürükleyerek taşıma, 4 köşe tutamacıyla boyutlandırma (PanResponder).
 * - Ekran okuyucu: kutuda taşı / büyüt / küçült eylemleri (accessibilityActions);
 *   web'de (react-native-web) ok tuşları da çalışır (Shift = 10 kat).
 * - Oran ön ayarları, sola / sağa döndür, sıfırla.
 * - Oran kilidi piksel cinsindendir: `imageAspectRatio` ya da yüklenince ölçülür.
 */
import * as React from "react";
import {
  Image as RNImage,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { SCRIM, withAlpha } from "../internal/color";
import {
  fitRect,
  moveRect,
  resizeRect,
  rotateRectCcw,
  rotateRectCw,
  roundRect,
  scaleRect,
  type CropCorner,
  type CropRect,
  type CropRotation,
} from "../internal/cropGeometry";
import { DsText } from "../internal/DsText";
import { MediaIcon } from "../internal/MediaIcon";
import { useNativeTheme } from "../theme/ThemeProvider";
import { Chip } from "./Chip";
import { IconButton } from "./IconButton";
import { TextButton } from "./TextButton";

export type { CropRect, CropRotation } from "../internal/cropGeometry";

export interface CropRotateValue {
  crop: CropRect;
  rotation: CropRotation;
}
export interface CropAspectOption {
  /** Piksel w/h; null = serbest. */
  value: number | null;
  label: string;
}

export const DEFAULT_CROP_VALUE: CropRotateValue = {
  crop: { x: 0, y: 0, width: 1, height: 1 },
  rotation: 0,
};

export interface CropRotateEditorProps {
  source: ImageSourcePropType;
  alt: string;
  value?: CropRotateValue;
  defaultValue?: CropRotateValue;
  onValueChange?: (value: CropRotateValue) => void;
  aspect?: number | null;
  defaultAspect?: number | null;
  onAspectChange?: (aspect: number | null) => void;
  aspectOptions?: CropAspectOption[] | false;
  /** Görselin doğal (döndürülmemiş) oranı. */
  imageAspectRatio?: number;
  /** Varsayılan 0.05. */
  minSize?: number;
  /** Sahnenin en fazla yüksekliği (pt). Varsayılan 360. */
  maxStageHeight?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const HANDLE = 44;

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const ref = React.useRef(current);
  ref.current = current;
  const cb = React.useRef(onChange);
  cb.current = onChange;
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(ref.current) : next;
      if (Object.is(resolved, ref.current)) return;
      ref.current = resolved;
      if (!controlled) setInner(resolved);
      cb.current?.(resolved);
    },
    [controlled],
  );
  return [current, set, ref] as const;
}

export function CropRotateEditor({
  source,
  alt,
  value: valueProp,
  defaultValue = DEFAULT_CROP_VALUE,
  onValueChange,
  aspect: aspectProp,
  defaultAspect = null,
  onAspectChange,
  aspectOptions,
  imageAspectRatio,
  minSize = 0.05,
  maxStageHeight = 360,
  disabled = false,
  style,
  testID,
}: CropRotateEditorProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const t = m.cropRotateEditor;
  const [value, setValue, valueRef] = useControllable(valueProp, defaultValue, onValueChange);
  const [aspectState, setAspect] = useControllable<number | null>(aspectProp, defaultAspect, onAspectChange);
  const aspect = aspectState ?? null;
  const [measured, setMeasured] = React.useState<number | null>(null);
  const [outerWidth, setOuterWidth] = React.useState(0);

  const imageRatio = imageAspectRatio ?? measured ?? 1;
  const sideways = value.rotation % 180 !== 0;
  const stageRatio = sideways ? 1 / imageRatio : imageRatio;
  const normRatio = aspect ? aspect / stageRatio : null;

  let stageW = outerWidth;
  let stageH = stageW / stageRatio;
  if (stageH > maxStageHeight) {
    stageH = maxStageHeight;
    stageW = stageH * stageRatio;
  }

  const live = React.useRef({ stageW, stageH, normRatio, minSize, disabled });
  live.current = { stageW, stageH, normRatio, minSize, disabled };

  const commitCrop = React.useCallback(
    (crop: CropRect) => setValue((prev) => ({ ...prev, crop: roundRect(crop) })),
    [setValue],
  );

  const options: CropAspectOption[] =
    aspectOptions === false
      ? []
      : (aspectOptions ?? [
          { value: null, label: t.aspects.free },
          { value: 1, label: t.aspects.square },
          { value: 4 / 3, label: t.aspects["4:3"] },
          { value: 3 / 4, label: t.aspects["3:4"] },
          { value: 16 / 9, label: t.aspects["16:9"] },
        ]);

  const rotate = (dir: 1 | -1) => {
    setValue((prev) => ({
      crop: roundRect(dir === 1 ? rotateRectCw(prev.crop) : rotateRectCcw(prev.crop)),
      rotation: ((((prev.rotation + dir * 90) % 360) + 360) % 360) as CropRotation,
    }));
    if (aspect) setAspect(Math.round((1 / aspect) * 10000) / 10000);
  };

  const chooseAspect = (next: number | null) => {
    setAspect(next);
    if (next) commitCrop(fitRect(next / stageRatio));
  };

  const reset = () => {
    setValue(DEFAULT_CROP_VALUE);
    setAspect(defaultAspect);
  };

  const makeResponder = React.useCallback(
    (mode: "move" | CropCorner) => {
      let start: CropRect = valueRef.current.crop;
      return PanResponder.create({
        onStartShouldSetPanResponder: () => !live.current.disabled,
        onMoveShouldSetPanResponder: () => !live.current.disabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          start = valueRef.current.crop;
        },
        onPanResponderMove: (_e, g) => {
          const { stageW: w, stageH: h, normRatio: r, minSize: min } = live.current;
          if (w === 0 || h === 0) return;
          const dx = g.dx / w;
          const dy = g.dy / h;
          commitCrop(mode === "move" ? moveRect(start, dx, dy) : resizeRect(start, mode, dx, dy, r, min));
        },
      });
    },
    [commitCrop, valueRef],
  );

  const responders = React.useMemo(
    () => ({
      move: makeResponder("move"),
      topLeft: makeResponder("topLeft"),
      topRight: makeResponder("topRight"),
      bottomLeft: makeResponder("bottomLeft"),
      bottomRight: makeResponder("bottomRight"),
    }),
    [makeResponder],
  );

  const nudge = (dx: number, dy: number) => commitCrop(moveRect(valueRef.current.crop, dx, dy));
  const grow = (d: number) => commitCrop(scaleRect(valueRef.current.crop, d, normRatio, minSize));

  const onA11yAction = (e: AccessibilityActionEvent) => {
    if (disabled) return;
    switch (e.nativeEvent.actionName) {
      case "moveLeft":
        return nudge(-0.05, 0);
      case "moveRight":
        return nudge(0.05, 0);
      case "moveUp":
        return nudge(0, -0.05);
      case "moveDown":
        return nudge(0, 0.05);
      case "increment":
      case "grow":
        return grow(0.05);
      case "decrement":
      case "shrink":
        return grow(-0.05);
    }
  };

  // react-native-web: klavye ile taşıma (native'de klavye yok; prop yok sayılır).
  // `object`: olay tipi DOM'unkidir; RN 0.87+ `onKeyDown` tipiyle karşılaştırılmasın.
  const webKeyboard: object =
    Platform.OS === "web"
      ? {
          focusable: !disabled,
          onKeyDown: (e: { key: string; shiftKey?: boolean; preventDefault?: () => void; nativeEvent?: { key?: string; shiftKey?: boolean } }) => {
            if (disabled) return;
            const key = e.key ?? e.nativeEvent?.key;
            const s = (e.shiftKey ?? e.nativeEvent?.shiftKey) ? 0.1 : 0.01;
            const d: Record<string, [number, number]> = {
              ArrowLeft: [-s, 0],
              ArrowRight: [s, 0],
              ArrowUp: [0, -s],
              ArrowDown: [0, s],
            };
            const delta = d[key];
            if (!delta) return;
            e.preventDefault?.();
            nudge(delta[0], delta[1]);
          },
        }
      : {};

  const { crop, rotation } = value;
  const pct = (n: number) => Math.round(n * 100);
  const box = { left: crop.x * stageW, top: crop.y * stageH, width: crop.width * stageW, height: crop.height * stageH };
  const imgW = sideways ? stageH : stageW;
  const imgH = sideways ? stageW : stageH;
  const statusText = t.status(pct(crop.x), pct(crop.y), pct(crop.width), pct(crop.height), rotation);

  // Görsel üstünde iki modda da açık kalan token.
  const light = theme.mode === "dark" ? theme.colors.foreground : theme.colors.background;
  const gridLine = withAlpha(light, 0.4);

  const corners: CropCorner[] = ["topLeft", "topRight", "bottomLeft", "bottomRight"];

  return (
    <View
      testID={testID}
      role="group"
      aria-label={t.label}
      style={[styles.root, style]}
      onLayout={(e: LayoutChangeEvent) => {
        const w = e.nativeEvent.layout.width;
        if (w !== outerWidth) setOuterWidth(w);
      }}
    >
      <View
        style={[
          styles.stage,
          { width: stageW, height: stageH, backgroundColor: theme.colors.muted, borderRadius: theme.radius.lg },
        ]}
      >
        <RNImage
          source={source}
          accessibilityLabel={alt}
          resizeMode="stretch"
          onLoad={(e) => {
            const src = e.nativeEvent?.source;
            if (src && src.width > 0 && src.height > 0) setMeasured(src.width / src.height);
          }}
          style={{
            position: "absolute",
            width: imgW,
            height: imgH,
            left: (stageW - imgW) / 2,
            top: (stageH - imgH) / 2,
            transform: [{ rotate: `${rotation}deg` }],
          }}
        />

        {/* Kırpma dışı karartma (4 şerit) */}
        <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
          <View style={[styles.scrim, { left: 0, top: 0, right: 0, height: box.top }]} />
          <View style={[styles.scrim, { left: 0, right: 0, top: box.top + box.height, bottom: 0 }]} />
          <View style={[styles.scrim, { left: 0, top: box.top, width: box.left, height: box.height }]} />
          <View style={[styles.scrim, { left: box.left + box.width, right: 0, top: box.top, height: box.height }]} />
        </View>

        <View
          testID={testID ? `${testID}-crop` : undefined}
          accessible
          accessibilityRole="adjustable"
          aria-label={t.cropArea}
          accessibilityHint={t.hint}
          aria-valuetext={statusText}
          aria-disabled={disabled || undefined}
          accessibilityActions={[
            { name: "increment", label: t.actions.grow },
            { name: "decrement", label: t.actions.shrink },
            { name: "moveLeft", label: t.actions.moveLeft },
            { name: "moveRight", label: t.actions.moveRight },
            { name: "moveUp", label: t.actions.moveUp },
            { name: "moveDown", label: t.actions.moveDown },
          ]}
          onAccessibilityAction={onA11yAction}
          {...webKeyboard}
          {...responders.move.panHandlers}
          style={[styles.box, { borderColor: light }, box]}
        >
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {[1 / 3, 2 / 3].map((f) => (
              <React.Fragment key={f}>
                <View style={[styles.gridV, { left: `${f * 100}%`, backgroundColor: gridLine }]} />
                <View style={[styles.gridH, { top: `${f * 100}%`, backgroundColor: gridLine }]} />
              </React.Fragment>
            ))}
          </View>
          {corners.map((corner) => (
            <View
              key={corner}
              aria-label={t.handles[corner]}
              {...responders[corner].panHandlers}
              style={[
                styles.handle,
                corner.startsWith("top") ? { top: -HANDLE / 2 } : { bottom: -HANDLE / 2 },
                corner.endsWith("Left") ? { left: -HANDLE / 2 } : { right: -HANDLE / 2 },
              ]}
            >
              <View style={[styles.handleDot, { borderColor: theme.colors.primary, backgroundColor: light }]} />
            </View>
          ))}
        </View>
      </View>

      <DsText role="status" aria-live="polite" accessibilityLiveRegion="polite" style={styles.srOnly}>
        {statusText}
      </DsText>

      <View role="toolbar" aria-label={t.label} style={styles.toolbar}>
        <IconButton
          accessibilityLabel={t.rotateLeft}
          variant="outline"
          disabled={disabled}
          onPress={() => rotate(-1)}
          icon={({ color, size }) => <MediaIcon name="rotate-ccw-square" glyph="↺" color={color} size={size} />}
        />
        <IconButton
          accessibilityLabel={t.rotateRight}
          variant="outline"
          disabled={disabled}
          onPress={() => rotate(1)}
          icon={({ color, size }) => <MediaIcon name="rotate-cw-square" glyph="↻" color={color} size={size} />}
        />
        {options.map((option) => {
          const active =
            option.value === null ? aspect === null : aspect !== null && Math.abs(aspect - option.value) < 0.001;
          return (
            <Chip
              key={option.label}
              label={option.label}
              selected={active}
              disabled={disabled}
              onPress={() => chooseAspect(option.value)}
            />
          );
        })}
        <TextButton title={t.reset} tone="muted" disabled={disabled} onPress={reset} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: "100%", gap: 12 },
  stage: { alignSelf: "center", overflow: "hidden", position: "relative" },
  scrim: { position: "absolute", backgroundColor: SCRIM },
  box: { position: "absolute", borderWidth: 2 },
  gridV: { position: "absolute", top: 0, bottom: 0, width: StyleSheet.hairlineWidth },
  gridH: { position: "absolute", left: 0, right: 0, height: StyleSheet.hairlineWidth },
  handle: { position: "absolute", width: HANDLE, height: HANDLE, alignItems: "center", justifyContent: "center" },
  handleDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  srOnly: { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 },
  toolbar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 },
});
