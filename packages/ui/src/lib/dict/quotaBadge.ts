/** `quotaBadge` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  usage: (used: string, limit: string) => `${limit} hakkın ${used} tanesi kullanıldı`,
  exhausted: "Kota doldu",
};

const en: typeof tr = {
  usage: (used, limit) => `${used} of ${limit} used`,
  exhausted: "Quota reached",
};

export const quotaBadgeMessages = { tr, en };
