/** `productMatchCard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  cta: "Rutine ekle",
  match: (percent: number, tone: string) => `eşleşme yüzde ${percent}, ${tone}`,
  ring: (percent: number, tone: string) => `Cilt profili uyumu yüzde ${percent}, ${tone}`,
  tones: {
    excellent: "Mükemmel uyum",
    high: "Yüksek uyum",
    medium: "Orta uyum",
    low: "Düşük uyum",
  },
};

const en: typeof tr = {
  cta: "Add to routine",
  match: (percent, tone) => `${percent} percent match, ${tone}`,
  ring: (percent, tone) => `Skin profile match ${percent} percent, ${tone}`,
  tones: {
    excellent: "Excellent match",
    high: "High match",
    medium: "Medium match",
    low: "Low match",
  },
};

export const productMatchCardMessages = { tr, en };
