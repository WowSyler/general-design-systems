/** `timeline` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  status: {
    done: "Tamamlandı",
    current: "Devam ediyor",
    upcoming: "Bekliyor",
  },
};

const en: typeof tr = {
  status: {
    done: "Completed",
    current: "In progress",
    upcoming: "Upcoming",
  },
};

export const timelineMessages = { tr, en };
