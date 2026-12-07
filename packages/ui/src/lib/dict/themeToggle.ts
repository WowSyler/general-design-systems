/** `themeToggle` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  toDark: "Koyu moda geç",
  toLight: "Açık moda geç",
  toRtl: "Sağdan sola yöne geç",
  toLtr: "Soldan sağa yöne geç",
};

const en: typeof tr = {
  toDark: "Switch to dark mode",
  toLight: "Switch to light mode",
  toRtl: "Switch to right-to-left",
  toLtr: "Switch to left-to-right",
};

export const themeToggleMessages = { tr, en };
