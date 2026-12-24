/** `destructiveConfirm` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  confirm: "Kalıcı olarak sil",
  cancel: "Vazgeç",
  pending: "Siliniyor…",
  typeToConfirm: (text: string) => `Onaylamak için “${text}” yazın`,
};

const en: typeof tr = {
  confirm: "Delete permanently",
  cancel: "Cancel",
  pending: "Deleting…",
  typeToConfirm: (text) => `Type “${text}” to confirm`,
};

export const destructiveConfirmMessages = { tr, en };
