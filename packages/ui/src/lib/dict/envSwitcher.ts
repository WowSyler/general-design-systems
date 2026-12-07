/** `envSwitcher` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Ortam",
  change: (name: string) => `Aktif ortam: ${name}. Ortam değiştir`,
  select: "Ortam seç",
  placeholder: "Ortam seçin…",
  active: "(aktif ortam)",
  tones: {
    success: "canlı",
    warning: "hazırlık",
    info: "geliştirme",
    primary: "önizleme",
    destructive: "durduruldu",
    neutral: "nötr",
  },
};

const en: typeof tr = {
  label: "Environment",
  change: (name) => `Active environment: ${name}. Change environment`,
  select: "Select environment",
  placeholder: "Select an environment…",
  active: "(active environment)",
  tones: {
    success: "live",
    warning: "staging",
    info: "development",
    primary: "preview",
    destructive: "stopped",
    neutral: "neutral",
  },
};

export const envSwitcherMessages = { tr, en };
