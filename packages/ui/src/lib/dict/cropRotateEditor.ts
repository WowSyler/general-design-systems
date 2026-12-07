/** `cropRotateEditor` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Kırp ve döndür",
  cropArea: "Kırpma alanı",
  hint: "Taşımak için ok tuşları; Shift ile daha hızlı. Köşe tutamaçlarında ok tuşları boyutlandırır.",
  handles: {
    topLeft: "Sol üst köşe",
    topRight: "Sağ üst köşe",
    bottomLeft: "Sol alt köşe",
    bottomRight: "Sağ alt köşe",
  },
  rotateLeft: "Sola döndür",
  rotateRight: "Sağa döndür",
  reset: "Sıfırla",
  aspect: "En-boy oranı",
  aspects: { free: "Serbest", square: "1:1", "4:3": "4:3", "3:4": "3:4", "16:9": "16:9" },
  toolbar: "Kırpma araçları",
  status: (x: number, y: number, w: number, h: number, rotation: number) =>
    `Kırpma: konum %${x}, %${y}; boyut %${w} × %${h}; döndürme ${rotation}°`,
};

const en: typeof tr = {
  label: "Crop and rotate",
  cropArea: "Crop area",
  hint: "Arrow keys move; hold Shift for larger steps. On corner handles, arrow keys resize.",
  handles: {
    topLeft: "Top-left corner",
    topRight: "Top-right corner",
    bottomLeft: "Bottom-left corner",
    bottomRight: "Bottom-right corner",
  },
  rotateLeft: "Rotate left",
  rotateRight: "Rotate right",
  reset: "Reset",
  aspect: "Aspect ratio",
  aspects: { free: "Free", square: "1:1", "4:3": "4:3", "3:4": "3:4", "16:9": "16:9" },
  toolbar: "Crop tools",
  status: (x, y, w, h, rotation) =>
    `Crop: position ${x}%, ${y}%; size ${w}% × ${h}%; rotation ${rotation}°`,
};

export const cropRotateEditorMessages = { tr, en };
