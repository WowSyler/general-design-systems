# design-sync notları

- [GENERAL] Yalnızca story dosyalarında kullanılan Tailwind utility'leri
  (w-[420px], w-80, h-72, pl-9, -space-x-2 vb.) bundle CSS'inde yoktu —
  @wowsyler/ds-ui'ın content taraması yalnızca packages/ui/src'yi kapsıyordu; story'ler
  apps/storybook'ta. 15 bileşen bu yüzden yanlış genişlik/konumla render oldu
  (tailwind-merge ağırlaştırıcı: story sınıfı bileşeninkini SİLİP yerine
  geçer — kuralı olmayan sınıf = hiç boyut yok). Düzeltme:
  packages/ui/tailwind.config.ts content'ine "../../apps/storybook/src/**"
  glob'u eklendi; dist/styles.css artık story utility'lerini içeriyor.
  Yeni bileşen/story eklerken bu glob'un korunması ŞART.

- [GENERAL] Storybook styles.css'e fonts.css @import'u eklenince decorator
  bundle'ı `.woff2` loader hatasıyla düştü → önizlemeler temasız (CSS var'sız)
  render oldu. Çözüm: `cfg.provider = DsThemeProvider {applyTo:"self",
  defaultTheme:"deploylens", defaultMode:"light"}` — decorator bundling'i
  tamamen atlar; README sarmalama rehberi de bu config'den üretilir.
  Önizlemeler tek temada (deploylens/light) render edilir; tema geçişi
  tokens CSS'i üzerinden çalışır.

- Repo, 5 harici projeye hizmet eden sıfırdan kurulmuş bir DS monorepo'sudur
  (pnpm + turbo). Senkronize edilen yüzey `@wowsyler/ds-ui` (web) + `@wowsyler/ds-tokens`.
- Storybook: `apps/storybook` (react-vite, port 6006). Tema × mod toolbar
  global'leri: `theme` (deploylens|dolap|randevu|glowscan|fisly|textmanipulator|inspectrelease), `mode`
  (light|dark). Story'ler decorator ile `DsThemeProvider applyTo="self"`
  içinde sarılır — önizlemelerde de aynı sarmalayıcı gerekir.
- Tema CSS'i `@wowsyler/ds-tokens/dist/css/themes.css` — `.theme-<ad>` sınıfı +
  `.dark` kombinasyonu. Bileşen stilleri Tailwind v3 ile derlenir
  (`packages/ui/dist/styles.css`).
- Hedef projelerin Tailwind sürümleri karışık: DeployLens v3, Dolap v3 (web +
  NativeWind mobil), Randevu v4 (CSS-first) → v4 için `css/v4-bridge.css`.
- GlowScan fontları (Cormorant Garamond + Playfair Display, latin+latin-ext)
  packages/tokens/fonts/ altına yerelleştirildi; cfg.extraFonts ile pakete,
  storybook styles.css @import'u ile referansa bağlı. Her iki taraf gerçek
  fontla render eder.
