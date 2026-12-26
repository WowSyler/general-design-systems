# CLAUDE.md — desing-systems

> Tüm projelerin genel durumu ve ortak kurallar üst klasördeki [`../CLAUDE.md`](../CLAUDE.md) dosyasındadır; işe başlamadan önce onu da oku.

Bu dosya, bu repoda çalışan AI ajanları ve geliştiriciler için **bağlayıcı** kılavuzdur. Ayrıntılı ürün belgesi `README.md` ve `docs/` altındadır.

## Proje nedir

- Birden çok ürüne hizmet eden **çok temalı, çok platformlu merkezi tasarım sistemi** (pnpm + Turborepo monorepo).
- Tek semantik token şeması → proje başına tema (light + dark) → shadcn/Radix tabanlı web bileşenleri + React Native bileşenleri + Storybook kataloğu.
- Hedef kitle: tüketici projelerin geliştiricileri (DeployLens/InspectRelease `browser-compare`, Dolap `myDolapApp`, Randevu/Greetside `appointment-global`, GlowScan/NovaDermIQ `face-analizy-app`, Fisly, Text Manipulator, SEOLoader `seo-world`, contents-automation).
- Paketler npmjs.com'da herkese açık `@wowsyler/ds-*` olarak yayınlanır; mevcut sürüm **0.13.1** (kesin değer: `packages/tokens/package.json`) (üç paket aynı sürümde).
- GitHub: `WowSyler/general-design-systems` · Canlı Storybook: https://wowsyler.github.io/general-design-systems/

## Teknoloji yığını

