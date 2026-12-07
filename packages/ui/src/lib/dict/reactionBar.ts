/** `reactionBar` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  add: "Tepki ekle",
  count: (label: string, count: number) => `${label}, ${count} tepki`,
};

const en: typeof tr = {
  add: "Add reaction",
  count: (label, count) => `${label}, ${count} reactions`,
};

export const reactionBarMessages = { tr, en };
