/** `avatarStatus` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  presence: { online: "Çevrimiçi", offline: "Çevrimdışı", away: "Uzakta", busy: "Meşgul" },
};

const en: typeof tr = {
  presence: { online: "Online", offline: "Offline", away: "Away", busy: "Busy" },
};

export const avatarStatusMessages = { tr, en };
