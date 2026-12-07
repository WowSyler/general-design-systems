/** `faceZoneMap` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Yüz bölge haritası",
  selectZone: "Bölge seç",
  selected: "Seçili bölge",
  empty: "Bir bölge seçerek bölgesel analiz detaylarını görün.",
  zones: {
    alin: "Alın",
    "goz-cevresi": "Göz Çevresi",
    burun: "Burun",
    "sol-yanak": "Sol Yanak",
    "sag-yanak": "Sağ Yanak",
    cene: "Çene",
  },
  status: { iyi: "İyi", orta: "Orta", dikkat: "Dikkat" },
  statusAria: { iyi: "durum iyi", orta: "durum orta", dikkat: "durum dikkat" },
  zoneLabel: (label: string, score: number, status: string) =>
    `${label}, skor ${score} / 100, ${status}`,
  score: (label: string) => `${label} skoru`,
};

const en: typeof tr = {
  label: "Face zone map",
  selectZone: "Select zone",
  selected: "Selected zone",
  empty: "Select a zone to see its regional analysis details.",
  zones: {
    alin: "Forehead",
    "goz-cevresi": "Eye Area",
    burun: "Nose",
    "sol-yanak": "Left Cheek",
    "sag-yanak": "Right Cheek",
    cene: "Chin",
  },
  status: { iyi: "Good", orta: "Fair", dikkat: "Attention" },
  statusAria: { iyi: "status good", orta: "status fair", dikkat: "status attention" },
  zoneLabel: (label, score, status) => `${label}, score ${score} / 100, ${status}`,
  score: (label) => `${label} score`,
};

export const faceZoneMapMessages = { tr, en };
