/**
 * SkeletonTemplates (native) — hazır yükleme iskeletleri. Tüm parçalar tek bir
 * paylaşılan nabızla (senkron) atar; "hareketi azalt" açıkken sabit kalır.
 * Kapsayıcı tek erişilebilir öğedir ("meşgul" ilerleme); parçalar gizlidir.
 *
 * - SkeletonList: ListRow iskeleti (avatar + iki satır + sağ değer), `count` satır.
 *   Web `SkeletonList` ile aynı ad ve prop'lar (`count`, `showAvatar`, `hideTrailing`).
 * - SkeletonCard: Card iskeleti (isteğe bağlı medya + başlık + satırlar + alt düğmeler).
 *   Web `SkeletonCard` ile aynı prop'lar (`lines`, `showMedia`, `hideFooter`).
 * - SkeletonProfileHeader: büyük avatar + ad + alt başlık + istatistik satırı.
 * - SkeletonTransactionList: TransactionRow iskeleti (kare ikon + başlık/tarih + tutar).
 * - SkeletonThumbnailGrid: küçük görsel ızgarası (`columns` × satır, kare).
 */
import * as React from "react";
import {
  Animated,
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { usePulseOpacity } from "../internal/skeletonPulse";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { ariaState } from "../internal/a11y";

interface SkeletonTemplateBaseProps {
  /** Ekran okuyucu etiketi; varsayılan sözlükten "İçerik yükleniyor". */
  accessibilityLabel?: string;
  /** Nabız animasyonu; varsayılan true. */
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const PulseContext = React.createContext<Animated.Value | null>(null);

/** Tek iskelet parçası (dekoratif). */
function Bone({
  width = "100%",
  height = 12,
  radius,
  style,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}): React.JSX.Element {
  const { theme } = useNativeTheme();
  const opacity = React.useContext(PulseContext) ?? 1;
  return (
    <Animated.View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: radius ?? theme.radius.sm, backgroundColor: theme.colors.muted, opacity }, style]}
    />
  );
}

/** Ortak kapsayıcı: erişilebilir "meşgul" bölge + paylaşılan nabız. */
function SkeletonRoot({
  accessibilityLabel,
  animated = true,
  style,
  testID,
  children,
}: SkeletonTemplateBaseProps & { children: React.ReactNode }): React.JSX.Element {
  const m = useDsMessages();
  const opacity = usePulseOpacity(animated);
  return (
    <PulseContext.Provider value={opacity}>
      <View
        testID={testID}
        accessible
        role="progressbar"
        aria-label={accessibilityLabel ?? m.skeleton.loading}
        {...ariaState({ busy: true })}
        style={style}
      >
        {children}
      </View>
    </PulseContext.Provider>
  );
}

/** Deterministik satır genişlikleri (doğal görünüm). */
const LINE_WIDTHS: DimensionValue[] = ["100%", "92%", "80%", "75%", "85%", "66%"];

export interface SkeletonListProps extends SkeletonTemplateBaseProps {
  /** Satır sayısı; varsayılan 5. */
  count?: number;
  /** Solda dairesel avatar; varsayılan true. */
  showAvatar?: boolean;
  /** Sağ değer yer tutucusunu gizle. */
  hideTrailing?: boolean;
}

export const SkeletonList: React.NamedExoticComponent<SkeletonListProps> = React.memo(function SkeletonList({
  count = 5,
  showAvatar = true,
  hideTrailing = false,
  ...base
}: SkeletonListProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  return (
    <SkeletonRoot {...base}>
      {Array.from({ length: Math.max(1, count) }, (_, i) => (
        <View key={i} style={[styles.row, { minHeight: 56, columnGap: theme.space.md, paddingVertical: theme.space.sm }]}>
          {showAvatar ? <Bone width={40} height={40} radius={theme.radius.pill} /> : null}
          <View style={[styles.fill, { rowGap: theme.space.xs + 2 }]}>
            <Bone width={i % 2 === 0 ? "70%" : "55%"} height={14} />
            <Bone width="40%" height={12} />
          </View>
          {!hideTrailing ? <Bone width={56} height={14} /> : null}
        </View>
      ))}
    </SkeletonRoot>
  );
});

export interface SkeletonCardProps extends SkeletonTemplateBaseProps {
  /** Gövde satırı sayısı; varsayılan 3. */
  lines?: number;
  /** Üstte geniş medya yer tutucusu. */
  showMedia?: boolean;
  /** Alt düğme yer tutucularını gizle. */
  hideFooter?: boolean;
}

