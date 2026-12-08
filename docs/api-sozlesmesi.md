# Bileşen API Sözleşmesi (v2)

Tüm `@wowsyler/ds-ui` ve `@wowsyler/ds-ui-native` bileşenleri bu sözleşmeye uyar.
Yeni bileşen eklerken ve PR incelerken referans alın.

## Prop adları

| Eksen | Prop | Değerler | Not |
|---|---|---|---|
| Anlam / renk | `tone` | `neutral` · `primary` · `success` · `warning` · `destructive` · `info` | Token adlarıyla birebir (`destructive`, `error`/`danger` değil) |
| Görünüm | `variant` | bileşene özgü (ör. Button: `default` · `secondary` · `outline` · `ghost` · `link` · `destructive` · `cta`; native: `primary` · `secondary` · `outline` · `ghost` · `destructive` · `cta`) | shadcn uyumu nedeniyle Button/Badge varyantlarında renk de bulunur |
| Boyut | `size` | `sm` · `md` · `lg` (+ bileşene özgü `icon`, `touch`) | `default` boyut adı kullanılmaz |
| Yoğunluk | `density` | `compact` · `comfortable` | token: `scales.density` |

Durum (state) enum'ları tone değildir: `ActionButton status="error"`, `LogViewer level="error"`
gibi alan değerleri olduğu gibi kalır.

## Değer taşıyan bileşenler

- `value` + `defaultValue` + `onValueChange(next)` — üçlü her zaman birlikte.
- Controlled / uncontrolled ikisi de desteklenir: `useControllableState` (`src/hooks/use-controllable-state.ts`).
- Native DOM `onChange` yalnızca gerçek `<input>`/`<textarea>` geçişlerinde kalır.
- Açık/kapalı durumları: `open` + `defaultOpen` + `onOpenChange` (Radix ile aynı).

## Kompozisyon

- Kök öğe `React.forwardRef` ile ref iletir ve `className`'i `cn()` ile birleştirir.
- Tek kök öğeli etkileşimli primitive'ler `asChild` (Radix `Slot`) destekler.
- Tüm görsel değerler token'dan gelir: renk sınıfları (`bg-primary`, `bg-success-subtle`),
  `z-modal`/`z-popover`/`z-toast`, `duration-base`/`ease-standard`, `text-2xs`.
  Ham hex, Tailwind palet sınıfı (`bg-blue-500`), `z-[…]` ve `text-[11px]` yasaktır
  (`packages/ui/test/source-guards.test.ts`).

## Erişilebilirlik

