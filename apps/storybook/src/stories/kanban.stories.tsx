import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";

import { Badge, Kanban, type KanbanCard, type KanbanValue } from "@wowsyler/ds-ui";

interface Order extends KanbanCard {
  table: string;
  items: string;
  minutes: number;
  rush?: boolean;
}

const orders: Order[] = [
  { id: "s101", label: "Masa 4 · Mercimek çorbası", table: "Masa 4", items: "2× Mercimek çorbası", minutes: 3 },
  { id: "s102", label: "Masa 7 · Izgara köfte", table: "Masa 7", items: "1× Izgara köfte, 1× Ayran", minutes: 6, rush: true },
  { id: "s103", label: "Paket · Lahmacun", table: "Paket", items: "3× Lahmacun", minutes: 9 },
  { id: "s104", label: "Masa 2 · Mantı", table: "Masa 2", items: "2× Mantı", minutes: 12 },
  { id: "s105", label: "Masa 9 · Künefe", table: "Masa 9", items: "1× Künefe", minutes: 15 },
];

const columns = [
  { id: "yeni", title: "Yeni", description: "Onay bekliyor" },
  { id: "hazirlaniyor", title: "Hazırlanıyor", limit: 3 },
  { id: "hazir", title: "Servise hazır", limit: 2 },
  { id: "teslim", title: "Teslim edildi" },
];

const initial: KanbanValue = {
  yeni: ["s101", "s102"],
  hazirlaniyor: ["s103", "s104"],
  hazir: ["s105"],
  teslim: [],
};

const meta: Meta<typeof Kanban> = {
  title: "Composites/Kanban",
  component: Kanban,
  args: { columns, cards: orders, defaultValue: initial },
};

export default meta;
type Story = StoryObj<typeof Kanban>;

/** Greetside — mutfak sipariş panosu (WIP sınırlı sütunlar, özel kart). */
export const MutfakPanosu: Story = {
  render: (args) => {
    const [board, setBoard] = React.useState(initial);
    return (
      <Kanban
        {...args}
        defaultValue={undefined}
        value={board}
        onValueChange={setBoard}
        enforceLimits
        renderCard={(card) => {
          const order = card as Order;
          return (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{order.table}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{order.minutes} dk</span>
              </div>
              <p className="text-xs text-muted-foreground">{order.items}</p>
              {order.rush ? <Badge variant="warning-soft">Acele</Badge> : null}
            </div>
          );
        }}
      />
    );
  },
};

/** Kart ekleme yuvası ve sınır aşımı (Hazır sütunu 1 sınırında, 2 kart). */
export const KartEklemeVeSinirAsimi: Story = {
  args: {
    columns: [
      { id: "yeni", title: "Yeni" },
      { id: "hazir", title: "Hazır", limit: 1 },
    ],
    defaultValue: { yeni: ["s101"], hazir: ["s102", "s103"] },
    onAddCard: () => undefined,
  },
};
