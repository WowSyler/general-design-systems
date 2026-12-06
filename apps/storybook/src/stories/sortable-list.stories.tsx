import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Lock } from "lucide-react";

import { Badge, Icon, SortableList } from "@wowsyler/ds-ui";

const vitrin = [
  { id: "ceket", label: "Deri ceket", price: "1.250 ₺" },
  { id: "elbise", label: "Keten elbise", price: "640 ₺" },
  { id: "canta", label: "Hasır çanta", price: "380 ₺" },
  { id: "bot", label: "Süet bot", price: "920 ₺" },
  { id: "esarp", label: "İpek eşarp", price: "210 ₺" },
];

const meta: Meta<typeof SortableList> = {
  title: "Composites/SortableList",
  component: SortableList,
  args: { "aria-label": "Vitrin sırası", items: vitrin.map(({ id, label }) => ({ id, label })) },
};

export default meta;
type Story = StoryObj<typeof SortableList>;

/** Dolap — mağaza vitrin sırası. Tutamaca odaklanıp Boşluk ile tutun, oklarla taşıyın. */
export const VitrinSirasi: Story = {
  render: (args) => {
    const [order, setOrder] = React.useState(vitrin.map((v) => v.id));
    return (
      <div className="max-w-md space-y-3">
        <SortableList
          {...args}
          value={order}
          onValueChange={setOrder}
          renderItem={(item, { index }) => {
            const product = vitrin.find((v) => v.id === item.id)!;
            return (
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span className="text-xs tabular-nums text-muted-foreground">{index + 1}.</span>
                  <span className="font-medium">{item.label}</span>
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">{product.price}</span>
              </div>
            );
          }}
        />
        <p className="text-xs text-muted-foreground">Sıra: {order.join(" → ")}</p>
      </div>
    );
  },
};

/** Fisly — bütçe kategorileri önceliği; "Kira" sabit (devre dışı). */
export const SabitOge: Story = {
  args: {
    "aria-label": "Bütçe öncelikleri",
    items: [
      { id: "kira", label: "Kira", disabled: true, content: (
        <span className="flex items-center gap-2">Kira <Badge variant="secondary"><Icon as={Lock} size="xs" /> Sabit</Badge></span>
      ) },
      { id: "market", label: "Market" },
      { id: "ulasim", label: "Ulaşım" },
      { id: "egitim", label: "Eğitim" },
    ],
  },
};
