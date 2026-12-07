/** `weeklyHours` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Haftalık çalışma saatleri",
  open: "Açık",
  closed: "Kapalı",
  openDay: (day: string) => `${day} açık`,
  start: (day: string, n: number) => `${day}, ${n}. aralık başlangıç saati`,
  end: (day: string, n: number) => `${day}, ${n}. aralık bitiş saati`,
  addRange: "Aralık ekle",
  addRangeFor: (day: string) => `${day} için aralık ekle`,
  removeRange: (day: string, n: number) => `${day}, ${n}. aralığı kaldır`,
  copyToAll: "Tümüne kopyala",
  copyToAllFrom: (day: string) => `${day} saatlerini tüm günlere kopyala`,
  errors: {
    invalid: "Geçerli bir saat girin.",
    endBeforeStart: "Bitiş saati başlangıçtan sonra olmalı.",
    overlap: "Bu aralık başka bir aralıkla çakışıyor.",
  },
};

const en: typeof tr = {
  label: "Weekly working hours",
  open: "Open",
  closed: "Closed",
  openDay: (day) => `${day} open`,
  start: (day, n) => `${day}, range ${n} start time`,
  end: (day, n) => `${day}, range ${n} end time`,
  addRange: "Add range",
  addRangeFor: (day) => `Add range for ${day}`,
  removeRange: (day, n) => `Remove ${day} range ${n}`,
  copyToAll: "Copy to all",
  copyToAllFrom: (day) => `Copy ${day} hours to all days`,
  errors: {
    invalid: "Enter a valid time.",
    endBeforeStart: "End time must be after the start time.",
    overlap: "This range overlaps another range.",
  },
};

export const weeklyHoursMessages = { tr, en };
