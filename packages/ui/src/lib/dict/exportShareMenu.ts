/** `exportShareMenu` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  trigger: "Dışa aktar",
  formatsLabel: "Dosya olarak indir",
  share: "Paylaş",
  copyLink: "Bağlantıyı kopyala",
  copied: "Bağlantı kopyalandı",
  email: "E-posta ile gönder",
  calendar: "Takvime ekle",
  progress: "Hazırlanıyor...",
  formats: {
    csv: "CSV olarak indir",
    xlsx: "Excel çalışma kitabı",
    pdf: "PDF raporu",
    png: "PNG görüntüsü",
  },
};

const en: typeof tr = {
  trigger: "Export",
  formatsLabel: "Download as file",
  share: "Share",
  copyLink: "Copy link",
  copied: "Link copied",
  email: "Send via email",
  calendar: "Add to calendar",
  progress: "Preparing...",
  formats: {
    csv: "Download as CSV",
    xlsx: "Excel workbook",
    pdf: "PDF report",
    png: "PNG image",
  },
};

export const exportShareMenuMessages = { tr, en };
