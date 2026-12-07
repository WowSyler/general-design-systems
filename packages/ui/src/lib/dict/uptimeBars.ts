/** `uptimeBars` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Çalışma süresi",
  uptime: "çalışma süresi",
  summary: (s: {
    label: string;
    days: number;
    uptime: string;
    operational: number;
    partial: number;
    outage: number;
  }) =>
    `${s.label}: son ${s.days} gün, %${s.uptime} çalışma süresi. ` +
    `${s.operational} operasyonel, ${s.partial} kısmi, ${s.outage} kesinti günü.`,
  status: { operational: "Operasyonel", partial: "Kısmi kesinti", outage: "Kesinti" },
  lastDays: (n: number) => `Son ${n} gün`,
  today: "Bugün",
};

const en: typeof tr = {
  label: "Uptime",
  uptime: "uptime",
  summary: (s) =>
    `${s.label}: last ${s.days} days, ${s.uptime}% uptime. ` +
    `${s.operational} operational, ${s.partial} partial, ${s.outage} outage days.`,
  status: { operational: "Operational", partial: "Partial outage", outage: "Outage" },
  lastDays: (n) => `Last ${n} days`,
  today: "Today",
};

export const uptimeBarsMessages = { tr, en };
