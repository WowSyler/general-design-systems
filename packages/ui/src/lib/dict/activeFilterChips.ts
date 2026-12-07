/** `activeFilterChips` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  resultNoun: "sonuç",
  clearAll: "Tümünü temizle",
  label: "Aktif filtreler",
  remove: (label: string) => `${label} filtresini kaldır`,
};

const en: typeof tr = {
  resultNoun: "results",
  clearAll: "Clear all",
  label: "Active filters",
  remove: (label: string) => `Remove ${label} filter`,
};

export const activeFilterChipsMessages = { tr, en };
