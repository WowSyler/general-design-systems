/** `variantSizeSelector` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  size: "Beden",
  color: "Renk",
  choose: "Seçiniz",
  sizeOption: (label: string) => `${label} beden`,
  colorOption: (label: string) => `${label} rengi`,
  soldOut: ", tükendi",
  lowStock: ", az stok",
};

const en: typeof tr = {
  size: "Size",
  color: "Color",
  choose: "Select",
  sizeOption: (label) => `size ${label}`,
  colorOption: (label) => `${label} color`,
  soldOut: ", sold out",
  lowStock: ", low stock",
};

export const variantSizeSelectorMessages = { tr, en };
