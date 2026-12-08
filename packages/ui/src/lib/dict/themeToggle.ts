/** `themeToggle` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  toDark: "Koyu moda geç",
  toLight: "Açık moda geç",
  toRtl: "Sağdan sola yöne geç",
  toLtr: "Soldan sağa yöne geç",
  /** 0.7: hidrasyon öncesi (sistem modu bilinmezken) nötr ad. */
  toggle: "Koyu/açık modu değiştir",
};

const en: typeof tr = {
  toDark: "Switch to dark mode",
  toLight: "Switch to light mode",
  toRtl: "Switch to right-to-left",
  toLtr: "Switch to left-to-right",
  toggle: "Toggle dark mode",
};

export const themeToggleMessages = { tr, en };
