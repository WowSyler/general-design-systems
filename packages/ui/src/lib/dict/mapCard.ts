/** `mapCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  directions: "Yol tarifi",
  expand: "Büyüt",
  mapOf: (place: string) => `${place} konumunu gösteren harita`,
  map: "Konumu gösteren harita",
};

const en: typeof tr = {
  directions: "Directions",
  expand: "Expand",
  mapOf: (place) => `Map showing the location of ${place}`,
  map: "Map showing the location",
};

export const mapCardMessages = { tr, en };
