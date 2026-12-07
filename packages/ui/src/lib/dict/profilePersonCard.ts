/** `profilePersonCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  verified: "Doğrulanmış hesap",
  follow: "Takip Et",
  following: "Takip Ediliyor",
  message: "Mesaj",
  connect: "Bağlan",
  connected: "Bağlantı Kuruldu",
  status: {
    online: "Çevrimiçi",
    busy: "Meşgul",
    away: "Uzakta",
    offline: "Çevrimdışı",
  },
};

const en: typeof tr = {
  verified: "Verified account",
  follow: "Follow",
  following: "Following",
  message: "Message",
  connect: "Connect",
  connected: "Connected",
  status: {
    online: "Online",
    busy: "Busy",
    away: "Away",
    offline: "Offline",
  },
};

export const profilePersonCardMessages = { tr, en };
