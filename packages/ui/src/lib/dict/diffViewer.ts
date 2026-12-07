/** `diffViewer` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  summary: (additions: number, deletions: number) =>
    `${additions} satır eklendi, ${deletions} satır silindi`,
  split: "yan yana",
  unified: "birleşik",
  lineType: { add: "eklendi", remove: "silindi", context: "değişmedi" },
};

const en: typeof tr = {
  summary: (additions, deletions) => `${additions} lines added, ${deletions} lines removed`,
  split: "split",
  unified: "unified",
  lineType: { add: "added", remove: "removed", context: "unchanged" },
};

export const diffViewerMessages = { tr, en };
