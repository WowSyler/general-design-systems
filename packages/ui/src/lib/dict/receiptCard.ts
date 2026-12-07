/** `receiptCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  tax: "KDV",
  fallbackMerchant: "Makbuz",
  aria: (merchant: string, total: string) => `${merchant} fişi, toplam ${total}`,
  documentNo: "No:",
  subtotal: "Ara Toplam",
  total: "Toplam",
  download: "İndir",
  share: "Paylaş",
};

const en: typeof tr = {
  tax: "VAT",
  fallbackMerchant: "Receipt",
  aria: (merchant, total) => `${merchant} receipt, total ${total}`,
  documentNo: "No:",
  subtotal: "Subtotal",
  total: "Total",
  download: "Download",
  share: "Share",
};

export const receiptCardMessages = { tr, en };
