/** `dateRangePicker` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Tarih aralığı seçin",
  daysSelected: (n: number) => `${n} gün seçili`,
  noRange: "Aralık seçilmedi",
  clear: "Temizle",
  apply: "Uygula",
  selected: (range: string) => `Seçili aralık: ${range}`,
  presets: "Hızlı seçim",
  presetLabels: { today: "Bugün", last7: "Son 7 gün", last30: "Son 30 gün", thisMonth: "Bu ay", lastMonth: "Geçen ay" },
};

const en: typeof tr = {
  placeholder: "Pick a date range",
  daysSelected: (n) => `${n} ${n === 1 ? "day" : "days"} selected`,
  noRange: "No range selected",
  clear: "Clear",
  apply: "Apply",
  selected: (range) => `Selected range: ${range}`,
  presets: "Quick select",
  presetLabels: { today: "Today", last7: "Last 7 days", last30: "Last 30 days", thisMonth: "This month", lastMonth: "Last month" },
};

export const dateRangePickerMessages = { tr, en };
