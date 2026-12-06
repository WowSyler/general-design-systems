/**
 * DsLocaleProvider — bileşenlerin varsayılan metinleri (aria-label, placeholder,
 * boş durum vb.) için dil sağlayıcısı.
 *
 * - `locale`: "tr" (varsayılan) | "en" | "de" | "fr" | "es" | "it" | "pt" | "pt-BR" | "nl" | "pl" | "ar" — yerleşik
 *   sözlüğü seçer. Bölgeli kodlar ("de-AT") ana dile çözülür; bilinmeyen diller "en"e düşer.
 * - `messages`: kısmi override; yerleşik sözlüğün üstüne derinlemesine birleşir.
 * - Sağlayıcı yoksa `useDsMessages()` Türkçe sözlüğü döndürür (bugünkü davranış).
 * - Bileşene verilen açık prop/etiket her zaman sözlükten önce gelir.
 */
"use client";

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

interface DsLocaleContextValue {
  locale: DsLocale;
  messages: DsMessages;
}

const DsLocaleContext = React.createContext<DsLocaleContextValue>({
  locale: "tr",
  messages: tr,
});

export interface DsLocaleProviderProps {
  /**
   * Yerleşik sözlük. Varsayılan "tr". Bölgeli ya da serbest kod da verilebilir
   * ("de-AT" → "de"); yerleşik sözlüğü olmayan diller "en"e düşer.
   */
  locale?: DsLocale | (string & {});
  /** Sözlüğün üstüne yazılacak kısmi metinler. */
  messages?: DsMessagesOverride;
  children?: React.ReactNode;
}

export function DsLocaleProvider({ locale: localeProp = "tr", messages, children }: DsLocaleProviderProps) {
  const locale = resolveDsLocale(localeProp);
  const value = React.useMemo<DsLocaleContextValue>(
    () => ({ locale, messages: mergeMessages(locale === "tr" ? tr : en, messages) }),
    [locale, messages],
  );
  return <DsLocaleContext.Provider value={value}>{children}</DsLocaleContext.Provider>;
}

/** Etkin sözlük (sağlayıcı yoksa `tr`). */
export function useDsMessages(): DsMessages {
  return React.useContext(DsLocaleContext).messages;
}

/** Etkin dil kodu (sağlayıcı yoksa "tr"). */
export function useDsLocale(): DsLocale {
  return React.useContext(DsLocaleContext).locale;
}
