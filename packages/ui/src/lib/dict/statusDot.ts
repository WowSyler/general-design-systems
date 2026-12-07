/** `statusDot` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  status: {
    online: "Çevrimiçi",
    offline: "Çevrimdışı",
    away: "Uzakta",
    busy: "Meşgul",
    success: "Başarılı",
    warning: "Uyarı",
    error: "Hata",
    info: "Bilgi",
    running: "Çalışıyor",
  },
};

const en: typeof tr = {
  status: {
    online: "Online",
    offline: "Offline",
    away: "Away",
    busy: "Busy",
    success: "Success",
    warning: "Warning",
    error: "Error",
    info: "Info",
    running: "Running",
  },
};

export const statusDotMessages = { tr, en };
