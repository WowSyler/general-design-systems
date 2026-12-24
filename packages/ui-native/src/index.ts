/**
 * @wowsyler/ds-ui-native — React Native bileşen kütüphanesi giriş noktası.
 * Tema sağlayıcı, temel bileşenler ve @wowsyler/ds-tokens/native yeniden dışa aktarımları.
 */

// Tema
export {
  NativeThemeProvider,
  useNativeTheme,
  useIsRTL,
  makeStyles,
  type NativeThemeContextValue,
  type NativeThemeProviderProps,
  type ThemeModeSetting,
  type TextDirection,
  type NativeFonts,
  type FontFamilySource,
  type FontWeightMap,
} from "./theme/ThemeProvider";

// Hook'lar ve responsive araçlar
export * from "./hooks/useBreakpoint";
export { useReducedMotion } from "./internal/useReducedMotion";
export { useSafeInsets } from "./internal/useSafeInsets";
export type { ModalPresentation } from "./internal/AdaptiveModal";
export {
  formatMoney,
  formatNumber,
  parseAmount,
  currencySymbol,
} from "./internal/format";

// Bileşenler
export { Text, type TextProps, type TextVariant, type TextColor } from "./components/Text";
export {
  Button,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
  type ButtonTone,
  type ButtonLayout,
  BUTTON_PRESS_SCALE,
} from "./components/Button";
export {
  Card,
  ELEVATION_PRESETS,
  elevationStyle,
  type CardProps,
  type CardElevation,
} from "./components/Card";
export { Input, type InputProps } from "./components/Input";
export type { FieldTone } from "./internal/field";
export { Badge, type BadgeProps, type BadgeVariant } from "./components/Badge";
export { Chip, type ChipProps } from "./components/Chip";
export {
  MetricBar,
  type MetricBarProps,
  type MetricTone,
} from "./components/MetricBar";
export {
  ScoreBadge,
  SCORE_BADGE_CIRCLE_SIZE,
  type ScoreBadgeProps,
  type ScoreBadgeSize,
  type ScoreBadgeShape,
} from "./components/ScoreBadge";
export {
  StatCard,
  type StatCardProps,
  type StatDelta,
  type StatTrend,
} from "./components/StatCard";
export { EmptyState, type EmptyStateProps } from "./components/EmptyState";
export {
  Divider,
  type DividerProps,
  type DividerOrientation,
} from "./components/Divider";
export { Sheet, type SheetProps, type SheetPresentation } from "./components/Sheet";
export { Screen, SCREEN_MAX_CONTENT_WIDTH, type ScreenProps } from "./components/Screen";

// Token yeniden dışa aktarımları
export {
  themes,
  getTheme,
  resolveNativeTheme,
  MIN_TOUCH_TARGET,
  space,
  scales,
} from "@wowsyler/ds-tokens/native";
export type {
  NativeTheme,
  ColorTokens,
  ThemeDefinition,
  ColorMode,
} from "@wowsyler/ds-tokens/native";

// === A-Z parite genisletme (yeni RN bilesenleri) ===
export * from "./components/Avatar";
export * from "./components/BottomNav";
export * from "./components/Checkbox";
export * from "./components/ListRow";
export * from "./components/ModalDialog";
export * from "./components/ProgressBar";
export * from "./components/SegmentedControl";
export * from "./components/Select";
export * from "./components/SkeletonBlock";
export * from "./components/Tabs";
export * from "./components/Toast";
export * from "./components/ToggleSwitch";

