/** `waterfallChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (segments: string) => `Şelale grafiği. ${segments}.`,
  empty: "Şelale grafiği: veri yok",
};

const en: typeof tr = {
  summary: (segments) => `Waterfall chart. ${segments}.`,
  empty: "Waterfall chart: no data",
};

export const waterfallChartMessages = { tr, en };
