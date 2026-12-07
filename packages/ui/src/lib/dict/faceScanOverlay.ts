/** `faceScanOverlay` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  status: {
    aligning: "Yüzünüzü çerçeveye hizalayın",
    scanning: "Analiz ediliyor...",
    success: "Yüz doğrulandı",
    error: "Yüz algılanamadı, tekrar deneyin",
  },
  label: "Yüz tarama",
  labelWith: (text: string) => `Yüz tarama: ${text}`,
  scan: "Tarama",
  progress: "Yüz tarama ilerlemesi",
};

const en: typeof tr = {
  status: {
    aligning: "Align your face with the frame",
    scanning: "Analyzing...",
    success: "Face verified",
    error: "Face not detected, please try again",
  },
  label: "Face scan",
  labelWith: (text) => `Face scan: ${text}`,
  scan: "Scan",
  progress: "Face scan progress",
};

export const faceScanOverlayMessages = { tr, en };
