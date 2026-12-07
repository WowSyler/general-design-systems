/** `monthYearPicker` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  placeholder: "Dönem seçin…",
  label: "Ay ve yıl seçici",
  previousYear: "Önceki yıl",
  nextYear: "Sonraki yıl",
  yearMonths: (year: number) => `${year} yılı ayları`,
  months: [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ],
  monthsShort: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
};

const en: typeof tr = {
  placeholder: "Select period…",
  label: "Month and year picker",
  previousYear: "Previous year",
  nextYear: "Next year",
  yearMonths: (year) => `Months of ${year}`,
  months: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

export const monthYearPickerMessages = { tr, en };
