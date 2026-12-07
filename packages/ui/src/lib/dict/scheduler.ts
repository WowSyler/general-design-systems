/** `scheduler` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Planlayıcı",
  toolbar: "Planlayıcı araçları",
  previousDay: "Önceki gün",
  nextDay: "Sonraki gün",
  previousWeek: "Önceki hafta",
  nextWeek: "Sonraki hafta",
  today: "Bugün",
  view: "Görünüm",
  views: { day: "Gün", week: "Hafta" },
  resource: "Kaynak",
  time: "Saat",
  now: "Şu an",
  instructions:
    "Taşımak için ok tuşlarını, süreyi değiştirmek için Shift ile Yukarı/Aşağı ok tuşlarını, menü için Shift+F10 kullanın.",
  resizeHandle: "Süreyi değiştir",
  moved: (label: string) => `Taşındı: ${label}`,
  resized: (label: string) => `Süre değişti: ${label}`,
  selected: (label: string) => `Seçilen aralık: ${label}`,
  status: {
    confirmed: "Onaylandı",
    pending: "Beklemede",
    completed: "Tamamlandı",
    cancelled: "İptal edildi",
    noshow: "Gelmedi",
  },
};

const en: typeof tr = {
  label: "Scheduler",
  toolbar: "Scheduler tools",
  previousDay: "Previous day",
  nextDay: "Next day",
  previousWeek: "Previous week",
  nextWeek: "Next week",
  today: "Today",
  view: "View",
  views: { day: "Day", week: "Week" },
  resource: "Resource",
  time: "Time",
  now: "Now",
  instructions:
    "Use the arrow keys to move, Shift with Up/Down arrows to change the duration, and Shift+F10 for the menu.",
  resizeHandle: "Change duration",
  moved: (label) => `Moved: ${label}`,
  resized: (label) => `Duration changed: ${label}`,
  selected: (label) => `Selected range: ${label}`,
  status: {
    confirmed: "Confirmed",
    pending: "Pending",
    completed: "Completed",
    cancelled: "Cancelled",
    noshow: "No-show",
  },
};

export const schedulerMessages = { tr, en };
