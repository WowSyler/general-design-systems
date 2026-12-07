/** `copyButton` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  copy: "Kopyala",
  copied: "Kopyalandı",
  copyValue: (label: string) => `${label} değerini kopyala`,
};

const en: typeof tr = {
  copy: "Copy",
  copied: "Copied",
  copyValue: (label) => `Copy ${label}`,
};

export const copyButtonMessages = { tr, en };
