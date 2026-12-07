/** `browserFrame` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Tarayıcı önizleme",
  labelWithUrl: (url: string) => `Tarayıcı önizleme: ${url}`,
  newTab: "yeni sekme",
};

const en: typeof tr = {
  label: "Browser preview",
  labelWithUrl: (url: string) => `Browser preview: ${url}`,
  newTab: "new tab",
};

export const browserFrameMessages = { tr, en };
