/** `heatCalendar` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Yoğunluk takvimi",
  summary: (label: string, weeks: number, days: number, active: number) =>
    `${label}: ${weeks} hafta, ${days} gün, ${active} aktif gün`,
  less: "Az",
  more: "Çok",
};

const en: typeof tr = {
  label: "Activity calendar",
  summary: (label, weeks, days, active) =>
    `${label}: ${weeks} weeks, ${days} days, ${active} active days`,
  less: "Less",
  more: "More",
};

export const heatCalendarMessages = { tr, en };
