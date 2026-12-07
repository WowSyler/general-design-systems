/** `locationPicker` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  searchPlaceholder: "Adres, mahalle veya sokak ara…",
  confirm: "Bu konumu kullan",
  empty: "Eşleşen adres bulunamadı.",
  mapPoint: "Haritada seçilen konum",
  coords: (lat: string, lng: string) => `${lat}° K, ${lng}° D`,
  suggestions: "Adres önerileri",
  hint: "Konumu işaretlemek için haritaya dokunun",
  pin: (address: string) => `Seçili konum: ${address}. Ok tuşlarıyla ince ayar yapın.`,
  selected: "Seçili adres",
  none: "Henüz konum seçilmedi.",
  saved: "Konum kaydedildi",
};

const en: typeof tr = {
  searchPlaceholder: "Search address, neighborhood or street…",
  confirm: "Use this location",
  empty: "No matching address found.",
  mapPoint: "Location selected on map",
  coords: (lat, lng) => `${lat}° N, ${lng}° E`,
  suggestions: "Address suggestions",
  hint: "Tap the map to mark a location",
  pin: (address) => `Selected location: ${address}. Use arrow keys to fine-tune.`,
  selected: "Selected address",
  none: "No location selected yet.",
  saved: "Location saved",
};

export const locationPickerMessages = { tr, en };
