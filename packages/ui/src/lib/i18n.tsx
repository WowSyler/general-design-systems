/**
 * DsLocaleProvider — bileşenlerin varsayılan metinleri (aria-label, placeholder,
 * boş durum vb.) için dil sağlayıcısı.
 *
 * - `locale`: "tr" (varsayılan) | "en" | "de" | "fr" | "es" | "it" | "pt" | "pt-BR" | "nl" | "pl" | "ar" | "zh" | "ja"
 *   — yerleşik sözlüğü seçer. Bölgeli kodlar ("de-AT") ana dile çözülür; bilinmeyen diller
 *   metinde "en"e düşer (Intl biçimlendirmesi istenen dilde kalır: `useDsIntlLocale()`).
 * - `messages`: kısmi override; yerleşik sözlüğün üstüne derinlemesine birleşir.
 * - Sağlayıcı yoksa `useDsMessages()` Türkçe sözlüğü döndürür (bugünkü davranış).
 * - Bileşene verilen açık prop/etiket her zaman sözlükten önce gelir.
 *
 * 0.5.2: sağlayıcı ve bağlam sözlük içermez (`lib/i18n-core.tsx`); bileşenler yalnız kendi
 * ad alanlarını yükler. Tam sözlüğü döndüren `useDsMessages()` geriye uyum için burada kalır —
 * yalnız onu çağıran tüketici tüm `tr` + `en` sözlüğünü paketine alır.
 */
"use client";

import * as React from "react";

import { DsLocaleContext } from "./i18n-core";
import { mergeMessages } from "./merge-messages";
import { en, tr, type DsMessages } from "./messages";

export {
  DsLocaleProvider,
  useDsLocale,
  useDsIntlLocale,
  useDsMessagesFor,
  type DsLocaleProviderProps,
} from "./i18n-core";

/** Etkin tam sözlük (sağlayıcı yoksa `tr`). Bileşen içinde `useDsMessagesFor` tercih edin. */
export function useDsMessages(): DsMessages {
  const ctx = React.useContext(DsLocaleContext);
  return React.useMemo(
    () => mergeMessages(ctx.locale === "tr" ? tr : en, ctx.messages),
    [ctx],
  );
}
