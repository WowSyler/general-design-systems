/** `sortable` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  roleDescription: "sıralanabilir öğe",
  instructions:
    "Taşımak için Boşluk ya da Enter tuşuna basın. Taşırken ok tuşlarıyla konumu değiştirin; bırakmak için yeniden Boşluk ya da Enter, iptal etmek için Escape tuşuna basın.",
  handle: (label: string) => `${label} öğesini taşı`,
  picked: (label: string, pos: number, total: number) =>
    `${label} tutuldu. Konum ${pos} / ${total}.`,
  moved: (label: string, pos: number, total: number) =>
    `${label} ${pos}. konuma taşındı (${total} öğe).`,
  dropped: (label: string, pos: number, total: number) =>
    `${label} bırakıldı. Yeni konum ${pos} / ${total}.`,
  cancelled: (label: string, pos: number, total: number) =>
    `Taşıma iptal edildi. ${label} ${pos} / ${total} konumuna geri döndü.`,
};

const en: typeof tr = {
  roleDescription: "sortable item",
  instructions:
    "To pick up an item, press Space or Enter. While dragging, use the arrow keys to move it; press Space or Enter again to drop, or Escape to cancel.",
  handle: (label) => `Move ${label}`,
  picked: (label, pos, total) => `Picked up ${label}. Position ${pos} of ${total}.`,
  moved: (label, pos, total) => `${label} moved to position ${pos} of ${total}.`,
  dropped: (label, pos, total) => `Dropped ${label}. New position ${pos} of ${total}.`,
  cancelled: (label, pos, total) =>
    `Move cancelled. ${label} returned to position ${pos} of ${total}.`,
};

export const sortableMessages = { tr, en };
