/** `avatarGroup` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: (count: number) => `${count} kişi`,
  overflow: (count: number) => `${count} kişi daha`,
};

const en: typeof tr = {
  label: (count: number) => `${count} people`,
  overflow: (count: number) => `${count} more people`,
};

export const avatarGroupMessages = { tr, en };
