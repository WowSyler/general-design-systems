/** `notificationPreferences` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  rowHeader: "Bildirim türü",
  caption: "Bildirim tercih matrisi",
  unavailable: (label: string) => `${label} — kullanılamıyor`,
};

const en: typeof tr = {
  rowHeader: "Notification type",
  caption: "Notification preference matrix",
  unavailable: (label) => `${label} — unavailable`,
};

export const notificationPreferencesMessages = { tr, en };
