/**
 * Yerleşik sözlükler (React Native). `tr` bileşenlerin bugüne kadarki sabit
 * metinlerini BİREBİR içerir. Web paketindeki sözlükle anahtarlar kısmen ortaktır
 * ama metinler platforma özgü olabilir (ör. web "Şifre", native "Parola").
 */
export const tr = {
  banner: { close: "Kapat" },
  datePicker: { previousMonth: "Önceki ay", nextMonth: "Sonraki ay" },
  searchBar: { clear: "Aramayı temizle" },
  periodSwitcher: { granularity: "Dönem türü", previous: "Önceki dönem", next: "Sonraki dönem" },
  productCard: { addFavorite: "Favorilere ekle", removeFavorite: "Favorilerden çıkar" },
  passwordInput: { show: "Parolayı göster", hide: "Parolayı gizle" },
  spinner: { label: "Yükleniyor" },
  quantity: { decrement: "Azalt", increment: "Artır" },
  progress: { label: "İlerleme" },
  slider: { label: "Kaydırıcı" },
  // Faz 5a — toast / sheet / grafik
  toast: { close: "Kapat", undo: "Geri al" },
  sheet: { resize: "Sayfa boyutunu değiştir" },
  actionSheet: { cancel: "Vazgeç" },
  filterSheet: {
    title: "Filtrele",
    clear: "Temizle",
    apply: "Uygula",
    applyCount: (n: number): string => `Uygula (${n})`,
    activeCount: (n: number): string => `${n} filtre etkin`,
  },
  confirmSheet: { confirm: "Onayla", cancel: "Vazgeç" },
  chart: {
    bar: "Çubuk grafik",
    line: "Çizgi grafik",
    donut: "Dağılım grafiği",
    breakdown: "Kategori dağılımı",
    sparkline: "Trend",
    selectHint: "Değerleri görmek için dokunun ya da sürükleyin",
    other: "Diğer",
  },
  // Faz 5b — çekim ve görsel araçları
  captureFrame: {
    label: "Kamera çekimi",
    variants: { face: "Yüz taraması", document: "Belge çekimi", product: "Ürün fotoğrafı" },
    guidance: {
      face: {
        idle: "Yüzünüzü çerçeveye yerleştirin",
        aligning: "Yüzünüzü ovalin içinde ortalayın",
        ready: "Harika, sabit durun",
        capturing: "Taranıyor…",
        error: "Yüz algılanamadı, tekrar deneyin",
      },
      document: {
        idle: "Belgeyi çerçeveye yerleştirin",
        aligning: "Belgenin dört köşesini çerçeveye hizalayın",
        ready: "Belge hizalandı, çekebilirsiniz",
        capturing: "Belge çekiliyor…",
        error: "Belge algılanamadı, tekrar deneyin",
      },
      product: {
        idle: "Ürünü çerçeveye yerleştirin",
        aligning: "Ürünü kare çerçevede ortalayın",
        ready: "Hazır, çekebilirsiniz",
        capturing: "Fotoğraf çekiliyor…",
        error: "Fotoğraf çekilemedi, tekrar deneyin",
      },
    },
    warnings: {
      tooDark: "Ortam çok karanlık",
      tooBright: "Ortam çok parlak",
      blurry: "Görüntü bulanık, sabit tutun",
      glare: "Parlama var, açıyı değiştirin",
      tooFar: "Biraz yaklaşın",
      tooClose: "Biraz uzaklaşın",
      notCentered: "Çerçevede ortalayın",
    },
    controls: "Kamera kontrolleri",
    capture: "Fotoğraf çek",
    gallery: "Galeriyi aç",
    flip: "Kamerayı çevir",
    flash: { off: "Flaş: kapalı", on: "Flaş: açık", auto: "Flaş: otomatik" },
  },
  imageViewer: {
    label: "Görsel görüntüleyici",
    zoomIn: "Yakınlaştır",
    zoomOut: "Uzaklaştır",
    reset: "Sıfırla",
    zoomLevel: (percent: number) => `Yakınlaştırma %${percent}`,
    hint: "Yakınlaştırmak için iki parmakla açın ya da çift dokunun",
  },
  cropRotateEditor: {
    label: "Kırp ve döndür",
    cropArea: "Kırpma alanı",
    hint: "Taşımak için sürükleyin; köşelerden boyutlandırın",
    handles: {
      topLeft: "Sol üst köşe",
      topRight: "Sağ üst köşe",
      bottomLeft: "Sol alt köşe",
      bottomRight: "Sağ alt köşe",
    },
    actions: {
      moveLeft: "Sola taşı",
      moveRight: "Sağa taşı",
      moveUp: "Yukarı taşı",
      moveDown: "Aşağı taşı",
      grow: "Büyüt",
      shrink: "Küçült",
    },
    rotateLeft: "Sola döndür",
    rotateRight: "Sağa döndür",
    reset: "Sıfırla",
    aspect: "En-boy oranı",
    aspects: { free: "Serbest", square: "1:1", "4:3": "4:3", "3:4": "3:4", "16:9": "16:9" },
    status: (x: number, y: number, w: number, h: number, rotation: number) =>
      `Kırpma: konum %${x}, %${y}; boyut %${w} × %${h}; döndürme ${rotation}°`,
  },
  photoStrip: {
    label: "Fotoğraflar",
    add: "Fotoğraf ekle",
    primary: "Kapak",
    open: (n: number) => `${n}. fotoğrafı aç`,
    remove: (n: number) => `${n}. fotoğrafı kaldır`,
    moveBackward: (n: number) => `${n}. fotoğrafı öne taşı`,
    moveForward: (n: number) => `${n}. fotoğrafı arkaya taşı`,
    count: (n: number, max: number) => `${n} / ${max}`,
    moved: (from: number, to: number) => `${from}. fotoğraf ${to}. sıraya taşındı`,
    removed: (n: number) => `${n}. fotoğraf kaldırıldı`,
    full: (max: number) => `En fazla ${max} fotoğraf eklenebilir`,
  },
  image: { error: "Görsel yüklenemedi", loading: "Görsel yükleniyor" },
};

