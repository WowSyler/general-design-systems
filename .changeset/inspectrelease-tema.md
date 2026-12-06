---
"@wowsyler/ds-tokens": minor
---

`inspectrelease` teması eklendi (7. tema). InspectRelease (browser-compare) kendi kimliğini korur:
- primary neredeyse siyah `#171717` (dark'ta `#F7F7F8`), shadcn neutral nötrler;
- durum renkleri diff sınıflandırma token'larından gelir;
- grafik ve gradyan renkleri marka moru ve camgöbeğidir;
- fontlar IBM Plex Sans + Archivo + IBM Plex Mono, radius 8px.

Değerler uygulamanın `globals.css` dosyasından `hslToHex` ile çevrildi. Kontrast eşiğini tutmayan iki light değer
(`info`, `chart2`) `ensureContrast` ile koyulaştırıldı. Tüm WCAG kontrast testleri geçiyor.

`tailwindcss` peer aralığı `^3.4.0 || ^4.0.0` oldu. Peer hâlâ isteğe bağlıdır; v4 projelerinde peer uyarısı
artık çıkmaz.
