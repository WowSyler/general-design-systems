---
"@wowsyler/ds-ui": minor
---

Dialog, AlertDialog, Sheet, Drawer ve DropdownMenu (modal) açıkken arkadaki sayfa `aria-hidden`'a ek olarak `inert` taşır: gizli ağaçta odaklanabilir öğe kalmaz (axe `aria-hidden-focus`). Kapanınca hemen kalkar. Hangi ağaçların dışarıda kaldığını Radix belirler: canlı bölgeler (toast), iç içe katmanlar ve `modal={false}` önceki gibi. İçinde canlı bölge olan düğme (CopyButton) de kapsanır. Uygulamanın kendi koyduğu `inert`'e dokunulmaz. API, görünüm, odak tuzağı ve Escape aynı.
