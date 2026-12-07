/** `commentThread` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  pinned: "Sabitlenmiş",
  verified: "Doğrulanmış yazar",
  like: "Beğen",
  likes: (count: string) => `(${count} beğeni)`,
  reply: "Yanıtla",
  moreReplies: (count: string) => `${count} yanıtı daha göster`,
};

const en: typeof tr = {
  pinned: "Pinned",
  verified: "Verified author",
  like: "Like",
  likes: (count) => `(${count} likes)`,
  reply: "Reply",
  moreReplies: (count) => `Show ${count} more replies`,
};

export const commentThreadMessages = { tr, en };
