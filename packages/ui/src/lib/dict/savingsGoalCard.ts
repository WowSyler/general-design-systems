/** `savingsGoalCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  cta: "Para ekle",
  fallbackName: "Tasarruf hedefi",
  reachedLabel: (name: string, saved: string) => `${name} hedefine ulaşıldı: ${saved}`,
  progressSummary: (
    name: string,
    saved: string,
    target: string,
    percent: number,
    remaining: string,
  ) => `${name}: ${saved} / ${target}, yüzde ${percent}, kalan ${remaining}`,
  completed: "Hedef tamamlandı",
  remaining: (amount: string) => `Kalan ${amount}`,
  reached: "Ulaşıldı",
  progress: (name: string) => `${name} ilerlemesi`,
  estimated: "Tahmini tamamlanma:",
};

const en: typeof tr = {
  cta: "Add money",
  fallbackName: "Savings goal",
  reachedLabel: (name, saved) => `${name} goal reached: ${saved}`,
  progressSummary: (name, saved, target, percent, remaining) =>
    `${name}: ${saved} / ${target}, ${percent} percent, ${remaining} remaining`,
  completed: "Goal completed",
  remaining: (amount) => `${amount} remaining`,
  reached: "Reached",
  progress: (name) => `${name} progress`,
  estimated: "Estimated completion:",
};

export const savingsGoalCardMessages = { tr, en };
