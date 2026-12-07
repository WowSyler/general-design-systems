/** `dataTable` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Veri tablosu",
  empty: "Kayıt bulunamadı",
  selectAll: "Tümünü seç",
  selectRow: "Satırı seç",
  previousPage: "Önceki",
  nextPage: "Sonraki",
  pageStatus: (page: number, pageCount: number) => `Sayfa ${page} / ${pageCount}`,
};

const en: typeof tr = {
  label: "Data table",
  empty: "No records found",
  selectAll: "Select all",
  selectRow: "Select row",
  previousPage: "Previous",
  nextPage: "Next",
  pageStatus: (page, pageCount) => `Page ${page} of ${pageCount}`,
};

export const dataTableMessages = { tr, en };
