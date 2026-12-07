/** `accountCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  balance: "Bakiye",
  types: { bank: "Banka hesabı", cash: "Nakit", credit: "Kredi kartı" },
};

const en: typeof tr = {
  balance: "Balance",
  types: { bank: "Bank account", cash: "Cash", credit: "Credit card" },
};

export const accountCardMessages = { tr, en };
