/** `columnToggle` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Kolonlar",
  showAll: "Tümünü göster",
  hideAll: "Tümünü gizle",
  menuLabel: "Görünür kolonlar",
  summary: (label: string, visible: number, total: number) =>
    `${label} — ${visible}/${total} görünür`,
};

const en: typeof tr = {
  label: "Columns",
  showAll: "Show all",
  hideAll: "Hide all",
  menuLabel: "Visible columns",
  summary: (label, visible, total) => `${label} — ${visible}/${total} visible`,
};

export const columnToggleMessages = { tr, en };
