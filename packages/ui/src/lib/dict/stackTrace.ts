/** `stackTrace` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: (errorType: string) => `Hata yığın izi: ${errorType}`,
  copy: "Yığın izini panoya kopyala",
  copyShort: "Kopyala",
  copied: "Kopyalandı",
  library: "Kütüphane",
  app: "Uygulama",
  frameCount: (frames: number, library: number) => `${frames} kare · ${library} kütüphane`,
  hideLibrary: "Kütüphane karelerini gizle",
  showLibrary: "Kütüphane karelerini göster",
};

const en: typeof tr = {
  label: (errorType) => `Error stack trace: ${errorType}`,
  copy: "Copy stack trace to clipboard",
  copyShort: "Copy",
  copied: "Copied",
  library: "Library",
  app: "App",
  frameCount: (frames, library) => `${frames} frames · ${library} library`,
  hideLibrary: "Hide library frames",
  showLibrary: "Show library frames",
};

export const stackTraceMessages = { tr, en };
