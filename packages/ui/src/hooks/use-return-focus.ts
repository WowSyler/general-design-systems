"use client";

import * as React from "react";

/**
 * Tetikleyicisi olmayan (kontrollü) diyalogda odağı açan öğeye geri verir.
 *
 * Radix modal içerik kapanınca yalnız kendi `Trigger`'ına odaklanır; `open` dışarıdan
 * yönetiliyorsa odak `body`'ye düşer. `onOpenAutoFocus` odak taşınmadan önce tetiklendiği için
 * o andaki `document.activeElement` diyaloğu açan öğedir. Tüketici `onCloseAutoFocus`'ta
 * `preventDefault()` çağırırsa odağa dokunulmaz.
 */
export function useReturnFocus(onCloseAutoFocus?: (event: Event) => void) {
  const opener = React.useRef<HTMLElement | null>(null);
  return {
    /** İçeriğin `onOpenAutoFocus`'unda çağrılır. */
    rememberOpener: React.useCallback(() => {
      opener.current = document.activeElement as HTMLElement | null;
    }, []),
    handleCloseAutoFocus: (event: Event) => {
      onCloseAutoFocus?.(event);
      if (event.defaultPrevented) return;
      const target = opener.current;
      if (!target || target === document.body || !target.isConnected) return;
      event.preventDefault();
      target.focus();
    },
  };
}
