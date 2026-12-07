/** `routineChecklist` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Cilt Bakım Rutini",
  am: "Sabah",
  pm: "Akşam",
  progress: "Günlük ilerleme",
  progressLabel: "Günlük rutin ilerlemesi",
  step: (n: number) => `${n}. adım`,
};

const en: typeof tr = {
  title: "Skincare Routine",
  am: "Morning",
  pm: "Evening",
  progress: "Daily progress",
  progressLabel: "Daily routine progress",
  step: (n) => `Step ${n}`,
};

export const routineChecklistMessages = { tr, en };
