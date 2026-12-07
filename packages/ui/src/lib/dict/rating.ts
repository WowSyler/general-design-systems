/** `rating` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: (value: number, max: number) => `${max} üzerinden ${value}`,
};

const en: typeof tr = {
  label: (value, max) => `${value} out of ${max}`,
};

export const ratingMessages = { tr, en };
