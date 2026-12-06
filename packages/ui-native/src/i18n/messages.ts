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
  // Faz 5d-2 — etiket girişi, bağlam değiştirici, kayıtlı filtreler
  tagInput: {
    placeholder: "Etiket ekle…",
    suggestions: "Öneriler",
    add: (tag: string): string => `"${tag}" ekle`,
    remove: (tag: string): string => `${tag} etiketini kaldır`,
    duplicate: (tag: string): string => `"${tag}" zaten ekli`,
    max: (n: number): string => `En fazla ${n} etiket eklenebilir`,
    invalid: "Geçersiz etiket",
  },
  contextSwitcher: {
    title: "Hesap değiştir",
    trigger: (name: string): string => `Etkin: ${name}. Değiştir`,
    placeholder: "Seçin",
    add: "Yeni ekle",
    current: "etkin",
  },
  savedFilterMenu: {
    title: "Kayıtlı filtreler",
    empty: "Henüz kayıtlı filtre yok",
    saveCurrent: "Mevcut filtreyi kaydet",
    saveTitle: "Filtreyi kaydet",
    renameTitle: "Filtreyi yeniden adlandır",
    namePlaceholder: "Filtre adı",
    save: "Kaydet",
    cancel: "Vazgeç",
    manage: (name: string): string => `${name} filtresini yönet`,
    rename: "Yeniden adlandır",
    remove: "Sil",
    setDefault: "Varsayılan yap",
    unsetDefault: "Varsayılanı kaldır",
    isDefault: "varsayılan",
    active: "uygulanan",
    nameRequired: "Bir ad girin",
    nameTaken: "Bu adla kayıtlı bir filtre var",
  },
  // Faz 5c — AI sonuç kalıpları, monetizasyon, sync/offline
  aiBadge: { label: "AI", description: "Yapay zekâ ile oluşturuldu" },
  insightCard: {
    region: "AI analizi",
    confidence: "Güven",
    risk: "Risk skoru",
    riskLevels: { low: "Düşük", medium: "Orta", high: "Yüksek" },
    reasons: "Gerekçeler",
    accept: "Kabul et",
    reject: "Reddet",
    disclosure: "AI ile oluşturuldu — önemli kararlardan önce sonucu doğrulayın.",
    loading: "Analiz hazırlanıyor",
    streaming: "Analiz oluşturuluyor…",
  },
  confidenceHint: {
    high: "Yüksek güven",
    medium: "Orta güven — kontrol etmeniz önerilir",
    low: "Düşük güven — lütfen doğrulayın",
    value: (percent: number) => `Güven %${percent}`,
    verify: "Doğrula",
    verified: "Doğrulandı",
  },
  paywall: {
    close: "Kapat",
    features: "Plana dahil olanlar",
    plans: "Plan seçenekleri",
    subscribe: "Devam et",
    restore: "Satın alımları geri yükle",
  },
  trialBanner: {
    daysLeft: (n: number) => `Deneme sürenizin bitmesine ${n} gün kaldı`,
    endsToday: "Deneme süreniz bugün bitiyor",
    ended: "Deneme süreniz sona erdi",
    upgrade: "Planı yükselt",
  },
  quotaBadge: {
    usage: (used: string, limit: string) => `${limit} hakkın ${used} tanesi kullanıldı`,
    exhausted: "Kota doldu",
  },
  lockedOverlay: { title: "Bu özellik kilitli", unlock: "Kilidi aç" },
  offlineBanner: {
    offlineTitle: "Çevrimdışısınız",
    offlineMessage: "Değişiklikleriniz bağlantı geri geldiğinde eşitlenecek.",
    reconnecting: "Yeniden bağlanılıyor…",
    online: "Tekrar çevrimiçisiniz",
    retry: "Tekrar dene",
  },
  syncBadge: {
    synced: "Eşitlendi",
    syncing: "Eşitleniyor…",
    pending: (n: number) => `${n} değişiklik bekliyor`,
    error: "Eşitlenemedi",
    retry: "Tekrar dene",
  },
  queueStatus: {
    title: "Eşitleme kuyruğu",
    pending: (n: number) => `${n} bekliyor`,
    syncing: (n: number) => `${n} eşitleniyor`,
    failed: (n: number) => `${n} hatalı`,
    empty: "Tüm değişiklikler eşitlendi",
    retry: "Tekrar dene",
    discard: "Kaldır",
    retryAll: "Tümünü tekrar dene",
    status: { pending: "Bekliyor", syncing: "Eşitleniyor", error: "Hata" },
  },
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
  // Phase 5d-2
  tagInput: {
    placeholder: "Add a tag…",
    suggestions: "Suggestions",
    add: (tag) => `Add "${tag}"`,
    remove: (tag) => `Remove ${tag}`,
    duplicate: (tag) => `"${tag}" is already added`,
    max: (n) => `You can add up to ${n} ${n === 1 ? "tag" : "tags"}`,
    invalid: "Invalid tag",
  },
  contextSwitcher: {
    title: "Switch account",
    trigger: (name) => `Active: ${name}. Switch`,
    placeholder: "Select",
    add: "Add new",
    current: "active",
  },
  savedFilterMenu: {
    title: "Saved filters",
    empty: "No saved filters yet",
    saveCurrent: "Save current filters",
    saveTitle: "Save filter",
    renameTitle: "Rename filter",
    namePlaceholder: "Filter name",
    save: "Save",
    cancel: "Cancel",
    manage: (name) => `Manage ${name}`,
    rename: "Rename",
    remove: "Delete",
    setDefault: "Set as default",
    unsetDefault: "Remove default",
    isDefault: "default",
    active: "applied",
    nameRequired: "Enter a name",
    nameTaken: "A filter with this name already exists",
  },
  // Faz 5c — AI result patterns, monetization, sync/offline
  aiBadge: { label: "AI", description: "Generated with AI" },
  insightCard: {
    region: "AI analysis",
    confidence: "Confidence",
    risk: "Risk score",
    riskLevels: { low: "Low", medium: "Medium", high: "High" },
    reasons: "Reasons",
    accept: "Accept",
    reject: "Reject",
    disclosure: "Generated with AI — verify the result before important decisions.",
    loading: "Preparing analysis",
    streaming: "Generating analysis…",
  },
  confidenceHint: {
    high: "High confidence",
    medium: "Medium confidence — review recommended",
    low: "Low confidence — please verify",
    value: (percent) => `Confidence ${percent}%`,
    verify: "Verify",
    verified: "Verified",
  },
  paywall: {
    close: "Close",
    features: "Included in the plan",
    plans: "Plan options",
    subscribe: "Continue",
    restore: "Restore purchases",
  },
  trialBanner: {
    daysLeft: (n) => `${n} ${n === 1 ? "day" : "days"} left in your trial`,
    endsToday: "Your trial ends today",
    ended: "Your trial has ended",
    upgrade: "Upgrade plan",
  },
  quotaBadge: {
    usage: (used, limit) => `${used} of ${limit} used`,
    exhausted: "Quota reached",
  },
  lockedOverlay: { title: "This feature is locked", unlock: "Unlock" },
  offlineBanner: {
    offlineTitle: "You're offline",
    offlineMessage: "Your changes will sync when the connection is back.",
    reconnecting: "Reconnecting…",
    online: "You're back online",
    retry: "Retry",
  },
  syncBadge: {
    synced: "Synced",
    syncing: "Syncing…",
    pending: (n) => `${n} ${n === 1 ? "change" : "changes"} pending`,
    error: "Sync failed",
    retry: "Retry",
  },
  queueStatus: {
    title: "Sync queue",
    pending: (n) => `${n} pending`,
    syncing: (n) => `${n} syncing`,
    failed: (n) => `${n} failed`,
    empty: "All changes are synced",
    retry: "Retry",
    discard: "Remove",
    retryAll: "Retry all",
    status: { pending: "Pending", syncing: "Syncing", error: "Error" },
  },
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
