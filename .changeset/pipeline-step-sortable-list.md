---
"@wowsyler/ds-ui": minor
---

PipelineStep bileşeni ve SortableList davranış düzeltmeleri (text-tools geri bildirimi).

- Yeni `PipelineStep` (kök barrel): bir akış adımının satırı. Sıra numarası, ikon, başlık, özet ve durum rozeti (`status`: `ok` · `warning` · `error` · `disabled` · `pending`) gösterir; rozetin yanında `sr-only` durum metni bulunur. Başlık düğmesi `aria-expanded` + `aria-controls` taşır, açılan bölge DOM'da kalır ve `children` yalnız açıkken render edilir. Açık/kapalı `open` + `defaultOpen` + `onOpenChange`. `handle` ve `menu` yuvaları düğmenin dışında render edilir. `message` düz metindir ve düğmeye `aria-describedby` ile bağlanır; satırda canlı bölge yoktur. Metinler `useDsMessages().pipelineStep` sözlüğünden gelir (11 dil), kısmi `labels` ile ezilebilir. İkonlar `Icon` sisteminden (`check-circle`, `alert-triangle`, `x-circle`, `pause-circle`, `loader`, `chevron-down`) gelir ve `IconProvider` ile değiştirilebilir.
- `SortableList`: klavyeyle tutulmuşken Escape artık üstteki Sheet/Dialog/Drawer'ı kapatmıyor, yalnız taşımayı iptal ediyor. Gerçek bir sürüklemenin ardından gelen tıklama satır içeriğini tetiklemiyor (koruma sonraki pointerdown/keydown ya da 400 ms sonra kalkar). Sürükleme sırasında en yakın kaydırma kapsayıcısı (yoksa pencere) kenara 48 px kala otomatik kayıyor. Ctrl/Alt/Meta ile basılan Boşluk/Enter öğeyi tutmuyor. Prop'lar ve API değişmedi.
- `Icon` kayıt defterine `x-circle` ve `pause-circle` adları eklendi.
