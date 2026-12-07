/** `queueStatus` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Eşitleme kuyruğu",
  pending: (n: number) => `${n} bekliyor`,
  syncing: (n: number) => `${n} eşitleniyor`,
  failed: (n: number) => `${n} hatalı`,
  empty: "Tüm değişiklikler eşitlendi",
  retry: "Tekrar dene",
  discard: "Kaldır",
  retryAll: "Tümünü tekrar dene",
  status: { pending: "Bekliyor", syncing: "Eşitleniyor", error: "Hata" },
};

const en: typeof tr = {
  title: "Sync queue",
  pending: (n) => `${n} pending`,
  syncing: (n) => `${n} syncing`,
  failed: (n) => `${n} failed`,
  empty: "All changes are synced",
  retry: "Retry",
  discard: "Remove",
  retryAll: "Retry all",
  status: { pending: "Pending", syncing: "Syncing", error: "Error" },
};

export const queueStatusMessages = { tr, en };
