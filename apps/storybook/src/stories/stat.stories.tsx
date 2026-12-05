import type { Meta, StoryObj } from "@storybook/react-vite";
import { CreditCard, Receipt, TrendingUp, Users, Wallet } from "lucide-react";

import { Grid, Sparkline, Stat } from "@wowsyler/ds-ui";

const meta: Meta<typeof Stat> = {
  title: "Data/Stat",
  component: Stat,
};

export default meta;
type Story = StoryObj<typeof Stat>;

/* ------------------------------------------- default (eski StatCard) */

export const ToplamGider: Story = {
  args: {
    label: "Toplam Gider",
    value: "₺12.480",
    delta: { value: "%8,2", trend: "down" },
    icon: <Wallet className="size-4" />,
    footer: "Geçen aya göre",
  },
};

export const FisSayisi: Story = {
  args: {
    label: "Fiş Sayısı",
    value: "47",
    delta: { value: "+12", trend: "up" },
    icon: <Receipt className="size-4" />,
    footer: "Bu ay eklenen fişler",
  },
};

export const FislyPanosu: Story = {
  render: () => (
    <Grid cols={{ base: 1, sm: 2 }} gap="md" className="max-w-2xl">
      <Stat
        label="Toplam Gider"
        value="₺12.480"
        delta={{ value: "%8,2", trend: "down" }}
        icon={<Wallet className="size-4" />}
        footer="Geçen aya göre"
      />
      <Stat
        label="Fiş Sayısı"
        value="47"
        delta={{ value: "+12", trend: "up" }}
        icon={<Receipt className="size-4" />}
        footer="Bu ay eklenen fişler"
      />
    </Grid>
  ),
};

export const Loading: Story = {
  args: {
    label: "Toplam Gider",
    value: "₺12.480",
    loading: true,
  },
};

/* ---------------------------------------------- hero (eski KpiTile) */

/** Tekli kahraman kart — pozitif trend + sparkline. */
export const HeroIslemHacmi: Story = {
  render: () => (
    <div className="w-80 max-w-full">
      <Stat
        variant="hero"
        label="İşlem hacmi"
        value="₺1,28M"
        delta={{ value: "%12,4", trend: "up" }}
        icon={<Wallet />}
        sparkline={<Sparkline data={[8, 12, 9, 14, 13, 18, 22]} tone="success" />}
      />
    </div>
  ),
};

/** Fisly panosu — 3'lü grid, biri accent + sparkline. */
export const HeroPano: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Stat
        variant="hero"
        accent
        label="Bu ay tahsilat"
        value="₺842.960"
        delta={{ value: "%18,2", trend: "up" }}
        icon={<TrendingUp />}
        sparkline={<Sparkline data={[12, 18, 15, 22, 26, 24, 31]} tone="primary" />}
      />
      <Stat variant="hero" label="Aktif abone" value="3.204" delta={{ value: "%4,1", trend: "up" }} icon={<Users />} />
      <Stat
        variant="hero"
        label="Vadesi geçen"
        value="₺56.300"
        delta={{ value: "%2,7", trend: "down" }}
        icon={<CreditCard />}
      />
    </div>
  ),
};

/** Nötr trend örneği. */
export const HeroNotrTrend: Story = {
  args: {
    variant: "hero",
    label: "Ortalama sepet",
    value: "₺318",
    delta: { value: "%0,0", trend: "neutral" },
    icon: <Wallet />,
  },
};
