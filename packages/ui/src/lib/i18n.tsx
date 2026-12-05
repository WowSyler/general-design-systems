/**
 * DsLocaleProvider — bileşenlerin varsayılan metinleri (aria-label, placeholder,
 * boş durum vb.) için dil sağlayıcısı.
 *
 * - `locale`: "tr" (varsayılan) | "en" — yerleşik sözlüğü seçer.
 * - `messages`: kısmi override; yerleşik sözlüğün üstüne derinlemesine birleşir.
 * - Sağlayıcı yoksa `useDsMessages()` Türkçe sözlüğü döndürür (bugünkü davranış).
 * - Bileşene verilen açık prop/etiket her zaman sözlükten önce gelir.
 */
"use client";

import * as React from "react";

import {
  dsMessages,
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
  /** Yerleşik sözlük. Varsayılan "tr". */
  locale?: DsLocale;
  /** Sözlüğün üstüne yazılacak kısmi metinler. */
  messages?: DsMessagesOverride;
  children?: React.ReactNode;
}

export function DsLocaleProvider({ locale = "tr", messages, children }: DsLocaleProviderProps) {
  const value = React.useMemo<DsLocaleContextValue>(
    () => ({ locale, messages: mergeMessages(dsMessages[locale] ?? tr, messages) }),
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
