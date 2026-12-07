/** `colorPicker` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Renk seçilmedi",
  label: "Renk seç",
  palette: "Renk paleti",
  recent: "Son kullanılanlar",
  recentColors: "Son kullanılan renkler",
  custom: "Özel renk (HEX)",
  customInput: "Özel HEX renk kodu",
  applyCustom: "Özel rengi uygula",
  invalid: "Geçerli bir HEX kodu girin (örn. #1c1c1e).",
};

const en: typeof tr = {
  placeholder: "No color selected",
  label: "Pick a color",
  palette: "Color palette",
  recent: "Recently used",
  recentColors: "Recently used colors",
  custom: "Custom color (HEX)",
  customInput: "Custom HEX color code",
  applyCustom: "Apply custom color",
  invalid: "Enter a valid HEX code (e.g. #1c1c1e).",
};

export const colorPickerMessages = { tr, en };
