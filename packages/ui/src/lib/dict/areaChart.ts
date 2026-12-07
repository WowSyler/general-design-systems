/** `areaChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (series: string) => `Alan grafiği: ${series}`,
  series: (label: string, count: number, last: number | string) =>
    `${label} serisi ${count} nokta, son değer ${last}`,
  noValue: "yok",
  empty: "Alan grafiği: veri yok",
};

const en: typeof tr = {
  summary: (series) => `Area chart: ${series}`,
  series: (label, count, last) => `${label} series ${count} points, last value ${last}`,
  noValue: "none",
  empty: "Area chart: no data",
};

export const areaChartMessages = { tr, en };
