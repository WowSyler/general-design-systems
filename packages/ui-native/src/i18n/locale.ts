/**
 * Dil yardımcıları (RN) — desteklenen diller, dil kodu çözümleme, Intl yerel ayarı
 * ve çoğul seçimi. Sözlükler (`locales/*.ts`) parametreli metinlerde `plural()`
 * kullanır; Intl.PluralRules yoksa (eski Hermes) dile göre basit kurala düşer.
 */
import type { DsLocale } from "./messages";

/** Yerleşik sözlüğü olan diller (tr ve en gömülü; diğerleri ayrı giriş noktası). */
export const DS_LOCALES: readonly DsLocale[] = ["tr", "en", "de", "fr", "es", "it", "pt", "pt-BR", "nl", "pl", "ar", "zh", "ja"];

/** Sağdan sola yazılan diller. */
export const DS_RTL_LOCALES: readonly DsLocale[] = ["ar"];

const INTL_TAGS: Record<DsLocale, string> = {
  tr: "tr-TR",
  en: "en-US",
  de: "de-DE",
  fr: "fr-FR",
  es: "es-ES",
  it: "it-IT",
  pt: "pt-PT",
  "pt-BR": "pt-BR",
  nl: "nl-NL",
  pl: "pl-PL",
  ar: "ar",
  zh: "zh-CN",
  ja: "ja-JP",
};

function isDsLocale(value: string): value is DsLocale {
  return (DS_LOCALES as readonly string[]).includes(value);
}

/**
 * Serbest dil kodunu yerleşik dile çevirir: "de-AT" → "de", "pt_BR" → "pt-BR",
 * "pt" / "pt-PT" → "pt", "ar-SA" → "ar", "zh-Hans-CN" / "zh-TW" → "zh", "ja-JP" → "ja".
 * Bilinmeyen diller "en"e düşer; değer verilmezse "tr" (sağlayıcısız varsayılan).
 * Intl biçimlendirmesi için istenen dili koruyan karşılığı: `resolveDsIntlLocale`.
 */
export function resolveDsLocale(locale: string | undefined): DsLocale {
  if (locale === undefined || locale.length === 0) return "tr";
  const [base = "", region = ""] = locale.toLowerCase().split(/[-_]/);
  if (base === "pt" && region === "br") return "pt-BR";
  return isDsLocale(base) ? base : "en";
}

/**
 * Intl biçimlendirme etiketi — sözlük düşse bile İSTENEN dil: "ko" → "ko", "zh-TW" → "zh-TW",
 * "de-AT" → "de-AT", "pt_BR" → "pt-BR". Bölgesiz yerleşik dil varsayılan bölgesini alır
 * ("de" → "de-DE", "zh" → "zh-CN"); geçersiz etiket (ya da Intl'siz Hermes) yerleşik dilin etiketine düşer.
 */
export function resolveDsIntlLocale(locale: string | undefined): string {
  const fallback = INTL_TAGS[resolveDsLocale(locale)];
  if (locale === undefined || locale.length === 0) return fallback;
  const tag = locale.replace(/_/g, "-");
  if (isDsLocale(tag)) return INTL_TAGS[tag];
  try {
    const [canonical] = Intl.getCanonicalLocales(tag);
    return canonical ?? fallback;
  } catch {
    return fallback;
  }
}

/** DsLocale → Intl yerel ayarı (ör. "de" → "de-DE"); bilinmeyen kod olduğu gibi döner. */
export function intlLocale(locale: DsLocale | string): string {
  return isDsLocale(locale) ? INTL_TAGS[locale] : locale;
}

/** Dil sağdan sola mı yazılır (ar)? */
export function isRtlLocale(locale: DsLocale | string): boolean {
  return (DS_RTL_LOCALES as readonly string[]).includes(resolveDsLocale(locale));
}

/**
 * Çoğul biçimleri (CLDR kategorileri). `one` ve `other` zorunlu; diğerleri dil
 * gerektiriyorsa verilir — pl: `few` (2–4) / `many` (5+), ar: `zero`/`two`/`few`/`many`.
 * Verilmeyen kategori `other`a düşer.
 */
export interface PluralForms {
  one: string;
  other: string;
  zero?: string;
  two?: string;
  few?: string;
  many?: string;
}

type PluralCategory = keyof PluralForms;

/** Intl.PluralRules yoksa (eski Hermes) kullanılan basit CLDR kuralları. */
function fallbackCategory(locale: string, n: number): PluralCategory {
  const base = locale.toLowerCase().split(/[-_]/)[0];
  const i = Math.floor(Math.abs(n));
  const isInt = Number.isInteger(n);
  if (base === "fr" || base === "pt") return i <= 1 ? "one" : "other";
  if (base === "zh" || base === "ja") return "other";
  if (base === "pl") {
    if (!isInt) return "other";
    if (i === 1) return "one";
    const m10 = i % 10;
    const m100 = i % 100;
    if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return "few";
    return "many";
  }
  if (base === "ar") {
    if (!isInt) return "other";
    if (i === 0) return "zero";
    if (i === 1) return "one";
    if (i === 2) return "two";
    const m100 = i % 100;
    if (m100 >= 3 && m100 <= 10) return "few";
    if (m100 >= 11) return "many";
    return "other";
  }
  return n === 1 ? "one" : "other";
}

/**
 * Sayıya göre çoğul biçimi seçer (Intl.PluralRules; yoksa basit kural).
 * `count` önceden biçimlenmiş metin de olabilir ("1", "1.234", "9+"): yalnız rakamdan
 * oluşan metin sayıya çevrilir, diğerleri (gruplu/kısaltılmış) `many ?? other` sayılır.
 */
export function plural(locale: string, count: number | string, forms: PluralForms): string {
  if (typeof count === "string") {
    const trimmed = count.trim();
    if (!/^\d+$/.test(trimmed)) return forms.many ?? forms.other;
    count = Number(trimmed);
  }
  const n = count;
  let category: string = fallbackCategory(locale, n);
  try {
    if (typeof Intl !== "undefined" && typeof Intl.PluralRules === "function") {
      category = new Intl.PluralRules(intlLocale(locale)).select(n);
    }
  } catch {
    // geri dönüş kuralı kullanılır
  }
  return forms[category as PluralCategory] ?? forms.other;
}
