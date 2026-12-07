/** `syncBadge` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  synced: "Eşitlendi",
  syncing: "Eşitleniyor…",
  pending: (n: number) => `${n} değişiklik bekliyor`,
  error: "Eşitlenemedi",
  retry: "Tekrar dene",
};

const en: typeof tr = {
  synced: "Synced",
  syncing: "Syncing…",
  pending: (n) => `${n} ${n === 1 ? "change" : "changes"} pending`,
  error: "Sync failed",
  retry: "Retry",
};

export const syncBadgeMessages = { tr, en };
