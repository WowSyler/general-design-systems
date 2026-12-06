/**
 * Carousel (native) — yatay sayfalı FlatList (sanallaştırılmış, `pagingEnabled`).
 * Web `Carousel` ile aynı prop adları: `defaultIndex` / `index` /
 * `onIndexChange`, `autoplay` + `autoplayInterval`, `loop`, `showDots`,
 * `showArrows`. İçerik `data` + `renderItem` ile verilir (uzun listelerde de
 * yalnız görünen sayfalar çizilir).
 * - Sayfa genişliği kapsayıcıdan ölçülür (`itemWidth` ile sabitlenebilir).
 * - Otomatik oynatma "hareketi azalt" açıkken ve kullanıcı sürüklerken durur.
 * - Erişilebilirlik: native'de nokta satırı "adjustable" (increment/decrement
 *   ile sayfa değişir, değer "2 / 5"); web'de her nokta "n. konuma git" düğmesi.
 */
import * as React from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { Chevron } from "../internal/Glyphs";
import { useControllableState } from "../internal/useControllableState";
import { useReducedMotion } from "../internal/useReducedMotion";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { IconButton } from "./IconButton";
import { ariaValue, pressedState } from "../internal/a11y";

export interface CarouselProps<T> {
  data: readonly T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor?: (item: T, index: number) => string;
  /** Kontrollü sayfa indeksi. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Sonda başa dön (oklar, erişilebilirlik eylemleri ve otomatik oynatma). */
  loop?: boolean;
  autoplay?: boolean;
  /** ms; varsayılan 4000. */
  autoplayInterval?: number;
  /** Sayfa göstergeleri; varsayılan true. */
  showDots?: boolean;
  /** Önceki/sonraki okları; varsayılan false. */
  showArrows?: boolean;
  /** Sabit sayfa genişliği; verilmezse kapsayıcı genişliği. */
  itemWidth?: number;
  /** Bölge adı (sözlüğü ezer). */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Nokta satırının ek stili. */
  dotsStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Carousel<T>({
  data,
  renderItem,
  keyExtractor,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  loop = false,
  autoplay = false,
  autoplayInterval = 4000,
  showDots = true,
  showArrows = false,
  itemWidth,
  accessibilityLabel,
  style,
  dotsStyle,
  testID,
}: CarouselProps<T>): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const reducedMotion = useReducedMotion();
  const count = data.length;
  const [index, setIndex] = useControllableState<number>({ value: indexProp, defaultValue: defaultIndex, onValueChange: onIndexChange });
  const [measured, setMeasured] = React.useState(0);
  const width = itemWidth ?? measured;
  const listRef = React.useRef<FlatList<T>>(null);
  const dragging = React.useRef(false);
  // Listenin gerçekte kaydırıldığı sayfa (FlatList 0'da başlar).
  const lastScrolled = React.useRef(0);
  const didMeasure = React.useRef(false);

  const clampIndex = React.useCallback(
    (i: number) => {
      if (count === 0) return 0;
      if (loop) return ((i % count) + count) % count;
      return Math.max(0, Math.min(count - 1, i));
    },
    [count, loop],
  );
  const go = React.useCallback((i: number) => setIndex(clampIndex(i)), [setIndex, clampIndex]);

  // İndeks dışarıdan / oklarla değişince listeyi kaydır (kaydırmadan gelen
  // değişiklikte tekrar kaydırmaz). İlk ölçümde başlangıç sayfasına animasyonsuz gider.
  React.useEffect(() => {
    if (width <= 0) return;
    const first = !didMeasure.current;
    didMeasure.current = true;
    if (lastScrolled.current === index) return;
    lastScrolled.current = index;
    try {
      listRef.current?.scrollToOffset({ offset: index * width, animated: !first && !reducedMotion });
    } catch {
      // jsdom / ölçülmemiş liste: yok say.
    }
  }, [index, width, reducedMotion]);

