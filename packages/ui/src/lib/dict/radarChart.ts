/** `radarChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (axes: string) => `Radar grafik. Eksenler: ${axes}. `,
  empty: "Radar grafik: veri yok",
};

const en: typeof tr = {
  summary: (axes) => `Radar chart. Axes: ${axes}. `,
  empty: "Radar chart: no data",
};

export const radarChartMessages = { tr, en };
