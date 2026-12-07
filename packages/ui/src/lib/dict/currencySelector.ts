/** `currencySelector` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Para birimi seçin...",
  searchPlaceholder: "Kod, sembol veya ad ara...",
  empty: "Para birimi bulunamadı.",
  selected: (name: string, code: string) => `Para birimi: ${name} (${code})`,
  rate: (rate: string) => `Güncel kur ${rate}`,
};

const en: typeof tr = {
  placeholder: "Select currency...",
  searchPlaceholder: "Search code, symbol or name...",
  empty: "No currency found.",
  selected: (name, code) => `Currency: ${name} (${code})`,
  rate: (rate) => `Current rate ${rate}`,
};

export const currencySelectorMessages = { tr, en };
