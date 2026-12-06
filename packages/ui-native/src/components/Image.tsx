/**
 * Image — yer tutuculu ve hata yedekli görsel (Faz 5b, RN).
 *
 * - Yüklenirken `placeholderColor` zemini (varsayılan tema `muted`; blurhash
 *   yerine görselin baskın rengi verilebilir).
 * - Hata (ya da kaynak yok) → yedek glif / `fallback`; erişilebilir ad korunur.
 * - `aspectRatio` ile yer önceden ayrılır. Durum `onStatusChange` ile dışarı verilir.
 *
 * RN `Image` ile ad çakışmasını önlemek için uygulamada
 * `import { Image as DsImage } from "@wowsyler/ds-ui-native"` kullanılabilir.
 */
import * as React from "react";
import {
  Image as RNImage,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type ImageStyle,
  type NativeSyntheticEvent,
  type ImageErrorEventData,
  type ImageLoadEventData,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { ABSOLUTE_FILL } from "../internal/absoluteFill";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { MediaIcon } from "../internal/MediaIcon";
import { useNativeTheme } from "../theme/ThemeProvider";

export type ImageStatus = "loading" | "loaded" | "error";

export interface ImageProps {
  source?: ImageSourcePropType | null;
  /** Erişilebilir metin; dekoratif görsel için "". */
  alt: string;
  /** Genişlik / yükseklik. */
  aspectRatio?: number;
  /** Varsayılan "cover". */
  fit?: "cover" | "contain";
  /** Yüklenirken zemin rengi. Varsayılan tema `muted`. */
  placeholderColor?: string;
  /** Hata durumunda gösterilecek içerik. */
  fallback?: React.ReactNode;
  /** Köşe yarıçapı token'ı ya da piksel. Varsayılan "md". */
  radius?: "none" | "sm" | "md" | "lg" | "xl" | number;
  onLoad?: (event: NativeSyntheticEvent<ImageLoadEventData>) => void;
  onError?: (event: NativeSyntheticEvent<ImageErrorEventData>) => void;
  onStatusChange?: (status: ImageStatus) => void;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  testID?: string;
}

function hasSource(source: ImageProps["source"]): boolean {
  if (source == null) return false;
  if (typeof source === "number") return true;
  if (Array.isArray(source)) return source.length > 0;
  return typeof (source as { uri?: string }).uri === "string" && (source as { uri: string }).uri.length > 0;
}

export function Image({
  source,
  alt,
  aspectRatio,
  fit = "cover",
  placeholderColor,
  fallback,
  radius = "md",
  onLoad,
  onError,
  onStatusChange,
  style,
  imageStyle,
  testID,
}: ImageProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const valid = hasSource(source);
  const [status, setStatus] = React.useState<ImageStatus>(valid ? "loading" : "error");
  const statusRef = React.useRef(status);
  const onStatusRef = React.useRef(onStatusChange);
  onStatusRef.current = onStatusChange;

  const update = React.useCallback((next: ImageStatus) => {
    if (statusRef.current === next) return;
    statusRef.current = next;
    setStatus(next);
    onStatusRef.current?.(next);
  }, []);

  const key = valid ? JSON.stringify(source) : "";
  React.useEffect(() => {
    update(valid ? "loading" : "error");
  }, [key, valid, update]);

  const borderRadius =
    typeof radius === "number" ? radius : radius === "none" ? 0 : theme.radius[radius];
  const label = alt ? (status === "error" ? `${alt} — ${m.image.error}` : alt) : undefined;

  return (
    <View
      testID={testID}
      {...(label ? { accessible: true, role: "img" as const, "aria-label": label } : { "aria-hidden": true as const })}
      aria-busy={status === "loading" || undefined}
      style={[
        styles.root,
        { backgroundColor: placeholderColor ?? theme.colors.muted, borderRadius },
        aspectRatio ? { aspectRatio } : null,
        style,
      ]}
    >
      {valid && status !== "error" && source ? (
        <RNImage
          source={source}
          resizeMode={fit}
          accessible={false}
          onLoad={(event) => {
            update("loaded");
            onLoad?.(event);
          }}
          onError={(event) => {
            update("error");
            onError?.(event);
          }}
          style={[StyleSheet.absoluteFill, { opacity: status === "loaded" ? 1 : 0 }, imageStyle]}
        />
      ) : null}
      {status === "error" ? (
        <View style={styles.fallback} testID={testID ? `${testID}-fallback` : undefined}>
          {fallback ?? <MediaIcon name="image-off" glyph="⊘" color={theme.colors.mutedForeground} size={24} />}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { overflow: "hidden", position: "relative" },
  fallback: { ...ABSOLUTE_FILL, alignItems: "center", justifyContent: "center" },
});
