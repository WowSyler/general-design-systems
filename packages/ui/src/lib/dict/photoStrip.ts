/** `photoStrip` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Fotoğraflar",
  add: "Fotoğraf ekle",
  primary: "Kapak",
  remove: (n: number) => `${n}. fotoğrafı kaldır`,
  moveBackward: (n: number) => `${n}. fotoğrafı öne taşı`,
  moveForward: (n: number) => `${n}. fotoğrafı arkaya taşı`,
  count: (n: number, max: number) => `${n} / ${max}`,
  moved: (from: number, to: number) => `${from}. fotoğraf ${to}. sıraya taşındı`,
  removed: (n: number) => `${n}. fotoğraf kaldırıldı`,
  full: (max: number) => `En fazla ${max} fotoğraf eklenebilir`,
};

const en: typeof tr = {
  label: "Photos",
  add: "Add photo",
  primary: "Cover",
  remove: (n) => `Remove photo ${n}`,
  moveBackward: (n) => `Move photo ${n} earlier`,
  moveForward: (n) => `Move photo ${n} later`,
  count: (n, max) => `${n} / ${max}`,
  moved: (from, to) => `Photo ${from} moved to position ${to}`,
  removed: (n) => `Photo ${n} removed`,
  full: (max) => `You can add up to ${max} photos`,
};

export const photoStripMessages = { tr, en };
