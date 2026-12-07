/** `offlineBanner` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  offlineTitle: "Çevrimdışısınız",
  offlineMessage: "Değişiklikleriniz bağlantı geri geldiğinde eşitlenecek.",
  reconnecting: "Yeniden bağlanılıyor…",
  online: "Tekrar çevrimiçisiniz",
  retry: "Tekrar dene",
};

const en: typeof tr = {
  offlineTitle: "You're offline",
  offlineMessage: "Your changes will sync when the connection is back.",
  reconnecting: "Reconnecting…",
  online: "You're back online",
  retry: "Retry",
};

export const offlineBannerMessages = { tr, en };
