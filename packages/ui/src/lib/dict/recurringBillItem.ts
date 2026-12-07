/** `recurringBillItem` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  period: { monthly: "Aylık", yearly: "Yıllık" },
  periodSuffix: { monthly: "/ay", yearly: "/yıl" },
  paused: "Duraklatıldı",
  overdue: (days: number) => `${days} gün gecikti`,
  dueToday: "Bugün ödenecek",
  daysLeft: (days: number) => `${days} gün kaldı`,
  fallbackName: "Abonelik",
  nextPayment: "Sonraki ödeme:",
};

const en: typeof tr = {
  period: { monthly: "Monthly", yearly: "Yearly" },
  periodSuffix: { monthly: "/mo", yearly: "/yr" },
  paused: "Paused",
  overdue: (days) => `${days} days overdue`,
  dueToday: "Due today",
  daysLeft: (days) => `${days} days left`,
  fallbackName: "Subscription",
  nextPayment: "Next payment:",
};

export const recurringBillItemMessages = { tr, en };
