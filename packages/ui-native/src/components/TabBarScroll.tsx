/**
 * Yüzen alt menünün kaydırma durumu — `FloatingTabBar`, `Fab position="tab-bar"` ve `Screen` bu
 * sağlayıcı üzerinden haberleşir. Sekme gezginini `TabBarScrollProvider` ile sarın; kaydırılan her
 * ekranda `useTabBarScroll()` proplarını listeye yayın ve `useTabBarSpace()` kadar alt boşluk bırakın
 * (`Screen` ikisini de kendisi yapar).
 *
 * - Durum yalnız açık/küçük değişince güncellenir; kaydırma olayları render üretmez.
 * - Kaydırma hafızası liste başınadır: sekmeler bellekte kalsa da birbirini etkilemez.
 * - Sağlayıcı yoksa kancalar zararsızdır (boş proplar, 0 boşluk).
 * - Klavye açıkken menü ve Fab gizlenir; ekran okuyucu açıkken menü küçülmez.
 */
import * as React from "react";
import { AccessibilityInfo, Keyboard, Platform, type ScrollViewProps } from "react-native";

import type { ScrollEvt } from "../internal/rnTypes";
import {
  contentFits,
  decideTabBar,
  scrollRange,
  tabBarSpace,
  TAB_BAR_FAB_SIZE,
  type TabBarTrack,
} from "../internal/tabBarScroll";
import { createTabBarStore, TabBarStoreContext, useTabBarValue } from "../internal/tabBarStore";
import { useSafeInsets } from "../internal/useSafeInsets";

export interface TabBarScrollProviderProps {
  /**
   * false → içerik sağlayıcı yokmuş gibi davranır (varsayılan true). Menünün görünmediği yerlerde
   * kullanın: uygulamanın kendi `Modal`'ı içindeki ekranlar, yan menülü tablet düzeni.
   */
  enabled?: boolean;
  children?: React.ReactNode;
}

