/** `tagInput` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Etiket ekle…",
  suggestions: "Öneriler",
  add: (tag: string) => `"${tag}" ekle`,
  remove: (tag: string) => `${tag} etiketini kaldır`,
  added: (tag: string) => `${tag} eklendi`,
  removed: (tag: string) => `${tag} kaldırıldı`,
  duplicate: (tag: string) => `"${tag}" zaten ekli`,
  max: (n: number) => `En fazla ${n} etiket eklenebilir`,
  invalid: "Geçersiz etiket",
  /** 0.7: `showAddButton` görünür düğme metni. */
  addButton: "Ekle",
};

const en: typeof tr = {
  placeholder: "Add a tag…",
  suggestions: "Suggestions",
  add: (tag) => `Add "${tag}"`,
  remove: (tag) => `Remove ${tag}`,
  added: (tag) => `${tag} added`,
  removed: (tag) => `${tag} removed`,
  duplicate: (tag) => `"${tag}" is already added`,
  max: (n) => `You can add up to ${n} ${n === 1 ? "tag" : "tags"}`,
  invalid: "Invalid tag",
  addButton: "Add",
};

export const tagInputMessages = { tr, en };
