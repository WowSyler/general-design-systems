/** `paywall` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  close: "Kapat",
  features: "Plana dahil olanlar",
  plans: "Plan seçenekleri",
  subscribe: "Devam et",
  restore: "Satın alımları geri yükle",
};

const en: typeof tr = {
  close: "Close",
  features: "Included in the plan",
  plans: "Plan options",
  subscribe: "Continue",
  restore: "Restore purchases",
};

export const paywallMessages = { tr, en };
