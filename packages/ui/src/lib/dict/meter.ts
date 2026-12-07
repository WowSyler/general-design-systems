/** `meter` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  remaining: "kaldı",
  over: "aşıldı",
  remainingCaption: "kalan",
  overCaption: "aşıldı",
  progress: (percent: string) => `İlerleme: ${percent}`,
};

const en: typeof tr = {
  remaining: "left",
  over: "over",
  remainingCaption: "remaining",
  overCaption: "over",
  progress: (percent) => `Progress: ${percent}`,
};

export const meterMessages = { tr, en };
