/** `rangeCalendar` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Tarih aralığı takvimi",
  noRange: "Tarih aralığı seçilmedi",
  pickEnd: "bitiş tarihini seçin",
  days: (n: number) => `${n} gün`,
};

const en: typeof tr = {
  label: "Date range calendar",
  noRange: "No date range selected",
  pickEnd: "pick an end date",
  days: (n) => `${n} ${n === 1 ? "day" : "days"}`,
};

export const rangeCalendarMessages = { tr, en };
