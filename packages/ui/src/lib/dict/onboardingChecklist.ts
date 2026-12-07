/** `onboardingChecklist` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  close: "Kapat",
  progress: "Kurulum ilerlemesi",
  count: (done: number, total: number) => `${done}/${total} tamamlandı`,
  start: "Başla",
  done: "Tamamlandı",
};

const en: typeof tr = {
  close: "Close",
  progress: "Setup progress",
  count: (done, total) => `${done}/${total} completed`,
  start: "Start",
  done: "Completed",
};

export const onboardingChecklistMessages = { tr, en };
