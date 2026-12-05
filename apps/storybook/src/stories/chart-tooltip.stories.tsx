import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  ChartDataTable,
  ChartLegend,
  ChartTooltip,
  DonutChart,
  GroupedBarChart,
  LineChart,
  StackedBarChart,
} from "@wowsyler/ds-ui";

const meta: Meta<typeof ChartTooltip> = {
  title: "Data/ChartTooltip",
  component: ChartTooltip,
  decorators: [
    (Story) => (
      <div className="w-full max-w-lg">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ChartTooltip>;

/**
 * Çizgi grafikte ipucu: grafiğe Tab ile odaklanın, ← → ile noktalar arasında
 * gezinin (Home/End uçlar, Esc kapatır) ya da fareyle üzerine gelin.
 */
export const CizgiGrafikte: Story = {
  render: () => (
    <LineChart
      showLegend
      labels={["Oca", "Şub", "Mar", "Nis", "May", "Haz"]}
      series={[
        { label: "Market", data: [3240, 2980, 3410, 3120, 3680, 3520] },
        { label: "Ulaşım", data: [1120, 1340, 980, 1210, 1450, 1380] },
      ]}
    />
  ),
};

/** Gruplu çubukta kategori bazlı ipucu (tüm seriler). */
export const GrupluCubukta: Story = {
  render: () => (
    <GroupedBarChart
      categories={["Oca", "Şub", "Mar", "Nis"]}
      series={[
        { label: "Gelir", data: [18400, 21200, 19800, 23500] },
        { label: "Gider", data: [12600, 14100, 13900, 15200] },
      ]}
      valueFormatter={(v) => `₺${v.toLocaleString("tr-TR")}`}
    />
  ),
};

/** Yığınlanmış çubukta seri değerleri + toplam. */
export const YiginCubukta: Story = {
  render: () => (
    <StackedBarChart
      categories={["Q1", "Q2", "Q3"]}
      series={[
        { label: "Prod", data: [42, 51, 47] },
        { label: "Staging", data: [18, 22, 25] },
      ]}
    />
  ),
};

/** Halka grafikte dilim ipucu (dilim orta noktasına bağlanır). */
export const HalkaGrafikte: Story = {
  render: () => (
    <DonutChart
      centerLabel="₺8.420"
      segments={[
        { label: "Kira", value: 4200 },
        { label: "Market", value: 2100 },
        { label: "Ulaşım", value: 1200 },
        { label: "Diğer", value: 920 },
      ]}
    />
  ),
};

/** Bağımsız primitive'ler: sabit konumlu ipucu, lejand ve görünür veri tablosu. */
export const Primitifler: Story = {
  render: () => (
    <div className="space-y-6">
      <div className="relative h-32 rounded-md border border-border bg-muted/30">
        <ChartTooltip
          x={50}
          y={70}
          title="Mart"
          items={[
            { label: "Gelir", value: "₺19.800", colorIndex: 1 },
            { label: "Gider", value: "₺13.900", colorIndex: 6 },
          ]}
        />
      </div>
      <ChartLegend
        items={[1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({
          label: `Seri ${i}`,
          colorIndex: i as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
        }))}
      />
      <ChartDataTable
        visible
        caption="Aylık özet"
        columns={["Gelir", "Gider"]}
        rows={[
          { label: "Oca", values: ["₺18.400", "₺12.600"] },
          { label: "Şub", values: ["₺21.200", "₺14.100"] },
        ]}
      />
    </div>
  ),
};
