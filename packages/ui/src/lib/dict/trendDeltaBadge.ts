/** `trendDeltaBadge` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  direction: { up: "yükseliş", down: "düşüş", flat: "değişim yok" },
};

const en: typeof tr = {
  direction: { up: "up", down: "down", flat: "no change" },
};

export const trendDeltaBadgeMessages = { tr, en };
