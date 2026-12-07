/**
 * Icon — token boyutlu, erişilebilir ikon sarmalayıcı.
 *
 * - `as`: doğrudan bir ikon bileşeni (ör. lucide `Search`).
 * - `name`: `IconProvider` kayıt defterinden ada göre ikon (varsayılan: lucide).
 * - `size`: xs 12 · sm 16 · md 20 · lg 24 · xl 32 (tokens `scales.iconSize`, `size-icon-*`).
 * - `tone`: verilmezse `currentColor` (metin rengini izler).
 * - Varsayılan dekoratiftir (`aria-hidden`); `label` verilirse `role="img"` + `aria-label`.
 *
 * `IconProvider` ikon setini değiştirmek içindir: verilen harita varsayılan haritanın
 * üstüne birleşir; bilinmeyen ad hiçbir şey çizmez.
 */
"use client";

import * as React from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Minus,
  MoreHorizontal,
  PauseCircle,
  Plus,
  Search,
  X,
  XCircle,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type IconSize = "xs" | "sm" | "md" | "lg" | "xl";
export type IconTone =
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | "destructive"
  | "info";

/** Bir ikon bileşeninin asgari sözleşmesi (lucide, heroicons, özel SVG...). */
export type IconComponent = React.ComponentType<
  React.SVGProps<SVGSVGElement> & { className?: string }
>;

/** Kütüphanenin içeride kullandığı ikon adları. */
export type IconName =
  | "close"
  | "x"
  | "check"
  | "chevron-left"
  | "chevron-right"
  | "chevron-up"
  | "chevron-down"
  | "search"
  | "plus"
  | "minus"
  | "info"
  | "alert-triangle"
  | "alert-circle"
  | "check-circle"
  | "x-circle"
  | "pause-circle"
  | "loader"
  | "more-horizontal"
  | "calendar"
  | "clock"
  | "eye"
  | "eye-off"
  | "copy"
  | "external-link"
  | "arrow-up"
  | "arrow-down";

export type IconMap = Partial<Record<IconName | (string & {}), IconComponent>>;

export const defaultIcons: Record<IconName, IconComponent> = {
  close: X,
  x: X,
  check: Check,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  "chevron-up": ChevronUp,
  "chevron-down": ChevronDown,
  search: Search,
  plus: Plus,
  minus: Minus,
  info: Info,
  "alert-triangle": AlertTriangle,
  "alert-circle": AlertCircle,
  "check-circle": CheckCircle2,
  "x-circle": XCircle,
  "pause-circle": PauseCircle,
  loader: Loader2,
  "more-horizontal": MoreHorizontal,
  calendar: Calendar,
  clock: Clock,
  eye: Eye,
  "eye-off": EyeOff,
  copy: Copy,
  "external-link": ExternalLink,
  "arrow-up": ArrowUp,
  "arrow-down": ArrowDown,
};

const IconContext = React.createContext<IconMap>(defaultIcons);

export interface IconProviderProps {
  /** Ad → ikon bileşeni. Varsayılan haritanın (ve üst sağlayıcının) üstüne birleşir. */
  icons: IconMap;
  children?: React.ReactNode;
}

export function IconProvider({ icons, children }: IconProviderProps) {
  const parent = React.useContext(IconContext);
  const value = React.useMemo(() => ({ ...parent, ...icons }), [parent, icons]);
  return <IconContext.Provider value={value}>{children}</IconContext.Provider>;
}

/** Etkin ikon haritası. */
export function useIcons(): IconMap {
  return React.useContext(IconContext);
}

const sizeClasses: Record<IconSize, string> = {
  xs: "size-icon-xs",
  sm: "size-icon-sm",
  md: "size-icon-md",
  lg: "size-icon-lg",
  xl: "size-icon-xl",
};

const toneClasses: Record<IconTone, string> = {
  neutral: "text-muted-foreground",
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
};

export interface IconProps
  extends Omit<React.SVGProps<SVGSVGElement>, "ref" | "name"> {
  /** Doğrudan ikon bileşeni (öncelikli). */
  as?: IconComponent;
  /** `IconProvider` haritasındaki ad. */
  name?: IconName | (string & {});
  /** Token boyutu. Varsayılan "sm" (16px). */
  size?: IconSize;
  /** Anlam rengi; verilmezse currentColor. */
  tone?: IconTone;
  /** Anlamlı ikonlar için erişilebilir ad; verilmezse ikon dekoratiftir. */
  label?: string;
}

export const Icon = React.forwardRef<SVGSVGElement, IconProps>(function Icon(
  { as, name, size = "sm", tone, label, className, ...props },
  ref
) {
  const icons = useIcons();
  const Component = (as ?? (name ? icons[name] : undefined)) as
    | React.ComponentType<React.SVGProps<SVGSVGElement> & { ref?: React.Ref<SVGSVGElement> }>
    | undefined;
  if (!Component) return null;
  const a11y: React.SVGProps<SVGSVGElement> = label
    ? { role: "img", "aria-label": label, "aria-hidden": undefined }
    : { "aria-hidden": true, focusable: "false" };
  return (
    <Component
      {...props}
      {...a11y}
      ref={ref}
      data-icon={name}
      className={cn("shrink-0", sizeClasses[size], tone && toneClasses[tone], className)}
    />
  );
});
Icon.displayName = "Icon";
