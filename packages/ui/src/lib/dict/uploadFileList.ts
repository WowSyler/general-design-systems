/** `uploadFileList` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Dosya seç veya sürükle",
  choose: "Dosya seç",
  list: "Yüklenen dosyalar",
  progress: (name: string) => `${name} yükleme ilerlemesi`,
  retry: (name: string) => `${name} yüklemesini tekrar dene`,
  remove: (name: string) => `${name} dosyasını kaldır`,
  status: { bekliyor: "Sırada", yukleniyor: "Yükleniyor", tamam: "Tamamlandı", hata: "Hata" },
  failed: "Yükleme başarısız oldu",
  tooLarge: (max: string) => `Dosya çok büyük — en fazla ${max}`,
  uploaded: (done: number, total: number) => `${done}/${total} dosya yüklendi`,
};

const en: typeof tr = {
  label: "Choose or drag files",
  choose: "Choose file",
  list: "Uploaded files",
  progress: (name) => `${name} upload progress`,
  retry: (name) => `Retry uploading ${name}`,
  remove: (name) => `Remove ${name}`,
  status: { bekliyor: "Queued", yukleniyor: "Uploading", tamam: "Completed", hata: "Error" },
  failed: "Upload failed",
  tooLarge: (max) => `File too large — max ${max}`,
  uploaded: (done, total) => `${done}/${total} files uploaded`,
};

export const uploadFileListMessages = { tr, en };
