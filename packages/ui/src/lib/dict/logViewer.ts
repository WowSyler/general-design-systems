/** `logViewer` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  copyVisible: "Görünür satırları kopyala",
  search: "Günlükte ara",
  clearSearch: "Aramayı temizle",
  levelFilter: "Seviye filtresi",
  logs: "Günlük kayıtları",
  titled: (title: string) => `Günlük: ${title}`,
  searchPlaceholder: "Günlükte ara...",
  empty: "Gösterilecek kayıt yok.",
  live: "Canlı",
  lineCount: (visible: number, total: number) => `${visible} / ${total} satır`,
  autoScroll: "Otomatik kaydır",
  wrap: "Satır sarma",
  levels: {
    error: { short: "HATA", label: "Hata" },
    warn: { short: "UYARI", label: "Uyarı" },
    info: { short: "BİLGİ", label: "Bilgi" },
    debug: { short: "AYIKLA", label: "Ayıkla" },
  },
};

const en: typeof tr = {
  copyVisible: "Copy visible lines",
  search: "Search logs",
  clearSearch: "Clear search",
  levelFilter: "Level filter",
  logs: "Log entries",
  titled: (title) => `Logs: ${title}`,
  searchPlaceholder: "Search logs...",
  empty: "No entries to show.",
  live: "Live",
  lineCount: (visible, total) => `${visible} / ${total} lines`,
  autoScroll: "Auto-scroll",
  wrap: "Wrap lines",
  levels: {
    error: { short: "ERROR", label: "Error" },
    warn: { short: "WARN", label: "Warning" },
    info: { short: "INFO", label: "Info" },
    debug: { short: "DEBUG", label: "Debug" },
  },
};

export const logViewerMessages = { tr, en };