  // Otomatik oynatma — hareketi azalt açıkken kapalı.
  React.useEffect(() => {
    if (!autoplay || reducedMotion || count < 2) return;
    const t = setInterval(() => {
      if (dragging.current) return;
      // Otomatik oynatma sonda her zaman başa döner.
      setIndex((prev) => (prev + 1) % count);
    }, autoplayInterval);
    return () => clearInterval(t);
  }, [autoplay, autoplayInterval, reducedMotion, count, setIndex]);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== measured) setMeasured(w);
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    dragging.current = false;
    if (width <= 0) return;
    const next = clampIndex(Math.round(e.nativeEvent.contentOffset.x / width));
    lastScrolled.current = next;
    setIndex(next);
  };

  const label = accessibilityLabel ?? m.carousel.label;
  const position = m.carousel.position(index + 1, count);

  const onA11yAction = (e: AccessibilityActionEvent) => {
    if (e.nativeEvent.actionName === "increment") go(index + 1);
    if (e.nativeEvent.actionName === "decrement") go(index - 1);
  };

  const dotsA11y: ViewProps =
    Platform.OS === "web"
      ? { role: "group", "aria-label": m.carousel.dots }
      : {
          accessible: true,
          role: "slider",
          "aria-label": `${label}, ${m.carousel.dots}`,
          ...ariaValue({ min: 1, max: count, now: index + 1, text: position }),
          accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
          onAccessibilityAction: onA11yAction,
        };

  const renderPage = ({ item, index: i }: ListRenderItemInfo<T>) => (
    <View style={{ width: width > 0 ? width : undefined }} aria-label={m.carousel.position(i + 1, count)}>
      {renderItem(item, i)}
    </View>
  );

  return (
    <View testID={testID} role="region" aria-label={label} style={style} onLayout={itemWidth === undefined ? onLayout : undefined}>
      <View style={styles.viewport}>
        <FlatList
          ref={listRef}
          data={data}
          renderItem={renderPage}
          keyExtractor={keyExtractor ?? ((_, i) => String(i))}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onScrollBeginDrag={() => {
            dragging.current = true;
          }}
          onMomentumScrollEnd={onMomentumEnd}
          windowSize={3}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          removeClippedSubviews={Platform.OS === "android"}
        />
        {showArrows && count > 1 ? (
          <>
            <IconButton
              variant="soft"
              size="sm"
              accessibilityLabel={m.carousel.previous}
              disabled={!loop && index === 0}
              onPress={() => go(index - 1)}
              icon={({ color }) => <Chevron direction="back" color={color} size={18} />}
              style={[styles.arrow, { start: theme.space.xs }]}
            />
            <IconButton
              variant="soft"
              size="sm"
              accessibilityLabel={m.carousel.next}
              disabled={!loop && index === count - 1}
              onPress={() => go(index + 1)}
              icon={({ color }) => <Chevron direction="forward" color={color} size={18} />}
              style={[styles.arrow, { end: theme.space.xs }]}
            />
          </>
        ) : null}
      </View>
      {showDots && count > 1 ? (
        <View {...dotsA11y} style={[styles.dots, dotsStyle]}>
          {data.map((_, i) => {
            const active = i === index;
            return (
              <Pressable
                key={i}
                role={Platform.OS === "web" ? "button" : undefined}
                aria-label={m.carousel.goTo(i + 1)}
                {...pressedState(Platform.OS === "web" ? active : undefined)}
                onPress={() => go(i)}
                testID="ds-touch-dense:carousel-dot"
                style={styles.dotTarget}
              >
                <View
                  style={{
                    width: active ? 20 : 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: active ? theme.colors.primary : theme.colors.border,
                  }}
                />
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: { flexGrow: 1 },
  arrow: { position: "absolute", top: "50%", marginTop: -MIN_TOUCH_TARGET / 2 },
  dots: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  dotTarget: { minWidth: 24, height: MIN_TOUCH_TARGET, alignItems: "center", justifyContent: "center", paddingHorizontal: 2 },
});
