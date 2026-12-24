---
"@wowsyler/ds-ui-native": minor
---

Yüzen, kaydırınca küçülen alt menü (yalnız ekleme; sağlayıcı kullanılmadıkça mevcut bileşenler aynı çalışır).

- `FloatingTabBar`: yalnız ikonlu yüzen hap; aşağı kaydırınca etkin sekmenin ikonunu taşıyan tek yuvarlak düğmeye küçülür, dokununca açılır. Rozet sayı, metin ya da nokta (`true`); `renderBackground` ile bulanık zemin.
- `TabBarScrollProvider`, `useTabBarScroll()`, `useTabBarSpace()`, `useTabBarCollapsed()`, `useTabBarExpand()`: ScrollView / FlatList / SectionList'i menüye bağlar. Klavye açıkken menü gizlenir, ekran okuyucu açıkken küçülmez.
- `Fab` `position="tab-bar"`: menüyle hizalı köşe.
- `Screen`, `KeyboardAwareScreen`: sağlayıcı varsa kaydırmayı ve alt boşluğu kendileri uygular (`tabBarSpace={false}` ile kapatılır, `{ fab: false }` ile yalnız Fab payı çıkar).
- 13 dilin sözlüğüne `floatingTabBar` metinleri.
