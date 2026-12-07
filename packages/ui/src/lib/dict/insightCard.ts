/** `insightCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  region: "AI analizi",
  confidence: "Güven",
  risk: "Risk skoru",
  riskLevels: { low: "Düşük", medium: "Orta", high: "Yüksek" },
  reasons: "Gerekçeler",
  accept: "Kabul et",
  reject: "Reddet",
  disclosure: "AI ile oluşturuldu — önemli kararlardan önce sonucu doğrulayın.",
  loading: "Analiz hazırlanıyor",
  streaming: "Analiz oluşturuluyor…",
};

const en: typeof tr = {
  region: "AI analysis",
  confidence: "Confidence",
  risk: "Risk score",
  riskLevels: { low: "Low", medium: "Medium", high: "High" },
  reasons: "Reasons",
  accept: "Accept",
  reject: "Reject",
  disclosure: "Generated with AI — verify the result before important decisions.",
  loading: "Preparing analysis",
  streaming: "Generating analysis…",
};

export const insightCardMessages = { tr, en };