// === v0.2 — tam kapsam: form, geri bildirim, yapı, domain, tablet ===
// Yapı / yerleşim
export * from "./components/Stack";
export * from "./components/Container";
export * from "./components/Grid";
export * from "./components/Header";
export * from "./components/SectionHeader";
export * from "./components/KeyboardAwareScreen";
export * from "./components/Accordion";
export * from "./components/Settings";
export * from "./components/IconButton";
export * from "./components/TextButton";
export * from "./components/AvatarGroup";
export * from "./components/SwipeableRow";
export * from "./components/Navigation";
// Form
export * from "./components/FormField";
export * from "./components/TextArea";
export * from "./components/PasswordInput";
export * from "./components/SearchBar";
export * from "./components/OTPInput";
export * from "./components/RadioGroup";
export * from "./components/Slider";
export * from "./components/QuantityStepper";
export * from "./components/DatePicker";
export * from "./components/TimeSlotPicker";
export * from "./components/NumericKeypad";
export * from "./components/CategoryPicker";
export * from "./components/Money";
// Geri bildirim
export * from "./components/Banner";
export * from "./components/Spinner";
export * from "./components/StatusStates";
export * from "./components/ConfirmDialog";
export * from "./components/StatusChip";
// Domain
export * from "./components/TransactionRow";
export * from "./components/PeriodSwitcher";
export * from "./components/BudgetBar";
export * from "./components/PriceTag";
export * from "./components/Rating";
export * from "./components/ProductCard";
export * from "./components/SkinMetricCard";
// İkon adaptörü + i18n (Faz 4)
export * from "./components/Icon";
export {
  DsLocaleProvider,
  useDsMessages,
  useDsLocale,
  useDsIntlLocale,
  type DsLocaleProviderProps,
} from "./i18n/DsLocaleProvider";
export {
  tr as dsMessagesTr,
  en as dsMessagesEn,
  dsMessages,
  mergeMessages,
  type DsMessages,
  type DsMessagesOverride,
  type DsLocale,
  type DsBuiltinLocale,
} from "./i18n/messages";
// 0.4.2 — çok dilli: de/fr/es/it/pt/pt-BR/nl/pl/ar sözlükleri ayrı giriş noktasıdır (…/locales/de), kökte YOKTUR.
export {
  DS_LOCALES,
  DS_RTL_LOCALES,
  isRtlLocale,
  resolveDsLocale,
  resolveDsIntlLocale,
  plural,
  type PluralForms,
} from "./i18n/locale";
// === Faz 5a — toast kuyruğu, sheet desenleri, haptik ===
export * from "./components/Haptics";
export * from "./components/ToastProvider";
export * from "./components/ActionSheet";
export * from "./components/FilterSheet";
export * from "./components/ConfirmSheet";
export type { SnapPoint } from "./internal/AdaptiveModal";

// Faz 5b — çekim ve görsel araçları
export * from "./components/Image";
export * from "./components/ImageViewer";
export * from "./components/CaptureFrame";
export * from "./components/CropRotateEditor";
export * from "./components/PhotoStrip";

// Faz 5c — AI sonuç kalıpları, monetizasyon kiti, sync/offline
// (OfflineBanner: ./components/Banner — `status` + otomatik gizleme eklendi)
export * from "./components/AiBadge";
export * from "./components/ConfidenceHint";
export * from "./components/InsightCard";
export * from "./components/Paywall";
export * from "./components/TrialBanner";
export * from "./components/QuotaBadge";
export * from "./components/LockedOverlay";
export * from "./components/SyncBadge";
export * from "./components/QueueStatus";
export * from "./components/EmailVerificationBanner";

// Faz 5d-2 — etiket girişi, bağlam değiştirici, kayıtlı filtreler
export * from "./components/TagInput";
export * from "./components/ContextSwitcher";
export * from "./components/SavedFilterMenu";

// Faz 5f — native parity (web adlarıyla aynı; eşleme tablosu docs/migration-0.2.md)
export * from "./components/Calendar";
export * from "./components/WeekCalendar";
export * from "./components/Carousel";
export * from "./components/OnboardingCarousel";
export * from "./components/Steps";
export * from "./components/Tag";
export * from "./components/Tooltip";
export * from "./components/SkeletonTemplates";

// 0.4.0 — Faz 5 #7 tamamlama + NovaDermIQ karşılaştırma (web adlarıyla aynı)
export * from "./components/Fab";
export * from "./components/BulkActionBar";
export * from "./components/CompareSlider";
export {
  createThemeBridge,
  applyThemeOverrides,
  type NativeThemeOverrides,
  type NativeThemeOverrideLayer,
  type ThemeBridgeMapping,
  type ThemeBridgeSource,
} from "./theme/themeBridge";

// Yüzen, kaydırınca küçülen alt menü
export * from "./components/FloatingTabBar";
export * from "./components/TabBarScroll";
