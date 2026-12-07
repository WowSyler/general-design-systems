/** `lineChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (series: string) => `Çizgi grafik: ${series}`,
  series: (label: string, count: number, last: number | string) =>
    `${label} serisi ${count} nokta, son değer ${last}`,
  noValue: "yok",
  empty: "Çizgi grafik: veri yok",
};

const en: typeof tr = {
  summary: (series) => `Line chart: ${series}`,
  series: (label, count, last) => `${label} series ${count} points, last value ${last}`,
  noValue: "none",
  empty: "Line chart: no data",
};

export const lineChartMessages = { tr, en };
