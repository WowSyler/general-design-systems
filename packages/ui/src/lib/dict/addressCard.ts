/** `addressCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  default: "Varsayılan",
  edit: "Düzenle",
  delete: "Sil",
  types: { home: "Ev", work: "İş", other: "Diğer" },
  label: (type: string, recipient: string) => `${type} adresi, ${recipient}`,
};

const en: typeof tr = {
  default: "Default",
  edit: "Edit",
  delete: "Delete",
  types: { home: "Home", work: "Work", other: "Other" },
  label: (type: string, recipient: string) => `${type} address, ${recipient}`,
};

export const addressCardMessages = { tr, en };
