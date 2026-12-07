/** `formWizard` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  back: "Geri",
  next: "İleri",
  complete: "Tamamla",
  label: "Form sihirbazı",
  stepLabel: (n: number, total: number) => `Adım ${n} / ${total}`,
  stepShort: (n: number, total: number) => `Adım ${n}/${total}`,
  submitting: "Gönderiliyor",
};

const en: typeof tr = {
  back: "Back",
  next: "Next",
  complete: "Finish",
  label: "Form wizard",
  stepLabel: (n, total) => `Step ${n} / ${total}`,
  stepShort: (n, total) => `Step ${n}/${total}`,
  submitting: "Submitting",
};

export const formWizardMessages = { tr, en };
