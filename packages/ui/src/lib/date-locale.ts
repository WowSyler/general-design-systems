/**
 * DS dili → date-fns yerel ayarı (0.6) — DatePicker / DateRangePicker için.
 *
 * Tüm date-fns dillerini pakete çekmemek için yalnız zaten paketteki iki dil eşlenir:
 * `tr` (DS varsayılanı; picker'lar önceden de içeriyordu) ve `en-US` (react-day-picker'ın
 * varsayılanı, her takvim paketinde zaten var). Diğer dillerde date-fns yerel ayarı
 * döndürülmez: tetik metni ve takvim başlığı/gün adları `Intl` ile istenen dilde üretilir.
 * Tam yerelleştirme (hafta başlangıcı, gün düğmesi adları, bicim kalıbı) için tüketici
 * kendi dilini verir: `import { de } from "react-day-picker/locale"` → `<DatePicker locale={de} />`.
 */
"use client";

import type { Locale } from "date-fns";
import { enUS, tr } from "date-fns/locale";

import { useDsIntlLocale } from "./i18n-core";

/** Intl etiketinden (ör. "tr-TR", "en-US") paketteki date-fns yerel ayarına; eşleşme yoksa undefined. */
export function bundledDateFnsLocale(intlTag: string): Locale | undefined {
  const [base = "", region = ""] = intlTag.toLowerCase().split("-");
  if (base === "tr") return tr;
  if (base === "en" && (region === "" || region === "us")) return enUS;
  return undefined;
}

/**
 * Picker'ın kullanacağı date-fns yerel ayarı: açık prop → DS dilinin paketteki karşılığı
 * (tr / en-US) → undefined (Intl ile biçimlenir). Sağlayıcısız varsayılan `tr`dir (önceki davranış).
 */
export function useDsDateFnsLocale(explicit: Locale | undefined): {
  locale: Locale | undefined;
  intlLocale: string;
} {
  const intlLocale = useDsIntlLocale();
  return { locale: explicit ?? bundledDateFnsLocale(intlLocale), intlLocale };
}
