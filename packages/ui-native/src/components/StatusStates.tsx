/**
 * LoadingState / ErrorState — ekran ya da bölüm düzeyinde yükleniyor ve hata
 * durumları. LoadingState: ortalanmış Spinner + mesaj (ya da `skeleton` ile
 * iskelet satırları). ErrorState: hata glifi, başlık, açıklama ve "Tekrar dene"
 * aksiyonu. `fill` ile bulunduğu alanı kaplar.
 */
import * as React from "react";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";

import { withAlpha } from "../internal/color";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { DsText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { Button } from "./Button";
import { SkeletonText } from "./SkeletonBlock";
import { Spinner } from "./Spinner";

export interface LoadingStateProps extends Omit<ViewProps, "children" | "style"> {
  message?: string;
  /** Spinner yerine iskelet satırları göster. */
  skeleton?: boolean;
  /** İskelet satır sayısı; varsayılan 4. */
  lines?: number;
  /** Bulunduğu alanı kapla (flex: 1). */
  fill?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function LoadingState({
  message: messageProp,
  skeleton = false,
  lines = 4,
  fill = false,
  style,
  ...rest
}: LoadingStateProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const message = messageProp ?? m.loadingState.message;
  if (skeleton) {
    return (
      <View {...rest} style={[{ padding: theme.space.lg }, fill ? styles.fill : null, style]}>
        <SkeletonText lines={lines} accessibilityLabel={message} />
      </View>
    );
  }
  return (
    <View
      {...rest}
      style={[
        styles.center,
        { padding: theme.space.xl, rowGap: theme.space.md },
        fill ? styles.fill : null,
        style,
      ]}
    >
      <Spinner size="large" accessibilityLabel={message} />
      <DsText
        aria-hidden
        importantForAccessibility="no"
        style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["sm"] ?? 14, textAlign: "center" }}
      >
        {message}
      </DsText>
    </View>
  );
}

export interface ErrorStateProps extends Omit<ViewProps, "children" | "style"> {
  title?: string;
  description?: string;
  /** Verilirse "Tekrar dene" butonu gösterilir. */
  onRetry?: () => void;
  retryLabel?: string;
  /** Yeniden deneme sürüyor mu (buton yükleniyor gösterir). */
  retrying?: boolean;
  /** Glif yerine özel ikon. */
  icon?: React.ReactNode;
  fill?: boolean;
  /** Yeniden dene butonunun yerleşimi (0.4.2): "center" (varsayılan) | "stretch". */
  actionLayout?: "center" | "stretch";
  style?: StyleProp<ViewStyle>;
}

export function ErrorState({
  title: titleProp,
  description: descriptionProp,
  onRetry,
  retryLabel: retryLabelProp,
  retrying = false,
  icon,
  fill = false,
  actionLayout = "center",
  style,
  ...rest
}: ErrorStateProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const title = titleProp ?? m.errorState.title;
  const description = descriptionProp ?? m.errorState.description;
  const retryLabel = retryLabelProp ?? m.errorState.retry;
  return (
    <View
      role="alert"
      {...rest}
      style={[
        styles.center,
        { padding: theme.space.xl, rowGap: theme.space.md },
        fill ? styles.fill : null,
        style,
      ]}
    >
      {icon ?? (
        <View
          aria-hidden
          importantForAccessibility="no"
          style={[styles.circle, { backgroundColor: withAlpha(theme.colors.destructive, 0.12) }]}
        >
          <DsText allowFontScaling={false} style={{ color: theme.colors.destructiveText, fontSize: 26, fontWeight: "800", lineHeight: 30 }}>
            !
          </DsText>
        </View>
      )}
      <DsText
        role="heading"
        style={{ color: theme.colors.foreground, fontSize: theme.fontSize["lg"] ?? 18, lineHeight: 24, fontWeight: "600", textAlign: "center" }}
      >
        {title}
      </DsText>
      <DsText style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 20, textAlign: "center", maxWidth: 360 }}>
        {description}
      </DsText>
      {onRetry !== undefined ? (
        <Button
          title={retryLabel}
          variant="outline"
          loading={retrying}
          onPress={onRetry}
          layout="auto"
          fullWidth={actionLayout === "stretch"}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  fill: { flex: 1 },
  circle: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
});
