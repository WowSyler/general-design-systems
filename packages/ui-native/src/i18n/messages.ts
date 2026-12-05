/**
 * Yerleşik sözlükler (React Native). `tr` bileşenlerin bugüne kadarki sabit
 * metinlerini BİREBİR içerir. Web paketindeki sözlükle anahtarlar kısmen ortaktır
 * ama metinler platforma özgü olabilir (ör. web "Şifre", native "Parola").
 */
export const tr = {
  banner: { close: "Kapat" },
  datePicker: { previousMonth: "Önceki ay", nextMonth: "Sonraki ay" },
  searchBar: { clear: "Aramayı temizle" },
  periodSwitcher: { granularity: "Dönem türü", previous: "Önceki dönem", next: "Sonraki dönem" },
  productCard: { addFavorite: "Favorilere ekle", removeFavorite: "Favorilerden çıkar" },
  passwordInput: { show: "Parolayı göster", hide: "Parolayı gizle" },
  spinner: { label: "Yükleniyor" },
  quantity: { decrement: "Azalt", increment: "Artır" },
  progress: { label: "İlerleme" },
  slider: { label: "Kaydırıcı" },
};

export type DsMessages = typeof tr;
export type DsLocale = "tr" | "en";

export const en: DsMessages = {
  banner: { close: "Close" },
  datePicker: { previousMonth: "Previous month", nextMonth: "Next month" },
  searchBar: { clear: "Clear search" },
  periodSwitcher: { granularity: "Period type", previous: "Previous period", next: "Next period" },
  productCard: { addFavorite: "Add to favorites", removeFavorite: "Remove from favorites" },
  passwordInput: { show: "Show password", hide: "Hide password" },
  spinner: { label: "Loading" },
  quantity: { decrement: "Decrease", increment: "Increase" },
  progress: { label: "Progress" },
  slider: { label: "Slider" },
};

export const dsMessages: Record<DsLocale, DsMessages> = { tr, en };

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};
export type DsMessagesOverride = DeepPartial<DsMessages>;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function mergeMessages<T>(base: T, override?: DeepPartial<T>): T {
  if (!override) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
    if (value === undefined) continue;
    const current = out[key];
    out[key] = isPlainObject(current) && isPlainObject(value) ? mergeMessages(current, value) : value;
  }
  return out as T;
}
