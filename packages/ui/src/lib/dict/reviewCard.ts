/** `reviewCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  verified: "Doğrulanmış Alıcı",
  helpful: "Faydalı",
  photos: "Yorum fotoğrafları",
  photoAlt: (author: string, n: number) => `${author} yorum fotoğrafı ${n}`,
  helpfulCount: "kişi faydalı buldu",
};

const en: typeof tr = {
  verified: "Verified Buyer",
  helpful: "Helpful",
  photos: "Review photos",
  photoAlt: (author, n) => `${author} review photo ${n}`,
  helpfulCount: "people found this helpful",
};

export const reviewCardMessages = { tr, en };
