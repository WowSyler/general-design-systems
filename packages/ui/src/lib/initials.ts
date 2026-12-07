/**
 * Baş harf yardımcıları (0.5.3) — avatar yedeklerinde (`ProviderCard`, `AccountSwitcher`, `AppointmentCard`,
 * `DeploymentRow`, `MemberRoleRow`) ortak.
 *
 * - İlk "harf" UTF-16 birimi değil, grafem kümesidir: `Intl.Segmenter` varsa grafem (👍🏽, 🇹🇷, 👨‍👩‍👧 tek parça),
 *   yoksa `Array.from` ile kod noktası (vekil çiftler bölünmez: "𝒜", "😀").
 * - Büyük harf etkin dile göre: `toLocaleUpperCase(locale)` — "ilker" tr'de "İ", en'de "I". Bileşenler dili
 *   `useDsIntlLocale()` ile verir.
 */

type SegmenterLike = { segment(input: string): Iterable<{ segment: string }> };
type SegmenterCtor = new (locale?: string, options?: { granularity: "grapheme" }) => SegmenterLike;

let segmenter: SegmenterLike | null | undefined;
function graphemeSegmenter(): SegmenterLike | null {
  if (segmenter === undefined) {
    const Ctor = (Intl as unknown as { Segmenter?: SegmenterCtor }).Segmenter;
    segmenter = Ctor ? new Ctor(undefined, { granularity: "grapheme" }) : null;
  }
  return segmenter;
}

/** Metnin ilk `count` grafemi (Segmenter yoksa kod noktası). */
export function leadingGraphemes(text: string, count = 1): string {
  const seg = graphemeSegmenter();
  const out: string[] = [];
  if (seg) {
    for (const { segment } of seg.segment(text)) {
      out.push(segment);
      if (out.length >= count) break;
    }
    return out.join("");
  }
  return Array.from(text).slice(0, count).join("");
}

/**
 * İlk `words` kelimenin baş harfleri, etkin dilde büyük harfle ("Ayşe Yılmaz" → "AY", "ilker" → tr "İ").
 * Ad boşsa "" döner; çağıran yedek metni ("?") kendisi seçer.
 */
export function initialsFromWords(name: string, locale?: string, words = 2): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, words)
    .map((word) => leadingGraphemes(word))
    .join("");
  return locale ? letters.toLocaleUpperCase(locale) : letters.toLocaleUpperCase();
}
