/** `monthCalendar` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Aylık takvim",
  previous: "Önceki ay",
  next: "Sonraki ay",
  today: "Bugün",
  more: (n: number) => `+${n} daha`,
  events: (n: number) => (n === 0 ? "Etkinlik yok" : `${n} etkinlik`),
  dropped: (label: string) => `${label} gününe eklendi`,
};

const en: typeof tr = {
  label: "Month calendar",
  previous: "Previous month",
  next: "Next month",
  today: "Today",
  more: (n) => `+${n} more`,
  events: (n) => (n === 0 ? "No events" : `${n} ${n === 1 ? "event" : "events"}`),
  dropped: (label) => `Added to ${label}`,
};

export const monthCalendarMessages = { tr, en };
