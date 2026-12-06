import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, EmptyState, Text } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/EmptyState",
  component: EmptyState,
  ...nativeMeta,
  args: {
    title: "Henüz fiş yok",
    description: "İlk fişini tarayarak harcamalarını takip etmeye başla.",
    icon: <Text style={{ fontSize: 24 }}>🧾</Text>,
    action: <Button title="Fiş tara" />,
  },
} satisfies Meta<typeof EmptyState>;
export default meta;
export const Varsayilan: StoryObj<typeof meta> = {};

/** 0.4.2 — ton dairesi (`${tone}Subtle` + render fonksiyonuna SubtleForeground) ve tam genişlik aksiyon. */
export const TonluVeYayilmis: StoryObj<typeof meta> = {
  args: {
    iconTone: "success",
    icon: (color: string) => <Text style={{ fontSize: 24, color }}>✓</Text>,
    actionLayout: "stretch",
  },
};
