/** `resendAction` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  resend: "Tekrar gönder",
  resendIn: (time: string) => `Tekrar gönder (${time})`,
  pending: "Gönderiliyor…",
  sent: "Gönderildi. Gelen kutunuzu kontrol edin.",
  error: "Gönderilemedi. Biraz sonra tekrar deneyin.",
};

const en: typeof tr = {
  resend: "Resend",
  resendIn: (time) => `Resend (${time})`,
  pending: "Sending…",
  sent: "Sent. Check your inbox.",
  error: "Couldn't send. Try again in a moment.",
};

export const resendActionMessages = { tr, en };
