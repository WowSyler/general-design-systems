/** `countdownTimer` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  completed: "Sona erdi",
  units: {
    days: "Gün",
    hours: "Saat",
    minutes: "Dakika",
    seconds: "Saniye",
  },
  remaining: (days: number | undefined, hours: number, minutes: number, seconds: number) =>
    `Kalan süre: ${days === undefined ? "" : `${days} gün `}${hours} saat ${minutes} dakika ${seconds} saniye`,
  /** 0.7: `inline` varyantın kısa gün eki (CLDR dar birim; önceden bileşende sabit "g"). */
  daysShort: (n: number) => `${n}g`,
};

const en: typeof tr = {
  completed: "Ended",
  units: {
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
  },
  remaining: (days, hours, minutes, seconds) =>
    `Time remaining: ${days === undefined ? "" : `${days} days `}${hours} hours ${minutes} minutes ${seconds} seconds`,
  daysShort: (n) => `${n}d`,
};

export const countdownTimerMessages = { tr, en };
