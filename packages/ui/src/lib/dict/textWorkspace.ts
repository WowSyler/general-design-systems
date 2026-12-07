/** `textWorkspace` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  paste: "Yapıştır",
  upload: "Dosya yükle",
  copy: "Kopyala",
  copied: "Kopyalandı",
  clear: "Temizle",
  download: "İndir",
  characters: (n: number) => `${n.toLocaleString("tr-TR")} karakter`,
  words: (n: number) => `${n.toLocaleString("tr-TR")} kelime`,
  lines: (n: number) => `${n.toLocaleString("tr-TR")} satır`,
  downloadFileName: "cikti.txt",
};

const en: typeof tr = {
  paste: "Paste",
  upload: "Upload file",
  copy: "Copy",
  copied: "Copied",
  clear: "Clear",
  download: "Download",
  characters: (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "character" : "characters"}`,
  words: (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "word" : "words"}`,
  lines: (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "line" : "lines"}`,
  downloadFileName: "output.txt",
};

export const textWorkspaceMessages = { tr, en };
