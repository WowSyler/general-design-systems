/** `alert` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  close: "Kapat",
  dismiss: "Uyarıyı kapat",
  tones: {
    info: "Bilgi",
    success: "Başarılı",
    warning: "Uyarı",
    destructive: "Hata",
    neutral: "Not",
    primary: "Bilgi",
  },
};

const en: typeof tr = {
  close: "Close",
  dismiss: "Dismiss alert",
  tones: {
    info: "Info",
    success: "Success",
    warning: "Warning",
    destructive: "Error",
    neutral: "Note",
    primary: "Info",
  },
};

export const alertMessages = { tr, en };
