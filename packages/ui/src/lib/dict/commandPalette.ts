/** `commandPalette` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Komut ara veya yaz...",
  empty: "Sonuç bulunamadı.",
  /** `CommandList` liste kutusunun varsayılan adı (0.5.3; cmdk'nin İngilizce "Suggestions"ı yerine). */
  suggestions: "Öneriler",
};

const en: typeof tr = {
  placeholder: "Search or type a command...",
  empty: "No results found.",
  suggestions: "Suggestions",
};

export const commandPaletteMessages = { tr, en };
