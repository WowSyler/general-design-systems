/** `ratingSummary` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  reviews: "değerlendirme",
  summary: (average: string, max: number, count: string, label: string) =>
    `Ortalama puan ${average} / ${max}, ${count} ${label}`,
};

const en: typeof tr = {
  reviews: "reviews",
  summary: (average, max, count, label) =>
    `Average rating ${average} / ${max}, ${count} ${label}`,
};

export const ratingSummaryMessages = { tr, en };
