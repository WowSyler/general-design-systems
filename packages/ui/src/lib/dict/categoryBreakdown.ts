/** `categoryBreakdown` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: (items: string) => `Kategori dağılımı: ${items}`,
  item: (label: string, percent: number) => `${label} yüzde ${percent}`,
  fallbackLabel: (n: number) => `Kategori ${n}`,
};

const en: typeof tr = {
  label: (items: string) => `Category breakdown: ${items}`,
  item: (label: string, percent: number) => `${label} ${percent} percent`,
  fallbackLabel: (n: number) => `Category ${n}`,
};

export const categoryBreakdownMessages = { tr, en };
