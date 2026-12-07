/** `responsiveMenu` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  trigger: "Menüyü aç",
  title: "Menü",
  actionsFor: (title: string) => `${title} için eylemler`,
};

const en: typeof tr = {
  trigger: "Open menu",
  title: "Menu",
  actionsFor: (title) => `Actions for ${title}`,
};

export const responsiveMenuMessages = { tr, en };
