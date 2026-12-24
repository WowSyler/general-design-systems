/**
 * Yüzen menünün ortak durumu — React dışı küçük store. Bağlam değeri sabit kalır, bileşenler yalnız
 * okudukları alan değişince yeniden çizilir (kaydırma olayı render üretmez). Bağlam null ise sağlayıcı
 * yoktur: kancalar ve `Screen` eski davranışında kalır. Modal içerikleri menünün altında olmadığı için
 * paket kendi modallerinde bağlamı null'a çeker.
 */
import * as React from "react";

export interface TabBarStore {
  subscribe: (listener: () => void) => () => void;
  isCollapsed: () => boolean;
  isKeyboardVisible: () => boolean;
  /** Ekrandaki menüyle hizalı Fab'ların en büyük yüksekliği; yoksa 0. */
  getFabHeight: () => number;
  /** Menüyü küçültür. Ekran okuyucu açıkken etkisizdir. `owner`: küçülten liste. */
  collapse: (owner: object) => void;
  expand: () => void;
  /** Menüyü bu liste mi küçülttü. */
  isOwner: (owner: object) => boolean;
  setScreenReader: (enabled: boolean) => void;
  setKeyboardVisible: (visible: boolean) => void;
  /** Fab yüksekliğini bildirir; dönen işlev kaydı siler. */
  registerFab: (height: number) => () => void;
}

export function createTabBarStore(): TabBarStore {
  const listeners = new Set<() => void>();
  const fabs = new Map<object, number>();
  let owner: object | null = null;
  let screenReader = false;
  let keyboardVisible = false;
  let fabHeight = 0;

  const emit = () => {
    for (const listener of [...listeners]) listener();
  };
  const setOwner = (next: object | null) => {
    const changed = (owner === null) !== (next === null);
    owner = next;
    if (changed) emit();
  };
  const measureFabs = () => {
    const next = Math.max(0, ...fabs.values());
    if (next === fabHeight) return;
    fabHeight = next;
    emit();
  };

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    isCollapsed: () => owner !== null,
    isKeyboardVisible: () => keyboardVisible,
    getFabHeight: () => fabHeight,
    collapse: (next) => {
      if (!screenReader) setOwner(next);
    },
    expand: () => setOwner(null),
    isOwner: (candidate) => owner === candidate,
    setScreenReader: (enabled) => {
      screenReader = enabled;
      if (enabled) setOwner(null);
    },
    setKeyboardVisible: (visible) => {
      if (visible === keyboardVisible) return;
      keyboardVisible = visible;
      emit();
    },
    registerFab: (height) => {
      const key = {};
      fabs.set(key, height);
      measureFabs();
      return () => {
        fabs.delete(key);
        measureFabs();
      };
    },
  };
}

export const TabBarStoreContext = React.createContext<TabBarStore | null>(null);

const noSubscription = () => () => undefined;

/** Store'dan tek alan okur; sağlayıcı yoksa `fallback`. */
export function useTabBarValue<T extends string | number | boolean>(
  read: (store: TabBarStore) => T,
  fallback: T,
): T {
  const store = React.useContext(TabBarStoreContext);
  const snapshot = () => (store === null ? fallback : read(store));
  return React.useSyncExternalStore(store === null ? noSubscription : store.subscribe, snapshot, snapshot);
}

/** Menü sağlayıcısı var mı (Screen gibi bileşenler okur). */
export function useHasTabBar(): boolean {
  return React.useContext(TabBarStoreContext) !== null;
}
