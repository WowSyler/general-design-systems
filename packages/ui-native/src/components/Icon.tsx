/**
 * Icon — ikon adaptörü. Kütüphane belirli bir ikon paketine bağlı değildir:
 * uygulama `IconProvider`'a bir `render(name, { size, color })` fonksiyonu verir
 * (lucide-react-native, @expo/vector-icons, özel SVG...).
 *
 *   import { Search, X } from "lucide-react-native";
 *   const map = { search: Search, close: X };
 *   <IconProvider render={(name, { size, color }) => {
 *     const C = map[name]; return C ? <C size={size} color={color} /> : null;
 *   }}>
 *
 * `<Icon name size tone>`: boyut tokens `iconSize` (xs 12 · sm 16 · md 20 · lg 24 ·
 * xl 32), renk tema renginden. Sağlayıcı yoksa ya da ad çözülemezse hiçbir şey
 * çizilmez. Varsayılan dekoratiftir; `label` verilirse role="img" + aria-label.
 */
import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { useNativeTheme } from "../theme/ThemeProvider";

export type IconSize = "xs" | "sm" | "md" | "lg" | "xl";
export type IconTone =
  | "foreground"
  | "muted"
  | "primary"
  | "success"
  | "warning"
  | "destructive"
  | "info";

export interface IconRenderOptions {
  /** Piksel boyutu (token). */
  size: number;
  /** Çözümlenmiş renk (hex). */
  color: string;
}

export type IconRenderer = (name: string, options: IconRenderOptions) => React.ReactNode;

const IconContext = React.createContext<IconRenderer | null>(null);

export interface IconProviderProps {
  /** Ad + boyut + renk → ikon öğesi. Bilinmeyen ad için null döndürün. */
  render: IconRenderer;
  children?: React.ReactNode;
}

export function IconProvider({ render, children }: IconProviderProps): React.JSX.Element {
  return <IconContext.Provider value={render}>{children}</IconContext.Provider>;
}

/** Etkin ikon render fonksiyonu (sağlayıcı yoksa null). */
export function useIconRenderer(): IconRenderer | null {
  return React.useContext(IconContext);
}

export interface IconProps {
  /** Kayıtlı ikon adı (ör. "close", "search", "chevron-right"). */
  name: string;
  /** Token boyutu ya da piksel. Varsayılan "md" (20). */
  size?: IconSize | number;
  /** Tema rengi. Varsayılan "foreground". */
  tone?: IconTone;
  /** Ham renk (tone'u ezer). */
  color?: string;
  /** Anlamlı ikonlar için erişilebilir ad; verilmezse dekoratif. */
  label?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Icon({
  name,
  size = "md",
  tone = "foreground",
  color,
  label,
  style,
  testID,
}: IconProps): React.JSX.Element | null {
  const render = useIconRenderer();
  const { theme } = useNativeTheme();
  if (!render) return null;
  const px = typeof size === "number" ? size : theme.iconSize[size];
  const toneColor: Record<IconTone, string> = {
    foreground: theme.colors.foreground,
    muted: theme.colors.mutedForeground,
    primary: theme.colors.primary,
    success: theme.colors.success,
    warning: theme.colors.warning,
    destructive: theme.colors.destructiveText,
    info: theme.colors.info,
  };
  const node = render(name, { size: px, color: color ?? toneColor[tone] });
  if (node == null || node === false) return null;
  const a11y = label
    ? { accessible: true, role: "img" as const, "aria-label": label }
    : { "aria-hidden": true as const, importantForAccessibility: "no-hide-descendants" as const };
  return (
    <View testID={testID} {...a11y} style={[{ width: px, height: px, alignItems: "center", justifyContent: "center" }, style]}>
      {node}
    </View>
  );
}
