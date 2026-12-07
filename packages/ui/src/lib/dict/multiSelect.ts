/** `multiSelect` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Seçim yapın…",
  searchPlaceholder: "Ara…",
  empty: "Sonuç bulunamadı.",
  create: (query: string) => `"${query}" ekle`,
  remove: (label: string) => `${label} etiketini kaldır`,
  selected: "seçildi",
};

const en: typeof tr = {
  placeholder: "Select…",
  searchPlaceholder: "Search…",
  empty: "No results found.",
  create: (query) => `Add "${query}"`,
  remove: (label) => `Remove ${label}`,
  selected: "selected",
};

export const multiSelectMessages = { tr, en };
