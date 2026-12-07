/** `notificationCenterPanel` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Bildirimler",
  markAll: "Tümünü okundu işaretle",
  empty: "Görüntülenecek bildirim yok.",
  unreadEmpty: "Okunmamış bildiriminiz yok.",
  all: "Tümü",
  unread: "Okunmamış",
  groups: { today: "Bugün", week: "Bu hafta", older: "Daha eski" },
};

const en: typeof tr = {
  title: "Notifications",
  markAll: "Mark all as read",
  empty: "No notifications to show.",
  unreadEmpty: "You have no unread notifications.",
  all: "All",
  unread: "Unread",
  groups: { today: "Today", week: "This week", older: "Older" },
};

export const notificationCenterPanelMessages = { tr, en };
