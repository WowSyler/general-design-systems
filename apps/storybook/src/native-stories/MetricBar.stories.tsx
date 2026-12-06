import type { Meta, StoryObj } from "@storybook/react-vite";
import { DsLocaleProvider, MetricBar, ProgressBar, VStack } from "@wowsyler/ds-ui-native";
import { de } from "@wowsyler/ds-ui-native/locales/de";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/MetricBar", component: MetricBar, ...nativeMeta, args: { label: "Nem", value: 68 } } satisfies Meta<typeof MetricBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Varsayilan: Story = {};

export const Tonlar: Story = {
  render: () => (
    <VStack gap="lg">
      <MetricBar label="Nem" value={82} tone="success" />
      <MetricBar label="Gözenek" value={54} tone="warning" />
      <MetricBar label="Kızarıklık" value={31} tone="destructive" />
      <ProgressBar label="Profil tamamlama" value={60} showValue />
      <ProgressBar value={35} size="sm" tone="info" />
      <ProgressBar value={90} size="lg" tone="success" />
    </VStack>
  ),
};

/** 0.4.2 — yüzde Intl ile: tr "%72" · en "72%" · de "72 %"; `valueLabel` / `format` ile özelleştirme. */
export const DilVeBicim: Story = {
  render: () => (
    <VStack gap="lg">
      <MetricBar label="Nem (tr)" value={72} />
      <DsLocaleProvider locale="en">
        <MetricBar label="Hydration (en)" value={72} />
      </DsLocaleProvider>
      <DsLocaleProvider locale="de" messages={de}>
        <MetricBar label="Feuchtigkeit (de)" value={72} />
      </DsLocaleProvider>
      <MetricBar label="Skor" value={70} valueLabel="7/10" />
      <MetricBar label="Biçimlendirici" value={42.5} format={(v) => `${v.toFixed(1)} puan`} />
    </VStack>
  ),
};