export type DsMessages = typeof tr;
export type DsLocale = "tr" | "en";

export const en: DsMessages = {
  banner: { close: "Close" },
  datePicker: { previousMonth: "Previous month", nextMonth: "Next month" },
  searchBar: { clear: "Clear search" },
  periodSwitcher: { granularity: "Period type", previous: "Previous period", next: "Next period" },
  productCard: { addFavorite: "Add to favorites", removeFavorite: "Remove from favorites" },
  passwordInput: { show: "Show password", hide: "Hide password" },
  spinner: { label: "Loading" },
  quantity: { decrement: "Decrease", increment: "Increase" },
  progress: { label: "Progress" },
  slider: { label: "Slider" },
  // Faz 5a — toast / sheet / chart
  toast: { close: "Close", undo: "Undo" },
  sheet: { resize: "Resize sheet" },
  actionSheet: { cancel: "Cancel" },
  filterSheet: {
    title: "Filter",
    clear: "Clear",
    apply: "Apply",
    applyCount: (n: number): string => `Apply (${n})`,
    activeCount: (n: number): string => `${n} ${n === 1 ? "filter" : "filters"} active`,
  },
  confirmSheet: { confirm: "Confirm", cancel: "Cancel" },
  chart: {
    bar: "Bar chart",
    line: "Line chart",
    donut: "Distribution chart",
    breakdown: "Category breakdown",
    sparkline: "Trend",
    selectHint: "Tap or drag to see values",
    other: "Other",
  },
  // Phase 5b — capture & image tools
  captureFrame: {
    label: "Camera capture",
    variants: { face: "Face scan", document: "Document capture", product: "Product photo" },
    guidance: {
      face: {
        idle: "Place your face in the frame",
        aligning: "Center your face inside the oval",
        ready: "Great, hold still",
        capturing: "Scanning…",
        error: "No face detected, please try again",
      },
      document: {
        idle: "Place the document in the frame",
        aligning: "Align all four corners of the document",
        ready: "Document aligned, ready to capture",
        capturing: "Capturing document…",
        error: "No document detected, please try again",
      },
      product: {
        idle: "Place the item in the frame",
        aligning: "Center the item in the square",
        ready: "Ready to capture",
        capturing: "Taking photo…",
        error: "Could not take the photo, please try again",
      },
    },
    warnings: {
      tooDark: "Too dark",
      tooBright: "Too bright",
      blurry: "Image is blurry, hold steady",
      glare: "Glare detected, change the angle",
      tooFar: "Move a little closer",
      tooClose: "Move a little further away",
      notCentered: "Center it in the frame",
    },
    controls: "Camera controls",
    capture: "Take photo",
    gallery: "Open gallery",
    flip: "Flip camera",
    flash: { off: "Flash: off", on: "Flash: on", auto: "Flash: auto" },
  },
  imageViewer: {
    label: "Image viewer",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    reset: "Reset",
    zoomLevel: (percent) => `Zoom ${percent}%`,
    hint: "Pinch or double-tap to zoom",
  },
  cropRotateEditor: {
    label: "Crop and rotate",
    cropArea: "Crop area",
    hint: "Drag to move; drag corners to resize",
    handles: {
      topLeft: "Top-left corner",
      topRight: "Top-right corner",
      bottomLeft: "Bottom-left corner",
      bottomRight: "Bottom-right corner",
    },
    actions: {
      moveLeft: "Move left",
      moveRight: "Move right",
      moveUp: "Move up",
      moveDown: "Move down",
      grow: "Grow",
      shrink: "Shrink",
    },
    rotateLeft: "Rotate left",
    rotateRight: "Rotate right",
    reset: "Reset",
    aspect: "Aspect ratio",
    aspects: { free: "Free", square: "1:1", "4:3": "4:3", "3:4": "3:4", "16:9": "16:9" },
    status: (x, y, w, h, rotation) =>
      `Crop: position ${x}%, ${y}%; size ${w}% × ${h}%; rotation ${rotation}°`,
  },
  photoStrip: {
    label: "Photos",
    add: "Add photo",
    primary: "Cover",
    open: (n) => `Open photo ${n}`,
    remove: (n) => `Remove photo ${n}`,
    moveBackward: (n) => `Move photo ${n} earlier`,
    moveForward: (n) => `Move photo ${n} later`,
    count: (n, max) => `${n} / ${max}`,
    moved: (from, to) => `Photo ${from} moved to position ${to}`,
    removed: (n) => `Photo ${n} removed`,
    full: (max) => `You can add up to ${max} photos`,
  },
  image: { error: "Image failed to load", loading: "Loading image" },
};

export const dsMessages: Record<DsLocale, DsMessages> = { tr, en };

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};
export type DsMessagesOverride = DeepPartial<DsMessages>;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function mergeMessages<T>(base: T, override?: DeepPartial<T>): T {
  if (!override) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
    if (value === undefined) continue;
    const current = out[key];
    out[key] = isPlainObject(current) && isPlainObject(value) ? mergeMessages(current, value) : value;
  }
  return out as T;
}
