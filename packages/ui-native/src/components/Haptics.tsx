/**
 * Haptik geri bildirim adaptörü. Kütüphane hiçbir haptik paketine bağımlı
 * değildir; varsayılan adaptör hiçbir şey yapmaz (no-op). Uygulama ya bir kez
 * global olarak `setHapticsAdapter(...)` çağırır ya da ağacı `HapticsProvider`
 * ile sarar (sağlayıcı globalden önce gelir):
 *
 *   import * as Haptics from "expo-haptics";
 *   setHapticsAdapter({
 *     selection: () => Haptics.selectionAsync(),
 *     success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
 *     warning: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
 *     error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
 *   });
 *
 * Toast kuyruğu (ton → success/warning/error), ActionSheet (selection) ve sheet
 * snap noktaları (selection) adaptörü çağırır.
 */
import * as React from "react";

export type HapticKind = "selection" | "success" | "warning" | "error";

/** Her alan opsiyoneldir; eksik olan tür sessizce atlanır. */
export type HapticsAdapter = Partial<Record<HapticKind, () => void | Promise<unknown>>>;

let globalAdapter: HapticsAdapter = {};

/** Global adaptörü ayarlar (`null` → no-op'a döner). */
export function setHapticsAdapter(adapter: HapticsAdapter | null): void {
  globalAdapter = adapter ?? {};
}

/** Etkin global adaptör. */
export function getHapticsAdapter(): HapticsAdapter {
  return globalAdapter;
}

function run(adapter: HapticsAdapter, kind: HapticKind): void {
  try {
    const result = adapter[kind]?.();
    if (result && typeof (result as Promise<unknown>).catch === "function") {
      (result as Promise<unknown>).catch(() => undefined);
    }
  } catch {
    // Haptik hatası arayüzü asla bozmaz.
  }
}

const HapticsContext = React.createContext<HapticsAdapter | null>(null);

export interface HapticsProviderProps {
  adapter: HapticsAdapter;
  children?: React.ReactNode;
}

export function HapticsProvider({ adapter, children }: HapticsProviderProps): React.JSX.Element {
  return <HapticsContext.Provider value={adapter}>{children}</HapticsContext.Provider>;
}

/** `trigger(kind)` döndürür; sağlayıcı yoksa global adaptörü kullanır. */
export function useHaptics(): (kind: HapticKind) => void {
  const ctx = React.useContext(HapticsContext);
  return React.useCallback((kind: HapticKind) => run(ctx ?? globalAdapter, kind), [ctx]);
}
