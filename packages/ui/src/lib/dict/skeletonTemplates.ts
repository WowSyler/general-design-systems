/** `skeletonTemplates` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  list: "Liste yükleniyor",
  table: "Tablo yükleniyor",
  card: "Kart yükleniyor",
  statGrid: "Özet kartları yükleniyor",
  chart: "Grafik yükleniyor",
  detail: "Detaylar yükleniyor",
};

const en: typeof tr = {
  list: "Loading list",
  table: "Loading table",
  card: "Loading card",
  statGrid: "Loading summary cards",
  chart: "Loading chart",
  detail: "Loading details",
};

export const skeletonTemplatesMessages = { tr, en };
