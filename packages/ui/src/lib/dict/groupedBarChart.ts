/** `groupedBarChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (categories: string, series: string) =>
    `Gruplu çubuk grafik. Kategoriler: ${categories}. ${series}`,
  series: (label: string, values: string) => `${label} serisi değerleri ${values}`,
  empty: "Gruplu çubuk grafik: veri yok",
};

const en: typeof tr = {
  summary: (categories, series) => `Grouped bar chart. Categories: ${categories}. ${series}`,
  series: (label, values) => `${label} series values ${values}`,
  empty: "Grouped bar chart: no data",
};

export const groupedBarChartMessages = { tr, en };