- `@wowsyler/ds-ui-native` senkronize EDİLMEZ (Claude Design web render'ı); yalnızca
  proje entegrasyonu içindir.
- Notlandırma rehberi: ds yakalama viewport'u sabit 900×700 — uzun story'ler
  (shell'ler, ImageGrid) önizleme panelinde alt kısımdan kırpılır ve sheet'in
  panel-bazlı ölçeklemesi dikey kayma yanılsaması yaratır. "Eksik içerik"
  notu vermeden önce raw PNG'leri tam çözünürlükte karşılaştır — ortak
  700px bölgesi piksel piksel hizalıysa framing'dir, hata değil.
- [GENERAL] bg-sheen/bg-brand-gradient, tailwind-merge'in varsayılan
  yapılandırmasında RENK sanılıyor → cn() içinde bg-primary'yi silip
  butonları bembeyaz bırakıyordu (canary'de yakalandı; oracle yakalayamaz —
  iki taraf aynı kaynaktan aynı şekilde bozulur). Düzeltme: lib/utils.ts
  extendTailwindMerge ile bg-image grubuna kayıt. Yeni bg-image utility'si
  eklerken AYNI kayda ekleme ŞART.
# wave2-d learnings

## LineChart: plot area is blank in BOTH storybook reference and preview (repo component bug, not preview drift)
- Evidence: raw pairs for all 3 LineChart stories show only the legend; pixel scan confirms zero non-white content in the plot area on BOTH `__sb.png` and `__ds.png` (diff bbox = legend text AA only).
- Root cause (verified in source): `packages/ui/src/components/data/line-chart.tsx` strokes polylines/dots with `hsl(var(--chart-1))`..`(--chart-5)` (hyphenated), but the token preset (`packages/tokens/src/tailwind-preset.ts`) and the built reference CSS (`.design-sync/sb-reference/assets/preview-*.css`) define `--chart1`..`--chart5` (no hyphen). Undefined var -> invalid `hsl()` -> SVG `stroke` falls back to `none` -> invisible lines everywhere.
- Legend dots still render because they use Tailwind classes `bg-chart-1..5`, which the preset maps to the correct `hsl(var(--chart1))` form.
- Grading consequence: do NOT "fix" a preview to draw visible lines — the reference is equally blank; identical blank states are a match. Any component styling SVG via literal `hsl(var(--chart-N))` strings will show the same symptom (BarChart/DonutChart/Sparkline are unaffected: they use Tailwind classes or --primary/--success/--warning/--destructive vars).
# wave2-u learnings

- Combobox (overlay, cardMode single): AcikListe story'sinde acik liste panelinin ICINDEKI metinler ("Hizmet ara…" ve liste ogeleri) HEM storybook referansinda HEM preview'da ayni serif fallback fontla render oluyor (trigger sans kaliyor). Iki panelde birebir ayni oldugu icin mismatch degil — overlay/portal bilesenlerinde panel ici serif font gorursen once iki taraf simetrik mi diye bak; simetrikse font-fallback'i mismatch sayma. Panel konumu/kenarligi/ogeleri piksel hizali cikti.
- Fan-out notlandırma ajanlarına grade.json yazarken story anahtarlarının
  compare .json'daki GÖRÜNEN adla (boşluklu: "Deploy Ekibi") birebir aynı
  olması gerektiğini AÇIKÇA söyle — üç tur boyunca 23 bileşenin notu
  boşluksuz anahtar yüzünden sayılmadı.
- Dock (ve genel): bir bileşen Storybook'ta yalnızca parameters:{layout:"centered"}
  sayesinde toplu görünüp kökü blok seviyesi + genişlik-sınırsızsa (mx-auto flex),
  önizleme harness'ında (centered sarmalayıcı yok) tam genişliğe yayılır → mismatch.
  Çözüm: kök kendi genişliğini sınırlasın (w-fit / inline-flex). Yeni imza/serbest
  genişlikli bileşen eklerken kökü w-fit veya inline-* yap.

# re-sync 2026-07 (161 yeni bileşen) learnings
- [GENERAL] Görsel-taşıyan kartlar (CartLineItem, ConditionSelector, FavoriteButton overlay, ProductCard) örnek görselleri broken-image placeholder ikonuyla gösterir — HEM storybook HEM preview'da simetrik → örnek-görsel durumu, kusur değil → match.
- [GENERAL] AccountSwitcher (ve benzeri inline-anchored dropdown'lar): compare [PORTAL?] uyarısı verebilir ama açık liste tetiğin hemen altına inline demirlenir (hücreden kaçmaz) ve temalıdır → full-res'te iki taraf da aynı açık durumu render eder → match, override GEREKMEZ, açık durumu nötrleme.
- [GENERAL] Composite sheet'te preview kolonu storybook'tan dar/farklı-oranlı görünebilir → saf sheet framing/ölçek artefaktı (ds ham canvas daha geniş render edilip küçültülür) → full-res'te kart genişliği/kompozisyonu aynıdır → match; yalnız sheet'te görülen görünür genişlik farklarını kovalama.
- [UYGULANDI] validate [GRID_OVERFLOW]: CartDrawer + UserAccountMenu + ContextMenu → cfg.overrides cardMode:"single" (config.json'da mevcut).
- [GENERAL] CenteredHero (marketing): atmosphere="aurora"/"gradient" dekoratif katmanı `-z-10 absolute inset-0` div, `relative overflow-hidden` bölüm stacking-context kurmadığı için -z-10 köke kaçar → storybook harness'ın opak canvas'ı arkasında GIZLI, preview'da GORUNUR. Icerik birebir aynı; sadece dekoratif wash farkli → KABUL EDILEBILIR `close` (preview daha dogru render). Gelecek iyilestirme: bolume `isolate`/`z-0` ekle (kaynak degisikligi + tam rebuild gerektirir). bg-aurora + -z-10 atmosfer kullanan diger bilesenler izole ebeveyn icindeyse ayni asimetriyi gosterebilir (AuroraBackground/GradientHero/GradientMesh bu turda match cikti — onlar izole/farkli katmanli).

## 2026-09-27 re-sync (paket adı `@wowsyler/ds-ui`)

- Reference storybook'u `DS_STORIES=web` ile derle: storybook artık `Native/*`
  (react-native-web) story'leri de içeriyor; başlıkları web export'larıyla
  çakışır (Native/Button → Button). `main.ts` bu env'de yalnızca `src/stories/**` alır.
- Bu turda eski çapa (18 Tem) nedeniyle 279 bileşenin tamamı yeniden notlandı:
  117'si piksel-özdeş, 98'i <%0.5 piksel farkı (antialiasing) → `match`
  (basis alanında belirtildi); kalan 64'ü sheet üzerinden gözle notlandı.
- Bilinen `close`'lar: CenteredHero (Deploy Lens, Fisly) atmosfer katmanı —
  storybook tuvali arkasında gizli; ContextMenu / Fisly Fatura Satiri —
  referans yakalamasında `defaultOpen` menüsü render olmamış, önizleme doğru.
- ProductTourCoachmark: `fixed` kök transform'lu önizleme çerçevesinde 24px
  kayıyordu → bileşen kök ofsetini telafi ediyor (kaynak düzeltmesi, match).
- Bilinen uyarı: `[TITLE_UNMAPPED] Toaster(Sonner), ThemeProvider` — story'si
  olan ama export adı farklı/araç niteliğinde; kasıtlı olarak dışarıda.

### Re-sync risks
- Linux/CI ile macOS font ölçüleri farklı; dar ekran story'leri sınırda kalırsa
  karşılaştırma yanıltabilir.
- Varsayılan temanın sans fontu sistem fontu — `font-medium` ağırlığı yakalama
  ortamına göre biraz farklı görünebilir (iki tarafta simetrik).

## 2026-12-06 — Faz 6 re-sync hazırlığı (0.1 → 0.2 dalı; YÜKLEME YAPILMADI)

### Önce: dalı origin/main ile birleştirin
`origin/main` bu yerel dal ile ayrıştı (28 commit; 0.2.0/0.2.1/0.3.0 yayınlandı; `textmanipulator`
teması, MegaMenu, NoticeStack, OptionForm, TextWorkspace, SplitWorkspace, LanguageSelectorTrigger).
Re-sync'i **birleştirmeden sonra** yapın; yoksa uzaktaki bileşenler katalogdan düşer ya da iki kez
yüklenir. Birleştirmeden sonra aşağıdaki "eklenen" listesine upstream bileşenleri de girer.

### Config değişiklikleri (config.json)
- `extraEntries: ["./dist/entries/form.js"]` — Form ailesi Faz 4'te kök barrel'dan `/form` alt
  girişine taşındı. Yol paket köküne (packages/ui) göredir; `dist/entries/form.js` derlenmiş olmalı.
  Ad çakışması yok (kökteki `LabeledField` ≠ `FormField`). react-hook-form / @hookform/resolvers /
  zod packages/ui/node_modules'ta kurulu (devDependency) → bundle'a girer.
  - **Dikkat:** `.ds-sync/lib/story-imports.mjs:134` yol biçimindeki extraEntries'i story import
    shim'inden çıkarır. `form.stories.tsx` `@wowsyler/ds-ui/form`'dan import eder → bu import
    global'e değil kaynak bundling'e düşer (iç bileşen modülleri kural 2 ile yine global'e yönlenir).
    İlk re-sync'te Form kartlarının render olduğunu doğrulayın. Bozuksa yedek:
    `"storyImports": { "shim": ["dist/entries/form"] }` ekleyin (alt girişi global ad alanına zorlar).
- `titleMap.Locale = "DsLocaleProvider"` — yeni `Foundations/Locale` story'si (aksi halde TITLE_UNMAPPED).
- Yeni overrides:
  - Katman (portal) bileşenleri, açık durumlu story ile `cardMode: "single"`: `ActionSheet`
    (`AltSayfaAcik`), `FilterSheet` (`AltSayfaAcik`), `ConfirmSheet` (`AltSayfaAcik`),
    `KeyboardShortcutsHelp` (`AcikWindows`), `SavedFilterMenu` (`Acik`).
  - Geniş bileşenler `cardMode: "column"`: `Scheduler`, `ResourceTimeline`, `MonthCalendar`,
    `Kanban`, `Paywall`.
  - `Menubar` / `NavigationMenu` açık durum story'si yok (menüler yalnızca etkileşimle açılır) →
    override verilmedi; kapalı çubuk kartı yeterli.
  - Diğer yeni bileşenler için override verilmedi; validate `[GRID_OVERFLOW]` verirse sona toplu ekleyin.
- Mevcut 78 override'ın hiçbiri silinen bileşenlere ait değil; `primaryStory` adlarının hepsi story
  dosyalarında hâlâ var (2026-12-06 kontrol edildi).

### Katalog farkı (çapa `.cache/remote-sync.json`, 279 bileşen ↔ güncel story'ler)
- **Düşecek (17, Faz 3'te silindi → upload.deletePaths):** AlertCallout, AnnouncementBar,
  BottomSheetDraggable, BudgetBar, BudgetRing, DataTableAdvanced, EmptyState, ErrorPageState, KpiTile,
  MetricBar, ProgressRing, PromoBanner, QuotaMeter, ResponsiveTable, ResultState, StatCard, StatRing.
  Karşılıkları: Alert, Drawer, Meter, Stat, DataTable, StateView (docs/migration-0.2.md).
- **Eklenecek (~47):** Meter, Stat, StateView (birleşik), ActionSheet, FilterSheet, ConfirmSheet,
  ChartTooltip, CaptureFrame, ImageViewer, CropRotateEditor, PhotoStrip, Image, AiBadge, InsightCard,
  ConfidenceHint, Paywall, TrialBanner, QuotaBadge, LockedOverlay, OfflineBanner, SyncBadge, QueueStatus,
  Scheduler, ResourceTimeline, MonthCalendar, WeeklyHoursEditor, DateExceptionList, TagInput,
  SavedFilterMenu, SortableList, Kanban, LocalizedField, Text, Fieldset, Inline, Truncate, InlineEdit,
  PasswordStrength, Link, Icon, NavigationMenu, Menubar, Toolbar, KeyboardShortcutsHelp, VirtualList,
  DsLocaleProvider (Locale).
- **Form:** çapada var; `extraEntries` olmadan katalogdan düşerdi.
- Bilinen uyarı aynen sürer: `[TITLE_UNMAPPED] Toaster(Sonner), ThemeProvider`.
- Birçok mevcut bileşenin kaynağı Faz 2–5'te değişti (API v2, i18n, z-index, diakritik) → çok sayıda
  `changed` + yeniden yükleme beklenir; story dosyası değişenler pendingGrade'e düşer.

### Re-sync komut sırası (repo kökünden; uzun süreçleri arka planda)
```bash
# 0) origin/main ile birleştir, temiz ağaç; artık süreçleri kapat
pkill -f "storybook dev" ; pkill -f esbuild
# 1) paketleri derle (tokens → ui; dist/entries/form.js dahil)
pnpm build
# 2) referans storybook'u YALNIZ web story'leriyle derle (Native/* çakışmasın)
DS_STORIES=web pnpm --filter @wowsyler/ds-storybook exec storybook build -o ../../.design-sync/sb-reference
# 3) çapayı uzaktan al: DesignSync get_file → .design-sync/.cache/remote-sync.json
# 4) driver (bellek tavanı + arka plan)
NODE_OPTIONS="--max-old-space-size=8192" node .ds-sync/resync.mjs \
  --config .design-sync/config.json --node-modules packages/ui/node_modules \
  --entry packages/ui/dist/index.js --out ./ds-bundle \
  --remote .design-sync/.cache/remote-sync.json \
  --storybook-static .design-sync/sb-reference
# 5) verdict (.resync-verdict.json): pendingGrade'i notlandır, validate warn'larını bu dosyadaki
#    bilinen listeyle karşılaştır, upload.any true ise gözetimli yükleme (deletePaths dahil)
```
- `.design-sync/learnings/` boş olmalı (doluysa verdict `ok:false`); öğrenimleri bu dosyaya katlayın.
- DTS çıkarımı ~310 bileşende uzun sürer (276'da ~61 dk); SIGKILL olursa driver'ı yeniden koşturun (idempotent).


### 0.4.0 hazırlığı (2026-12-06)
- 7. tema `inspectrelease` eklendi (tokens). `cfg.provider.props.defaultTheme` **deploylens kalır**
  (önizlemelerin tek teması); tema CSS'i pakete otomatik girer, tasarımcı `defaultTheme="inspectrelease"`
  yazarak kullanır. `conventions.md` tema listesi 7 temaya güncellendi.
- Yeni web bileşeni `ImageAnnotator` (composite) + story'leri → re-sync'te yeni bileşen olarak yüklenmesi beklenir.
- `SidebarMenuBadge` konum düzeltmesi (`size=md` seçicisi) → Sidebar önizlemesi `changed` olabilir.
