/** `passwordStrength` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Şifre gücü",
  empty: "Şifre girilmedi",
  requirements: "Şifre gereksinimleri",
  met: "karşılandı",
  unmet: "karşılanmadı",
  levels: {
    veryWeak: "Çok zayıf",
    weak: "Zayıf",
    fair: "Orta",
    good: "İyi",
    strong: "Güçlü",
  },
  rules: {
    length: (n: number) => `En az ${n} karakter`,
    lowercase: "Küçük harf",
    uppercase: "Büyük harf",
    digit: "Rakam",
    symbol: "Sembol (!, ?, # …)",
  },
};

const en: typeof tr = {
  label: "Password strength",
  empty: "No password entered",
  requirements: "Password requirements",
  met: "met",
  unmet: "not met",
  levels: {
    veryWeak: "Very weak",
    weak: "Weak",
    fair: "Fair",
    good: "Good",
    strong: "Strong",
  },
  rules: {
    length: (n) => `At least ${n} characters`,
    lowercase: "Lowercase letter",
    uppercase: "Uppercase letter",
    digit: "Number",
    symbol: "Symbol (!, ?, # …)",
  },
};

export const passwordStrengthMessages = { tr, en };
