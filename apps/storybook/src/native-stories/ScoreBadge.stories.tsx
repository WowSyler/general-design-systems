import type { Meta, StoryObj } from "@storybook/react-vite";
import { DsLocaleProvider, HStack, ScoreBadge } from "@wowsyler/ds-ui-native";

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
