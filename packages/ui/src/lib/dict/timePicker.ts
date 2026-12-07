/** `timePicker` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Saat seçici",
  hour: "Saat",
  minute: "Dakika",
  period: "Öğleden önce / sonra",
};

const en: typeof tr = { label: "Time picker", hour: "Hour", minute: "Minute", period: "AM / PM" };

export const timePickerMessages = { tr, en };
