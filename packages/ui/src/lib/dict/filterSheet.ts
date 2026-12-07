/** `filterSheet` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Filtreler",
  clear: "Temizle",
  apply: "Uygula",
  active: (n: number) => `${n} aktif filtre`,
};

const en: typeof tr = {
  title: "Filters",
  clear: "Clear",
  apply: "Apply",
  active: (n) => `${n} active ${n === 1 ? "filter" : "filters"}`,
};

export const filterSheetMessages = { tr, en };
