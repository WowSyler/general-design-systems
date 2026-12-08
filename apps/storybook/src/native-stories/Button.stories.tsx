import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, HStack, NativeThemeProvider, VStack } from "@wowsyler/ds-ui-native";

import { nativeParameters, withNativeTheme } from "./_support/native";

const meta = {
  title: "Native/Button",
  component: Button,
  decorators: [withNativeTheme],
  parameters: nativeParameters,
  args: { title: "Kaydet" },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Varsayilan: Story = {};

export const Varyantlar: Story = {
  render: () => (
    <VStack gap="md">
      <HStack gap="sm" wrap>
        <Button title="Birincil" />
        <Button title="İkincil" variant="secondary" />
        <Button title="Çerçeveli" variant="outline" />
        <Button title="Hayalet" variant="ghost" />
        <Button title="Sil" variant="destructive" />
        <Button title="Analizi başlat" variant="cta" />
      </HStack>
      <HStack gap="sm" wrap>
        <Button title="Küçük" size="sm" />
        <Button title="Orta" size="md" />
        <Button title="Büyük" size="lg" pill />
        <Button title="Yükleniyor" loading />
        <Button title="Devre dışı" disabled />
      </HStack>
      <Button title="Tam genişlik — Devam et" fullWidth size="lg" />
    </VStack>
  ),
};

/**
 * 0.5.1 — `numberOfLines={0}`: uzun çeviriler sarar (yüzey `minHeight` kullanır). Varsayılan tek satırdır
 * ve dar kapta taşar; uzun metinli butonda sarmayı açın.
 */
export const UzunMetinSarma: Story = {
  render: () => (
    <VStack gap="md" style={{ width: 220 }}>
      <Button title="Analizi başlatmadan önce fotoğraf yönergelerini oku" numberOfLines={0} />
      <Button title="Analizi başlatmadan önce fotoğraf yönergelerini oku" numberOfLines={2} variant="outline" />
      <Button title="Kısa metin (varsayılan tek satır)" numberOfLines={0} variant="ghost" />
    </VStack>
  ),
};

/** 0.5.1 — ghost `tone="primary"`: metin `colors.link` (zemine ≥ 4.5). */
export const GhostTon: Story = {
  render: () => (
    <HStack gap="sm" wrap>
      <Button title="Nötr (varsayılan)" variant="ghost" />
      <Button title="Tümünü gör" variant="ghost" tone="primary" />
    </HStack>
  ),
};

/**
 * 0.5.1 — yerleşim: varsayılan `alignSelf: "flex-start"` (içerik genişliği);
 * `layout="auto"` üst kabın `alignItems`'ını izler (burada stretch → tam genişlik, width:100% yok).
 */
export const Yerlesim: Story = {
  render: () => (
    <VStack gap="sm" style={{ alignItems: "stretch" }}>
      <Button title="Varsayılan (flex-start)" variant="outline" />
      <Button title="layout=auto (üst kabı izler)" layout="auto" />
    </VStack>
  ),
};

/** 0.5.1 — `pressScale`: basılıyken hafif küçülme (Animated); hareketi azalt açıkken yok. */
export const BasmaOlcegi: Story = {
  render: () => (
    <HStack gap="sm" wrap>
      <Button title="pressScale" pressScale />
      <Button title="pressScale 0.94" pressScale={0.94} variant="secondary" />
    </HStack>
  ),
};

/** 0.5.1 — `cta` token'ı: GlowScan koyu modda NovaDermIQ CTA'sı (#E39A8C / #241012). */
export const CtaGlowScanKoyu: Story = {
  render: () => (
    <NativeThemeProvider theme="glowscan" mode="dark">
      <HStack gap="sm" wrap>
        <Button title="Analizi başlat" variant="cta" />
        <Button title="Analizi başlat" variant="cta" pill size="lg" />
      </HStack>
    </NativeThemeProvider>
  ),
};

/**
 * 0.6 — `minHeight={48}` (Android önerisi), `destructiveOutline`, `align="start"` (tam genişlik
 * liste eylemi) ve `pendingLabel` (yüklenirken spinner + metin).
 */
export const Dolap06: Story = {
  render: () => (
    <VStack gap="sm" style={{ alignItems: "stretch" }}>
      <Button title="Devam" minHeight={48} fullWidth />
      <Button title="Hesabı sil" variant="destructiveOutline" />
      <Button title="Ayarlar" variant="outline" align="start" fullWidth />
      <Button title="Kaydet" loading pendingLabel="Kaydediliyor…" />
    </VStack>
  ),
};
