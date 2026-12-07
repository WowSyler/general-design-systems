/** `gitRef` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  type: { branch: "Dal", commit: "Commit", tag: "Etiket" },
  copy: (type: string) => `${type} değerini kopyala`,
};

const en: typeof tr = {
  type: { branch: "Branch", commit: "Commit", tag: "Tag" },
  copy: (type) => `Copy ${type.toLowerCase()} value`,
};

export const gitRefMessages = { tr, en };
