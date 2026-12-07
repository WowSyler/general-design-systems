/** `combobox` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Seçim yapın…",
  searchPlaceholder: "Ara…",
  empty: "Sonuç bulunamadı.",
};

const en: typeof tr = {
  placeholder: "Select…",
  searchPlaceholder: "Search…",
  empty: "No results found.",
};

export const comboboxMessages = { tr, en };
