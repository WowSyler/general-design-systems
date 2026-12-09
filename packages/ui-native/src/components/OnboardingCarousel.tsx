/**
 * OnboardingCarousel (native) — tanıtım turu: her slaytta görsel/ikon + başlık +
 * açıklama; altta ilerleme noktaları, "Atla" ve "İleri" / son slaytta "Başla".
 * Web `OnboardingCarousel` ile aynı ad ve API (`slides`, `defaultIndex`,
 * `onIndexChange`, `onSkip`, `onComplete`, `showSkip`, `skipLabel`,
 * `nextLabel`, `ctaLabel`). `Carousel` üzerine kuruludur (kaydırma + noktalar).
 * NovaDermIQ / Dolap ilk açılış akışları için.
 */
import * as React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { DsText } from "../internal/DsText";
import { useControllableState } from "../internal/useControllableState";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { Button } from "./Button";
import { Carousel } from "./Carousel";
import { TextButton } from "./TextButton";

export interface OnboardingCarouselSlide {
  /** Küçük ikon (media yoksa üstte gösterilir). */
  icon?: React.ReactNode;
  /** Büyük görsel / illüstrasyon. */
  media?: React.ReactNode;
  title: string;
  description: string;
}

export interface OnboardingCarouselProps {
  slides: readonly OnboardingCarouselSlide[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  onSkip?: () => void;
  /** Son slayttaki "Başla" düğmesi. */
  onComplete?: () => void;
  /** Atla düğmesi (son slaytta gizlenir); varsayılan true. */
  showSkip?: boolean;
  skipLabel?: string;
  nextLabel?: string;
  ctaLabel?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function OnboardingCarousel({
  slides,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  onSkip,
  onComplete,
  showSkip = true,
  skipLabel,
  nextLabel,
  ctaLabel,
  accessibilityLabel,
  style,
  testID,
}: OnboardingCarouselProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const [index, setIndex] = useControllableState<number>({ value: indexProp, defaultValue: defaultIndex, onValueChange: onIndexChange });
  const isLast = index >= slides.length - 1;

  return (
    <View testID={testID} style={[styles.root, { rowGap: theme.space.lg }, style]}>
      <Carousel
        data={slides}
        index={index}
        onIndexChange={setIndex}
        accessibilityLabel={accessibilityLabel ?? m.onboardingCarousel.label}
        style={styles.fill}
        keyExtractor={(s, i) => `${i}-${s.title}`}
        renderItem={(slide) => (
          <View style={[styles.slide, { rowGap: theme.space.md, paddingHorizontal: theme.space.lg }]}>
            {slide.media !== undefined ? (
              <View style={styles.media}>{slide.media}</View>
            ) : slide.icon !== undefined ? (
              <View
                aria-hidden
                style={[styles.icon, { backgroundColor: theme.colors.primarySubtle, borderRadius: theme.radius.xl }]}
              >
                {slide.icon}
              </View>
            ) : null}
            <DsText role="heading" style={{ color: theme.colors.foreground, fontSize: theme.fontSize["2xl"] ?? 24, fontWeight: "700", textAlign: "center" }}>
              {slide.title}
            </DsText>
            <DsText style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["base"] ?? 16, lineHeight: 24, textAlign: "center" }}>
              {slide.description}
            </DsText>
          </View>
        )}
      />
      <View style={[styles.footer, { paddingHorizontal: theme.space.lg, columnGap: theme.space.md }]}>
        <View style={styles.side}>
          {showSkip && !isLast ? <TextButton title={skipLabel ?? m.onboardingCarousel.skip} tone="muted" onPress={onSkip} /> : null}
        </View>
        <DsText aria-live="polite" style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["sm"] ?? 14, fontVariant: ["tabular-nums"] }}>
          {m.onboardingCarousel.position(index + 1, slides.length)}
        </DsText>
        <View style={[styles.side, styles.end]}>
          <Button
            layout="auto"
            title={isLast ? (ctaLabel ?? m.onboardingCarousel.cta) : (nextLabel ?? m.onboardingCarousel.next)}
            onPress={() => (isLast ? onComplete?.() : setIndex(index + 1))}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: { flex: 1 },
  slide: { flex: 1, alignItems: "center", justifyContent: "center" },
  media: { alignSelf: "stretch", alignItems: "center" },
  icon: { width: 72, height: 72, alignItems: "center", justifyContent: "center" },
  footer: { flexDirection: "row", alignItems: "center" },
  side: { flex: 1, alignItems: "flex-start" },
  end: { alignItems: "flex-end" },
});
