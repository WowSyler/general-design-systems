/** `bulletChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (rows: string) => `Mermi grafiği. ${rows}.`,
  row: (label: string, actual: number, target: number, status: string) =>
    `${label}: gerçekleşen ${actual}, hedef ${target} (${status})`,
  met: "hedef karşılandı",
  below: "hedefin altında",
  empty: "Mermi grafiği: veri yok",
};

const en: typeof tr = {
  summary: (rows) => `Bullet chart. ${rows}.`,
  row: (label, actual, target, status) => `${label}: actual ${actual}, target ${target} (${status})`,
  met: "target met",
  below: "below target",
  empty: "Bullet chart: no data",
};

export const bulletChartMessages = { tr, en };
