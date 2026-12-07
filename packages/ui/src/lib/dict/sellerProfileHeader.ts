/** `sellerProfileHeader` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  followers: "Takipçi",
  rating: "Puan",
  ratingCount: (count: string) => `${count} puan`,
  stars: (rating: string) => `${rating} yıldız`,
  sold: "Satılan ürün",
  follow: "Takip Et",
  following: "Takip Ediliyor",
  message: "Mesaj",
  verified: "Doğrulanmış satıcı",
};

const en: typeof tr = {
  followers: "Followers",
  rating: "Rating",
  ratingCount: (count) => `${count} ratings`,
  stars: (rating) => `${rating} stars`,
  sold: "Items sold",
  follow: "Follow",
  following: "Following",
  message: "Message",
  verified: "Verified seller",
};

export const sellerProfileHeaderMessages = { tr, en };
