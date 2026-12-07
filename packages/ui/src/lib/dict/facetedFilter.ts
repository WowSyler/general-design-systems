/** `facetedFilter` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  searchPlaceholder: "Ara…",
  empty: "Sonuç bulunamadı.",
  clear: "Seçilenleri temizle",
  selectedLabel: (title: string, n: number) => `${title}: ${n} seçili`,
  filterLabel: (title: string) => `${title} filtresi`,
  selectedCount: (n: number) => `${n} seçili`,
};

const en: typeof tr = {
  searchPlaceholder: "Search…",
  empty: "No results found.",
  clear: "Clear selection",
  selectedLabel: (title, n) => `${title}: ${n} selected`,
  filterLabel: (title) => `${title} filter`,
  selectedCount: (n) => `${n} selected`,
};

export const facetedFilterMessages = { tr, en };
