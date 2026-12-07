/** `quantity` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = { decrement: "Azalt", increment: "Artır" };

const en: typeof tr = { decrement: "Decrease", increment: "Increase" };

export const quantityMessages = { tr, en };
