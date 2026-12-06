# UI/UX Denetimi ve Geliştirme Planı — 2026-12-04

Kapsam: `@wowsyler/ds-tokens`, `@wowsyler/ds-ui` (284 web bileşeni), `@wowsyler/ds-ui-native`
(73 bileşen + 4 grafik), Storybook ve 5 tüketici proje. Hedef: **modern, sade, şık,
işlevsel, modüler**.

## Kullanıcı kararları (2026-12-04) — PLANI BUNLAR YÖNETİR
1. **Görsel dil: DOKUNMA.** Button sheen, Progress gradyanı, seçim glow'u, radius, hover kayması
   ve uppercase etiketler korunur. Bölüm 2 ve Faz 2'deki "görsel sadeleştirme" maddeleri İPTAL.
   Token/a11y/motion-safe/RTL işleri görünümü değiştirmeden yapılır.
2. **Birleştirmede eski adlar doğrudan kaldırılır** (alias yok). Greetside 0.1.0'a pinli olduğu için
   etkilenmez; geçişi Faz 7 planında ele alınır. Kırıcı değişiklikler changeset'te `minor` (0.x)
   + migration notu ile yazılır.
3. **Entegrasyon da planlanır** → Faz 7 eklendi (yalnızca plan dokümanı, projelere kod yazılmaz).
4. **Tüm fazlar sırayla** (/loop ile). Her faz sonunda doğrulama (typecheck + test + storybook
   test) ve **yerel** commit; push kullanıcı onayıyla (main'e push release'i tetikler).

