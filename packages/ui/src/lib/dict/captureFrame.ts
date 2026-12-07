/** `captureFrame` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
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
};

const en: typeof tr = {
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
};

export const captureFrameMessages = { tr, en };
