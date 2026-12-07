/** `browserMatrix` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Tarayıcı uyumluluk matrisi",
  caption: (passed: number, warning: number, failed: number) =>
    `Tarayıcı uyumluluk matrisi: ${passed} geçti, ${warning} uyarı, ${failed} geçmedi.`,
  passRate: "Geçme oranı",
  browser: "Tarayıcı",
  noData: "Veri yok",
  status: { passed: "Geçti", failed: "Geçmedi", warning: "Uyarı", skipped: "Atlandı" },
};

const en: typeof tr = {
  label: "Browser compatibility matrix",
  caption: (passed: number, warning: number, failed: number) =>
    `Browser compatibility matrix: ${passed} passed, ${warning} warnings, ${failed} failed.`,
  passRate: "Pass rate",
  browser: "Browser",
  noData: "No data",
  status: { passed: "Passed", failed: "Failed", warning: "Warning", skipped: "Skipped" },
};

export const browserMatrixMessages = { tr, en };
