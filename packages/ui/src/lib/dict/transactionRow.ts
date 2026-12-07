/** `transactionRow` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = { type: { income: "gelir", expense: "gider" } };

const en: typeof tr = { type: { income: "income", expense: "expense" } };

export const transactionRowMessages = { tr, en };
