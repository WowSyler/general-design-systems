/** `userAccountMenu` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  signOut: "Çıkış yap",
  profile: "Profil",
  settings: "Ayarlar",
  theme: "Tema",
  shortcuts: "Klavye kısayolları",
  trigger: (name: string) => `${name} hesap menüsü`,
};

const en: typeof tr = {
  signOut: "Sign out",
  profile: "Profile",
  settings: "Settings",
  theme: "Theme",
  shortcuts: "Keyboard shortcuts",
  trigger: (name) => `${name} account menu`,
};

export const userAccountMenuMessages = { tr, en };
