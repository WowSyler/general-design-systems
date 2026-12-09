import type { Meta, StoryObj } from "@storybook/react-vite";

import { HeatCalendar } from "@wowsyler/ds-ui";

const meta: Meta<typeof HeatCalendar> = {
  title: "Data/HeatCalendar",
  component: HeatCalendar,
};

export default meta;
type Story = StoryObj<typeof HeatCalendar>;

/** 12 haftalik deterministik harcama yogunlugu deseni. */
const harcamaYogunlugu = Array.from({ length: 84 }, (_, i) => {
  const haftaninGunu = i % 7;
  if (haftaninGunu === 6) return 0; // Pazar: harcama yok
  if (haftaninGunu === 5) return 4; // Cumartesi: market alışverişi
  return (i * 5 + 3) % 5;
});

export const HarcamaYogunlugu: Story = {
  args: {
    values: harcamaYogunlugu,
    label: "Son 12 haftadaki fiş yoğunluğu",
  },
};

export const SonSekizHafta: Story = {
  args: {
    values: harcamaYogunlugu.slice(0, 56),
    weeks: 8,
    label: "Son 8 hafta",
  },
};

export const EtiketsizIzgara: Story = {
  args: {
    values: harcamaYogunlugu,
  },
};

/** 0.7 — tarihli kip: günlük ham değer + eşikler, aralık dışı boş hücre, pazar başlangıç, ipucu. */
const gunler = Array.from({ length: 45 }, (_, i) => {
  const date = new Date(2026, 9, 20 + i);
  const value = (i * 7) % 11 === 0 ? 0 : ((i * 5) % 13);
  return { date, value, tooltip: `${date.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}: ${value} gönderi` };
});

export const TarihliGunler: Story = {
  render: () => (
    <HeatCalendar
      label="Yayın yoğunluğu"
      days={gunler}
      thresholds={[1, 4, 8, 11]}
      weekStartsOn={0}
      formatSummary={(summary, { total }) => `${summary}, ${total} gönderi`}
    />
  ),
};
