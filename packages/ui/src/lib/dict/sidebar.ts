/** `sidebar` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  toggle: "Kenar çubuğunu aç/kapat",
  mobileTitle: "Kenar çubuğu",
  mobileDescription: "Mobil kenar çubuğunu gösterir.",
};

const en: typeof tr = {
  toggle: "Toggle Sidebar",
  mobileTitle: "Sidebar",
  mobileDescription: "Displays the mobile sidebar.",
};

export const sidebarMessages = { tr, en };
