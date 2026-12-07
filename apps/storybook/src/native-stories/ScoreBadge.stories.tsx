import type { Meta, StoryObj } from "@storybook/react-vite";
import { DsLocaleProvider, HStack, ScoreBadge, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/ScoreBadge", component: ScoreBadge, ...nativeMeta, args: { value: 8.6 } } satisfies Meta<typeof ScoreBadge>;
export default meta;
export const Varsayilan: StoryObj<typeof meta> = {};

/** 0.4.2 — değer etkin dile göre biçimlenir (tr "8,4" · en "8.4"); null → "skor yok". */
export const DilVeBosDurum: StoryObj<typeof meta> = {
  render: () => (
    <HStack gap="md">
      <ScoreBadge value={8.4} />
      <DsLocaleProvider locale="en">
        <ScoreBadge value={8.4} />
      </DsLocaleProvider>
      <ScoreBadge value={null} />
      <ScoreBadge value={72} max={100} format={(v) => String(Math.round(v))} />
    </HStack>
  ),
};

/** 0.5.1 — `size` (sm · md · lg; md varsayılan) ve hero skorlar için `shape="circle"` (40 · 56 · 72 pt). */
export const BoyutVeDaire: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <HStack gap="md" align="center">
        <ScoreBadge value={8.4} size="sm" />
        <ScoreBadge value={8.4} />
        <ScoreBadge value={8.4} size="lg" />
      </HStack>
      <HStack gap="md" align="center">
        <ScoreBadge value={8.4} shape="circle" size="sm" />
        <ScoreBadge value={8.4} shape="circle" size="md" />
        <ScoreBadge value={86} max={100} format={(v) => String(Math.round(v))} shape="circle" size="lg" />
      </HStack>
      <ScoreBadge value={8.4} accessibilityLabel="Cilt skoru 8,4 / 10, iyi" />
    </VStack>
  ),
};
