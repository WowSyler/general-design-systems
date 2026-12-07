/** `scatterPlot` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (axes: string, series: string) => `Dağılım grafiği${axes}: ${series}`,
  series: (label: string, count: number) => `${label} serisi ${count} nokta`,
  empty: "Dağılım grafiği: veri yok",
};

const en: typeof tr = {
  summary: (axes, series) => `Scatter plot${axes}: ${series}`,
  series: (label, count) => `${label} series ${count} points`,
  empty: "Scatter plot: no data",
};

export const scatterPlotMessages = { tr, en };
