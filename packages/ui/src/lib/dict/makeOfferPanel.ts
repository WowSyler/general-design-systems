/** `makeOfferPanel` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Teklif ver",
  submit: "Teklif ver",
  submitting: "Gönderiliyor...",
  yourOffer: "Teklifin",
  counterOffer: "Satıcının karşı teklifi",
  pendingNote: "Satıcı teklifini inceliyor. Yanıt gelince bildirim alacaksın.",
  belowList: (percent: number) => `Liste fiyatının %${percent} altında`,
  aboveList: (percent: number) => `Liste fiyatının %${percent} üstünde`,
  equalList: "Liste fiyatına eşit",
  sellerPrice: "Satıcının fiyatı",
  decrease: "Teklifi azalt",
  increase: "Teklifi artır",
  quickOffers: "Hızlı teklif önerileri",
  status: {
    pending: "Bekliyor",
    accepted: "Kabul edildi",
    rejected: "Reddedildi",
    countered: "Karşı teklif",
  },
};

const en: typeof tr = {
  title: "Make an offer",
  submit: "Make an offer",
  submitting: "Sending...",
  yourOffer: "Your offer",
  counterOffer: "Seller's counteroffer",
  pendingNote: "The seller is reviewing your offer. You'll be notified when they respond.",
  belowList: (percent) => `${percent}% below list price`,
  aboveList: (percent) => `${percent}% above list price`,
  equalList: "Equal to list price",
  sellerPrice: "Seller's price",
  decrease: "Decrease offer",
  increase: "Increase offer",
  quickOffers: "Quick offer suggestions",
  status: {
    pending: "Pending",
    accepted: "Accepted",
    rejected: "Rejected",
    countered: "Counteroffer",
  },
};

export const makeOfferPanelMessages = { tr, en };
