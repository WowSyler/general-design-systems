import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Paywall, PlanCard, PlanOptionGroup } from "@wowsyler/ds-ui";

const plans = [
  { value: "monthly", name: "Aylık", price: "₺149,99", period: "/ay" },
  {
    value: "yearly",
    name: "Yıllık",
    price: "₺999,99",
    period: "/yıl",
    description: "Aylık ₺83,33 — 12 ay",
    badge: "%45 tasarruf",
  },
  { value: "lifetime", name: "Ömür boyu", price: "₺2.499", disabled: true, description: "Yakında" },
];

const meta: Meta<typeof Paywall> = {
  title: "Composites/Paywall",
  component: Paywall,
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Paywall>;

export const Varsayilan: Story = {
  args: {
    title: "Fisly Pro",
    description: "Sınırsız fiş tarama ve AI kategorilendirme",
    hero: <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-gradient text-2xl text-primary-foreground">★</div>,
    features: ["Sınırsız AI fiş çıkarımı", "Bulut yedekleme ve senkron", "Aylık harcama raporları", "Öncelikli destek"],
    plans,
    defaultValue: "yearly",
    ctaLabel: "7 gün ücretsiz dene",
    trialNote: "7 gün ücretsiz, sonra ₺999,99/yıl. İstediğin zaman iptal et.",
    onRestore: () => {},
    onClose: () => {},
    legal: (
      <>
        <a href="#terms">Kullanım koşulları</a>
        <a href="#privacy">Gizlilik</a>
      </>
    ),
  },
};

export const Yukleniyor: Story = {
  args: { title: "Dolap Plus", features: ["Sınırsız AI stilist"], plans, loading: true },
};

/** Plan listesi yerine PlanCard ızgarası (children). */
export const PlanCardIle: Story = {
  args: {
    title: "InspectRelease Team",
    features: ["Sınırsız görsel karşılaştırma", "AI karar önerileri"],
    ctaLabel: "Takıma geç",
    children: (
      <div className="grid gap-3 sm:grid-cols-2">
        <PlanCard name="Pro" price="$29" period="/ay" features={["5 proje"]} />
        <PlanCard name="Team" price="$99" period="/ay" features={["Sınırsız proje"]} highlighted />
      </div>
    ),
  },
};

/** Tek başına PlanOptionGroup — ok tuşları / Home / End. */
export const PlanSecenekleri: Story = {
  render: () => {
    const [value, setValue] = React.useState("monthly");
    return (
      <div className="flex flex-col gap-2">
        <PlanOptionGroup options={plans} value={value} onValueChange={setValue} />
        <p className="text-sm text-muted-foreground">Seçili: {value}</p>
      </div>
    );
  },
};
