---
"@wowsyler/ds-ui": minor
"@wowsyler/ds-tokens": minor
---

- Yeni `ImageAnnotator` composite bileşeni (InspectRelease fark bölgeleri ve NovaDermIQ cilt bölgeleri için):
  - Görsel üzerinde dikdörtgen, elips, nokta ve serbest çizim işaretleri oluşturur. İşaretler seçilir, taşınır,
    boyutlandırılır ve silinir.
  - Her işaretin `label` ve `tone` alanı vardır.
  - Değer API'si `value`/`defaultValue`/`onValueChange`, koordinatlar 0–1 normalizedir. `selectedId` ve `tool`
    üçlüleri ile `readOnly` modu da vardır.
  - Klavye: ok tuşları taşır, Delete siler, Tab işaretler arasında gezinir.
  - Görselin yanında erişilebilir bir işaret listesi bulunur.
  - Yakınlaştırma `ImageViewer` bileşimiyle gelir.
  - Yeni sözlük grubu `imageAnnotator` (`tr` + `en`).
- `ImageViewer`: isteğe bağlı yeni `overlay` prop'u. Bu katman görselle birlikte ölçeklenir ve kaydırılır.
  Görünüm değişmez.
- `SidebarMenuBadge` görsel hata düzeltmesi: `default` → `md` boyut adı değişikliğinden beri çalışmayan
  `peer-data-[size=default]` seçicisi `size=md` oldu. Rozet `md` menü düğmesinde yeniden doğru konumda duruyor.
- `@wowsyler/ds-tokens`: `hslToHex`, `hexToHsl`, `hexToRgb`, `rgbToHex`, `rotateHue` ve `isDark` artık
  dışa açık. `hslToHex` fonksiyonunda `s` ve `l` 0–1 kesirdir.
