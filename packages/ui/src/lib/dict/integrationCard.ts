/** `integrationCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  connected: "Bağlı",
  disconnected: "Bağlı değil",
  connect: "Bağla",
  manage: "Yönet",
};

const en: typeof tr = {
  connected: "Connected",
  disconnected: "Not connected",
  connect: "Connect",
  manage: "Manage",
};

export const integrationCardMessages = { tr, en };
