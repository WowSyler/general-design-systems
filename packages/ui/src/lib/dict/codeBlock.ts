/** `codeBlock` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Kod bloğu",
  titled: (title: string) => `Kod bloğu: ${title}`,
};

const en: typeof tr = {
  label: "Code block",
  titled: (title) => `Code block: ${title}`,
};

export const codeBlockMessages = { tr, en };