export function TabBarScrollProvider({ enabled = true, children }: TabBarScrollProviderProps): React.JSX.Element {
  const [store] = React.useState(createTabBarStore);

  React.useEffect(() => {
    if (!enabled) return undefined;
    // iOS klavyeyle birlikte gizler; Android yalnız "Did" olaylarını yayar.
    const ios = Platform.OS === "ios";
    const show = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", () => store.setKeyboardVisible(true));
    const hide = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", () => store.setKeyboardVisible(false));
    return () => {
      show.remove();
      hide.remove();
      store.setKeyboardVisible(false);
    };
  }, [enabled, store]);

  React.useEffect(() => {
    // react-native-web ekran okuyucuyu algılayamaz ve her zaman true döndürür.
    if (!enabled || Platform.OS === "web") return undefined;
    let mounted = true;
    const apply = (value: boolean) => {
      if (mounted) store.setScreenReader(value);
    };
    const query = AccessibilityInfo.isScreenReaderEnabled?.();
    if (query !== undefined && typeof query.then === "function") {
      query.then((value) => apply(Boolean(value))).catch(() => undefined);
    }
    const sub = AccessibilityInfo.addEventListener?.("screenReaderChanged", (value: boolean) => apply(Boolean(value)));
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, [enabled, store]);

  return <TabBarStoreContext.Provider value={enabled ? store : null}>{children}</TabBarStoreContext.Provider>;
}

/** Listenin kendi işleyicileri; menününkiyle birlikte çağrılır. */
export interface TabBarScrollHandlers {
  onScroll?: ScrollViewProps["onScroll"];
  onContentSizeChange?: ScrollViewProps["onContentSizeChange"];
  /** Olay sıklığı (ms); varsayılan 16. */
  scrollEventThrottle?: number;
}

/** ScrollView / FlatList / SectionList'e yayılacak proplar. */
export type TabBarScrollProps = Pick<
  ScrollViewProps,
  "onScroll" | "onContentSizeChange" | "scrollEventThrottle"
>;

const NO_HANDLERS: TabBarScrollHandlers = {};

/**
 * Dikey listeyi menüye bağlar: `<FlatList {...useTabBarScroll()} … />`. Listenin kendi `onScroll` /
 * `onContentSizeChange` işleyicisi varsa buraya verin (`useTabBarScroll({ onScroll })`); propları
 * yaydıktan sonra ayrıca yazarsanız menünün bağı kopar. Dönen işlevler render'lar arasında sabittir.
 * Ekran açılınca ve kapanınca menü açılır (iç yığında ileri/geri gezinme).
 */
export function useTabBarScroll(handlers: TabBarScrollHandlers = NO_HANDLERS): TabBarScrollProps {
  const store = React.useContext(TabBarStoreContext);
  const latest = React.useRef(handlers);
  latest.current = handlers;

  React.useEffect(() => {
    if (store === null) return undefined;
    store.expand();
    return () => store.expand();
  }, [store]);

  const connected = React.useMemo(() => {
    if (store === null) return null;
    const owner = {};
    let track: TabBarTrack | null = null;
    return {
      onScroll: (event: ScrollEvt) => {
        latest.current.onScroll?.(event);
        const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
        if (typeof contentOffset?.y !== "number") return;
        const sample = {
          y: contentOffset.y,
          contentHeight: contentSize?.height,
          viewportHeight: layoutMeasurement?.height,
          time: Date.now(),
        };
        const next = decideTabBar(track, sample, store.isCollapsed());
        if (next.collapsed) store.collapse(owner);
        else store.expand();
        // Store küçülmeyi reddetmiş olabilir (ekran okuyucu); hafıza gerçek durumu taşır.
        track = { ...next, collapsed: store.isCollapsed() };
      },
      // Kaydırma olayı üretmeden kısalan içerik (süzgeç, silme) ekrana sığıyorsa menü açılır.
      onContentSizeChange: (width: number, height: number) => {
        latest.current.onContentSizeChange?.(width, height);
        if (track !== null && store.isOwner(owner) && contentFits(scrollRange(height, track.viewportHeight))) {
          store.expand();
        }
      },
    };
  }, [store]);

  const { scrollEventThrottle } = handlers;
  const props = React.useMemo<TabBarScrollProps | null>(
    () => (connected === null ? null : { ...connected, scrollEventThrottle: scrollEventThrottle ?? 16 }),
    [connected, scrollEventThrottle],
  );
  return props ?? ownScrollProps(handlers);
}

/** Sağlayıcı yok: yalnız listenin kendi propları geri döner. */
function ownScrollProps({ onScroll, onContentSizeChange, scrollEventThrottle }: TabBarScrollHandlers): TabBarScrollProps {
  const throttle = scrollEventThrottle ?? (onScroll ? 16 : undefined);
  return {
    ...(onScroll ? { onScroll } : null),
    ...(onContentSizeChange ? { onContentSizeChange } : null),
    ...(throttle !== undefined ? { scrollEventThrottle: throttle } : null),
  };
}

export interface TabBarSpaceOptions {
  /**
   * Fab payı. Verilmezse ekranda `position="tab-bar"` Fab varken kendiliğinden eklenir; Fab'ı olmayan
   * sekmede `false`, Fab'ı DS dışından gelen ekranda `true` verin.
   */
  fab?: boolean;
}

/**
 * İçeriğin menünün altında kalmaması için gereken alt boşluk (pt): güvenli alan + menü + (varsa) Fab +
 * 16pt pay. Güvenli alanı İÇERİR, ayrıca `insets.bottom` eklemeyin. Menü küçülünce değişmez (içerik
 * oynamaz). Sağlayıcı yoksa 0.
 */
export function useTabBarSpace({ fab }: TabBarSpaceOptions = {}): number {
  const insets = useSafeInsets();
  const connected = React.useContext(TabBarStoreContext) !== null;
  const registered = useTabBarValue((store) => store.getFabHeight(), 0);
  if (!connected) return 0;
  const fabHeight = fab === undefined ? registered : fab ? Math.max(registered, TAB_BAR_FAB_SIZE) : 0;
  return tabBarSpace(insets.bottom, Platform.OS, fabHeight);
}

/** Menü şu an küçük mü (sağlayıcı yoksa false). Bileşen yalnız bu değer değişince yeniden çizilir. */
export function useTabBarCollapsed(): boolean {
  return useTabBarValue((store) => store.isCollapsed(), false);
}

const noop = () => undefined;

/** Menüyü açan sabit işlev (sağlayıcı yoksa etkisiz): ekran odağı ya da sayfa değişince çağırın. */
export function useTabBarExpand(): () => void {
  return React.useContext(TabBarStoreContext)?.expand ?? noop;
}
