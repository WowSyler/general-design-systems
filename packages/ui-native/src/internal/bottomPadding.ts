import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";

/** Stilin çözümlenmiş alt iç boşluğu (pt); yüzde değerleri 0 sayılır. */
export function bottomPaddingOf(style: StyleProp<ViewStyle>): number {
  const flat: ViewStyle = StyleSheet.flatten(style) ?? {};
  const value =
    flat.paddingBottom ?? flat.paddingBlockEnd ?? flat.paddingVertical ?? flat.paddingBlock ?? flat.padding;
  return typeof value === "number" ? value : 0;
}
