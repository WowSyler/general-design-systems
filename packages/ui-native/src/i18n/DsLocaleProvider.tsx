/**
 * DsLocaleProvider (RN) — bileşenlerin varsayılan erişilebilirlik metinleri için
 * dil sağlayıcısı. Sağlayıcı yoksa Türkçe sözlük kullanılır; bileşene verilen açık
 * `accessibilityLabel`/etiket her zaman önce gelir.
 */
import * as React from "react";

import {
  dsMessages,
  mergeMessages,
  tr,
  type DsLocale,
  type DsMessages,
  type DsMessagesOverride,
} from "./messages";

const DsLocaleContext = React.createContext<{ locale: DsLocale; messages: DsMessages }>({
  locale: "tr",
  messages: tr,
});

export interface DsLocaleProviderProps {
  locale?: DsLocale;
  messages?: DsMessagesOverride;
  children?: React.ReactNode;
}

export function DsLocaleProvider({ locale = "tr", messages, children }: DsLocaleProviderProps): React.JSX.Element {
  const value = React.useMemo(
    () => ({ locale, messages: mergeMessages(dsMessages[locale] ?? tr, messages) }),
    [locale, messages],
  );
  return <DsLocaleContext.Provider value={value}>{children}</DsLocaleContext.Provider>;
}

export function useDsMessages(): DsMessages {
  return React.useContext(DsLocaleContext).messages;
}

export function useDsLocale(): DsLocale {
  return React.useContext(DsLocaleContext).locale;
}
