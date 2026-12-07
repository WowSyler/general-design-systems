/** `localizedField` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  languages: "Diller",
  missing: "çeviri eksik",
  missingCount: (n: number) => `${n} dilde çeviri eksik`,
  required: "Bu dil zorunlu",
  translate: (from: string, to: string) => `${from} metninden ${to} diline çevir`,
  translateShort: "Çevir",
  translating: "Çevriliyor…",
  translateError: "Çeviri yapılamadı",
};

const en: typeof tr = {
  languages: "Languages",
  missing: "translation missing",
  missingCount: (n) => `Translation missing in ${n} ${n === 1 ? "language" : "languages"}`,
  required: "This language is required",
  translate: (from, to) => `Translate from ${from} to ${to}`,
  translateShort: "Translate",
  translating: "Translating…",
  translateError: "Translation failed",
};

export const localizedFieldMessages = { tr, en };