- Özel widget'lar WAI-ARIA desenini tam uygular: radio grubu / toolbar → roving tabindex,
  ok tuşları (RTL'de yön ters), Home/End.
- Etkileşimli öğeler `focus-visible:ring-2 ring-ring ring-offset-2`.
- Süren işlem (0.6): `loading` (+ isteğe bağlı `pendingLabel`) — `aria-busy` + `aria-disabled`, odak korunur,
  etkinleştirme engellenir; `disabled` ile odak düşürülmez. Pasif seçeneğin nedeni görünür metin + `aria-describedby`
  (`disabledReason`), tooltip değil.
- Sayfa gezinmesi `nav` + `aria-current="page"` bağlantılarıdır (ör. `NavTabs mode="links"`); `tablist` yalnız aynı
  sayfada panel değiştiren sekmeler içindir.
- Menüde tek seçim (0.7): `menuitemradio` + `aria-checked` (ör. LanguageSelector); görsel onay işareti tek başına
  yetmez. Seçeneğin ikinci satırı `aria-describedby` ile açıklamadır, adın parçası değil (Combobox `description`).
- Adım/panel değişiminde odak yeni içeriğin başlığına (`tabIndex={-1}`) taşınır (0.7, FormWizard).
- İşleyicisi olmayan düğme render edilmez (0.7, IntegrationCard): eylem yoksa düğme yoktur, pasif düğme değil.
- SSR (0.7): sunucuda bilinemeyen istemci durumu (sistem teması, `matchMedia`) hidrasyon bitene dek render çıktısını
  belirlemez — nötr yer tutucu ya da CSS (`dark:`) kullanılır (`useSyncExternalStore` sunucu anlık görüntüsü).
- Sürekli dekoratif animasyonlar `motion-safe:`; global `prefers-reduced-motion` kuralı globals.css'te.
- Yön sınıfları mantıksal: `ms-/me-/ps-/pe-/start-/end-/text-start`.
- Varsayılan Türkçe metinler tam diakritikli; çok dilli kullanım için `DsLocaleProvider` + `labels`/`aria-label` prop'ları (aşağıda).

## Katmanlar (z-index)

`base 0 < raised 10 < dropdown 50 < sticky 100 < overlay 200 < modal 300 < popover 400 < toast 500 < tooltip 600`
— dialog içindeki popover dialog'un üstünde, toast her şeyin üstünde (tooltip hariç).

## Metinler ve i18n

- Bileşen içinde kullanıcıya dönük **sabit metin yazılmaz**: aria-label, placeholder, boş durum, düğme
  metni sözlükten gelir. Web (0.5.2): metinler ad alanı başına `packages/ui/src/lib/dict/<ad>.ts` (`{ tr, en }`);
  bileşen yalnız kendi ad alanını `const m = useDsMessagesFor({ dialog: dialogMessages })` (`@/lib/i18n-core`)
  ile okur — tam sözlüğü çeken `useDsMessages()` / `@/lib/i18n` bileşen içinde kullanılmaz (kaynak koruyucu test).
  `lib/messages.ts` yalnızca birleştirir. RN: `packages/ui-native/src/i18n/messages.ts` + `useDsMessages()`.
  Yeni metin eklerken **13 sözlüğün hepsine** aynı anahtarla ekleyin: gömülü `tr`, `en` ve ayrı giriş
  noktası olan `src/locales/{de,fr,es,it,pt,pt-BR,nl,pl,ar,zh,ja}.ts` (anahtar şekli testle doğrulanır).
- Dil dosyaları paket köküne gömülmez (paket boyutu): tüketici yalnızca kullandığını import eder —
  `import { de } from "@wowsyler/ds-ui/locales/de"` → `<DsLocaleProvider locale="de" messages={de}>`
  (RN: `@wowsyler/ds-ui-native/locales/de`). `messages` verilmeyen dil (ve bilinmeyen kod) `en`e düşer;
  `locale` yine de Intl biçimlendirmesini (sayı, yüzde, tarih, ay adları) belirler — bileşen Intl etiketini
  `useDsIntlLocale()` ile alır (`"ko"` → `"ko"`, `"zh-TW"` → `"zh-TW"`), `intlLocale(useDsLocale())` ile değil.
- Sayıya bağlı çoğullar `plural(locale, n, { one, other })` (Intl.PluralRules) ile; sayı/yüzde metni
  sözlükte değil `Intl.NumberFormat` ile (`intlLocale(locale)`) üretilir — `%${n}` gibi sabit biçim yazılmaz.
- Anahtarlar bileşen bazında gruplanır (`m.dialog.close`, `m.dataTable.selectRow`); parametreli metinler
  fonksiyondur (`m.carousel.goTo(n)`).
- Öncelik: **açık prop** (`aria-label`, `labels`, `placeholder`, `closeLabel`…) → `DsLocaleProvider messages` →
  yerleşik sözlük (`locale`, varsayılan `tr`). Varsayılan değeri olan metin prop'ları parametre varsayılanı
  yerine `prop ?? m.x.y` ile çözülür. Hook, erken `return`'lerden önce çağrılır.
- RN (0.5.1): sözlükten ya da veriden erişilebilir ad üreten bileşen, tüketicinin `aria-label`'ını ve
  `accessibilityLabel`'ını bu sırayla kendi adından önce alır: `consumerLabel(ariaLabel, accessibilityLabel, dictLabel)`
  (`src/internal/a11y.ts`). RN ≥ 0.71'de `aria-label` `accessibilityLabel`'ı ezdiği için bileşen
  `aria-label={dictLabel}` yazıp `{...rest}` yaymakla yetinmez.

- Ağaç sallama (web, 0.5.2): üst seviye `forwardRef`/`memo`/`createContext`/`cva` çağrıları ve
  `X.displayName = …` atamaları derlemede `/* @__PURE__ */` + `Object.assign` ile saf hale getirilir
  (`packages/ui/scripts/pure-annotate.ts`); kaynakta shadcn kalıbı aynen yazılabilir. `package.json`
  `sideEffects` yalnız CSS'tir.

## İkonlar

- Web: `<Icon as={LucideIcon} size="sm" />` ya da kayıtlı adla `<Icon name="close" />`; boyut yalnız
  `size` token'ı (`xs·sm·md·lg·xl` → `size-icon-*`), renk `tone` ya da `currentColor`.
- Dekoratif ikon varsayılandır (`aria-hidden`); tek başına anlam taşıyan ikona `label` verin. İkon-only
  düğmede erişilebilir ad düğmede (`aria-label`) olur, ikon dekoratif kalır.
- İkon seti değiştirmek için `IconProvider` (web: ad → bileşen haritası; RN: `render(name, { size, color })`).
