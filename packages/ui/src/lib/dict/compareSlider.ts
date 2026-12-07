/** `compareSlider` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  before: "Önce",
  after: "Sonra",
  label: (before: string, after: string) => `${before} / ${after} karşılaştırması`,
};

const en: typeof tr = {
  before: "Before",
  after: "After",
  label: (before, after) => `${before} / ${after} comparison`,
};

export const compareSliderMessages = { tr, en };
