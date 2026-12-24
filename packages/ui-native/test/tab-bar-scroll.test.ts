/** Yüzen menünün saf karar mantığı, ölçüleri ve zemin karşıtlığı. */
import { themes, resolveNativeTheme } from "@wowsyler/ds-tokens/native";

import { translucentSurface } from "../src/internal/color";
import {
  decideTabBar,
  tabBarBottom,
  tabBarSpace,
  TAB_BAR_GESTURE_GAP,
  type TabBarScrollSample,
  type TabBarTrack,
} from "../src/internal/tabBarScroll";

const FRAME = 16;
const LIST = { contentHeight: 2000, viewportHeight: 800 }; // azami konum 1200

/** Tek listenin kaydırma dizisi; gerçek kancadaki gibi kararı bir sonraki olaya taşır. */
function scroller(size: Partial<TabBarScrollSample> = LIST) {
  let track: TabBarTrack | null = null;
  let collapsed = false;
  let time = 1000;
  const api = {
    get collapsed() {
      return collapsed;
    },
    to(y: number, options: Partial<TabBarScrollSample> & { after?: number } = {}) {
      const { after = FRAME, ...rest } = options;
      time += after;
      track = decideTabBar(track, { ...size, y, time, ...rest }, collapsed);
      collapsed = track.collapsed;
      return collapsed;
    },
    /** Dışarıdan açma: düğmeye dokunma, sekme değişimi. */
    expand() {
      collapsed = false;
    },
    collapse() {
      collapsed = true;
    },
  };
  return api;
}

describe("decideTabBar — yön ve eşik", () => {
  it("aşağı 12pt'ye kadar açık kalır, aşınca küçülür", () => {
    const s = scroller();
    s.to(0);
    expect(s.to(12)).toBe(false);
    expect(s.to(13)).toBe(true);
  });

  it("yavaş kaydırmada küçük adımlar birikir", () => {
    const s = scroller();
    s.to(0);
    const states = Array.from({ length: 14 }, (_, i) => s.to(i + 1));
    expect(states.indexOf(true)).toBe(12);
  });

  it("yukarı 12pt'yi aşınca açılır; ölçüm en alttaki noktadan yapılır", () => {
    const s = scroller();
    s.to(0);
    s.to(300);
    expect(s.to(400)).toBe(true);
    expect(s.to(388)).toBe(true);
    expect(s.to(387)).toBe(false);
  });

  it("eşikten küçük ileri-geri oynama durumu değiştirmez (titreme yok)", () => {
    const s = scroller();
    s.to(0);
    s.to(300);
    for (const y of [295, 301, 292, 300, 290, 299]) expect(s.to(y)).toBe(true);
    s.to(200);
    expect(s.collapsed).toBe(false);
    for (const y of [206, 199, 208, 201, 210]) expect(s.to(y)).toBe(false);
  });

  it("yön değişince ölçüm yeni uçtan başlar", () => {
    const s = scroller();
    s.to(0);
    s.to(500);
    s.to(400);
    expect(s.collapsed).toBe(false);
    s.to(350);
    expect(s.to(362)).toBe(false);
    expect(s.to(363)).toBe(true);
  });

  it("listenin başına dönünce eşik aranmadan açılır", () => {
    const s = scroller();
    s.to(0);
    expect(s.to(13)).toBe(true);
    s.to(5);
    expect(s.to(0)).toBe(false);
  });

  it("ortadan başlayan listede ilk olay yalnız konumu kaydeder", () => {
    const s = scroller();
    expect(s.to(600)).toBe(false);
    expect(s.to(610)).toBe(false);
    expect(s.to(613)).toBe(true);
  });
});

describe("decideTabBar — küçülmeyen durumlar", () => {
  it("sığan (ya da eşik kadar taşan) içerikte küçülmez", () => {
    for (const contentHeight of [300, 800, 812]) {
      const s = scroller({ contentHeight, viewportHeight: 800 });
      s.to(0);
      expect(s.to(12)).toBe(false);
      expect(s.to(200)).toBe(false);
    }
  });

  it("iOS baş esnemesinde (y ≤ 0) açık kalır ve ölçümü bozmaz", () => {
    const s = scroller();
    for (const y of [0, -40, -90, -30, -2, 0]) expect(s.to(y)).toBe(false);
    expect(s.to(10)).toBe(false);
    expect(s.to(13)).toBe(true);
  });

  it("son esnemesi ve geri yaylanması durumu değiştirmez", () => {
    const s = scroller();
    s.to(0);
    s.to(1150);
    expect(s.to(1200)).toBe(true);
    for (const y of [1240, 1290, 1250, 1210, 1200]) expect(s.to(y)).toBe(true);
    // Açıkken sona dayanmak da küçültmez.
    s.expand();
    for (const y of [1260, 1230, 1200]) expect(s.to(y, { after: 500 })).toBe(false);
  });

  it("boyutlar bilinmiyorsa yalnız konuma bakar", () => {
    const s = scroller({});
    s.to(0);
    expect(s.to(100)).toBe(true);
    expect(s.to(50)).toBe(false);
  });
});

