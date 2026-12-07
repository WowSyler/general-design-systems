/** `bookingSummary` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Rezervasyon Özeti",
  label: "Rezervasyon özeti",
  loading: "Rezervasyon özeti yükleniyor",
  total: "Toplam",
  cta: "Onayla ve Öde",
  edit: "Düzenle",
};

const en: typeof tr = {
  title: "Booking Summary",
  label: "Booking summary",
  loading: "Loading booking summary",
  total: "Total",
  cta: "Confirm and Pay",
  edit: "Edit",
};

export const bookingSummaryMessages = { tr, en };
