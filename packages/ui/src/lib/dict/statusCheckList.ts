/** `statusCheckList` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Kontroller",
  status: {
    success: "başarılı",
    failed: "başarısız",
    pending: "bekliyor",
    running: "çalışıyor",
    skipped: "atlandı",
  },
  headline: {
    failed: "Bazı kontroller başarısız",
    running: "Kontroller sürüyor",
    success: "Tüm kontroller başarılı",
    empty: "Kontrol yok",
  },
  passed: (passed: number, total: number) => `${passed}/${total} geçti`,
  detail: "Detay",
};

const en: typeof tr = {
  title: "Checks",
  status: {
    success: "passed",
    failed: "failed",
    pending: "pending",
    running: "running",
    skipped: "skipped",
  },
  headline: {
    failed: "Some checks failed",
    running: "Checks in progress",
    success: "All checks passed",
    empty: "No checks",
  },
  passed: (passed, total) => `${passed}/${total} passed`,
  detail: "Details",
};

export const statusCheckListMessages = { tr, en };
