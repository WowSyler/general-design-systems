---
"@wowsyler/ds-ui": minor
---

MegaMenu: panel görünüm alanından taşmıyor ve her zaman adlı.

- Panel en çok `100vw - 2rem` genişliğinde ve kenarlardan en az 16 px içeride (`columns={4}`, 1024 px ekranda 1088 px istiyordu). Görünür değişiklik: yalnız kenara dayanan panel.
- Panel, tetikleyicinin DOM'daki `id`'sinden adlandırılır: hidrasyonda `useId` ayrışsa da (DOM'da sunucunun `id`'si kalır) ad kaybolmaz.
- Yeni isteğe bağlı `aria-label`: panelin adı.
