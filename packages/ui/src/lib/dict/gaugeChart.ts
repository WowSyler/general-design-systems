/** `gaugeChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (value: string, min: number, max: number) =>
    `Gösterge: ${value}. Aralık ${min} ile ${max} arası.`,
};

const en: typeof tr = {
  summary: (value, min, max) => `Gauge: ${value}. Range ${min} to ${max}.`,
};

export const gaugeChartMessages = { tr, en };
