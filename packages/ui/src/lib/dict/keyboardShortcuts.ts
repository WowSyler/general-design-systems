/** `keyboardShortcuts` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Klavye kısayolları",
  description: "Uygulamada kullanabileceğiniz kısayollar.",
  search: "Kısayollarda ara",
  searchPlaceholder: "Kısayol ara…",
  empty: "Eşleşen kısayol yok.",
  keyNames: {
    command: "Command",
    control: "Control",
    meta: "Windows",
    option: "Option",
    shift: "Shift",
    enter: "Enter",
    escape: "Escape",
    backspace: "Geri silme",
    space: "Boşluk",
    arrowUp: "Yukarı ok",
    arrowDown: "Aşağı ok",
    arrowLeft: "Sol ok",
    arrowRight: "Sağ ok",
  },
};

const en: typeof tr = {
  title: "Keyboard shortcuts",
  description: "Shortcuts you can use in this app.",
  search: "Search shortcuts",
  searchPlaceholder: "Search shortcuts…",
  empty: "No matching shortcuts.",
  keyNames: {
    command: "Command",
    control: "Control",
    meta: "Windows",
    option: "Option",
    shift: "Shift",
    enter: "Enter",
    escape: "Escape",
    backspace: "Backspace",
    space: "Space",
    arrowUp: "Up arrow",
    arrowDown: "Down arrow",
    arrowLeft: "Left arrow",
    arrowRight: "Right arrow",
  },
};

export const keyboardShortcutsMessages = { tr, en };
