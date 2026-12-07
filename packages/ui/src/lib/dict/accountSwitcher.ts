/** `accountSwitcher` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  addAccount: "Yeni hesap ekle",
  searchPlaceholder: "Hesap ara…",
  empty: "Hesap bulunamadı.",
  triggerActive: (name: string) => `Aktif hesap: ${name}. Hesap değiştir`,
  triggerEmpty: "Hesap seç",
  placeholder: "Hesap seçin…",
  activeMarker: "(aktif hesap)",
};

const en: typeof tr = {
  addAccount: "Add new account",
  searchPlaceholder: "Search accounts…",
  empty: "No accounts found.",
  triggerActive: (name: string) => `Active account: ${name}. Switch account`,
  triggerEmpty: "Select account",
  placeholder: "Select an account…",
  activeMarker: "(active account)",
};

export const accountSwitcherMessages = { tr, en };
