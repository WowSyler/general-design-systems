/** `confidenceHint` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  high: "Yüksek güven",
  medium: "Orta güven — kontrol etmeniz önerilir",
  low: "Düşük güven — lütfen doğrulayın",
  value: (percent: number) => `Güven %${percent}`,
  verify: "Doğrula",
  verified: "Doğrulandı",
};

const en: typeof tr = {
  high: "High confidence",
  medium: "Medium confidence — review recommended",
  low: "Low confidence — please verify",
  value: (percent) => `Confidence ${percent}%`,
  verify: "Verify",
  verified: "Verified",
};

export const confidenceHintMessages = { tr, en };
