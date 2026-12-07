/** `ciPipeline` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Dağıtım hattı",
  detail: "Aşama detayı",
  stageFallback: "Aşama",
  stageFallbackLower: "aşama",
  summary: (overall: string, stages: string) => `Dağıtım hattı durumu: ${overall}. ${stages}`,
  stageSummary: (label: string, status: string) => `${label} ${status}`,
  status: {
    pending: "bekliyor",
    running: "çalışıyor",
    success: "başarılı",
    failed: "hata",
    skipped: "atlandı",
  },
  overall: { success: "Başarılı", failed: "Başarısız", running: "Çalışıyor", pending: "Sırada" },
};

const en: typeof tr = {
  title: "Deployment pipeline",
  detail: "Stage details",
  stageFallback: "Stage",
  stageFallbackLower: "stage",
  summary: (overall: string, stages: string) =>
    `Deployment pipeline status: ${overall}. ${stages}`,
  stageSummary: (label: string, status: string) => `${label} ${status}`,
  status: {
    pending: "pending",
    running: "running",
    success: "succeeded",
    failed: "failed",
    skipped: "skipped",
  },
  overall: { success: "Succeeded", failed: "Failed", running: "Running", pending: "Queued" },
};

export const ciPipelineMessages = { tr, en };
