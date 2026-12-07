/** `skinMetricCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  status: { good: "İyi", fair: "Orta", attention: "Dikkat" },
  deltaCaption: "önceki analize göre",
  gauge: "gösterge",
  score: "Metrik skoru",
};

const en: typeof tr = {
  status: { good: "Good", fair: "Fair", attention: "Attention" },
  deltaCaption: "vs. previous analysis",
  gauge: "gauge",
  score: "Metric score",
};

export const skinMetricCardMessages = { tr, en };
