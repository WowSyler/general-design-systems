# Bileşen API Sözleşmesi (v2)

Tüm `@wowsyler/ds-ui` ve `@wowsyler/ds-ui-native` bileşenleri bu sözleşmeye uyar.
Yeni bileşen eklerken ve PR incelerken referans alın.

## Prop adları

| Eksen | Prop | Değerler | Not |
|---|---|---|---|
| Anlam / renk | `tone` | `neutral` · `primary` · `success` · `warning` · `destructive` · `info` | Token adlarıyla birebir (`destructive`, `error`/`danger` değil) |
| Görünüm | `variant` | bileşene özgü (ör. Button: `default` · `secondary` · `outline` · `ghost` · `link` · `destructive`) | shadcn uyumu nedeniyle Button/Badge varyantlarında renk de bulunur |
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
- Sürekli dekoratif animasyonlar `motion-safe:`; global `prefers-reduced-motion` kuralı globals.css'te.
- Yön sınıfları mantıksal: `ms-/me-/ps-/pe-/start-/end-/text-start`.
- Varsayılan Türkçe metinler tam diakritikli; çok dilli kullanım için `labels`/`aria-label` prop'ları (Faz 4: `DsLocaleProvider`).

## Katmanlar (z-index)

`base 0 < raised 10 < dropdown 50 < sticky 100 < overlay 200 < modal 300 < popover 400 < toast 500 < tooltip 600`
— dialog içindeki popover dialog'un üstünde, toast her şeyin üstünde (tooltip hariç).
