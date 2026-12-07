/** `streakTracker` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Günlük seri",
  unit: "gün",
  summary: (title: string, current: number, longest: number, unit: string) =>
    `${title}: mevcut seri ${current} ${unit}, en uzun seri ${longest} ${unit}`,
  longest: (n: number, unit: string) => `En uzun ${n} ${unit}`,
  current: (unit: string) => `${unit} süren seri`,
  daysSummary: (days: number, completed: number) =>
    `Son ${days} günün ${completed} tanesi tamamlandı.`,
  messages: {
    start: "Bugün başla, ilk gününü tamamla!",
    early: "Güzel başlangıç, seriyi büyütmeye devam et!",
    building: (streak: number, unit: string) => `${streak} ${unit} oldu, momentumu koru!`,
    strong: "Alevi söndürme, harika gidiyorsun!",
    legendary: "Efsane seri! Rutinini ustalıkla sürdürüyorsun.",
  },
};

const en: typeof tr = {
  title: "Daily streak",
  unit: "days",
  summary: (title, current, longest, unit) =>
    `${title}: current streak ${current} ${unit}, longest streak ${longest} ${unit}`,
  longest: (n, unit) => `Longest ${n} ${unit}`,
  current: (unit) => `${unit} streak`,
  daysSummary: (days, completed) => `${completed} of the last ${days} days completed.`,
  messages: {
    start: "Start today and complete your first day!",
    early: "Nice start, keep growing your streak!",
    building: (streak, unit) => `${streak} ${unit} in, keep the momentum!`,
    strong: "Keep the flame alive, you're doing great!",
    legendary: "Legendary streak! You're mastering your routine.",
  },
};

export const streakTrackerMessages = { tr, en };
