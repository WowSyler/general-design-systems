/** `chatBubble` — yerleşik tr/en metinleri (0.5.3; önceden bileşende sabit "Kullanici"/"Asistan"). */
const tr = {
  /** Ekran okuyucuda balonun önüne okunan konuşan adı. */
  speaker: { user: "Kullanıcı", assistant: "Asistan" },
};

const en: typeof tr = {
  speaker: { user: "User", assistant: "Assistant" },
};

export const chatBubbleMessages = { tr, en };
