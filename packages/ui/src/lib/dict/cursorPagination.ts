/** `cursorPagination` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  nav: "İmleç tabanlı sayfalama",
  previousLabel: "Önceki sayfa",
  previous: "Önceki",
  nextLabel: "Sonraki sayfa",
  next: "Sonraki",
  pageSize: "Sayfa boyutu",
};

const en: typeof tr = {
  nav: "Cursor pagination",
  previousLabel: "Previous page",
  previous: "Previous",
  nextLabel: "Next page",
  next: "Next",
  pageSize: "Page size",
};

export const cursorPaginationMessages = { tr, en };
