/** `checkoutOrderSummary` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Sipariş Özeti",
  cta: "Ödemeye geç",
  footnote: "256-bit SSL ile güvenli ödeme",
  itemCount: (n: number) => `${n} ürün`,
  subtotal: "Ara toplam",
  shipping: "Kargo",
  free: "Ücretsiz",
  discount: "İndirim",
  tax: "KDV",
  taxWithRate: (rate: number) => `KDV (%${rate})`,
  total: "Toplam",
  totalAria: (amount: string) => `Toplam tutar ${amount}`,
};

const en: typeof tr = {
  title: "Order Summary",
  cta: "Proceed to payment",
  footnote: "Secure payment with 256-bit SSL",
  itemCount: (n) => `${n} ${n === 1 ? "item" : "items"}`,
  subtotal: "Subtotal",
  shipping: "Shipping",
  free: "Free",
  discount: "Discount",
  tax: "VAT",
  taxWithRate: (rate) => `VAT (${rate}%)`,
  total: "Total",
  totalAria: (amount) => `Total amount ${amount}`,
};

export const checkoutOrderSummaryMessages = { tr, en };
