/** `paymentMethodCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  edit: "Kartı düzenle",
  remove: "Kartı sil",
  add: "Yeni kart ekle",
  default: "Varsayılan",
  genericBrand: "Kart",
  brandCard: (brand: string) => `${brand} kart`,
  lastFour: (digits: string) => `son dört hane ${digits}`,
  expiryAria: (expiry: string) => `son kullanma ${expiry}`,
  defaultCard: "varsayılan kart",
  expiry: (expiry: string) => `Son kullanma ${expiry}`,
};

const en: typeof tr = {
  edit: "Edit card",
  remove: "Remove card",
  add: "Add new card",
  default: "Default",
  genericBrand: "Card",
  brandCard: (brand) => `${brand} card`,
  lastFour: (digits) => `last four digits ${digits}`,
  expiryAria: (expiry) => `expires ${expiry}`,
  defaultCard: "default card",
  expiry: (expiry) => `Expires ${expiry}`,
};

export const paymentMethodCardMessages = { tr, en };
