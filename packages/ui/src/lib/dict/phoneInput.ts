/** `phoneInput` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  searchPlaceholder: "Ülke veya kod ara…",
  empty: "Ülke bulunamadı.",
  number: "Telefon numarası",
  country: (name: string, dial: string) => `Ülke kodu: ${name} (${dial})`,
};

const en: typeof tr = {
  searchPlaceholder: "Search country or code…",
  empty: "No country found.",
  number: "Phone number",
  country: (name, dial) => `Country code: ${name} (${dial})`,
};

export const phoneInputMessages = { tr, en };
