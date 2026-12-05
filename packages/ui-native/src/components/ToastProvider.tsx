/**
 * ToastProvider + useToast — kuyruklu bildirimler.
 *
 *   <ToastProvider max={3} position="bottom">…uygulama…</ToastProvider>
 *
 *   const { toast, dismiss } = useToast();
 *   toast({ title: "Fiş silindi", tone: "neutral",
 *           action: { label: m.toast.undo, onPress: restore } }); // geri al deseni
 *   toast.success("Kaydedildi");
 *   toast.error({ title: "Ödeme başarısız", description: "Kart reddedildi" });
 *   dismiss(id); // ya da dismiss() → hepsi
 *
 * - Aynı anda en fazla `max` (varsayılan 3) toast üst üste dizilir; fazlası
 *   sırada bekler (FIFO). Süre yalnızca görünür olunca işler.
 * - Yatay kaydırma ile kapatılır (PanResponder; kaydırma sürerken süre durur).
 * - Güvenli alan (react-native-safe-area-context) payı kenar boşluğuna eklenir.
 * - Duyuru: destructive/warning → aria-live "assertive", diğerleri "polite".
 * - Hareketi azalt açıkken giriş/çıkış animasyonu yoktur.
 * - Haptik: ton → success/warning/error (`HapticsProvider`/`setHapticsAdapter`).
 *
 * Not: RN `Modal` ayrı bir pencere açar; açık bir Sheet'in üstünde toast
 * göstermek için Sheet içeriğine ikinci bir `ToastProvider` koyabilirsiniz.
 */
import * as React from "react";
import { AccessibilityInfo, Animated, PanResponder, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { ToastCard, toneToVariant } from "../internal/ToastCard";
import {
  createToastStore,
  type ToastOptions,
  type ToastRecord,
  type ToastState,
  type ToastStore,
  type ToastTone,
} from "../internal/toastStore";
import { USE_NATIVE_DRIVER, useReducedMotion } from "../internal/useReducedMotion";
import { useSafeInsets } from "../internal/useSafeInsets";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useHaptics, type HapticKind } from "./Haptics";

export { createToastStore } from "../internal/toastStore";
export type { ToastOptions, ToastRecord, ToastState, ToastStore, ToastStoreOptions } from "../internal/toastStore";

type ToneInput = string | Omit<ToastOptions, "tone">;

export interface ToastFn {
  (options: ToastOptions): string;
  success: (input: ToneInput) => string;
  error: (input: ToneInput) => string;
  warning: (input: ToneInput) => string;
  info: (input: ToneInput) => string;
}

export interface UseToastResult {
  toast: ToastFn;
  /** Kapatır; id verilmezse hepsini. */
  dismiss: (id?: string) => void;
}

interface ToastContextValue {
  store: ToastStore;
  toast: ToastFn;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  children?: React.ReactNode;
  /** Aynı anda görünür azami toast; varsayılan 3. */
  max?: number;
  /** Varsayılan süre (ms); varsayılan 4000 (eylemliyse 6000). */
  duration?: number;
  /** Konum; varsayılan "bottom". */
  position?: "top" | "bottom";
  /** Güvenli alana eklenen kenar boşluğu; varsayılan space.lg. */
  offset?: number;
  /** Kaydırarak kapatma; varsayılan true. */
  swipeToDismiss?: boolean;
  /** Kapat (✕) düğmesi; varsayılan true. */
  showClose?: boolean;
  /** Dışarıdan store (test / uygulama dışı tetikleme için). */
  store?: ToastStore;
  /** Toast yığını kapsayıcısı stili. */
  viewportStyle?: StyleProp<ViewStyle>;
}

const HAPTIC_BY_TONE: Partial<Record<ToastTone, HapticKind>> = {
  success: "success",
  warning: "warning",
  destructive: "error",
};

export function ToastProvider({
  children,
  max = 3,
  duration,
  position = "bottom",
  offset,
  swipeToDismiss = true,
  showClose = true,
  store: externalStore,
  viewportStyle,
}: ToastProviderProps): React.JSX.Element {
  const [ownStore] = React.useState(() => createToastStore({ max, duration }));
  const store = externalStore ?? ownStore;
  const haptic = useHaptics();

  React.useEffect(() => {
    store.setOptions(duration !== undefined ? { max, duration } : { max });
  }, [store, max, duration]);

  React.useEffect(() => () => ownStore.destroy(), [ownStore]);

  const toast = React.useMemo<ToastFn>(() => {
    const show = (options: ToastOptions): string => {
      if (options.haptic !== false) {
        const kind = HAPTIC_BY_TONE[options.tone ?? "neutral"];
        if (kind) haptic(kind);
      }
      return store.add(options);
    };
    const withTone = (tone: ToastTone) => (input: ToneInput) =>
      show(typeof input === "string" ? { title: input, tone } : { ...input, tone });
    return Object.assign(show, {
      success: withTone("success"),
      error: withTone("destructive"),
      warning: withTone("warning"),
      info: withTone("info"),
    });
  }, [store, haptic]);

  const value = React.useMemo(() => ({ store, toast }), [store, toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport
        store={store}
        position={position}
        offset={offset}
        swipeToDismiss={swipeToDismiss}
        showClose={showClose}
        style={viewportStyle}
      />
    </ToastContext.Provider>
  );
}

function useToastContext(hook: string): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (ctx === null) {
    throw new Error(`${hook} yalnızca <ToastProvider> içinde kullanılabilir.`);
  }
  return ctx;
}

/** `ToastProvider` içinde toast API'si. Kuyruğa abone olmaz (çağıran yeniden render olmaz). */
export function useToast(): UseToastResult {
  const { store, toast } = useToastContext("useToast");
  const dismiss = React.useCallback((id?: string) => store.dismiss(id), [store]);
  return React.useMemo(() => ({ toast, dismiss }), [toast, dismiss]);
}

