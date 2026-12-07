/** `listingPhotoUploader` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Fotoğrafları buraya bırakın",
  cover: "Kapak",
  choose: "Dosya seç",
  add: "Fotoğraf ekle",
  remove: (n: number) => `${n}. fotoğrafı sil`,
  restore: (n: number) => `${n}. fotoğrafı geri al`,
  makeCover: (n: number) => `${n}. fotoğrafı öne al`,
  hint: "İlk fotoğraf kapak olarak kullanılır",
  photoAlt: (n: number) => `İlan fotoğrafı ${n}`,
  addShort: "Ekle",
  count: (n: number, max: number) => `${n}/${max} fotoğraf`,
  limit: "Sınıra ulaşıldı",
};

const en: typeof tr = {
  label: "Drop photos here",
  cover: "Cover",
  choose: "Choose file",
  add: "Add photo",
  remove: (n) => `Delete photo ${n}`,
  restore: (n) => `Move photo ${n} back`,
  makeCover: (n) => `Move photo ${n} forward`,
  hint: "The first photo is used as the cover",
  photoAlt: (n) => `Listing photo ${n}`,
  addShort: "Add",
  count: (n, max) => `${n}/${max} photos`,
  limit: "Limit reached",
};

export const listingPhotoUploaderMessages = { tr, en };
