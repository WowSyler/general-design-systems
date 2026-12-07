/** `loadMore` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Daha fazla yükle",
  loading: "Yükleniyor",
  allLoaded: "Tümü yüklendi",
  progress: "Yükleme ilerlemesi",
  showing: "gösteriliyor",
};

const en: typeof tr = {
  label: "Load more",
  loading: "Loading",
  allLoaded: "All loaded",
  progress: "Loading progress",
  showing: "shown",
};

export const loadMoreMessages = { tr, en };
