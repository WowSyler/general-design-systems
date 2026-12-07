/** `devicePreview` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  group: "Cihaz seçimi",
  devices: { phone: "Telefon", tablet: "Tablet", desktop: "Masaüstü" },
  fullWidth: "Tam genişlik",
};

const en: typeof tr = {
  group: "Device selection",
  devices: { phone: "Phone", tablet: "Tablet", desktop: "Desktop" },
  fullWidth: "Full width",
};

export const devicePreviewMessages = { tr, en };
