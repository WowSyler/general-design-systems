/** `serviceCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  reserve: "Rezervasyon",
  from: "başlangıç",
  duration: (duration: string) => `süre ${duration}`,
  priceFrom: (price: string) => `başlangıç fiyatı ${price}`,
  minutes: (n: number) => `${n} dk`,
  hours: (h: number) => `${h} sa`,
  hoursMinutes: (h: number, min: number) => `${h} sa ${min} dk`,
};

const en: typeof tr = {
  reserve: "Book",
  from: "from",
  duration: (duration) => `duration ${duration}`,
  priceFrom: (price) => `starting at ${price}`,
  minutes: (n) => `${n} min`,
  hours: (h) => `${h} h`,
  hoursMinutes: (h, min) => `${h} h ${min} min`,
};

export const serviceCardMessages = { tr, en };
