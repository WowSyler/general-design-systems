/** `lockedOverlay` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = { title: "Bu özellik kilitli", unlock: "Kilidi aç" };

const en: typeof tr = { title: "This feature is locked", unlock: "Unlock" };

export const lockedOverlayMessages = { tr, en };
