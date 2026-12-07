/** `ratingInput` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Puanlama",
  valueText: (value: string, max: number) => `${max} üzerinden ${value}`,
};

const en: typeof tr = {
  label: "Rating",
  valueText: (value, max) => `${value} out of ${max}`,
};

export const ratingInputMessages = { tr, en };
