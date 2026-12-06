/**
 * İskelet nabzı — SkeletonBlock, SkeletonText ve SkeletonTemplates ortak kullanır.
 * Aynı Animated.Value'yu döndürerek çok parçalı iskeletlerin senkron atmasını sağlar.
 */
import * as React from "react";
import { Animated } from "react-native";

import { USE_NATIVE_DRIVER, useReducedMotion } from "./useReducedMotion";

const PULSE_MIN = 0.4;
export const PULSE_MAX = 1;
const PULSE_DURATION = 700;

/**
 * Paylaşılan opaklık nabzı — animated=false ise sabit PULSE_MAX döner.
 * Aynı Animated.Value'yu döndürerek çok satırlı iskeletlerin senkron atmasını sağlar.
 */
export function usePulseOpacity(animated: boolean): Animated.Value {
  const opacity = React.useRef(new Animated.Value(PULSE_MAX)).current;
  const reducedMotion = useReducedMotion();

  React.useEffect(() => {
    // Hareketi azalt açıkken nabız atmaz; sabit opak blok kalır.
    if (!animated || reducedMotion) {
      opacity.setValue(PULSE_MAX);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: PULSE_MIN,
          duration: PULSE_DURATION,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(opacity, {
          toValue: PULSE_MAX,
          duration: PULSE_DURATION,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animated, opacity, reducedMotion]);

  return opacity;
}

