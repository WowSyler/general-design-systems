/** `donutChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (segments: string) => `Halka grafik: ${segments}`,
  segment: (label: string, percent: number) => `${label} yüzde ${percent}`,
};

const en: typeof tr = {
  summary: (segments) => `Donut chart: ${segments}`,
  segment: (label, percent) => `${label} ${percent} percent`,
};

export const donutChartMessages = { tr, en };
