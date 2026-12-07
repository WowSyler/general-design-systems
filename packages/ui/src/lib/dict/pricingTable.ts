/** `pricingTable` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  included: "Dahil",
  notIncluded: "Dahil değil",
  popular: "En Popüler",
};

const en: typeof tr = {
  included: "Included",
  notIncluded: "Not included",
  popular: "Most Popular",
};

export const pricingTableMessages = { tr, en };
