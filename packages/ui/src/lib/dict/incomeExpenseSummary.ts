/** `incomeExpenseSummary` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  heading: "Gelir-Gider Özeti",
  income: "Gelir",
  expense: "Gider",
  net: "Net bakiye",
  ratio: (income: number, expense: number) => `Gelir yüzde ${income}, gider yüzde ${expense}`,
};

const en: typeof tr = {
  heading: "Income & Expense Summary",
  income: "Income",
  expense: "Expenses",
  net: "Net balance",
  ratio: (income, expense) => `Income ${income} percent, expenses ${expense} percent`,
};

export const incomeExpenseSummaryMessages = { tr, en };
