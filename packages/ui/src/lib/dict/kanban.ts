/** `kanban` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  roleDescription: "taşınabilir kart",
  instructions:
    "Taşımak için Boşluk ya da Enter tuşuna basın. Yukarı/Aşağı ok sütun içinde, Sol/Sağ ok sütunlar arasında taşır; bırakmak için yeniden Boşluk ya da Enter, iptal etmek için Escape tuşuna basın.",
  card: (label: string) => `${label} kartını taşı`,
  picked: (label: string, column: string, pos: number, total: number) =>
    `${label} tutuldu. ${column} sütunu, konum ${pos} / ${total}.`,
  moved: (label: string, column: string, pos: number, total: number) =>
    `${label}: ${column} sütunu, konum ${pos} / ${total}.`,
  dropped: (label: string, column: string, pos: number, total: number) =>
    `${label} bırakıldı. ${column} sütunu, konum ${pos} / ${total}.`,
  cancelled: (label: string, column: string) =>
    `Taşıma iptal edildi. ${label} ${column} sütununa geri döndü.`,
  count: (n: number) => `${n} kart`,
  limit: (n: number, limit: number) => `${n} / ${limit} kart`,
  overLimit: "Sınır aşıldı",
  full: (column: string) => `${column} sütunu dolu`,
  addCard: "Kart ekle",
  empty: "Kart yok",
};

const en: typeof tr = {
  roleDescription: "draggable card",
  instructions:
    "To pick up a card, press Space or Enter. Up/Down arrows move it within a column, Left/Right arrows move it between columns; press Space or Enter again to drop, or Escape to cancel.",
  card: (label) => `Move ${label}`,
  picked: (label, column, pos, total) =>
    `Picked up ${label}. Column ${column}, position ${pos} of ${total}.`,
  moved: (label, column, pos, total) => `${label}: column ${column}, position ${pos} of ${total}.`,
  dropped: (label, column, pos, total) =>
    `Dropped ${label}. Column ${column}, position ${pos} of ${total}.`,
  cancelled: (label, column) => `Move cancelled. ${label} returned to column ${column}.`,
  count: (n) => `${n} ${n === 1 ? "card" : "cards"}`,
  limit: (n, limit) => `${n} of ${limit} cards`,
  overLimit: "Limit exceeded",
  full: (column) => `Column ${column} is full`,
  addCard: "Add card",
  empty: "No cards",
};

export const kanbanMessages = { tr, en };
