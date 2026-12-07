/** `numericKeypad` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Tutar",
  group: "Sayısal tuş takımı",
  decimal: "Ondalık virgül",
  backspace: "Geri sil",
};

const en: typeof tr = {
  label: "Amount",
  group: "Numeric keypad",
  decimal: "Decimal comma",
  backspace: "Backspace",
};

export const numericKeypadMessages = { tr, en };
