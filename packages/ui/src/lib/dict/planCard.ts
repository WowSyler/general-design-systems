/** `planCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  highlight: "En Popüler",
  current: "Mevcut plan",
  /** `features` öğesi `{ included: false }` iken ekran okuyucu eki (0.5.3). */
  notIncluded: "Dahil değil",
};

const en: typeof tr = { highlight: "Most Popular", current: "Current plan", notIncluded: "Not included" };

export const planCardMessages = { tr, en };
