/** `image` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = { error: "Görsel yüklenemedi", loading: "Görsel yükleniyor" };

const en: typeof tr = { error: "Image failed to load", loading: "Loading image" };

export const imageMessages = { tr, en };
