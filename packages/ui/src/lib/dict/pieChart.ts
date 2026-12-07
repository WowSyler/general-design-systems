/** `pieChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (segments: string) => `Pasta grafik: ${segments}`,
  segment: (label: string, percent: number) => `${label} yüzde ${percent}`,
};

const en: typeof tr = {
  summary: (segments) => `Pie chart: ${segments}`,
  segment: (label, percent) => `${label} ${percent} percent`,
};

export const pieChartMessages = { tr, en };
