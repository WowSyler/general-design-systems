/** `messageComposer` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Bir mesaj yazın...",
  label: "Mesaj",
  offer: "Teklif gönder",
  addPhoto: "Fotoğraf ekle",
  addFile: "Dosya ekle",
  send: "Mesajı gönder",
};

const en: typeof tr = {
  placeholder: "Write a message...",
  label: "Message",
  offer: "Send offer",
  addPhoto: "Add photo",
  addFile: "Add file",
  send: "Send message",
};

export const messageComposerMessages = { tr, en };