| Alan | Sürüm / araç (package.json'dan) |
|---|---|
| Node / paket yöneticisi | Node `>=24.3 <27` (CI: 26.15.1) · `pnpm@10.33.0` · `turbo ^2.5` |
| Dil | TypeScript `~6.0.3` (`strict`, `noUncheckedIndexedAccess`, `moduleResolution: bundler`) |
| Web | React (peer `^18 \|\| ^19`, geliştirmede 19.3.0) · Tailwind CSS v3.4 (v4 köprüsü) · Radix · `cva` · `tailwind-merge` · `lucide-react` · `vaul` · `cmdk` · `date-fns` · `react-day-picker` · `sonner` · derleme: `tsup` |
| Native | React Native (peer `>=0.76`, geliştirmede 0.88.2, Expo SDK 58 ile aynı) · `StyleSheet` (NativeWind **yok**) · `react-native-safe-area-context` · isteğe bağlı `react-native-svg` |
| Form (isteğe bağlı peer) | `react-hook-form`, `@hookform/resolvers`, `zod` — yalnızca `@wowsyler/ds-ui/form` girişinde |
| Katalog | Storybook `^11.1` (react-vite) · Vite 8 · `react-native-web` (Native story'leri için) |
| Test | Vitest `^5.1` · Testing Library · jsdom · `axe-core` · `playwright-core` (responsive denetim) |
| Sürümleme | Changesets (`fixed` grup: tokens + ui + ui-native) |

## Klasör yapısı

```
packages/
  tokens/      @wowsyler/ds-tokens — tek doğruluk kaynağı
    src/themes/  ThemeDefinition dosyaları + index.ts kaydı
    src/         color, derive, scales, css, dtcg, tailwind-preset, native
    scripts/build.mjs  → dist/css/*.css, tailwind-preset, native, v4-bridge
    fonts/       yerelleştirilmiş fontlar (./fonts.css)
  ui/          @wowsyler/ds-ui — web bileşenleri
    src/components/{ui,ui-extras,layout,marketing,commerce,data,iconic,composite,theme}
    src/entries/ alt girişler: charts, commerce, devtools, finance, wellness, marketing, iconic, form
    src/lib/     i18n-core, dict/<ad>.ts (bileşen başına tr/en sözlük), locale, utils (cn)
    src/locales/ ayrı giriş noktalı diller (de, fr, es, it, pt, pt-BR, nl, pl, ar, zh, ja)
    scripts/     build-layered-css.mjs (styles.layered.css), pure-annotate.ts (tree-shaking)
  ui-native/   @wowsyler/ds-ui-native — RN bileşenleri, ./charts, src/i18n, src/locales
apps/storybook/  @wowsyler/ds-storybook (private) — src/stories, src/native-stories, test/, scripts/audit-responsive.mjs
scripts/         smoke-consumer.mjs, version-packages.mjs, publish-npm.mjs
docs/            kurulum, api-sozlesmesi, kullanim-kurallari, yeni-tema-ekleme, migration-0.2, backlog, planlar
.design-sync/    Claude Design senkron ayarları (config.json, conventions.md, NOTES.md)
```

- Workspace: `packages/*` ve `apps/*` (`pnpm-workspace.yaml`). Web paketinde `@/*` → `src/*` alias'ı var.
- Gitignore'da olan üretilmiş klasörler: `dist/`, `storybook-static/`, `ds-bundle/`, `.ds-sync/`, `.design-sync/sb-reference/`, `.turbo/`, `audit-report.json`. Bunları elle düzenleme.

## Mimari

- Token akışı tek yönlü: `ThemeDefinition` (çekirdek renk, tipografi, yarıçap) → türetilmiş tokenlar → CSS custom property'leri (`.theme-<ad>` + `.dark`), Tailwind v3 preset, Tailwind v4 köprüsü (`css/v4-bridge.css`), DTCG ve RN tema objeleri.
- Temalar (`packages/tokens/src/themes/`): `deploylens`, `dolap`, `randevu`, `glowscan`, `fisly`, `textmanipulator`, `inspectrelease`, `seoloader` (**8 tema**). README ve bazı belgelerde geçen "5 tema" ifadesi eskidir.
- Web: `DsThemeProvider` (tema, light/dark/system, `dir="rtl"`) · RN: `NativeThemeProvider` (`theme`, `mode`, `direction`).
- `@wowsyler/ds-ui` hazır CSS'i iki biçimde dağıtır: `styles.css` (katmansız) ve `styles.layered.css` (`@layer ds` + `@layer ds-variants`; Tailwind v4 tüketicileri için). Ayrıntı: `docs/kurulum.md` §6.
- Alan bileşenleri 0.x'te kökten de export edilir; **1.0'da kök barrel'dan kalkacak**. Yeni kodda alt girişleri kullan. `Form` ailesi yalnızca `/form`'dadır.
- `@wowsyler/ds-ui-native` `react-native` export koşuluyla `src/` kaynağını sunar; `dist` tsc ile üretilir.

## Geliştirme komutları (kök `package.json`)

```bash
pnpm install              # bağımlılıklar (CI: --frozen-lockfile)
pnpm build                # yalnız packages/* (turbo)
pnpm build:all            # storybook dahil her şey
pnpm storybook            # http://localhost:6006
pnpm build:storybook      # statik storybook → apps/storybook/storybook-static
pnpm typecheck            # paketler + test tsconfig'leri (önce ^build)
pnpm test                 # tokens (tema/kontrast), ui, ui-native, tüm story'ler + axe (önce ^build)
pnpm audit:responsive     # derlenmiş storybook üzerinde 320–1280px · RTL · ≥44px dokunma hedefi (Chromium gerekir)
pnpm smoke:consumer       # tarball'larla Vite, Next.js 15, Tailwind v4, RN (0.76 ve 0.88) tüketicilerini doğrular
pnpm changeset            # sürüm notu ekle
pnpm format               # prettier --write .
```

- `pnpm lint` tanımlı ama hiçbir pakette `lint` betiği yok; fiilen bir şey çalıştırmaz. Prettier yapılandırma dosyası yok (varsayılan ayarlar).
- Tek paket: `pnpm --filter @wowsyler/ds-ui test` vb.; ui-native'de ayrıca `test:watch` var.
- `pnpm version-packages` kullan, `changeset version`'ı doğrudan çağırma: sarmalayıcı, workspace adıyla çakışan harici bağımlılık aralıklarının yeniden yazılmasını geri alır.

## CI, yayın ve deploy

- `.github/workflows/ci.yml` (PR + `main` push): build · typecheck · test; tüketici smoke testi; storybook build + responsive denetim (artefakt 14 gün).
- `release.yml` (`main` push): changesets/action → `changeset-release/main` dalını günceller (commit başlığı `chore(release): paket sürümleri`). Actions PR açamadığı için bu dal `git merge --ff-only origin/changeset-release/main` ile `main`'e alınır; sonraki çalışma `scripts/publish-npm.mjs` ile npmjs.com'a yayınlar. Kimlik doğrulama npm Trusted Publishing (OIDC); token/secret yok. Npm'de zaten olan sürüm atlanır.
- `storybook-pages.yml` (`main` push / manuel): Storybook'u GitHub Pages'e yayınlar.
- Dikkat: `.changeset/README.md` hâlâ "GitHub Packages" der; geçerli hedef npmjs.com'dur (`publishConfig`, `release.yml`, `docs/kurulum.md` §9).

## Kod stili ve konvansiyonlar

- Bileşen API'si `docs/api-sozlesmesi.md`'ye uyar: `tone` (`neutral|primary|success|warning|destructive|info`; `error`/`danger` değil), `variant`, `size` (`sm|md|lg`, `default` boyut adı yok).
- Web: `cva` varyantları, `React.forwardRef` + `displayName`, yalnızca **semantik tokenlar** (`bg-primary`, `text-muted-foreground`). Ham Tailwind paleti, keyfi `z-[…]`, `text-[11px]` (yerine `text-2xs`), keyfi destructive renk değerleri yasak — `test/source-guards.test.ts` bunları yakalar. Hata metni için `text-destructive`; RN'de metin/ikon için `colors.destructiveText`.
- Hook çağıran her web modülü `"use client";` ile başlar (`use-client-directive.test.ts`).
- Mobil-öncelikli: önce mobil, sonra `sm:`/`md:`/`lg:`; akışkan genişlik (`min-w-0`, `flex-wrap`, `overflow-x-auto`). RTL için mantıksal utility'ler (`ms-`, `pe-`, `start-`, `text-start`).
- Yeni bileşen ve story, pakete yeni `sm:`/`md:`/`lg:`/`xl:` sınıfı eklemez: Tailwind 4 tüketicisinde uygulamanın daha geniş ekran sınıfını ezer (`docs/kurulum.md` §6). Listedeki sınıfları (`packages/ui/test/fixtures/ekran-siniflari.txt`) ya da `min-[1024px]:…` biçimini kullan; `ekran-siniflari.test.ts` denetler.
- Erişilebilirlik zorunlu: rol/aria/klavye/`focus-visible`/`sr-only`; ≥44px dokunma hedefi; WCAG AA kontrast token testleriyle zorunlu; her story axe ile denetlenir (ciddi/kritik ihlal = hata).
- RN: `StyleSheet` + `useNativeTheme` (`theme.colors/space/radius/fontSize`); RN 0.86'da kaldırılan API'ler kullanılmaz (koruyucu test).
- RN tipleri: paket kaynağı tüketicide de derlenir, bu yüzden hem RN 0.76 hem 0.87+ katı tipleriyle geçmeli. Ref ve olay tipleri `src/internal/rnTypes.ts`'ten alınır (`TextInputRef`, `ViewRef`…); `useRef<TextInput>` ve yalnız yeni sürümde olan tip adları kullanılmaz. `forwardRef`/`memo` dışa aktarımlarının tipi açık yazılır. `pnpm smoke:consumer --only native` iki ucu da derler.
- Yeni runtime bağımlılığı eklenmez; mevcut Radix/cva/lucide/vaul/cmdk üzerine kurulur.
- Dosya adları kebab-case (`ui/src/components/<kategori>/<ad>.tsx`); RN bileşenleri PascalCase. Yeni web bileşeni: dosya → `packages/ui/src/index.ts` (ve gerekiyorsa `src/entries/*`) export → `apps/storybook/src/stories/<ad>.stories.tsx`.
- `packages/ui/tailwind.config.ts` `content` içindeki `../../apps/storybook/src/**` glob'u korunmalı (story utility'leri `dist/styles.css`'e girsin).
- Kaynak yorumları, belgeler, test adları ve commit mesajları Türkçe yazılıyor. Commit biçimi: `feat: 0.7.0 — …`, `fix(...)`, `docs: …`.

## i18n

- Bileşende kullanıcıya dönük sabit metin yazılmaz (aria-label, placeholder, boş durum, düğme metni); koruyucu testler yakalar.
- Web: metinler `packages/ui/src/lib/dict/<ad>.ts` (`{ tr, en }`); bileşen yalnız kendi ad alanını `useDsMessagesFor({ x: xMessages })` (`@/lib/i18n-core`) ile okur. Bileşen içinde `useDsMessages()` kullanılmaz. RN: `packages/ui-native/src/i18n/messages.ts`.
- Yeni metin anahtarı **13 sözlüğün hepsine** eklenir: `tr`, `en` + `src/locales/{de,fr,es,it,pt,pt-BR,nl,pl,ar,zh,ja}.ts` (her iki pakette; anahtar şekli testle doğrulanır).
- Öncelik: açık prop → `DsLocaleProvider messages` → yerleşik sözlük. Çoğullar `plural()`, sayı/yüzde/tarih `Intl` ile (`useDsIntlLocale()`); `%${n}` gibi sabit biçim yazılmaz. `ar` RTL dildir.
- Kodda sağlayıcısız varsayılan locale bugün `tr`, bilinmeyen dil `en`e düşer (`lib/locale.ts`). Bu varsayılanı değiştirmek kırıcı değişikliktir; kullanıcı kararı olmadan değiştirme.

## Değişiklik politikası (kullanıcı kararı, 2026-12-24)

Paketi kullanan projeler canlıda; mevcut davranış onlar için sözleşmedir.

- **Var olan bileşenin varsayılan görünümü, davranışı, DOM/ARIA yapısı ve API'si değiştirilmez.** Prop, varyant, export veya token kaldırılmaz, yeniden adlandırılmaz.
- **Farklı bir görünüm ya da davranış gerekiyorsa yenisi eklenir:** yeni `variant`, isteğe bağlı yeni prop (varsayılanı bugünkü davranış) ya da yeni bileşen.
- **Küçük dokunuş serbest:** görünümü ve API'yi değiştirmeyen hata ve erişilebilirlik düzeltmesi, belge, test, tip. Tüketicide görünür bir fark doğacaksa küçük sayılmaz; önce kullanıcıya sor.
- **Projeye ait tema pakete girmez** (aşağıdaki "Tuzaklar", ilk madde). Paketteki 8 tema onları kullanan projeler için dondurulmuş olarak kalır; kaldırılması kırıcıdır.

## Tuzaklar

- **Yeni proje için pakete tema ekleme.** Tek uygulamanın teması o uygulamanın reposunda durur (`docs/yeni-tema-ekleme.md` §9; örnek `all-in-observability/web/theme/`). Pakete tema yalnızca birden çok uygulama paylaşacaksa eklenir.
- DS çıktısı Tailwind 3 `transform`, Tailwind 4 uygulaması `translate` yazar; aynı sınıf iki kez uygulanır. Tüketici uygulama kaynağında transform sınıfı kullanmaz.
- Yeni tema eklerken tema adını elle listeleyen yerleri güncelle (`docs/yeni-tema-ekleme.md` §7): Storybook `preview.tsx` toolbar'ı, `theme-showcase-gallery.stories.tsx`, `theme-showcase.tsx` JSDoc'u, README, `docs/kurulum.md`, `.design-sync/conventions.md`.
- `typecheck` ve `test` önce bağımlı paketlerin `build`'ini ister; `dist` eskiyse sonuçlar yanıltır.
- Bileşen ve story sayıları (README: 330 web, 98 RN + 5 grafik, ~1.310 story) elle tutulur; değiştirirken yeniden say.
- `@wowsyler/ds-ui-native` Claude Design ile senkronize edilmez; senkron yüzeyi yalnız `ds-ui` + `ds-tokens` (`.design-sync/NOTES.md`).
- `docs/ui-ux-denetim-ve-plan-2026-12.md` kullanıcı kararı: mevcut görsel dil (button sheen, progress gradyanı, radius vb.) korunur; görsel sadeleştirme yapılmaz. (Aynı belgedeki "eski adlar alias'sız kaldırılır" kuralı artık geçerli değil; bkz. Değişiklik politikası.)
- `docs/entegrasyon-plani.md` yalnızca plandır; tüketici projelere bu repodan kod yazılmaz.

## Ajan kuralları

- Git kuralı `../CLAUDE.md`'dedir (2026-12-24): iş `main`'de yapılır, doğrulanınca sorulmadan commit edilip push edilir; force push ve hook atlama yok, başkasının commit edilmemiş işine dokunulmaz. `main`'e push yayın akışını tetikler; sürüm yalnız changeset varsa çıkar.
- Parola, token, API anahtarı gibi sırları asla yazma; `.env*` dosyalarını okuma (gitignore'da, yalnız `.env.example` izinli).
- Proje globaldir; ülke hedeflemesi yok. Yeni ürün metinleri ve örneklerde varsayılan dil İngilizce (kütüphanenin mevcut `tr` varsayılanı için yukarıdaki i18n notuna bak).
- Davranış değiştiren her pakette değişiklik için changeset ekle (`patch`/`minor`/`major`); üç paket birlikte sürümlenir.
- Yalnızca doğruladığın şeyi yaz; belgelerle kod çelişirse kodu esas al ve çelişkiyi bildir.
- Bağlayıcı talimat dosyası budur; `AGENTS.md` onun symlink'idir.
