/**
 * Yerleşik sözlükler — bileşenlerin varsayılan kullanıcıya dönük metinleri.
 *
 * `tr` sözlüğü bileşenlerin bugüne kadar sabit yazdığı metinleri BİREBİR içerir
 * (geriye dönük uyumluluk: testler ve story'ler bu metinlere dayanır). Bu yüzden
 * birkaç eski İngilizce (shadcn kökenli) ve diakritiksiz metin olduğu gibi
 * korunmuştur; düzeltmeleri ayrı bir değişiklik olarak yapılacaktır.
 *
 * Anahtarlar bileşen bazında gruplanır; aynı kavramın bileşene göre farklı
 * metni olabilir (ör. Dialog "Kapat", Drawer "Kapat", Alert "Uyarıyı kapat").
 * Parametreli metinler fonksiyondur.
 */

export const tr = {
  spinner: { label: "Yükleniyor" },
  commandPalette: { placeholder: "Komut ara veya yaz...", empty: "Sonuç bulunamadı." },
  facetedFilter: { searchPlaceholder: "Ara…", empty: "Sonuç bulunamadı.", clear: "Seçilenleri temizle" },
  filterPanel: { apply: "Filtreleri uygula", clear: "Temizle" },
  loadMore: {
    label: "Daha fazla yükle",
    loading: "Yükleniyor",
    allLoaded: "Tümü yüklendi",
    progress: "Yükleme ilerlemesi",
  },
  rangeCalendar: {
    label: "Tarih aralığı takvimi",
    noRange: "Tarih aralığı seçilmedi",
    pickEnd: "bitiş tarihini seçin",
  },
  dialog: { close: "Kapat" },
  sheet: { close: "Kapat" },
  drawer: { close: "Kapat", handle: "Paneli sürükleyerek boyutlandır" },
  pagination: {
    nav: "Sayfalama",
    previousLabel: "Önceki sayfaya git",
    previous: "Önceki",
    nextLabel: "Sonraki sayfaya git",
    next: "Sonraki",
    more: "Diğer sayfalar",
  },
  breadcrumb: { nav: "İçerik yolu", more: "Diğer" },
  sidebar: { toggle: "Kenar çubuğunu aç/kapat" },
  alert: {
    close: "Kapat",
    dismiss: "Uyarıyı kapat",
    tones: {
      info: "Bilgi",
      success: "Başarılı",
      warning: "Uyarı",
      destructive: "Hata",
      neutral: "Not",
      primary: "Bilgi",
    },
  },
  slider: { value: "Değer" },
  progress: { label: "İlerleme" },
  inputOtp: { label: "Doğrulama kodu" },
  carousel: {
    label: "Karusel",
    previous: "Önceki",
    next: "Sonraki",
    slides: "Slaytlar",
    dots: "Slayt göstergeleri",
    goTo: (n: number) => `${n}. konuma git`,
  },
  combobox: {
    placeholder: "Seçim yapın…",
    searchPlaceholder: "Ara…",
    empty: "Sonuç bulunamadı.",
  },
  multiSelect: {
    placeholder: "Seçim yapın…",
    searchPlaceholder: "Ara…",
    empty: "Sonuç bulunamadı.",
    create: (query: string) => `"${query}" ekle`,
    remove: (label: string) => `${label} etiketini kaldır`,
    selected: "seçildi",
  },
  searchBar: { placeholder: "Ara..." },
  datePicker: { placeholder: "Tarih seçin" },
  dateRangePicker: {
    placeholder: "Tarih aralığı seçin",
    daysSelected: (n: number) => `${n} gün seçili`,
    noRange: "Aralık seçilmedi",
    clear: "Temizle",
    apply: "Uygula",
  },
  monthYearPicker: {
    placeholder: "Dönem seçin…",
    label: "Ay ve yıl seçici",
    previousYear: "Önceki yıl",
    nextYear: "Sonraki yıl",
  },
  timePicker: {
    label: "Saat seçici",
    hour: "Saat",
    minute: "Dakika",
    period: "Öğleden önce / sonra",
  },
  dataTable: {
    label: "Veri tablosu",
    empty: "Kayıt bulunamadı",
    selectAll: "Tümünü seç",
    selectRow: "Satırı seç",
    previousPage: "Önceki",
    nextPage: "Sonraki",
    pageStatus: (page: number, pageCount: number) => `Sayfa ${page} / ${pageCount}`,
  },
  cursorPagination: {
    nav: "İmleç tabanlı sayfalama",
    previousLabel: "Önceki sayfa",
    previous: "Önceki",
    nextLabel: "Sonraki sayfa",
    next: "Sonraki",
    pageSize: "Sayfa boyutu",
  },
  lightbox: {
    label: "Görsel galerisi",
    previous: "Önceki görsel",
    next: "Sonraki görsel",
    close: "Kapat",
    zoomIn: "Yakınlaştır",
    zoomOut: "Uzaklaştır",
    thumbnails: "Küçük resimler",
    enlarge: (alt: string) => `Büyüt: ${alt}`,
    thumbnail: (n: number, alt: string) => `${n}. görsel: ${alt}`,
  },
  passwordInput: { show: "Şifreyi göster", hide: "Şifreyi gizle" },
  copyButton: {
    copy: "Kopyala",
    copied: "Kopyalandı",
    copyValue: (label: string) => `${label} değerini kopyala`,
  },
  descriptionList: { copy: "Kopyala", copied: "Kopyalandı" },
  tag: { remove: "Kaldır" },
  quantity: { decrement: "Azalt", increment: "Artır" },
  fileDropzone: { label: "Dosyaları buraya bırakın" },
  steps: { optional: "İsteğe bağlı" },
  stateView: {
    tones: {
      neutral: "Bilgi",
      primary: "Bilgi",
      success: "Başarılı",
      destructive: "Hata",
      warning: "Uyarı",
      info: "Bilgi",
    },
    actions: { home: "Ana Sayfaya Dön", retry: "Tekrar Dene", back: "Geri Dön" },
    presets: {
      empty: { title: "Kayıt bulunamadı" },
      "404": {
        code: "Hata 404",
        title: "Sayfa bulunamadı",
        description:
          "Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir. Adresi kontrol edin veya panele geri dönün.",
      },
      "500": {
        code: "Hata 500",
        title: "Beklenmeyen bir sorun oluştu",
        description:
          "Sunucularımızda geçici bir hata yaşandı. Ekibimiz durumdan haberdar; birkaç dakika içinde tekrar deneyebilirsiniz.",
      },
      offline: {
        code: "Bağlantı yok",
        title: "İnternet bağlantısı kesildi",
        description:
          "Şu an çevrimdışı görünüyorsunuz. Bağlantınızı kontrol edip yeniden deneyin; değişiklikleriniz bağlantı gelince eşlenecek.",
      },
      maintenance: {
        code: "Bakım modu",
        title: "Kısa bir bakım yapıyoruz",
        description:
          "Servisi daha iyi hale getirmek için planlı bakım çalışması sürdürülüyor. Çok yakında tekrar aramızda olacaksınız.",
      },
      forbidden: {
        code: "Hata 403",
        title: "Bu sayfaya erişim izniniz yok",
        description:
          "Bu içeriği görüntülemek için gerekli yetkiye sahip değilsiniz. Yanlışlık olduğunu düşünüyorsanız hesap yöneticinizle iletişime geçin.",
      },
    },
  },
  filterToolbar: {
    toolbar: "Liste araçları",
    search: "Ara",
    clearSearch: "Aramayı temizle",
    filter: "Filtrele",
    sort: "Sırala",
    view: "Görünüm değiştir",
    grid: "Grid görünüm",
    list: "Liste görünüm",
  },
  logViewer: {
    copyVisible: "Görünür satırları kopyala",
    search: "Günlükte ara",
    clearSearch: "Aramayı temizle",
    levelFilter: "Seviye filtresi",
    logs: "Günlük kayıtları",
    titled: (title: string) => `Günlük: ${title}`,
  },
  uploadFileList: {
    label: "Dosya seç veya sürükle",
    choose: "Dosya seç",
    list: "Yüklenen dosyalar",
    progress: (name: string) => `${name} yükleme ilerlemesi`,
    retry: (name: string) => `${name} yüklemesini tekrar dene`,
    remove: (name: string) => `${name} dosyasını kaldır`,
  },
  listingPhotoUploader: {
    label: "Fotoğrafları buraya bırakın",
    cover: "Kapak",
    choose: "Dosya seç",
    add: "Fotoğraf ekle",
    remove: (n: number) => `${n}. fotoğrafı sil`,
    restore: (n: number) => `${n}. fotoğrafı geri al`,
    makeCover: (n: number) => `${n}. fotoğrafı öne al`,
  },
  themeToggle: {
    toDark: "Koyu moda geç",
    toLight: "Açık moda geç",
    toRtl: "Sağdan sola yöne geç",
    toLtr: "Soldan sağa yöne geç",
  },
  onboardingChecklist: { close: "Kapat", progress: "Kurulum ilerlemesi" },
  onboardingCarousel: {
    label: "Tanıtım turu",
    skip: "Atla",
    next: "İleri",
    cta: "Başla",
    dots: "Slayt göstergeleri",
    position: (n: number, count: number) => `${n} / ${count}`,
    goTo: (n: number) => `${n}. slayta git`,
  },
  messageComposer: {
    placeholder: "Bir mesaj yazın...",
    label: "Mesaj",
    offer: "Teklif gönder",
    addPhoto: "Fotoğraf ekle",
    addFile: "Dosya ekle",
    send: "Mesajı gönder",
  },
  cartLineItem: { remove: "Ürünü kaldır" },
  periodSwitcher: { group: "Dönem seçimi", previous: "Önceki dönem", next: "Sonraki dönem" },
  shareButtons: { copyLink: "Bağlantıyı kopyala" },
  longPressMenu: { label: "Aksiyonlar" },
  qrCode: { label: "QR kod" },
  codeBlock: {
    label: "Kod bloğu",
    titled: (title: string) => `Kod bloğu: ${title}`,
  },
};

