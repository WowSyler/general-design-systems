/** `trialBanner` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  daysLeft: (n: number) => `Deneme sürenizin bitmesine ${n} gün kaldı`,
  endsToday: "Deneme süreniz bugün bitiyor",
  ended: "Deneme süreniz sona erdi",
  upgrade: "Planı yükselt",
};

const en: typeof tr = {
  daysLeft: (n) => `${n} ${n === 1 ? "day" : "days"} left in your trial`,
  endsToday: "Your trial ends today",
  ended: "Your trial has ended",
  upgrade: "Upgrade plan",
};

export const trialBannerMessages = { tr, en };
