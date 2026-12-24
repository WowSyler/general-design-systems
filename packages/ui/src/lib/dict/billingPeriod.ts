/** `billingPeriod` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Faturalama dönemi",
  monthly: "Aylık",
  yearly: "Yıllık",
};

const en: typeof tr = {
  label: "Billing period",
  monthly: "Monthly",
  yearly: "Yearly",
};

export const billingPeriodMessages = { tr, en };
