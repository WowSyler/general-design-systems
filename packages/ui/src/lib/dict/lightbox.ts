/** `lightbox` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Görsel galerisi",
  previous: "Önceki görsel",
  next: "Sonraki görsel",
  close: "Kapat",
  zoomIn: "Yakınlaştır",
  zoomOut: "Uzaklaştır",
  thumbnails: "Küçük resimler",
  enlarge: (alt: string) => `Büyüt: ${alt}`,
  thumbnail: (n: number, alt: string) => `${n}. görsel: ${alt}`,
};

const en: typeof tr = {
  label: "Image gallery",
  previous: "Previous image",
  next: "Next image",
  close: "Close",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  thumbnails: "Thumbnails",
  enlarge: (alt) => `Enlarge: ${alt}`,
  thumbnail: (n, alt) => `Image ${n}: ${alt}`,
};

export const lightboxMessages = { tr, en };
