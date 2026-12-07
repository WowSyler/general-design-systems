/** `pullToRefresh` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  pulling: "Yenilemek için çekin",
  release: "Yenilemek için bırakın",
  refreshing: "Yenileniyor",
};

const en: typeof tr = {
  pulling: "Pull to refresh",
  release: "Release to refresh",
  refreshing: "Refreshing",
};

export const pullToRefreshMessages = { tr, en };
