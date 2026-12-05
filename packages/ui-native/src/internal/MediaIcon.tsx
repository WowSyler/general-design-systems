/**
 * MediaIcon — IconProvider'daki adlı ikonu çizer; sağlayıcı yoksa ya da ad
 * çözülemezse küçük bir metin glifine düşer (çekim / görsel bileşenleri için).
 * Her zaman dekoratiftir; erişilebilir ad düğmededir.
 */
import * as React from "react";
import { View } from "react-native";

import { useIconRenderer } from "../components/Icon";
import { DsText } from "./DsText";

export function MediaIcon({
  name,
  glyph,
  color,
  size = 20,
}: {
  name: string;
  glyph: string;
  color: string;
  size?: number;
}): React.JSX.Element {
  const render = useIconRenderer();
  const node = render?.(name, { size, color });
  if (node != null && node !== false) {
    return (
      <View aria-hidden importantForAccessibility="no-hide-descendants">
        {node}
      </View>
    );
  }
  return (
    <DsText
      accessible={false}
      aria-hidden
      importantForAccessibility="no"
      allowFontScaling={false}
      style={{ color, fontSize: size, lineHeight: size + 2, fontWeight: "600", textAlign: "center" }}
    >
      {glyph}
    </DsText>
  );
}
