/** `setupProgress` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Kurulum ilerlemesi",
  complete: "Kurulum tamamlandı",
  status: (current: number, total: number) => `${total} adımdan ${current} tanesi tamam`,
};

const en: typeof tr = {
  label: "Setup progress",
  complete: "Setup complete",
  status: (current, total) => `${current} of ${total} steps done`,
};

export const setupProgressMessages = { tr, en };
