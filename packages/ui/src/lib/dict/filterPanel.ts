/** `filterPanel` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  apply: "Filtreleri uygula",
  clear: "Temizle",
  title: "Filtreler",
  range: (title: string) => `${title} aralığı`,
  min: (title: string) => `${title} en düşük değer`,
  max: (title: string) => `${title} en yüksek değer`,
  active: (n: number) => `${n} aktif`,
};

const en: typeof tr = {
  apply: "Apply filters",
  clear: "Clear",
  title: "Filters",
  range: (title) => `${title} range`,
  min: (title) => `${title} minimum value`,
  max: (title) => `${title} maximum value`,
  active: (n) => `${n} active`,
};

export const filterPanelMessages = { tr, en };