describe("decideTabBar — içerik ve görünür alan boyu değişimi", () => {
  it("başa öğe eklenince kayan konum küçültmez, sonraki gerçek kaydırma küçültür", () => {
    const s = scroller();
    s.to(0);
    s.to(5);
    expect(s.to(305, { contentHeight: 2300 })).toBe(false);
    expect(s.to(310, { contentHeight: 2300 })).toBe(false);
    expect(s.to(313, { contentHeight: 2300 })).toBe(true);
  });

  it("sona sayfa eklenmesi küçük menüyü açmaz ve küçülmeyi yalnız o olay kadar geciktirir", () => {
    const s = scroller();
    s.to(0);
    s.to(6);
    s.to(10, { contentHeight: 3000 });
    expect(s.collapsed).toBe(false);
    expect(s.to(17, { contentHeight: 3000 })).toBe(true);
    expect(s.to(1190, { contentHeight: 3000 })).toBe(true);
    expect(s.to(1195, { contentHeight: 4000 })).toBe(true);
  });

  it("içerik kısalıp konum geri çekilince küçük kalır; sığıyorsa açılır", () => {
    const s = scroller();
    s.to(0);
    s.to(1000);
    expect(s.to(400, { contentHeight: 1200 })).toBe(true);
    expect(s.to(0, { contentHeight: 700 })).toBe(false);
  });

  it("klavye görünür alanı daraltınca kayan konum küçültmez", () => {
    const s = scroller();
    s.to(0);
    s.to(4);
    expect(s.to(250, { viewportHeight: 480 })).toBe(false);
  });
});

describe("decideTabBar — dışarıdan açma", () => {
  it("süren ivmeli kaydırmada geri küçülmez; duraklamadan sonraki hareket küçültür", () => {
    const s = scroller();
    s.to(0);
    s.to(300);
    expect(s.collapsed).toBe(true);
    s.expand();
    for (const y of [340, 380, 410, 430]) expect(s.to(y)).toBe(false);
    expect(s.to(440, { after: TAB_BAR_GESTURE_GAP + 1 })).toBe(false);
    expect(s.to(444)).toBe(true);
  });

  it("ivme yukarı dönerse bekleme kalkar", () => {
    const s = scroller();
    s.to(0);
    s.to(300);
    s.expand();
    s.to(320);
    s.to(310);
    expect(s.to(322)).toBe(false);
    expect(s.to(323)).toBe(true);
  });

  it("dururken açılan menü bir sonraki kaydırmada son konumdan ölçer", () => {
    const s = scroller();
    s.to(0);
    s.to(300);
    s.expand();
    expect(s.to(308, { after: 2000 })).toBe(false);
    expect(s.to(313)).toBe(true);
  });

  it("başka liste küçülttüyse yukarı eşik bu listenin son konumundan sayılır", () => {
    const s = scroller();
    s.to(0);
    s.to(10);
    s.to(8);
    s.collapse();
    expect(s.to(9)).toBe(true);
    s.to(100);
    expect(s.to(88)).toBe(true);
    expect(s.to(87)).toBe(false);
  });
});

describe("ölçüler", () => {
  it("menünün alt boşluğu: iOS güvenli alanın içine oturur, Android sistem düğmelerinin üstünde kalır", () => {
    expect(tabBarBottom(34, "ios")).toBe(20);
    expect(tabBarBottom(21, "ios")).toBe(14);
    expect(tabBarBottom(0, "ios")).toBe(12);
    expect(tabBarBottom(24, "android")).toBe(36);
    expect(tabBarBottom(48, "android")).toBe(60);
  });

  it("içerik boşluğu menünün ve Fab'ın üst kenarını aşar", () => {
    expect(tabBarSpace(34, "ios", 0)).toBe(20 + 62 + 16);
    expect(tabBarSpace(34, "ios", 52)).toBe(20 + 62 + 12 + 52 + 16);
  });
});

/** Test, bileşenin hesabından bağımsız olarak WCAG oranını kendisi hesaplar. */
function luminance([r, g, b]: number[]): number {
  const [x, y, z] = [r!, g!, b!].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * x! + 0.7152 * y! + 0.0722 * z!;
}
const hex = (value: string) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
function ratio(ink: string, rgba: string, under: number): number {
  const [r, g, b, a] = rgba.match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
  const bg = luminance([r, g, b].map((v) => v * a + under * (1 - a)));
  const fg = luminance(hex(ink));
  return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
}

describe("yarı saydam zemin", () => {
  it.each(themes.flatMap((t) => [["light", t] as const, ["dark", t] as const]).map(([mode, t]) => [t.name, mode, t] as const))(
    "%s/%s: ikonlar siyah ve beyaz içeriğin üstünde en az 3:1",
    (_name, mode, definition) => {
      const { card, foreground, mutedForeground } = resolveNativeTheme(definition, mode).colors;
      const surface = translucentSurface(card, [foreground, mutedForeground]);
      expect(surface).toMatch(/^rgba\(.*, 0\.86\)$/);
      for (const ink of [foreground, mutedForeground]) {
        for (const under of [0, 255]) expect(ratio(ink, surface, under)).toBeGreaterThanOrEqual(3);
      }
    },
  );

  it("soluk uygulama renginde zemin gerektiği kadar opaklaşır; çözülemeyen renk aynen döner", () => {
    const surface = translucentSurface("#FFFFFF", ["#8A8A8A"]);
    expect(Number(surface.match(/, ([\d.]+)\)$/)![1])).toBeGreaterThan(0.86);
    expect(ratio("#8A8A8A", surface, 0)).toBeGreaterThanOrEqual(3);
    expect(translucentSurface("rgb(1, 2, 3)", ["#FFFFFF"])).toBe("rgb(1, 2, 3)");
  });
});