/** Kuyruğun anlık durumu (görünür + bekleyen); her değişiklikte yeniden render eder. */
export function useToastState(): ToastState {
  const { store } = useToastContext("useToastState");
  return React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}

interface ViewportProps {
  store: ToastStore;
  position: "top" | "bottom";
  offset?: number;
  swipeToDismiss: boolean;
  showClose: boolean;
  style?: StyleProp<ViewStyle>;
}

function ToastViewport({ store, position, offset, swipeToDismiss, showClose, style }: ViewportProps): React.JSX.Element | null {
  const { theme } = useNativeTheme();
  const insets = useSafeInsets();
  const state = React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  if (state.visible.length === 0) return null;
  const edge = (offset ?? theme.space.lg) + (position === "top" ? insets.top : insets.bottom);
  const items = position === "top" ? [...state.visible].reverse() : state.visible;

  return (
    <View
      style={[
        styles.viewport,
        position === "top" ? { top: edge } : { bottom: edge },
        { zIndex: theme.zIndex.toast, rowGap: theme.space.sm, paddingStart: 16 + insets.left, paddingEnd: 16 + insets.right },
        style,
      ]}
    >
      {items.map((t) => (
        <ToastItem key={t.id} record={t} store={store} position={position} swipeToDismiss={swipeToDismiss} showClose={showClose} />
      ))}
    </View>
  );
}

/** Kaydırma eşiği (px) ya da hız (px/ms) aşılınca kapanır. */
export const TOAST_SWIPE_THRESHOLD = 80;
const SWIPE_VELOCITY = 0.5;

interface ItemProps {
  record: ToastRecord;
  store: ToastStore;
  position: "top" | "bottom";
  swipeToDismiss: boolean;
  showClose: boolean;
}

function ToastItem({ record, store, position, swipeToDismiss, showClose }: ItemProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const reducedMotion = useReducedMotion();
  const enterOffset = position === "top" ? -16 : 16;
  const opacity = React.useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const translateY = React.useRef(new Animated.Value(reducedMotion ? 0 : enterOffset)).current;
  const translateX = React.useRef(new Animated.Value(0)).current;
  const { id, open } = record;

  // iOS VoiceOver aria-live'ı duyurmaz; açıkça duyur (Android liveRegion kullanır).
  React.useEffect(() => {
    if (Platform.OS !== "ios") return;
    const text = [record.title, record.description].filter(Boolean).join(". ");
    if (text) AccessibilityInfo.announceForAccessibility?.(text);
  }, [record.title, record.description, record.version]);

  // Giriş / çıkış.
  React.useEffect(() => {
    const fast = theme.motion.duration.fast;
    if (open) {
      if (reducedMotion) {
        opacity.setValue(1);
        translateY.setValue(0);
        return undefined;
      }
      const anim = Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: theme.motion.duration.base, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.spring(translateY, { toValue: 0, damping: 18, stiffness: 180, mass: 0.6, useNativeDriver: USE_NATIVE_DRIVER }),
      ]);
      anim.start();
      return () => anim.stop();
    }
    if (reducedMotion) {
      store.remove(id);
      return undefined;
    }
    const anim = Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: fast, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(translateY, { toValue: enterOffset, duration: fast, useNativeDriver: USE_NATIVE_DRIVER }),
    ]);
    anim.start(({ finished }) => {
      if (finished) store.remove(id);
    });
    return () => anim.stop();
  }, [open, id, reducedMotion, store, opacity, translateY, enterOffset, theme.motion.duration]);

  const responder = React.useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => swipeToDismiss && open && Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderGrant: () => store.pause(id),
        onPanResponderMove: (_e, g) => translateX.setValue(g.dx),
        onPanResponderRelease: (_e, g) => {
          if (Math.abs(g.dx) > TOAST_SWIPE_THRESHOLD || Math.abs(g.vx) > SWIPE_VELOCITY) {
            const to = (g.dx === 0 ? Math.sign(g.vx) : Math.sign(g.dx)) * 480;
            if (reducedMotion) {
              store.dismiss(id);
              return;
            }
            Animated.timing(translateX, { toValue: to, duration: theme.motion.duration.fast, useNativeDriver: USE_NATIVE_DRIVER }).start();
            store.dismiss(id);
            return;
          }
          store.resume(id);
          if (reducedMotion) translateX.setValue(0);
          else Animated.spring(translateX, { toValue: 0, bounciness: 0, speed: 18, useNativeDriver: USE_NATIVE_DRIVER }).start();
        },
        onPanResponderTerminate: () => {
          store.resume(id);
          translateX.setValue(0);
        },
      }),
    [swipeToDismiss, open, store, id, translateX, reducedMotion, theme.motion.duration.fast],
  );

  const action = record.action;

  return (
    <View {...responder.panHandlers} style={styles.item} testID={`ds-toast-${id}`}>
      <ToastCard
        title={record.title}
        message={record.description}
        variant={toneToVariant(record.tone)}
        tone={record.tone}
        showClose={showClose}
        closeLabel={m.toast.close}
        onClose={() => store.dismiss(id)}
        action={
          action !== undefined
            ? {
                label: action.label,
                onPress: () => {
                  action.onPress();
                  store.dismiss(id);
                },
              }
            : undefined
        }
        animatedStyle={{ opacity, transform: [{ translateY }, { translateX }] }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: {
    position: "absolute",
    pointerEvents: "box-none",
    start: 0,
    end: 0,
    alignItems: "center",
  },
  item: {
    alignSelf: "stretch",
    alignItems: "center",
  },
});
