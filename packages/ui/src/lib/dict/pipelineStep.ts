/** `pipelineStep` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  status: { ok: "Başarılı", warning: "Uyarı var", error: "Hata var", disabled: "Devre dışı", pending: "İşleniyor" },
  expand: "Ayrıntıları göster",
  collapse: "Ayrıntıları gizle",
};

const en: typeof tr = {
  status: { ok: "Succeeded", warning: "Has warnings", error: "Has errors", disabled: "Disabled", pending: "Processing" },
  expand: "Show details",
  collapse: "Hide details",
};

export const pipelineStepMessages = { tr, en };
