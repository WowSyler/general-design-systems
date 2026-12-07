/** `candlestickChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (s: {
    count: number;
    from?: string;
    to?: string;
    open: string;
    close: string;
    trend: string;
    percent: string;
    high: string;
    low: string;
  }) =>
    `Mum grafiği: ${s.count} periyot (${s.from} - ${s.to}). ` +
    `Açılış ${s.open}, son kapanış ${s.close}, ${s.trend} yüzde ${s.percent}. ` +
    `En yüksek ${s.high}, en düşük ${s.low}.`,
  up: "yükseliş",
  down: "düşüş",
  empty: "Mum grafiği: veri yok.",
};

const en: typeof tr = {
  summary: (s) =>
    `Candlestick chart: ${s.count} periods (${s.from} - ${s.to}). ` +
    `Open ${s.open}, last close ${s.close}, ${s.trend} ${s.percent} percent. ` +
    `High ${s.high}, low ${s.low}.`,
  up: "up",
  down: "down",
  empty: "Candlestick chart: no data.",
};

export const candlestickChartMessages = { tr, en };
