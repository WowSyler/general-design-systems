/** `miniCartBadge` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = { label: (count: string) => `Sepet: ${count} ürün` };

const en: typeof tr = { label: (count) => `Cart: ${count} items` };

export const miniCartBadgeMessages = { tr, en };
