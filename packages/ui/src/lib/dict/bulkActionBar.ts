/** `bulkActionBar` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  count: (n: number) => `${n} seçildi`,
  clear: "Seçimi temizle",
  label: "Toplu işlem çubuğu",
};

const en: typeof tr = {
  count: (n: number) => `${n} selected`,
  clear: "Clear selection",
  label: "Bulk actions bar",
};

export const bulkActionBarMessages = { tr, en };
