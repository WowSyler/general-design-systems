/** `categoryPicker` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  searchPlaceholder: "Kategori ara...",
  add: "Yeni kategori",
  label: "Kategori",
  empty: "Kategori bulunamadı",
};

const en: typeof tr = {
  searchPlaceholder: "Search categories...",
  add: "New category",
  label: "Category",
  empty: "No categories found",
};

export const categoryPickerMessages = { tr, en };
