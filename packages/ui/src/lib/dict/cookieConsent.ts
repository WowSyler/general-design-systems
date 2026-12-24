/** `cookieConsent` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Çerez tercihleri",
  description: "Zorunlu çerezler sitenin çalışması için gerekir. İzin verirseniz siteyi nasıl kullandığınızı ölçmek için ek çerezler kullanırız.",
  accept: "Kabul et",
  reject: "Reddet",
  manage: "Tercihleri yönet",
  close: "Kapat",
  preferencesTitle: "Çerez tercihlerini yönet",
  preferencesDescription: "Hangi çerezlere izin verdiğinizi seçin. Tercihinizi istediğiniz zaman değiştirebilirsiniz.",
  alwaysOn: "Her zaman açık",
  save: "Tercihleri kaydet",
  cancel: "Vazgeç",
  acceptAll: "Tümünü kabul et",
  rejectAll: "Tümünü reddet",
};

const en: typeof tr = {
  title: "Cookie preferences",
  description: "Necessary cookies keep the site working. With your permission, we also use cookies to measure how the site is used.",
  accept: "Accept",
  reject: "Reject",
  manage: "Manage preferences",
  close: "Close",
  preferencesTitle: "Manage cookie preferences",
  preferencesDescription: "Choose which cookies you allow. You can change this at any time.",
  alwaysOn: "Always on",
  save: "Save preferences",
  cancel: "Cancel",
  acceptAll: "Accept all",
  rejectAll: "Reject all",
};

export const cookieConsentMessages = { tr, en };