## İlerleme
- [x] Faz 1 — Token sözleşmesi v2 (input kenarlığı için `borderStrong` eklendi; bileşenlere bağlama görsel değişiklik olduğundan kullanıcıya bırakıldı)
- [x] Faz 2 — API sözleşmesi (görsel sadeleştirme hariç) — docs/api-sozlesmesi.md, docs/migration-0.2.md
- [x] Faz 3 — Birleştirme (alias'sız) — 22 bileşen → 9; bkz. migration-0.2.md
- [x] Faz 4 — Modüler paket yapısı, ikon, i18n, TW v4 (kalan sabit metinler: ~32 alan bileşeni aria-label; Faz 6)
- [x] Faz 5 — Yeni bileşenler + RN parity (dilimler: [x] 5a chart+sheet+toast, [x] 5b capture+görsel, [x] 5c AI+monetizasyon+sync, [x] 5d planlama+etiket+kanban, [x] 5e temel eksikler, [x] 5f RN parity —
      5c AI+monetization+sync, 5d scheduler+tag+sortable/kanban+localized+weekly-hours, 5e temel eksikler, 5f RN parity)
- [x] Faz 6 — Kalite, dokümantasyon, changeset (yayın: origin/main ayrışması çözülünce — 0.4.0)
- [x] Faz 7 — Proje entegrasyon planı (docs/entegrasyon-plani.md)

## 0. Sağlık durumu

| Kontrol | Sonuç |
|---|---|
| typecheck (3 paket) | temiz |
| tokens testleri | 275/275 geçti (kontrast dahil) |
| ui-native testleri | 110/110 geçti |
| ui birim testleri | 39/39 geçti (4 dosya) |
| Storybook story render + axe | mevcut (`apps/storybook/test/run-stories.tsx`) |
| Renk disiplini | Tailwind palet sınıfı **0**, hex yalnızca meşru yerlerde |
| Paketleme | dosya başına ESM, tree-shaking sağlam, recharts/framer-motion yok |

Not: `pnpm` PATH'te yok; turbo `corepack pnpm` ile paket yöneticisini bulamıyor →
`corepack enable` veya global pnpm kurulumu gerekli (CI'yı etkilemiyor).

**Genel karar:** Temel sağlam. Sorun kalite değil, **büyümenin getirdiği dağınıklık**:
token ölçekleri yarım bağlanmış, aynı işi yapan bileşen aileleri var, API sözleşmesi
tutarsız ve efektler primitive'lere sızmış. Yeni bileşen eklemeden önce temeli
toparlamak gerekiyor.

## 1. Bulgular

### 1.1 Token katmanı (iki bağımsız denetim aynı açıkları buldu)
- **Motion yok:** süre ve easing token'ı yok. `duration-200` 181 kez, `300` 68 kez sabit yazılmış.
- **z-index bağlı değil:** `scales.zIndex` var ama preset'e eşlenmemiş. Modal, popover ve
  toast hepsi `z-50`, yığılma DOM sırasına kalmış.
- **İki gölge sistemi:** `scales.shadows` siyah ve kullanılmıyor. Web preset'i tonlu gölge
  kullanıyor, RN `internal/shadow.ts` ise üçüncü bir sistem.
- **Input kenarlığı kontrastı 1.14–1.95:** WCAG 1.4.11 için 3:1 gerekli, şu an test edilmiyor.
- **Grafik paleti:** birçok light temada 3:1'in altında, yalnızca 5 renk, sıralı/ıraksak rampa yok.
- **Dark yüzeyler ayırt edilmiyor:** Dolap dark'ta `card` ile `background` aynı renk.
- **Eksik semantik token'lar:** `*Subtle` / `*Border` tonları, `scrim`, `onMedia`,
  `placeholder`, `disabled`, `link`, `focusRing`, `opacity`. Şu an çalışma anında `withAlpha`
  ile türetiliyor, bu yüzden test edilemiyor.
- **Tipografi:** `letterSpacing` ve kompozit stiller (display/h1…caption) yok, native'de
  `lineHeight` yok. 77 kez `text-[9–11px]` kullanılmış.
- **Diğer eksikler:** DTCG/Figma JSON export'u yok. Tailwind v4 köprüsü eksik (font-display,
  shadow, z). `--chart1` adı tiresiz.

### 1.2 Web paketi (`ds-ui`)
- **Çakışan aileler:**

  | Aile | Bileşenler |
  |---|---|
  | Segment | segmented-control, period-switcher, toggle-group |
  | Stat / Meter | stat-card, kpi-tile, metric-bar, stat-ring, progress-ring, budget-ring, quota-meter, budget-bar |
  | Tablo | data-table, data-table-advanced, responsive-table |
  | Sheet | bottom-sheet-draggable, drawer (vaul `snapPoints`'i zaten destekliyor) |
  | Durum ekranı | empty-state, result-state, error-page-states |
  | Uyarı / banner | alert, alert-callout, announcement-bar, promo-banner |
  | Adım | stepper, setup-progress, form-wizard (göstergeyi yeniden yazıyor) |
  | Bildirim | notification-list, notification-center-panel |

- **API sözleşmesi:**
  - Hata tonu üç adla geçiyor: `destructive`, `error`, `danger`.
  - Aynı eksen için hem `variant` hem `tone` kullanılıyor.
  - Boyut için hem `default` hem `md` var.
  - Callback'ler: `onChange` 7 kez, `onValueChange` 33 kez.
  - `useControllableState` yalnızca tree-view'da var. 7 bileşen yalnızca controlled çalışıyor.
- **A11y:**
  - ChoiceCard, CategoryPicker ve Dock'ta ok tuşu ve roving tabindex yok.
  - CompareSlider etkileşimsiz ve RTL'de bozuk.
  - 21 grafiğin çoğunda veri alternatifi yok.
  - 14 dosyada `motion-safe` olmadan sürekli animasyon var.
  - Global `prefers-reduced-motion` kuralı yok.
- **i18n:**
  - 87 sabit `aria-label` var.
  - Bir kısmı diakritiksiz: "Donem secimi", "Basarili", "Uyari".
- **Görsel dil ("sade ve şık" hedefiyle çelişen yerler):**
  - Button varsayılanında `bg-sheen` + brightness hover var.
  - Progress varsayılan olarak gradyanlı.
  - Seçili kartlarda glow kullanılıyor.
  - Sayılar:
    - gradyan: 22 dosya
    - `shadow-glow`: 14 dosya
    - `backdrop-blur`: 26 dosya
    - `hover:-translate-y`: 48 kullanım
    - uppercase+tracking etiket: 37 dosya
    - `rounded-xl+`: 138 kullanım
  - Bu sayılar "SaaS kart kiti" görünümüne işaret ediyor: her şey aynı yuvarlak kart,
    aynı gölge, aynı hover kayması.
- **Yoğunluk:** Button `h-9`, composite bileşenlerde `h-11` baskın. Kart padding'i dağınık (p-3 / p-4 / p-5 / p-6).
- **Modülerlik:**
  - Yalnızca `"."` export'u var.
  - Ürüne özel bileşenler genel barrel'da:
    - GlowScan: face-scan-overlay, skin-metric-card…
    - DevTools: ci-pipeline, log-viewer…
    - Fisly: savings-goal-card…
  - `zod`, `react-hook-form` ve `next-themes` gereksiz yere dependency.
- **Grafik altyapısı:** tick/ölçek mantığı ve legend 7 dosyada kopyalanmış. Etkileşimli tooltip yok.

### 1.3 Native paketi (`ds-ui-native`)
- **Olumlu:** ThemeProvider temiz; 44pt dokunma hedefi, `useReducedMotion`, RTL hook'u ve `maxFontSizeMultiplier` var.
- **Eksikler:**
  - Toast kuyruğu yok; Toast prop ile kontrol ediliyor.
  - Sheet'te snap point ve sürükleme yok.
  - ActionSheet yok.
  - FlatList ve `memo` kullanılmıyor (`Select` ScrollView+map).
  - Grafiklerde dokunma ve tooltip yok.
  - Haptics yok.
- **Bağımlılık gerçeği:** Hiçbir RN projesinde gesture-handler yok. GlowScan'de Reanimated
  da yok. Bu yüzden Reanimated, RNGH ve haptics **isteğe bağlı adaptör** olmalı; mevcut
  `Animated` / `PanResponder` yolu fallback olarak kalmalı.
- **Web ile isim farkları:**

  | Native | Web |
  |---|---|
  | ToggleSwitch | Switch |
  | Divider | Separator |
  | ModalDialog | Dialog |
  | Banner | Alert |
  | Money | MoneyAmount |
  | StatusChip | StatusBadge |
  | … | … |

### 1.4 Projeler (gerçek durum)

| Proje | Platform | DS ile ilişki |
|---|---|---|
| InspectRelease (`browser-compare`) | Next 15.5, React 19, **TW 3.4** | DS kullanmıyor; tam uyumlu |
| Dolap (`myDolapApp`) — aile gardırobu + AI stilist, **pazaryeri değil** | web Next/TW3.4, mobil Expo 54 + NativeWind + Reanimated 4 + lucide | DS kullanmıyor |
| Greetside (`appointment-global`) | Next 15.5, **TW v4** | **DS 0.1.0 kullanıyor** (48 dosya, derlenmiş CSS `@layer ds`) |
| NovaDermIQ (`face-analizy-app`) | Expo 57, React Navigation, Reanimated yok, expo-vector-icons | kendi teması |
| Fisly (`gider-gelir-takibi-app`) — fiş tarama + vergi | Expo 57, Reanimated 4.5, 10 dil + **Arapça RTL** | kendi teması |

**Greetside'ın kırılmaması gereken API seti:**
- `Button`, `buttonVariants`, `ButtonProps`
- `Card` ve alt parçaları
- `Label`, `Input`, `Textarea`, `Badge`, `cn`
- `FeatureCard`, `SplitHero`, `MarketingShell`, `FooterColumns`, `CtaBanner`, `CenteredHero`

CSS değişiklikleri (z-index, Button sheen, Progress gradyanı) bir sonraki sürüm yükseltmesinde bu projeye yansır.

## 2. Tasarım yönü: "sessiz çekirdek, tek imza"

- **Primitive'ler düz:**
  - Button, Progress, seçim durumları, Card ve Input'ta gradyan, glow ve sheen yok.
  - Hiyerarşi; renk, ağırlık ve boşlukla kurulur.
- **Cesaret tek yerde:**
  - Efektler (aurora, shine, tilt, gradient-mesh, marquee) yalnızca `iconic` / `marketing` alt girişinde kalır.
  - Bunlar opt-in'dir: bir sayfada en fazla bir imza efekti.
- **Hiyerarşiye göre radius:**
  - kontrol `md`
  - kart `lg`
  - overlay/sheet `xl`
  - Her şeye aynı `rounded-xl` verilmez.
- **Kartta hover kayması yok:**
  - `hover:-translate-y` yalnızca tıklanabilir ve önemli kartlarda kullanılır.
  - Hareket kullanıcı eylemine cevap verir: açma, onaylama, değişimi gösterme.
- **Etiketler:**
  - uppercase + tracking başlık etiketi varsayılan değil; yalnızca tablo başlığı ve kbd gibi gerçek yerlerde.
  - Sentence case kullanılır.
- **Yoğunluk:**
  - `comfortable` (varsayılan) ve `compact` (admin, devtools).
  - Kontrol yükseklikleri sm 32 / md 40 / lg 48.
  - Kart padding'i iki kademe: 16 / 24.
- **Tema kimliği:** 5 tema; font, renk ve radius ile ayrışır, efektle değil.

## 3. Yol haritası

Her faz ayrı changeset ile ilerler. Kırıcı değişikliklerde eski adlar `@deprecated` alias olarak en az bir minor sürüm yaşar.

### Faz 1 — Token sözleşmesi v2 (temel)
- `motion`: `duration` (instant / fast 120 / base 200 / slow 320) ve `easing` (standard / emphasized / decelerate). CSS, Tailwind ve native çıktılarına verilir.
- `zIndex`: preset'e eşlenir. `z-50` / `z-[100]` kullanımları toplu olarak değiştirilir.
- **Tek elevation ölçeği (0–5):** web gölgesi ve RN shadow/elevation aynı kaynaktan üretilir; `scales.shadows` silinir.
- **Yeni semantik token'lar:**
  - `{primary, success, warning, danger, info}Subtle`
  - `*Border`
  - `borderStrong` / `inputBorder` (≥3:1)
  - `scrim`, `onMedia`, `placeholder`, `disabled`, `link`, `focusRing`, `opacity`
- **Yüzeyler:** `surface1/2/3`. Dark modda katmanlar arasındaki fark ölçülebilir olmalı.
- **Grafik:** 8 renkli kategorik palet, sıralı ve ıraksak rampa, `chartGrid` / `chartAxis`. Hepsi testli (≥3:1). `--chart-N` alias'ı eklenir.
- **Tipografi:** `2xs`=11px, `letterSpacing` ve kompozit stiller. Native'e `lineHeight` eklenir.
- **Dışa aktarım:**
  - DTCG JSON export'u (`dist/tokens/<tema>.json`).
  - Tailwind v4 `@theme` çıktısı tamamlanır.
- **Testler:**
  - Kontrast testine input-border, chart ve subtle çiftleri eklenir.
  - Tema listesi elle yazılmak yerine otomatik bulunur.

### Faz 2 — API sözleşmesi ve görsel sadeleştirme
- **Kanonik prop sözleşmesi:**
  - `variant` = solid / soft / outline / ghost
  - `tone` = neutral / primary / success / warning / danger / info
  - `size` = sm / md / lg
  - Eski adlar alias olarak kalır.
- **Ortak hook ve callback:** `useControllableState` her bileşende kullanılır; `defaultValue` ve `onValueChange` standart olur.
- **Görsel sadeleştirme:** Button sheen, Progress gradyanı ve seçim glow'u kaldırılır. Uygulanacaksa: radius hiyerarşisi, hover kayması ve uppercase etiket temizliği, density.
- **Hareket ve kod hijyeni:**
  - Global reduced-motion kuralı eklenir.
  - Sürekli animasyonlar `motion-safe` arkasına alınır.
  - Fiziksel yön sınıfları mantıksal sınıflara çevrilir (62 kullanım).
- **Lint:**
  - Tailwind arbitrary-value yasağı (`text-[10px]`, `z-[..]`, `duration-[..]`).
  - Token dışı değerleri yakalayan kural.

### Faz 3 — Birleştirme (alias'lı, kırmadan)

| Yeni bileşen | Yerine geçtiği / kapsadığı |
|---|---|
| `Meter` (bar/ring, eşik tonları) | metric-bar, progress-ring, budget-ring, quota-meter, budget-bar, stat-ring |
| `Stat` (değer + delta + slot, `variant="hero"`) | stat-card, kpi-tile |
| `SegmentedControl` (Radix ToggleGroup tabanlı, ok tuşlu) | segmented-control, period-switcher (= SegmentedControl + prev/next) |
| `DataTable<T>` (özellik bayrakları + `mobileLayout="cards"`) | data-table, data-table-advanced, responsive-table |
| `StateView` (`tone`, `size`, 404/500/offline/empty preset'leri) | empty-state, result-state, error-page-states |
| `Drawer` + `snapPoints` | bottom-sheet-draggable (deprecated) |
| `Alert` (callout tonları, dismissible, `appearance="banner"`) | alert, alert-callout, announcement-bar, promo-banner |
| `Steps` (ortak gösterge) | stepper, setup-progress, form-wizard'ın kendi göstergesi |
| `NotificationList` / `NotificationItem` | notification-center-panel'in kendi kopyası |

Diğer: `Badge` `<span>` + forwardRef olur. Badge ailesi tone sözleşmesine uyar.

### Faz 4 — Modüler paket yapısı
- **Alt girişler:**
  - `@wowsyler/ds-ui` (primitive + genel composite)
  - `/charts`, `/commerce`, `/devtools`, `/wellness`, `/finance`, `/marketing`, `/iconic`
  - Ana barrel geriye dönük uyumlu kalır; bir sonraki major sürümde daraltılır.
- **Bağımlılıklar:** `zod`, `react-hook-form`, `@hookform/resolvers` ve `next-themes` isteğe bağlı peer dependency olur.
- **Resmi Tailwind v4 dağıtımı:** önceden derlenmiş `styles.css` `@layer ds` ile verilir ve belgelenir. Greetside'daki çözüm DS'e taşınır.
- **İkon adaptörü:** `IconProvider` + `<Icon name size tone>`. Web'de lucide, RN'de lucide-react-native veya expo-vector-icons. İkon boyut ölçeği token olur.
- **i18n:** `DsLocaleProvider` + `labels` prop'u, TR/EN sözlüğü. 87 sabit aria-label buraya taşınır. Diakritik hataları hemen düzeltilir.

### Faz 5 — Yeni genel bileşenler (birden fazla projenin ihtiyacı)

| # | Bileşen | Web | RN | İhtiyaç duyan |
|---|---|---|---|---|
| 1 | **Chart primitive'leri** (Axis, Grid, Legend, Tooltip, sr-only tablo) + dokunmatik seçim | ✓ (refactor) | ✓ | Fisly, NovaDermIQ, Dolap, InspectRelease |
| 2 | **ActionSheet / FilterSheet / ConfirmSheet** kalıpları | ✓ (Drawer üstü) | ✓ | Dolap, NovaDermIQ, Fisly |
| 3 | **Toast kuyruğu** (`ToastProvider` + `useToast`, geri al) | (sonner) | ✓ | tüm RN uygulamaları |
| 4 | **CaptureFrame**: kamera katmanı (yüz / belge / ürün varyantları) + kontroller + tarama ışını | ✓ | ✓ | NovaDermIQ, Fisly, Dolap |
| 5 | **Görsel araçları**: ImageViewer (zoom), CropRotate, PhotoStrip, fallback'li `Image` | ✓ | ✓ | Fisly, Dolap, InspectRelease |
| 6 | **ImageAnnotator**: bölge çizme/düzenleme/gezinme | ✓ | – | InspectRelease, Dolap |
| 7 | **FAB + BulkActionBar** (RN) | var | ✓ | Fisly, Dolap |
| 8 | **Sync/Offline**: OfflineBanner, SyncBadge, QueueStatus | ✓ | ✓ | Dolap, Fisly |
| 9 | **Monetization kiti**: PlanCard, Paywall, TrialBanner, QuotaBadge, LockedOverlay | kısmen | ✓ | 5 proje |
| 10 | **AI sonuç kalıpları**: InsightCard (özet/karar/risk), ConfidenceHint, AiBadge | ✓ | ✓ | InspectRelease, Fisly, Dolap, NovaDermIQ |
| 11 | **Scheduler**: kaynak sütunlu gün/hafta görünümü, ay görünümü, ResourceTimeline | ✓ | – | Greetside, Dolap (kombin planı) |
| 12 | **TagInput** + SavedFilterMenu | ✓ | ✓ | Dolap, Fisly, InspectRelease |
| 13 | **ContextSwitcher** (aile / defter / organizasyon) | var | ✓ | Dolap, Fisly, InspectRelease |
| 14 | **SortableList** + **Kanban** (dnd-kit, isteğe bağlı peer) | ✓ | – | Greetside |
| 15 | **LocalizedField** (dil sekmeleri + çevir eylemi) | ✓ | – | Greetside (Fisly'de de olası) |
| 16 | **WeeklyHoursEditor** + DateExceptionList | ✓ | – | Greetside |
| 17 | **Temel eksikler**: Text/Heading, Link, Icon, Fieldset, Inline/Cluster, Truncate, InlineEdit, VirtualList, NavigationMenu, Menubar, Toolbar, KeyboardShortcutsHelp, PasswordStrength | ✓ | kısmen | genel |

**RN parity (Faz 5 ile paralel):**
- Sheet snap point ve sürükleme (adaptör: Reanimated/RNGH varsa kullanılır, yoksa Animated).
- Haptics adaptörü.
- Carousel / Onboarding, Calendar / WeekCalendar, Stepper, Tag, Tooltip, SkeletonTemplates.
- Performans: `memo`, Select için FlatList.
- Web ile aynı adlar için alias'lar.
- **Tema köprüsü:** NovaDermIQ ve Fisly'nin kendi temaları DS teması olarak tanımlanır (`createTheme`) ya da köprülenir.

Kapsam dışı: zengin metin editörü (bir kütüphane sarmalayıcısıyla, ihtiyaç doğunca), widget'lar ve kat/masa planı. Bunlar uygulamaya özel.

### Faz 6 — Kalite ve yayın
- **Design-sync notu (Faz 4):** Form kök barrel'dan `/form` alt girişine taşındı; re-sync öncesi `dist/entries/form.js` ek giriş olarak verilmeli (veya Form katalogdan çıkar). Faz 3'te silinen bileşenler de katalogdan düşecek.
- **Testler:**
  - Etkileşim testleri: klavye ve controlled/uncontrolled smoke testleri.
  - RN testleri jest-expo + @testing-library/react-native ile.
- **Görsel regresyon:** InspectRelease kendi DS'ini test edebilir.
- **Storybook ve dokümantasyon:**
  - "Kullanım kuralları" sayfaları: ne zaman hangi bileşen, ve yapılmaması gerekenler.
  - Migration rehberi.
  - 6. temayı ekleme rehberi.
- **Yayın:** changeset ile `0.2.0` (alias'sız), ardından Claude Design re-sync.

### Faz 7 — Proje entegrasyon planı (yalnızca doküman)
`docs/entegrasyon-plani.md`: her proje için hangi yerel bileşenin hangi DS bileşeniyle
değişeceği, tema köprüsü (NovaDermIQ/Fisly kendi temaları), TW sürümü yaklaşımı, Greetside'ın
0.1.0 → yeni sürüm migration adımları, risk ve sıra.

## 4. Tahmini büyüklük

| Faz | Büyüklük | Kırıcı etkisi |
|---|---|---|
| 1 Token v2 | M | Yok (ekleme). Gölge/z değişiklikleri görsel. |
| 2 API + sadeleştirme | L | Alias'lı. Görünüm değişir. |
| 3 Birleştirme | L | Alias'lı, deprecated. |
| 4 Modülerlik | M | Yok (ana barrel korunur). |
| 5 Yeni bileşenler | XL (dilimlenir) | Yok |
| 6 Kalite / yayın | M | — |
