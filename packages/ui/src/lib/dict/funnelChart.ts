/** `funnelChart` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (stages: string) => `Huni grafiği: ${stages}`,
  entryStage: (label: string, value: string) => `${label} ${value}, giriş aşaması`,
  stage: (label: string, value: string, overall: number, step: number) =>
    `${label} ${value}, girişe göre yüzde ${overall}, önceki aşamaya göre yüzde ${step} dönüşüm`,
  entry: "Giriş",
};

const en: typeof tr = {
  summary: (stages) => `Funnel chart: ${stages}`,
  entryStage: (label, value) => `${label} ${value}, entry stage`,
  stage: (label, value, overall, step) =>
    `${label} ${value}, ${overall} percent of entry, ${step} percent conversion from previous stage`,
  entry: "Entry",
};

export const funnelChartMessages = { tr, en };
