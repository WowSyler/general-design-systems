/** `notificationBell` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  heading: "Bildirimler",
  empty: "Yeni bildirim yok",
  label: (unread: number) => `Bildirimler (${unread} okunmamış)`,
  summary: "Bildirim özeti",
};

const en: typeof tr = {
  heading: "Notifications",
  empty: "No new notifications",
  label: (unread) => `Notifications (${unread} unread)`,
  summary: "Notification summary",
};

export const notificationBellMessages = { tr, en };
