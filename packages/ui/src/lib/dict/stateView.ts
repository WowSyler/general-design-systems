/** `stateView` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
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
};

const en: typeof tr = {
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
};

export const stateViewMessages = { tr, en };
