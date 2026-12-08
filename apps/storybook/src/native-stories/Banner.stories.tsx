import type { Meta, StoryObj } from "@storybook/react-vite";
import { Banner, OfflineBanner, TextButton, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/Banner", component: Banner, ...nativeMeta, args: { message: "Yeni özellik: fişleri otomatik kategorize ediyoruz." } } satisfies Meta<typeof Banner>;
export default meta;

export const Tonlar: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <OfflineBanner />
      <Banner tone="info" title="Bilgi" message="Yeni özellik: fişleri otomatik kategorize ediyoruz." onDismiss={() => undefined} />
      <Banner tone="success" message="Ödemeniz alındı." />
      <Banner tone="warning" title="Bütçe uyarısı" message="Market bütçenin %85'ini kullandın." action={<TextButton title="Bütçeyi düzenle" size="sm" />} />
      <Banner tone="destructive" title="Ödeme başarısız" message="Kartınız reddedildi." />
      <Banner tone="neutral" message="Son eşitleme: 2 dk önce" />
    </VStack>
  ),
};

/** 0.5.2: OfflineBanner başlık ezme / gizleme (`title={null}`) ve tek satırlık `variant="slim"`. */
export const OfflineBannerVaryantlari: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <OfflineBanner title="Bağlantı yok" />
      <OfflineBanner title={null} />
      <OfflineBanner variant="slim" onRetry={() => undefined} />
    </VStack>
  ),
};

/**
 * 0.6 — `icon={false}` (çip yok), `role` / `aria-live` ezmesi (acil olmayan uyarı: alert + polite),
 * `bordered={false}` ve `variant="compact"` (zeminsiz, kenarlıksız, ortalı küçük soluk metin).
 */
export const Dolap06: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <Banner tone="warning" icon={false} message="Fotoğraflar yükleniyor, uygulamayı kapatmayın." />
      <Banner tone="info" role="alert" aria-live="polite" message="İlanınız incelemede." bordered={false} variant="strip" />
      <OfflineBanner variant="compact" icon={false} />
      <OfflineBanner variant="compact" tone="neutral" onRetry={() => undefined} />
    </VStack>
  ),
};
