/** `deploymentRow` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  status: {
    success: "Başarılı",
    failed: "Başarısız",
    running: "Çalışıyor",
    queued: "Sırada",
    canceled: "İptal edildi",
  },
  fallback: "Dağıtım",
  label: (env: string, status: string, message: string) =>
    `${env} ${status.toLocaleLowerCase("tr-TR")} dağıtım: ${message}`,
  duration: "süre",
  logs: "Loglar",
  viewLogs: "Logları görüntüle",
  rollback: "Geri al",
  rollbackLabel: "Bu dağıtımı geri al",
};

const en: typeof tr = {
  status: {
    success: "Succeeded",
    failed: "Failed",
    running: "Running",
    queued: "Queued",
    canceled: "Canceled",
  },
  fallback: "Deployment",
  label: (env, status, message) => `${env} deployment, ${status.toLowerCase()}: ${message}`,
  duration: "duration",
  logs: "Logs",
  viewLogs: "View logs",
  rollback: "Roll back",
  rollbackLabel: "Roll back this deployment",
};

export const deploymentRowMessages = { tr, en };
