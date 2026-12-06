import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusChip, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/StatusChip", component: StatusChip, ...nativeMeta, args: { label: "Senkronize ediliyor", tone: "pending", pulse: true } } satisfies Meta<typeof StatusChip>;
export default meta;
export const Varsayilan: StoryObj<typeof meta> = {};

/** 0.4.2 — `{ton}Subtle` zemin + `{ton}SubtleForeground` metin (≥ 4.5:1). */
export const Tonlar: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="sm">
      <StatusChip label="Tamamlandı" tone="success" />
      <StatusChip label="Bekliyor" tone="warning" />
      <StatusChip label="Başarısız" tone="destructive" />
      <StatusChip label="Bilgi" tone="info" />
      <StatusChip label="Taslak" tone="neutral" />
      <StatusChip label="Analiz ediliyor" tone="pending" pulse />
    </VStack>
  ),
};
