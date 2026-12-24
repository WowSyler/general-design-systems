import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button, PlanComparisonTable } from "@wowsyler/ds-ui";

const meta: Meta<typeof PlanComparisonTable> = {
  title: "Marketing/PlanComparisonTable",
  component: PlanComparisonTable,
};

export default meta;
type Story = StoryObj<typeof PlanComparisonTable>;

const usage = [
  { id: "projects", label: "Proje", values: { free: "1", pro: "10", team: "Sınırsız" } },
  { id: "history", label: "Geçmiş", hint: "Raporların saklandığı süre", values: { free: "7 gün", pro: "90 gün", team: "1 yıl" } },
];

/** Uygulama içi: mevcut plan işaretli, gruplu satırlar, en altta eylemler. */
export const MevcutPlan: Story = {
  args: {
    plans: [
      { id: "free", name: "Ücretsiz", price: "$0", current: true },
      { id: "pro", name: "Pro", price: "$19 / ay", badge: "En popüler", action: <Button size="sm">Yükselt</Button> },
      { id: "team", name: "Takım", price: "$49 / ay", action: <Button size="sm" variant="outline">Yükselt</Button> },
    ],
    groups: [
      { id: "usage", label: "Kullanım", rows: usage },
      {
        id: "security",
        label: "Güvenlik",
        rows: [
          { id: "2fa", label: "İki adımlı doğrulama", values: { free: true, pro: true, team: true } },
          { id: "sso", label: "SSO", values: { free: false, pro: false, team: true } },
        ],
      },
    ],
    footnote: "Fiyatlara vergi dahil değildir.",
  },
};

/** Pazarlama sayfası: görünür başlık, öne çıkan sütun, sıkı satırlar. */
export const OneCikan: Story = {
  args: {
    caption: "Planları karşılaştırın",
    captionVisible: true,
    density: "compact",
    plans: [
      { id: "free", name: "Ücretsiz" },
      { id: "pro", name: "Pro", highlighted: true },
      { id: "team", name: "Takım" },
    ],
    rows: usage,
  },
};
