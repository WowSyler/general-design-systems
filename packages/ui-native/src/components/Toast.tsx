/**
 * Toast — anlık bildirim şeridi. Varyantlar success/error/warning/info tonlu bir
 * ikon çipi + accent renkle ayrışır (renk tek başına sinyal değildir; her varyantın
 * kendi glifi vardır). Başlık opsiyonel, mesaj zorunlu. Animated ile giriş
 * (yukarı kayma + opaklık) ve çıkış animasyonu; opsiyonel `duration` ile otomatik
 * kapanma. Üst/alt konumlanır, accessibilityLiveRegion ile ekran okuyucuya duyurulur.
 */
import * as React from "react";
import {
  Animated,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { ToastCard, toneToVariant, type ToastVariant } from "../internal/ToastCard";
import type { ToastAction, ToastTone } from "../internal/toastStore";
import { USE_NATIVE_DRIVER, useReducedMotion } from "../internal/useReducedMotion";
import { useNativeTheme } from "../theme/ThemeProvider";

export type { ToastVariant } from "../internal/ToastCard";
export type { ToastTone, ToastAction } from "../internal/toastStore";

export type ToastPosition = "top" | "bottom";

export interface ToastProps {
  /** Görünürlük — true animasyonla girer, false çıkış animasyonuyla kaybolur. */
  visible: boolean;
  /** Zorunlu mesaj metni. */
  message: string;
  /** Opsiyonel başlık; mesajın üstünde vurgulu gösterilir. */
  title?: string;
  /** Renk/ikon varyantı; varsayılan "info". */
  variant?: ToastVariant;
  /** Sözleşme tonu (verilirse `variant`'ı ezer; destructive → error). */
  tone?: ToastTone;
  /** Tek eylem düğmesi (ör. "Geri al"). */
  action?: ToastAction;
  /** Konum; varsayılan "bottom". */
  position?: ToastPosition;
  /** Otomatik kapanma süresi (ms). Verilmez ya da <= 0 ise kapanmaz. */
  duration?: number;
  /** Kapat düğmesini ve süre dolumunu bildirir — üst bileşen visible'ı false yapar. */
  onDismiss?: () => void;
  /** Kapat (✕) düğmesini gösterir; varsayılan true. */
  showClose?: boolean;
  /** Kapat düğmesinin erişilebilir adı; varsayılan sözlükten ("Kapat"). */
  closeLabel?: string;
  /** Konumlandığı kenardan uzaklık; varsayılan space.xl. */
  offset?: number;
  /** Dış (mutlak konumlu) sarmalayıcı için ek stil. */
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function Toast({
  visible,
  message,
  title,
  variant: variantProp = "info",
  tone,
  action,
  position = "bottom",
  duration,
  onDismiss,
  showClose = true,
  closeLabel,
  offset,
  style,
  testID,
}: ToastProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const reducedMotion = useReducedMotion();
  const variant = tone !== undefined ? toneToVariant(tone) : variantProp;

  const enterOffset = position === "top" ? -16 : 16;

  const [rendered, setRendered] = React.useState(false);
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(enterOffset)).current;

  // Görünürlük değişiminde giriş/çıkış animasyonu.
  React.useEffect(() => {
    if (reducedMotion) {
      // Hareketi azalt: animasyonsuz anında göster/gizle.
      opacity.setValue(visible ? 1 : 0);
      translateY.setValue(0);
      setRendered(visible);
      return undefined;
    }
    if (visible) {
      setRendered(true);
      opacity.setValue(0);
      translateY.setValue(enterOffset);
      const anim = Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          damping: 18,
          stiffness: 180,
          mass: 0.6,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]);
      anim.start();
      return () => anim.stop();
    }

    const anim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(translateY, {
        toValue: enterOffset,
        duration: 160,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);
    anim.start(({ finished }) => {
      if (finished) {
        setRendered(false);
      }
    });
    return () => anim.stop();
  }, [visible, enterOffset, opacity, translateY, reducedMotion]);

  // Otomatik kapanma zamanlayıcısı.
  React.useEffect(() => {
    if (visible && typeof duration === "number" && duration > 0) {
      const id = setTimeout(() => {
        onDismiss?.();
      }, duration);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [visible, duration, onDismiss]);

  if (!rendered) {
    return <React.Fragment />;
  }

  const edge = offset ?? theme.space.xl;

  return (
    <View testID={testID}
      style={[
        styles.wrapper,
        position === "top" ? { top: edge } : { bottom: edge },
        style,
      ]}
    >
      <ToastCard
        message={message}
        title={title}
        variant={variant}
        tone={tone}
        action={
          action !== undefined
            ? {
                label: action.label,
                onPress: () => {
                  action.onPress();
                  onDismiss?.();
                },
              }
            : undefined
        }
        showClose={showClose}
        closeLabel={closeLabel ?? m.toast.close}
        onClose={onDismiss}
        animatedStyle={{ opacity, transform: [{ translateY }] }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    pointerEvents: "box-none",
    start: 0,
    end: 0,
    alignItems: "center",
    paddingHorizontal: 16,
    zIndex: 1000,
  },
});
