import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarChart, DonutChart, HorizontalBarChart, LineChart } from "@wowsyler/ds-ui-native/charts";
import { Card, Text, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/ChartsInteractive",
  component: BarChart,
  ...nativeMeta,
  args: { data: [] },
} satisfies Meta<typeof BarChart>;
export default meta;
type Story = StoryObj<typeof meta>;

const MONTHS = [
  { label: "Tem", value: 3200 },
  { label: "Ağu", value: 4100 },
  { label: "Eyl", value: 2800 },
  { label: "Eki", value: 3650 },
  { label: "Kas", value: 2950 },
  { label: "Ara", value: 4400 },
];
const SPEND = [
  { label: "Market", value: 3420 },
  { label: "Faturalar", value: 2100 },
  { label: "Ulaşım", value: 1250 },
  { label: "Eğlence", value: 980 },
  { label: "Sağlık", value: 540 },
  { label: "Eğitim", value: 410 },
  { label: "Giyim", value: 380 },
  { label: "Diğer", value: 270 },
];
const tl = (v: number) => `₺${v.toLocaleString("tr-TR")}`;

/** Dokun ya da yatay sürükle: seçili değer ipucu balonunda. */
export const IpucuBalonu: Story = {
  render: () => {
    const [sel, setSel] = React.useState<string>("—");
    return (
      <VStack gap="lg">
        <Card>
          <Text variant="overline">{`Seçili: ${sel}`}</Text>
          <BarChart
            data={MONTHS}
            defaultSelectedIndex={5}
            formatValue={tl}
            onSelect={(_i, d) => setSel(d ? `${d.label} ${tl(d.value)}` : "—")}
            style={{ marginTop: 24 }}
          />
        </Card>
        <Card>
          <LineChart data={MONTHS} defaultSelectedIndex={3} formatValue={tl} onSelect={() => undefined} style={{ marginTop: 24 }} />
        </Card>
      </VStack>
    );
  },
};

export const KategoriDagilimi: Story = {
  render: () => (
    <VStack gap="lg">
      <Card>
        <HorizontalBarChart data={SPEND} sort="desc" maxItems={6} formatValue={tl} onSelect={() => undefined} />
      </Card>
      <Card>
        <DonutChart data={SPEND} centerValue={tl(9350)} centerLabel="Toplam" defaultSelectedIndex={null} onSelect={() => undefined} />
      </Card>
    </VStack>
  ),
};
