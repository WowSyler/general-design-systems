/** `onboardingCarousel` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Tanıtım turu",
  roleDescription: "karusel",
  slideRoleDescription: "slayt",
  skip: "Atla",
  next: "İleri",
  cta: "Başla",
  dots: "Slayt göstergeleri",
  position: (n: number, count: number) => `${n} / ${count}`,
  goTo: (n: number) => `${n}. slayta git`,
};

const en: typeof tr = {
  label: "Product tour",
  roleDescription: "carousel",
  slideRoleDescription: "slide",
  skip: "Skip",
  next: "Next",
  cta: "Get started",
  dots: "Slide indicators",
  position: (n, count) => `${n} / ${count}`,
  goTo: (n) => `Go to slide ${n}`,
};

export const onboardingCarouselMessages = { tr, en };
