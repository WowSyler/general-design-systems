/** `ingredientList` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "İçindekiler",
  skinType: (type: string) => `${type} cilt`,
  count: (n: number) => `${n} içerik`,
  empty: "İçerik bilgisi bulunamadı.",
  allergen: "Alerjen",
  caution: "Dikkat",
  allergenWarning: "Alerjen uyarısı",
  benefit: "Faydalı içerik",
  goodFor: (type: string) => `${type} cilde iyi gelir`,
  roles: {
    nemlendirici: "Nemlendirici",
    aktif: "Aktif",
    koruyucu: "Koruyucu",
    yatistirici: "Yatıştırıcı",
    antioksidan: "Antioksidan",
  },
  skinTypes: {
    kuru: "Kuru",
    yagli: "Yağlı",
    karma: "Karma",
    hassas: "Hassas",
    normal: "Normal",
  },
};

const en: typeof tr = {
  title: "Ingredients",
  skinType: (type) => `${type} skin`,
  count: (n) => `${n} ${n === 1 ? "ingredient" : "ingredients"}`,
  empty: "No ingredient information found.",
  allergen: "Allergen",
  caution: "Caution",
  allergenWarning: "Allergen warning",
  benefit: "Beneficial ingredient",
  goodFor: (type) => `Good for ${type.toLowerCase()} skin`,
  roles: {
    nemlendirici: "Moisturizer",
    aktif: "Active",
    koruyucu: "Preservative",
    yatistirici: "Soothing",
    antioksidan: "Antioxidant",
  },
  skinTypes: {
    kuru: "Dry",
    yagli: "Oily",
    karma: "Combination",
    hassas: "Sensitive",
    normal: "Normal",
  },
};

export const ingredientListMessages = { tr, en };
