/** `priceTag` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  current: (price: string) => `Güncel fiyat ${price}`,
  previous: (price: string) => `önceki fiyat ${price}`,
  discount: (percent: number) => `yüzde ${percent} indirim`,
  negotiableAria: "pazarlığa açık",
  negotiable: "Pazarlığa açık",
};

const en: typeof tr = {
  current: (price) => `Current price ${price}`,
  previous: (price) => `previous price ${price}`,
  discount: (percent) => `${percent} percent off`,
  negotiableAria: "negotiable",
  negotiable: "Negotiable",
};

export const priceTagMessages = { tr, en };
