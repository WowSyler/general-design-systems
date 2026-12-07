/** `moneyAmount` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  currency: { TRY: "Türk lirası", USD: "ABD doları", EUR: "euro" },
  minus: "eksi ",
  plus: "artı ",
};

const en: typeof tr = {
  currency: { TRY: "Turkish lira", USD: "US dollars", EUR: "euros" },
  minus: "minus ",
  plus: "plus ",
};

export const moneyAmountMessages = { tr, en };
