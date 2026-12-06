/**
 * DsLocaleProvider (RN) — bileşenlerin varsayılan erişilebilirlik metinleri için
 * dil sağlayıcısı. Sağlayıcı yoksa Türkçe sözlük kullanılır; bileşene verilen açık
 * `accessibilityLabel`/etiket her zaman önce gelir. Diller: tr, en, de, fr, es, it,
 * pt, pt-BR, nl, pl, ar; bölgeli kodlar ("de-AT") ana dile çözülür, bilinmeyen diller "en"e düşer.
 */
import * as React from "react";

import { resolveDsLocale } from "./locale";
import {
  en,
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
  /** Varsayılan "tr". Bölgeli/serbest kod verilebilir; sözlüğü olmayan diller "en"e düşer. */
  locale?: DsLocale | (string & {});
  messages?: DsMessagesOverride;
  children?: React.ReactNode;
}

export function DsLocaleProvider({ locale: localeProp = "tr", messages, children }: DsLocaleProviderProps): React.JSX.Element {
  const locale = resolveDsLocale(localeProp);
  const value = React.useMemo(
    () => ({ locale, messages: mergeMessages(locale === "tr" ? tr : en, messages) }),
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
