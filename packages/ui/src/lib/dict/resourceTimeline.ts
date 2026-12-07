/** `resourceTimeline` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Kaynak zaman çizelgesi",
  resource: "Kaynak",
  today: "Bugün",
  nights: (n: number) => `${n} gece`,
  instructions:
    "Tarihi değiştirmek için Sol/Sağ, kaynağı değiştirmek için Yukarı/Aşağı, bitişi değiştirmek için Shift ile Sol/Sağ ok tuşlarını kullanın.",
  resizeHandle: "Bitiş tarihini değiştir",
  moved: (label: string) => `Taşındı: ${label}`,
  resized: (label: string) => `Bitiş değişti: ${label}`,
};

const en: typeof tr = {
  label: "Resource timeline",
  resource: "Resource",
  today: "Today",
  nights: (n) => `${n} ${n === 1 ? "night" : "nights"}`,
  instructions:
    "Use Left/Right to change dates, Up/Down to change the resource, and Shift with Left/Right to change the end date.",
  resizeHandle: "Change end date",
  moved: (label) => `Moved: ${label}`,
  resized: (label) => `End date changed: ${label}`,
};

export const resourceTimelineMessages = { tr, en };
