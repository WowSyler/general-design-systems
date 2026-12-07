/** `providerCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  cta: "Randevu al",
  verified: "Doğrulanmış işletme",
  nextSlot: "En yakın müsait:",
};

const en: typeof tr = {
  cta: "Book appointment",
  verified: "Verified business",
  nextSlot: "Next available:",
};

export const providerCardMessages = { tr, en };
