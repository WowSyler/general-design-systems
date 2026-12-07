/** `timezoneSelect` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Saat dilimi seçin...",
  searchPlaceholder: "Şehir veya bölge ara...",
  empty: "Saat dilimi bulunamadı.",
  label: "Saat dilimi seçici",
  localTime: (time: string) => `Yerel saat ${time}`,
};

const en: typeof tr = {
  placeholder: "Select time zone...",
  searchPlaceholder: "Search city or region...",
  empty: "No time zone found.",
  label: "Time zone picker",
  localTime: (time) => `Local time ${time}`,
};

export const timezoneSelectMessages = { tr, en };
