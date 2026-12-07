/** `actionButton` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = { loading: "Yükleniyor", success: "Tamamlandı", error: "Hata oluştu" };

const en: typeof tr = { loading: "Loading", success: "Done", error: "An error occurred" };

export const actionButtonMessages = { tr, en };
