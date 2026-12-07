/** `testimonialCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  rating: (value: number, max: number) => `${value} / ${max} yıldız`,
};

const en: typeof tr = {
  rating: (value, max) => `${value} / ${max} stars`,
};

export const testimonialCardMessages = { tr, en };
