/** `stat` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  trend: { up: "artış", down: "düşüş", neutral: "değişim yok" },
};

const en: typeof tr = {
  trend: { up: "increase", down: "decrease", neutral: "no change" },
};

export const statMessages = { tr, en };