/** Sözlük şekli (tüm anahtarlar). */
export type DsMessages = typeof tr;

/** Desteklenen yerleşik diller. */
export type DsLocale = "tr" | "en";

export const en: DsMessages = {
  spinner: { label: "Loading" },
  commandPalette: { placeholder: "Search or type a command...", empty: "No results found." },
  facetedFilter: { searchPlaceholder: "Search…", empty: "No results found.", clear: "Clear selection" },
  filterPanel: { apply: "Apply filters", clear: "Clear" },
  loadMore: {
    label: "Load more",
    loading: "Loading",
    allLoaded: "All loaded",
    progress: "Loading progress",
  },
  rangeCalendar: {
    label: "Date range calendar",
    noRange: "No date range selected",
    pickEnd: "pick an end date",
  },
  dialog: { close: "Close" },
  sheet: { close: "Close" },
  drawer: { close: "Close", handle: "Drag to resize the panel" },
  pagination: {
    nav: "pagination",
    previousLabel: "Go to previous page",
    previous: "Previous",
    nextLabel: "Go to next page",
    next: "Next",
    more: "More pages",
  },
  breadcrumb: { nav: "breadcrumb", more: "More" },
  sidebar: { toggle: "Toggle Sidebar" },
  alert: {
    close: "Close",
    dismiss: "Dismiss alert",
    tones: {
      info: "Info",
      success: "Success",
      warning: "Warning",
      destructive: "Error",
      neutral: "Note",
      primary: "Info",
    },
  },
  slider: { value: "Value" },
  progress: { label: "Progress" },
  inputOtp: { label: "Verification code" },
  carousel: {
    label: "Carousel",
    previous: "Previous",
    next: "Next",
    slides: "Slides",
    dots: "Slide indicators",
    goTo: (n) => `Go to position ${n}`,
  },
  combobox: {
    placeholder: "Select…",
    searchPlaceholder: "Search…",
    empty: "No results found.",
  },
  multiSelect: {
    placeholder: "Select…",
    searchPlaceholder: "Search…",
    empty: "No results found.",
    create: (query) => `Add "${query}"`,
    remove: (label) => `Remove ${label}`,
    selected: "selected",
  },
  searchBar: { placeholder: "Search..." },
  datePicker: { placeholder: "Pick a date" },
  dateRangePicker: {
    placeholder: "Pick a date range",
    daysSelected: (n) => `${n} ${n === 1 ? "day" : "days"} selected`,
    noRange: "No range selected",
    clear: "Clear",
    apply: "Apply",
  },
  monthYearPicker: {
    placeholder: "Select period…",
    label: "Month and year picker",
    previousYear: "Previous year",
    nextYear: "Next year",
  },
  timePicker: { label: "Time picker", hour: "Hour", minute: "Minute", period: "AM / PM" },
  dataTable: {
    label: "Data table",
    empty: "No records found",
    selectAll: "Select all",
    selectRow: "Select row",
    previousPage: "Previous",
    nextPage: "Next",
    pageStatus: (page, pageCount) => `Page ${page} of ${pageCount}`,
  },
  cursorPagination: {
    nav: "Cursor pagination",
    previousLabel: "Previous page",
    previous: "Previous",
    nextLabel: "Next page",
    next: "Next",
    pageSize: "Page size",
  },
  lightbox: {
    label: "Image gallery",
    previous: "Previous image",
    next: "Next image",
    close: "Close",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    thumbnails: "Thumbnails",
    enlarge: (alt) => `Enlarge: ${alt}`,
    thumbnail: (n, alt) => `Image ${n}: ${alt}`,
  },
  passwordInput: { show: "Show password", hide: "Hide password" },
  copyButton: {
    copy: "Copy",
    copied: "Copied",
    copyValue: (label) => `Copy ${label}`,
  },
  descriptionList: { copy: "Copy", copied: "Copied" },
  tag: { remove: "Remove" },
  quantity: { decrement: "Decrease", increment: "Increase" },
  fileDropzone: { label: "Drop files here" },
  steps: { optional: "Optional" },
  stateView: {
    tones: {
      neutral: "Info",
      primary: "Info",
      success: "Success",
      destructive: "Error",
      warning: "Warning",
      info: "Info",
    },
    actions: { home: "Back to home", retry: "Try again", back: "Go back" },
    presets: {
      empty: { title: "No records found" },
      "404": {
        code: "Error 404",
        title: "Page not found",
        description:
          "The page you are looking for may have been moved or never existed. Check the address or go back to the dashboard.",
      },
      "500": {
        code: "Error 500",
        title: "Something went wrong",
        description:
          "Our servers hit a temporary error. The team has been notified; please try again in a few minutes.",
      },
      offline: {
        code: "Offline",
        title: "You are offline",
        description:
          "Check your connection and try again; your changes will sync once you are back online.",
      },
      maintenance: {
        code: "Maintenance",
        title: "We are doing a short maintenance",
        description:
          "Planned maintenance is in progress to improve the service. We will be back very soon.",
      },
      forbidden: {
        code: "Error 403",
        title: "You do not have access to this page",
        description:
          "You do not have permission to view this content. If you think this is a mistake, contact your account administrator.",
      },
    },
  },
  filterToolbar: {
    toolbar: "List tools",
    search: "Search",
    clearSearch: "Clear search",
    filter: "Filter",
    sort: "Sort",
    view: "Change view",
    grid: "Grid view",
    list: "List view",
  },
  logViewer: {
    copyVisible: "Copy visible lines",
    search: "Search logs",
    clearSearch: "Clear search",
    levelFilter: "Level filter",
    logs: "Log entries",
    titled: (title) => `Logs: ${title}`,
  },
  uploadFileList: {
    label: "Choose or drag files",
    choose: "Choose file",
    list: "Uploaded files",
    progress: (name) => `${name} upload progress`,
    retry: (name) => `Retry uploading ${name}`,
    remove: (name) => `Remove ${name}`,
  },
  listingPhotoUploader: {
    label: "Drop photos here",
    cover: "Cover",
    choose: "Choose file",
    add: "Add photo",
    remove: (n) => `Delete photo ${n}`,
    restore: (n) => `Move photo ${n} back`,
    makeCover: (n) => `Move photo ${n} forward`,
  },
  themeToggle: {
    toDark: "Switch to dark mode",
    toLight: "Switch to light mode",
    toRtl: "Switch to right-to-left",
    toLtr: "Switch to left-to-right",
  },
  onboardingChecklist: { close: "Close", progress: "Setup progress" },
  onboardingCarousel: {
    label: "Product tour",
    skip: "Skip",
    next: "Next",
    cta: "Get started",
    dots: "Slide indicators",
    position: (n, count) => `${n} / ${count}`,
    goTo: (n) => `Go to slide ${n}`,
  },
  messageComposer: {
    placeholder: "Write a message...",
    label: "Message",
    offer: "Send offer",
    addPhoto: "Add photo",
    addFile: "Add file",
    send: "Send message",
  },
  cartLineItem: { remove: "Remove item" },
  periodSwitcher: { group: "Period selection", previous: "Previous period", next: "Next period" },
  shareButtons: { copyLink: "Copy link" },
  longPressMenu: { label: "Actions" },
  qrCode: { label: "QR code" },
  codeBlock: {
    label: "Code block",
    titled: (title) => `Code block: ${title}`,
  },
};

export const dsMessages: Record<DsLocale, DsMessages> = { tr, en };

/** Fonksiyonlar yaprak sayılır; nesneler derinlemesine kısmi. */
export type DsMessagesOverride = DeepPartial<DsMessages>;
type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Sözlüğü kısmi bir override ile derinlemesine birleştirir (fonksiyonlar yapraktır). */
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