export const SkeletonCard: React.NamedExoticComponent<SkeletonCardProps> = React.memo(function SkeletonCard({
  lines = 3,
  showMedia = false,
  hideFooter = false,
  style,
  ...base
}: SkeletonCardProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  return (
    <SkeletonRoot
      {...base}
      style={[
        {
          borderRadius: theme.radius.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.card,
          padding: theme.space.lg,
          rowGap: theme.space.md,
        },
        style,
      ]}
    >
      {showMedia ? <Bone height={160} radius={theme.radius.md} /> : null}
      <Bone width="60%" height={18} />
      <View style={{ rowGap: theme.space.sm }}>
        {Array.from({ length: Math.max(1, lines) }, (_, i) => (
          <Bone key={i} width={i === lines - 1 && lines > 1 ? "60%" : LINE_WIDTHS[i % LINE_WIDTHS.length]} height={12} />
        ))}
      </View>
      {!hideFooter ? (
        <View style={[styles.row, { columnGap: theme.space.sm }]}>
          <Bone width={96} height={36} radius={theme.radius.md} />
          <Bone width={72} height={36} radius={theme.radius.md} />
        </View>
      ) : null}
    </SkeletonRoot>
  );
});

export interface SkeletonProfileHeaderProps extends SkeletonTemplateBaseProps {
  /** Alt istatistik sayısı (0 = gizli); varsayılan 3. */
  stats?: number;
  /** Ortalanmış yerleşim; varsayılan true. */
  centered?: boolean;
}

export const SkeletonProfileHeader: React.NamedExoticComponent<SkeletonProfileHeaderProps> = React.memo(function SkeletonProfileHeader({
  stats = 3,
  centered = true,
  style,
  ...base
}: SkeletonProfileHeaderProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const align = centered ? "center" : "flex-start";
  return (
    <SkeletonRoot {...base} style={[{ alignItems: align, rowGap: theme.space.sm, paddingVertical: theme.space.lg }, style]}>
      <Bone width={72} height={72} radius={theme.radius.pill} />
      <Bone width={160} height={20} style={{ marginTop: theme.space.xs }} />
      <Bone width={110} height={14} />
      {stats > 0 ? (
        <View style={[styles.row, { alignSelf: "stretch", justifyContent: centered ? "space-around" : "flex-start", columnGap: theme.space.xl, marginTop: theme.space.md }]}>
          {Array.from({ length: stats }, (_, i) => (
            <View key={i} style={{ alignItems: align, rowGap: theme.space.xs }}>
              <Bone width={40} height={18} />
              <Bone width={56} height={12} />
            </View>
          ))}
        </View>
      ) : null}
    </SkeletonRoot>
  );
});

export interface SkeletonTransactionListProps extends SkeletonTemplateBaseProps {
  /** Satır sayısı; varsayılan 5. */
  count?: number;
}

export const SkeletonTransactionList: React.NamedExoticComponent<SkeletonTransactionListProps> = React.memo(function SkeletonTransactionList({
  count = 5,
  ...base
}: SkeletonTransactionListProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  return (
    <SkeletonRoot {...base}>
      {Array.from({ length: Math.max(1, count) }, (_, i) => (
        <View key={i} style={[styles.row, { minHeight: 60, columnGap: theme.space.md, paddingVertical: theme.space.sm }]}>
          <Bone width={40} height={40} radius={theme.radius.md} />
          <View style={[styles.fill, { rowGap: theme.space.xs + 2 }]}>
            <Bone width={i % 2 === 0 ? "60%" : "48%"} height={14} />
            <Bone width="30%" height={12} />
          </View>
          <View style={{ alignItems: "flex-end", rowGap: theme.space.xs + 2 }}>
            <Bone width={72} height={14} />
            <Bone width={40} height={10} />
          </View>
        </View>
      ))}
    </SkeletonRoot>
  );
});

export interface SkeletonThumbnailGridProps extends SkeletonTemplateBaseProps {
  /** Sütun sayısı; varsayılan 3. */
  columns?: number;
  /** Toplam hücre; varsayılan 9. */
  count?: number;
  /** Hücreler arası boşluk; varsayılan theme.space.sm. */
  gap?: number;
  /** Hücre en/boy oranı; varsayılan 1 (kare). */
  aspectRatio?: number;
}

export const SkeletonThumbnailGrid: React.NamedExoticComponent<SkeletonThumbnailGridProps> = React.memo(function SkeletonThumbnailGrid({
  columns = 3,
  count = 9,
  gap,
  aspectRatio = 1,
  style,
  ...base
}: SkeletonThumbnailGridProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const g = gap ?? theme.space.sm;
  const cols = Math.max(1, Math.floor(columns));
  const rows = Math.ceil(Math.max(1, count) / cols);
  return (
    <SkeletonRoot {...base} style={[{ rowGap: g }, style]}>
      {Array.from({ length: rows }, (_, r) => (
        <View key={r} style={[styles.row, { columnGap: g }]}>
          {Array.from({ length: cols }, (_, c) => {
            const i = r * cols + c;
            return (
              <View key={c} style={styles.fill}>
                {i < count ? <Bone height="auto" radius={theme.radius.md} style={{ aspectRatio }} /> : null}
              </View>
            );
          })}
        </View>
      ))}
    </SkeletonRoot>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  fill: { flex: 1, minWidth: 0 },
});
