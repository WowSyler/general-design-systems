/**
 * `DialogContent` ve `AlertDialogContent` ortak sınıfları.
 *
 * Açılış/kapanış animasyonu (`tailwindcss-animate`) ortalama kaymasını `transform` içinde taşır. Tailwind 3 ortalamayı da
 * `transform` ile yazar; Tailwind 4 ayrı `translate` özelliğiyle yazar ve kayma iki kez uygulanır: pencere sol üstten
 * uçarak açılırdı. Bu sınıflar Tailwind 4'te ortalamayı yeniden `transform`'a alır. `transform-[…]` ve sondaki `!`
 * yalnız Tailwind 4 söz dizimidir, Tailwind 3 çıktısında (`styles.css`) etkisizdir. `!`: `--tw-*-translate-*`
 * değerlerini sıfırlayan eski uygulama çözümleri (InspectRelease) yerinde dururken de pencere ortada kalır.
 */
export const tailwind4Centering =
  "data-[state]:[translate:none] transform-[translate(var(--tw-translate-x),var(--tw-translate-y))] data-[state=open]:[--tw-enter-translate-x:-50%]! data-[state=open]:[--tw-enter-translate-y:-48%]! data-[state=closed]:[--tw-exit-translate-x:-50%]! data-[state=closed]:[--tw-exit-translate-y:-48%]!";
