/** `recoveryCodes` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Kurtarma kodları",
  description: "Telefonunuza erişemezseniz bu kodlarla giriş yapabilirsiniz. Her kod bir kez kullanılır; güvenli bir yerde saklayın.",
  copy: "Kodları kopyala",
  download: "İndir (.txt)",
  saved: "Kodları güvenli bir yere kaydettim",
  done: "Bitti",
};

const en: typeof tr = {
  title: "Recovery codes",
  description: "Use these codes to sign in if you lose access to your phone. Each code works once, so keep them somewhere safe.",
  copy: "Copy codes",
  download: "Download (.txt)",
  saved: "I've saved these codes somewhere safe",
  done: "Done",
};

export const recoveryCodesMessages = { tr, en };
