/** `pagination` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  nav: "Sayfalama",
  previousLabel: "Önceki sayfaya git",
  previous: "Önceki",
  nextLabel: "Sonraki sayfaya git",
  next: "Sonraki",
  more: "Diğer sayfalar",
};

const en: typeof tr = {
  nav: "pagination",
  previousLabel: "Go to previous page",
  previous: "Previous",
  nextLabel: "Go to next page",
  next: "Next",
  more: "More pages",
};

export const paginationMessages = { tr, en };
