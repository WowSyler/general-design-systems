/**
 * Avatar — kullanıcı görselini gösteren yuvarlak/köşeli rozet. Görsel (uri)
 * verilmişse Image, aksi halde isimden türetilen baş harfler (initials) gösterilir;
 * görsel yüklenemezse otomatik olarak baş harflere düşülür. Boyut sm/md/lg/xl
 * (ya da doğrudan sayısal), şekil circle/rounded. Opsiyonel presence noktası
 * alt-sonda (LTR: sağ-alt, RTL: sol-alt) durum rengiyle çizilir: online→success, offline→mutedForeground,
 * away→warning, busy→destructive. Renkler yalnızca temadan gelir. Dolap/Randevu.
 *
 * 0.5.2: `testID` görsele / baş harf yedeğine `${testID}-image` / `${testID}-fallback` olarak
 * iletilir; `decorative` rol ve etiketi kaldırır (adın yanında yinelenen avatar ekran okuyucudan
 * gizlenir); `initialsCount` (1–3) baş harf sayısı; tüketicinin `role` / `aria-label` /
 * `accessibilityLabel`'ı varsayılanları ezer (`consumerLabel`).
 */
import * as React from "react";
import {
  Image,
  StyleSheet,
  View,
  type ViewProps,
} from "react-native";

import type { NativeTheme } from "@wowsyler/ds-tokens/native";

