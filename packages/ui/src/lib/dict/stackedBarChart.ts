/** `stackedBarChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (mode: string, series: string, totals: string) =>
    `Yığınlanmış çubuk grafik (${mode}). Seriler: ${series}. ${totals}.`,
  percentMode: "yüzde yığın",
  absoluteMode: "mutlak değer",
  categoryTotal: (category: string, total: number) => `${category} toplam ${total}`,
  empty: "Yığınlanmış çubuk grafik: veri yok",
};

const en: typeof tr = {
  summary: (mode, series, totals) => `Stacked bar chart (${mode}). Series: ${series}. ${totals}.`,
  percentMode: "percent stacked",
  absoluteMode: "absolute values",
  categoryTotal: (category, total) => `${category} total ${total}`,
  empty: "Stacked bar chart: no data",
};

export const stackedBarChartMessages = { tr, en };
