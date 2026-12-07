/** `cameraControls` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Kamera kontrolleri",
  capture: "Fotoğraf çek",
  gallery: "Galeriyi aç",
  flip: "Kamerayı çevir",
  flash: { off: "Flaş: kapalı", on: "Flaş: açık", auto: "Flaş: otomatik" },
  flashTag: { off: "Kapalı", on: "Açık", auto: "Oto" },
  timerOn: (seconds: number) => `Zamanlayıcı: ${seconds} saniye`,
  timerOff: "Zamanlayıcı: kapalı",
  timerOffTag: "Kapalı",
};

const en: typeof tr = {
  label: "Camera controls",
  capture: "Take photo",
  gallery: "Open gallery",
  flip: "Flip camera",
  flash: { off: "Flash: off", on: "Flash: on", auto: "Flash: auto" },
  flashTag: { off: "Off", on: "On", auto: "Auto" },
  timerOn: (seconds: number) => `Timer: ${seconds} seconds`,
  timerOff: "Timer: off",
  timerOffTag: "Off",
};

export const cameraControlsMessages = { tr, en };
