/**
 * Yüzen alt menünün (FloatingTabBar) saf karar mantığı ve ölçüleri. React'e bağlı değildir;
 * `decideTabBar` her kaydırma olayında çağrılır ve menünün açık mı küçük mü olacağını söyler.
 *
 * Kurallar: aşağı `TAB_BAR_SCROLL_THRESHOLD` pt → küçülür; yukarı aynı eşik ya da listenin başı → açılır.
 * Sığan içerikte, iOS esnemesinde (baştan önce / sondan sonra) ve içerik ya da görünür alan boyu
 * değiştiği için kayan konumda küçülmez. Dışarıdan açılan menü (dokunma, sekme değişimi) süren ivmeli
 * kaydırmada hemen geri küçülmez; yeni bir hareket bekler.
 */

/** Yön değişiminin sayılması için gereken kaydırma (pt). */
export const TAB_BAR_SCROLL_THRESHOLD = 12;
/** Bu süreden (ms) uzun olaysız aralık yeni bir kaydırma hareketi sayılır. */
export const TAB_BAR_GESTURE_GAP = 120;

/** Bir kaydırma olayından okunan ölçüler. Boyutlar bilinmiyorsa içerik kaydırılabilir kabul edilir. */
export interface TabBarScrollSample {
  y: number;
  contentHeight?: number;
  viewportHeight?: number;
  /** Olay zamanı (ms). */
  time: number;
}

/** Tek bir listenin kaydırma hafızası (`useTabBarScroll` çağrısı başına bir tane). */
export interface TabBarTrack {
  /** Esneme payı kırpılmış son konum. */
  y: number;
  /** Yön ölçümünün başlangıcı: açıkken görülen en üst, küçükken görülen en alt konum. */
  anchor: number;
  /** Son bilinen azami konum (içerik − görünür alan). */
  max: number;
  viewportHeight: number | undefined;
  time: number;
  /** Dışarıdan açıldı; yeni hareket başlayana dek küçülmez. */
  held: boolean;
  /** Karar: menü küçük mü. */
  collapsed: boolean;
}

/** Listenin gidebileceği en uzak konum; boyut bilinmiyorsa sonsuz. */
export function scrollRange(contentHeight: number | undefined, viewportHeight: number | undefined): number {
  if (contentHeight === undefined || viewportHeight === undefined) return Infinity;
  return Math.max(0, contentHeight - viewportHeight);
}

/** İçerik (eşik payıyla) ekrana sığıyor mu; sığıyorsa menü küçülmez. */
export function contentFits(max: number): boolean {
  return max <= TAB_BAR_SCROLL_THRESHOLD;
}

/**
 * Yeni konuma göre kararı ve güncel hafızayı döndürür.
 * @param previous Bu listenin önceki hafızası (ilk olayda null).
 * @param collapsed Menünün O ANKİ durumu; hafızadakinden farklıysa dışarıdan değiştirilmiştir.
 */
export function decideTabBar(
  previous: TabBarTrack | null,
  { y: rawY, contentHeight, viewportHeight, time }: TabBarScrollSample,
  collapsed: boolean,
): TabBarTrack {
  const max = scrollRange(contentHeight, viewportHeight);
  // Esneme: baştan önceki ve sondan sonraki konum kaydırma sayılmaz.
  const y = Math.min(Math.max(rawY, 0), max);
  const base: TabBarTrack = { y, anchor: y, max, viewportHeight, time, held: false, collapsed: false };

  if (y <= 0 || contentFits(max)) return base;
  if (previous === null) return { ...base, collapsed };

  const moved = y - previous.y;
  // Menü bu listenin dışından değişti (düğmeye dokunma, sekme değişimi): ölçüm son konumdan yeniden başlar.
  const external = collapsed !== previous.collapsed;
  const held = external ? !collapsed : previous.held;
  if (held && time - previous.time <= TAB_BAR_GESTURE_GAP && moved >= 0) return { ...base, held };
  const restart = external || held;

  // Boy değişiminin açıkladığı kayma kullanıcı hareketi değildir (başa öğe eklenmesi, süzgeç, klavye).
  const grown = Number.isFinite(max) && Number.isFinite(previous.max) ? max - previous.max : 0;
  const shifted =
    Math.sign(grown) === Math.sign(moved) ? Math.sign(moved) * Math.min(Math.abs(moved), Math.abs(grown)) : 0;
  let anchor = (restart ? previous.y : previous.anchor) + shifted;

  // Açıkken en üst, küçükken en alt nokta izlenir: yavaş kaydırma da eşiği aşar, parmak titremesi aşmaz.
  anchor = collapsed ? Math.max(anchor, y) : Math.min(anchor, y);
  const next = collapsed ? anchor - y <= TAB_BAR_SCROLL_THRESHOLD : y - anchor > TAB_BAR_SCROLL_THRESHOLD;
  return { ...base, anchor: next === collapsed ? anchor : y, collapsed: next };
}

// --- Ölçüler (pt) — FloatingTabBar, Fab ve useTabBarSpace ortak kullanır ---

/** Açık menünün yüksekliği. */
export const TAB_BAR_HEIGHT = 62;
/** Küçük menü düğmesinin çapı. */
export const TAB_BAR_COLLAPSED_SIZE = 50;
/** Ekran kenarından uzaklık. */
export const TAB_BAR_MARGIN = 20;
/** Tablet ve yatay ekranda menünün azami genişliği (ortalanır). */
export const TAB_BAR_MAX_WIDTH = 480;
/** Menüyle hizalanan Fab'ın (`size="md"`) çapı. */
export const TAB_BAR_FAB_SIZE = 52;
/** Açık menü ile Fab arası. */
export const TAB_BAR_FAB_GAP = 12;
/** Son içerik ile menü (ya da Fab) arasındaki nefes payı. */
export const TAB_BAR_CONTENT_GAP = 16;

/** Alt güvenli alanı olmayan ekranda menünün alt boşluğu. */
const BOTTOM_GAP = 12;
/** iOS'ta menü, ana ekran çizgisinin güvenli alanına bu kadar girer (34 → 20pt). */
const HOME_INDICATOR_OVERLAP = 14;

/**
 * Menünün ekranın altından uzaklığı. iOS'ta güvenli alanın içine oturur (ana ekran çizgisine değmeden);
 * Android'de sistem düğmeleri dokunma aldığı için alanın tamamen üstünde kalır.
 */
export function tabBarBottom(insetBottom: number, os: string): number {
  if (insetBottom <= 0) return BOTTOM_GAP;
  if (os === "android") return insetBottom + BOTTOM_GAP;
  return Math.max(insetBottom - HOME_INDICATOR_OVERLAP, HOME_INDICATOR_OVERLAP);
}

/** Kaydırılan içeriğin alt boşluğu: güvenli alan + menü + (varsa) Fab + nefes payı. */
export function tabBarSpace(insetBottom: number, os: string, fabHeight: number): number {
  const fab = fabHeight > 0 ? fabHeight + TAB_BAR_FAB_GAP : 0;
  return tabBarBottom(insetBottom, os) + TAB_BAR_HEIGHT + fab + TAB_BAR_CONTENT_GAP;
}
