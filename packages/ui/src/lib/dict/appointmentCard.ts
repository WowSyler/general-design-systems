/** `appointmentCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  reschedule: "Yeniden planla",
  cancel: "İptal",
  status: { confirmed: "Onaylandı", pending: "Bekliyor", cancelled: "İptal" },
};

const en: typeof tr = {
  reschedule: "Reschedule",
  cancel: "Cancel",
  status: { confirmed: "Confirmed", pending: "Pending", cancelled: "Cancelled" },
};

export const appointmentCardMessages = { tr, en };