import { useDsIntlLocale, useDsMessages } from "../i18n/DsLocaleProvider";
import { consumerLabel } from "../internal/a11y";
import { DsText as RNText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";

export type AvatarSize = "sm" | "md" | "lg" | "xl";

export type AvatarShape = "circle" | "rounded";

export type AvatarPresence = "online" | "offline" | "away" | "busy";

export interface AvatarProps extends Omit<ViewProps, "children"> {
  /** Görsel kaynağı (uri). Verilmezse ya da yüklenemezse baş harflere düşülür. */
  uri?: string;
  /** Baş harflerin türetileceği ve erişilebilirlik etiketinde kullanılacak ad. */
  name?: string;
  /** Ada güvenmeyip baş harfleri elle vermek için (ör. "AK"). */
  initials?: string;
  /** Boyut önayarı ya da doğrudan piksel değeri; varsayılan "md". */
  size?: AvatarSize | number;
  /** Şekil: tam yuvarlak ya da yumuşak köşeli; varsayılan "circle". */
  shape?: AvatarShape;
  /** Sağ-altta gösterilecek durum noktası. */
  presence?: AvatarPresence;
  /**
   * Dekoratif avatar (0.5.2): `role="img"` ve erişilebilir ad verilmez, alt ağaç ekran
   * okuyucudan gizlenir — ad zaten yanında yazılıysa (liste satırı, yorum başlığı) yinelenmesin.
   */
  decorative?: boolean;
  /** `name`'den türetilen baş harf sayısı (1–3); varsayılan 2. `initials` verilirse yok sayılır. */
  initialsCount?: 1 | 2 | 3;
}

const SIZE_PX: Record<AvatarSize, number> = {
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
};

function presenceColor(theme: NativeTheme, presence: AvatarPresence): string {
  const { colors } = theme;
  switch (presence) {
    case "online":
      return colors.success;
    case "away":
      return colors.warning;
    case "busy":
      return colors.destructive;
    case "offline":
    default:
      return colors.mutedForeground;
  }
}

type SegmenterLike = { segment(input: string): Iterable<{ segment: string }> };
type SegmenterCtor = new (locale?: string, options?: { granularity: "grapheme" }) => SegmenterLike;
let graphemeSegmenter: SegmenterLike | null | undefined;

/**
 * Bir kelimenin ilk `count` "harfi" (0.5.3): `Intl.Segmenter` varsa grafem kümesi (👍🏽, 🇹🇷 tek parça), yoksa
 * (Hermes) `Array.from` ile kod noktası — vekil çiftler ("😀", "𝒜") hiçbir durumda ikiye bölünmez.
 */
function leadingGraphemes(word: string, count: number): string {
  if (graphemeSegmenter === undefined) {
    const Ctor = (Intl as unknown as { Segmenter?: SegmenterCtor }).Segmenter;
    graphemeSegmenter = Ctor ? new Ctor(undefined, { granularity: "grapheme" }) : null;
  }
  if (graphemeSegmenter) {
    const out: string[] = [];
    for (const { segment } of graphemeSegmenter.segment(word)) {
      out.push(segment);
      if (out.length >= count) break;
    }
    return out.join("");
  }
  return Array.from(word).slice(0, count).join("");
}

/**
 * İsimden baş harfleri türetir (varsayılan 2): tek kelimede ilk `count` harf; çok kelimede
 * ilk `count - 1` kelimenin baş harfi + son kelimenin baş harfi ("Ayşe Nur Kaya" → 2: "AK", 3: "ANK";
 * 1 → yalnız ilk kelime).
 *
 * 0.5.3: "harf" grafem/kod noktasıdır (emoji ve vekil çiftler bölünmez); `locale` verilirse büyük harf o dilde
 * yapılır (`toLocaleUpperCase`: "ilker" → tr "İ", en "I"). `Avatar` dili `DsLocaleProvider`'dan
 * (`useDsIntlLocale()`) verir; `locale` verilmeyen eski çağrılar `toUpperCase()` ile aynı kalır.
 */
export function deriveInitials(name?: string, count: number = 2, locale?: string): string {
  const n = Math.min(3, Math.max(1, Math.round(count)));
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  const upper = (s: string) => (locale ? s.toLocaleUpperCase(locale) : s.toUpperCase());
  if (parts.length === 1 || n === 1) {
    return upper(leadingGraphemes(parts[0]!, parts.length === 1 ? n : 1));
  }
  const head = parts.slice(0, Math.min(n - 1, parts.length - 1)).map((p) => leadingGraphemes(p, 1));
  const last = leadingGraphemes(parts[parts.length - 1]!, 1);
  return upper(head.join("") + last);
}

function AvatarImpl({
  uri,
  name,
  initials,
  size = "md",
  shape = "circle",
  presence,
  decorative = false,
  initialsCount = 2,
  style,
  testID,
  role,
  accessibilityLabel,
  "aria-label": ariaLabel,
  ...rest
}: AvatarProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const intlLocale = useDsIntlLocale();
  const [failed, setFailed] = React.useState(false);

  // Kaynak değiştiğinde hata bayrağını sıfırla.
  React.useEffect(() => {
    setFailed(false);
  }, [uri]);

  const dimension = typeof size === "number" ? size : SIZE_PX[size];
  const borderRadius =
    shape === "circle" ? dimension / 2 : theme.radius.lg;

  const showImage = uri !== undefined && uri.length > 0 && !failed;
  const label = initials ?? deriveInitials(name, initialsCount, intlLocale);
  const initialsFontSize = Math.max(11, Math.round(dimension * 0.4));

  // Presence noktası ve onu zeminden ayıran halka.
  const dotSize = Math.max(8, Math.round(dimension * 0.28));
  const ringWidth = Math.max(1.5, Math.round(dimension * 0.05));

  const a11yLabel = consumerLabel(
    ariaLabel,
    accessibilityLabel,
    presence !== undefined
      ? `${name ?? m.avatar.fallback}, ${m.avatar.presence[presence]}`
      : (name ?? m.avatar.fallback),
  );
  const a11yProps = decorative
    ? ({ "aria-hidden": true, importantForAccessibility: "no-hide-descendants", accessibilityElementsHidden: true } as const)
    : { role: role ?? (rest.accessibilityRole !== undefined ? undefined : "img"), "aria-label": a11yLabel };

  return (
    <View
      {...rest}
      {...a11yProps}
      testID={testID}
      style={[{ width: dimension, height: dimension }, style]}
    >
      <View
        style={[
          styles.surface,
          {
            borderRadius,
            backgroundColor: theme.colors.muted,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {showImage ? (
          <Image
            testID={testID !== undefined ? `${testID}-image` : undefined}
            source={{ uri }}
            onError={() => setFailed(true)}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
            style={styles.image}
          />
        ) : (
          <RNText
            testID={testID !== undefined ? `${testID}-fallback` : undefined}
            allowFontScaling={false}
            numberOfLines={1}
            style={{
              color: theme.colors.mutedForeground,
              fontSize: initialsFontSize,
              fontWeight: "600",
            }}
          >
            {label}
          </RNText>
        )}
      </View>

      {presence !== undefined ? (
        <View
          aria-hidden
          importantForAccessibility="no"
          style={[
            styles.presence,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: presenceColor(theme, presence),
              borderWidth: ringWidth,
              borderColor: theme.colors.background,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  surface: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  presence: {
    position: "absolute",
    end: 0,
    bottom: 0,
  },
});

/** Saf sunum bileşeni: aynı prop'larla yeniden render edilmez (Faz 5f performans). */
export const Avatar = React.memo(AvatarImpl);
