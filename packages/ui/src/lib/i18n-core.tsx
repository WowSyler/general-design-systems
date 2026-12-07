/**
 * i18n çekirdeği — sözlük İÇERMEYEN dil bağlamı (0.5.2).
 *
 * `DsLocaleProvider` yalnızca dil kodunu, Intl etiketini ve tüketicinin kısmi
 * `messages` override'ını taşır; yerleşik metinler bileşenin kendi ad alanı
 * modülünden (`lib/dict/<ad>.ts`) `useDsMessagesFor` ile gelir. Böylece sağlayıcı ya da
 * tek bir bileşen tüm `tr` + `en` sözlüklerini istemci paketine çekmez.
 *
 * Tam sözlüğü döndüren genel `useDsMessages()` `lib/i18n.tsx`'tedir (yalnız onu
 * çağıran tüketici tüm sözlüğü öder).
 */
"use client";

import * as React from "react";

import { resolveDsIntlLocale, resolveDsLocale } from "./locale";
import { mergeMessages, type DsMessagesOverride } from "./merge-messages";
import type { DsLocale, DsMessages } from "./messages";

export interface DsLocaleState {
  /** Sözlük dili (yerleşik ya da `en`e düşen). */
  locale: DsLocale;
  /** Intl biçimlendirme etiketi — istenen dil (sözlük düşse bile): "ko" → "ko", "zh-TW" → "zh-TW". */
  intlLocale: string;
  /** Tüketicinin kısmi metinleri (`DsLocaleProvider messages`). */
  messages: DsMessagesOverride | undefined;
}

export const DsLocaleContext = React.createContext<DsLocaleState>({
  locale: "tr",
  intlLocale: "tr-TR",
  messages: undefined,
});

export interface DsLocaleProviderProps {
  /**
   * Yerleşik sözlük. Varsayılan "tr". Bölgeli ya da serbest kod da verilebilir
   * ("de-AT" → "de"); yerleşik sözlüğü olmayan diller metinde "en"e düşer, sayı/tarih
   * biçimlendirmesi (Intl) yine istenen dilde yapılır.
   */
  locale?: DsLocale | (string & {});
  /** Sözlüğün üstüne yazılacak kısmi metinler (ya da `…/locales/<dil>` tam sözlüğü). */
  messages?: DsMessagesOverride;
  children?: React.ReactNode;
}

export function DsLocaleProvider({ locale: localeProp = "tr", messages, children }: DsLocaleProviderProps) {
  const locale = resolveDsLocale(localeProp);
  const intl = resolveDsIntlLocale(localeProp);
  const value = React.useMemo<DsLocaleState>(
    () => ({ locale, intlLocale: intl, messages }),
    [locale, intl, messages],
  );
  return <DsLocaleContext.Provider value={value}>{children}</DsLocaleContext.Provider>;
}

/** Etkin sözlük dili (sağlayıcı yoksa "tr"). */
export function useDsLocale(): DsLocale {
  return React.useContext(DsLocaleContext).locale;
}

/**
 * Etkin Intl etiketi (sağlayıcı yoksa "tr-TR"). Sözlüğü olmayan dil verildiğinde de
 * istenen dili döndürür ("ko" → "ko"); `Intl.NumberFormat` / `Intl.DateTimeFormat` için.
 */
export function useDsIntlLocale(): string {
  return React.useContext(DsLocaleContext).intlLocale;
}

/** Bir ad alanının yerleşik metinleri (`lib/dict/<ad>.ts` → `{ tr, en }`). */
export interface DsNamespaceMessages<T> {
  readonly tr: T;
  readonly en: T;
}

/**
 * Bileşenin kullandığı ad alanlarının etkin metinleri — yerleşik (`tr`, diğer diller
 * için `en` tabanı) + sağlayıcının `messages` override'ı. Dönüş `useDsMessages()` ile
 * aynı şekildedir (`m.dialog.close`), yalnız istenen anahtarları içerir.
 *
 * `dicts` modül seviyesindeki sabit nesnelerden kurulmalıdır (bağımlılık yalnız bağlam).
 */
export function useDsMessagesFor<K extends keyof DsMessages>(dicts: {
  [P in K]: DsNamespaceMessages<DsMessages[P]>;
}): Pick<DsMessages, K> {
  const ctx = React.useContext(DsLocaleContext);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- dicts modül sabitleridir
  return React.useMemo(() => {
    const base = ctx.locale === "tr" ? "tr" : "en";
    const out = {} as Pick<DsMessages, K>;
    for (const key of Object.keys(dicts) as K[]) {
      out[key] = mergeMessages(dicts[key][base], ctx.messages?.[key] as never);
    }
    return out;
  }, [ctx]);
}
