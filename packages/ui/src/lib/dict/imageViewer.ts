/** `imageViewer` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Görsel görüntüleyici",
  zoomIn: "Yakınlaştır",
  zoomOut: "Uzaklaştır",
  reset: "Sıfırla",
  controls: "Yakınlaştırma kontrolleri",
  zoomLevel: (percent: number) => `Yakınlaştırma %${percent}`,
  hint: "Yakınlaştırmak için + / −, kaydırmak için ok tuşları, sıfırlamak için 0",
};

const en: typeof tr = {
  label: "Image viewer",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  reset: "Reset",
  controls: "Zoom controls",
  zoomLevel: (percent) => `Zoom ${percent}%`,
  hint: "Use + / − to zoom, arrow keys to pan, 0 to reset",
};

export const imageViewerMessages = { tr, en };
