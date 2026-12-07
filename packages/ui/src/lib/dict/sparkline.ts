/** `sparkline` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (count: number, min: number, max: number, last: number) =>
    `Eğilim grafiği: ${count} veri noktası, en düşük ${min}, en yüksek ${max}, son değer ${last}`,
  empty: "Eğilim grafiği: veri yok",
};

const en: typeof tr = {
  summary: (count, min, max, last) =>
    `Trend chart: ${count} data points, min ${min}, max ${max}, last value ${last}`,
  empty: "Trend chart: no data",
};

export const sparklineMessages = { tr, en };
