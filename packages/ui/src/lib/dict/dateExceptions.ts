/** `dateExceptions` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Özel günler",
  empty: "Henüz özel gün eklenmedi.",
  add: "Özel gün ekle",
  addTitle: "Yeni özel gün",
  editTitle: "Özel günü düzenle",
  edit: (label: string) => `${label} düzenle`,
  remove: (label: string) => `${label} kaldır`,
  date: "Tarih",
  endDate: "Bitiş tarihi (isteğe bağlı)",
  type: "Tür",
  closed: "Kapalı",
  special: "Özel saatler",
  startTime: "Açılış saati",
  endTime: "Kapanış saati",
  note: "Not",
  notePlaceholder: "ör. Ramazan Bayramı",
  save: "Kaydet",
  cancel: "Vazgeç",
  errors: {
    date: "Bir tarih seçin.",
    endBeforeStart: "Bitiş tarihi başlangıçtan önce olamaz.",
    hours: "Geçerli bir saat aralığı girin (bitiş başlangıçtan sonra).",
  },
};

const en: typeof tr = {
  label: "Special dates",
  empty: "No special dates yet.",
  add: "Add special date",
  addTitle: "New special date",
  editTitle: "Edit special date",
  edit: (label) => `Edit ${label}`,
  remove: (label) => `Remove ${label}`,
  date: "Date",
  endDate: "End date (optional)",
  type: "Type",
  closed: "Closed",
  special: "Special hours",
  startTime: "Opening time",
  endTime: "Closing time",
  note: "Note",
  notePlaceholder: "e.g. National holiday",
  save: "Save",
  cancel: "Cancel",
  errors: {
    date: "Pick a date.",
    endBeforeStart: "The end date can't be before the start date.",
    hours: "Enter a valid time range (end after start).",
  },
};

export const dateExceptionsMessages = { tr, en };
