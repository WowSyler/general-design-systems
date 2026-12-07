/** `dateRangePicker` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Tarih aralığı seçin",
  daysSelected: (n: number) => `${n} gün seçili`,
  noRange: "Aralık seçilmedi",
  clear: "Temizle",
  apply: "Uygula",
  selected: (range: string) => `Seçili aralık: ${range}`,
  presets: "Hızlı seçim",
};

const en: typeof tr = {
  placeholder: "Pick a date range",
  daysSelected: (n) => `${n} ${n === 1 ? "day" : "days"} selected`,
  noRange: "No range selected",
  clear: "Clear",
  apply: "Apply",
  selected: (range) => `Selected range: ${range}`,
  presets: "Quick select",
};

export const dateRangePickerMessages = { tr, en };
