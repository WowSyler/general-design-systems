/** `savedFilterMenu` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  trigger: "Kayıtlı filtreler",
  empty: "Henüz kayıtlı filtre yok",
  saveCurrent: "Mevcut filtreyi kaydet",
  namePlaceholder: "Filtre adı",
  nameLabel: "Filtre adı",
  save: "Kaydet",
  cancel: "Vazgeç",
  apply: (name: string) => `${name} filtresini uygula`,
  rename: (name: string) => `${name} filtresini yeniden adlandır`,
  remove: (name: string) => `${name} filtresini sil`,
  setDefault: (name: string) => `${name} varsayılan filtre`,
  isDefault: "Varsayılan",
  nameRequired: "Bir ad girin",
  nameTaken: "Bu adla kayıtlı bir filtre var",
  saved: (name: string) => `${name} kaydedildi`,
  removed: (name: string) => `${name} silindi`,
};

const en: typeof tr = {
  trigger: "Saved filters",
  empty: "No saved filters yet",
  saveCurrent: "Save current filters",
  namePlaceholder: "Filter name",
  nameLabel: "Filter name",
  save: "Save",
  cancel: "Cancel",
  apply: (name) => `Apply ${name}`,
  rename: (name) => `Rename ${name}`,
  remove: (name) => `Delete ${name}`,
  setDefault: (name) => `${name} is default`,
  isDefault: "Default",
  nameRequired: "Enter a name",
  nameTaken: "A filter with this name already exists",
  saved: (name) => `${name} saved`,
  removed: (name) => `${name} deleted`,
};

export const savedFilterMenuMessages = { tr, en };
