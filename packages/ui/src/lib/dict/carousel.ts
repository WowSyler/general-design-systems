/** `carousel` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Karusel",
  previous: "Önceki",
  next: "Sonraki",
  slides: "Slaytlar",
  dots: "Slayt göstergeleri",
  goTo: (n: number) => `${n}. konuma git`,
  roleDescription: "karusel",
  slideRoleDescription: "slayt",
};

const en: typeof tr = {
  label: "Carousel",
  previous: "Previous",
  next: "Next",
  slides: "Slides",
  dots: "Slide indicators",
  goTo: (n) => `Go to position ${n}`,
  roleDescription: "carousel",
  slideRoleDescription: "slide",
};

export const carouselMessages = { tr, en };
