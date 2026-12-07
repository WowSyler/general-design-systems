/** `filterToolbar` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  toolbar: "Liste araçları",
  search: "Ara",
  clearSearch: "Aramayı temizle",
  filter: "Filtrele",
  sort: "Sırala",
  view: "Görünüm değiştir",
  grid: "Grid görünüm",
  list: "Liste görünüm",
  sortBy: (label: string) => `Sırala: ${label}`,
};

const en: typeof tr = {
  toolbar: "List tools",
  search: "Search",
  clearSearch: "Clear search",
  filter: "Filter",
  sort: "Sort",
  view: "Change view",
  grid: "Grid view",
  list: "List view",
  sortBy: (label) => `Sort: ${label}`,
};

export const filterToolbarMessages = { tr, en };
