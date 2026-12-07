/** `shareButtons` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  copyLink: "Bağlantıyı kopyala",
  heading: "Paylaş",
  email: "E-posta",
  emailSubject: "Bir bağlantı paylaşıldı",
  shareOn: {
    whatsapp: "WhatsApp'ta paylaş",
    x: "X'te paylaş",
    facebook: "Facebook'ta paylaş",
    email: "E-posta ile paylaş",
  },
};

const en: typeof tr = {
  copyLink: "Copy link",
  heading: "Share",
  email: "Email",
  emailSubject: "A link was shared with you",
  shareOn: {
    whatsapp: "Share on WhatsApp",
    x: "Share on X",
    facebook: "Share on Facebook",
    email: "Share via email",
  },
};

export const shareButtonsMessages = { tr, en };
