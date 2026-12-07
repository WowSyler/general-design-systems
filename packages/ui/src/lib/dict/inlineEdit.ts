/** `inlineEdit` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Düzenlemek için tıklayın",
  edit: "düzenle",
  save: "Kaydet",
  cancel: "Vazgeç",
  saving: "Kaydediliyor…",
  saveError: "Kaydedilemedi. Tekrar deneyin.",
};

const en: typeof tr = {
  placeholder: "Click to edit",
  edit: "edit",
  save: "Save",
  cancel: "Cancel",
  saving: "Saving…",
  saveError: "Couldn't save. Try again.",
};

export const inlineEditMessages = { tr, en };
