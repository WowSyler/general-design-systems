import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  ResourceTimeline,
  type ResourceTimelineChange,
  type ResourceTimelineItem,
  type ResourceTimelineResource,
} from "@wowsyler/ds-ui";

const meta: Meta<typeof ResourceTimeline> = {
  title: "Composites/ResourceTimeline",
  component: ResourceTimeline,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof ResourceTimeline>;

/** Giriş 14:00, çıkış 11:00 — `end` çıkış günüdür (hariç). */
const giris = (d: number) => new Date(2026, 11, d, 14);
const cikis = (d: number) => new Date(2026, 11, d, 11);

const odalar: ResourceTimelineResource[] = [
  { id: "101", title: "Oda 101", description: "Standart · Çift kişilik" },
  { id: "102", title: "Oda 102", description: "Standart · İki yataklı" },
  { id: "201", title: "Oda 201", description: "Deniz manzaralı" },
  { id: "202", title: "Oda 202", description: "Aile odası" },
  { id: "301", title: "Süit 301", description: "Jakuzili süit" },
  { id: "bungalov", title: "Bungalov", description: "Bahçe · 4 kişilik" },
];

const konaklamalar: ResourceTimelineItem[] = [
  { id: "k1", resourceId: "101", start: giris(5), end: cikis(9), title: "Ahmet Yılmaz", status: "completed" },
  { id: "k2", resourceId: "101", start: giris(10), end: cikis(13), title: "Fatma Demir", status: "confirmed" },
  { id: "k3", resourceId: "102", start: giris(7), end: cikis(8), title: "Ali Kaya", status: "confirmed" },
  { id: "k4", resourceId: "102", start: giris(8), end: cikis(15), title: "Hollanda grubu", tone: "primary" },
  { id: "k5", resourceId: "201", start: giris(6), end: cikis(11), title: "Balayı · Şahin", status: "confirmed" },
  { id: "k6", resourceId: "202", start: giris(9), end: cikis(12), title: "Özdemir ailesi", status: "pending" },
  { id: "k7", resourceId: "202", start: giris(10), end: cikis(11), title: "Ek yatak talebi", status: "pending" },
  { id: "k8", resourceId: "301", start: giris(12), end: cikis(19), title: "Yıldız · Yılbaşı öncesi", status: "confirmed" },
  { id: "k9", resourceId: "bungalov", start: giris(14), end: cikis(16), title: "Kurt", status: "cancelled" },
  { id: "k10", resourceId: "bungalov", start: giris(17), end: cikis(24), title: "Arslan ailesi", status: "confirmed" },
];

function OtelOrnegi() {
  const [items, setItems] = React.useState(konaklamalar);
  const onItemChange = ({ item, start, end, resourceId }: ResourceTimelineChange) =>
    setItems((list) => list.map((x) => (x.id === item.id ? { ...x, start, end, resourceId } : x)));
  return (
    <ResourceTimeline
      className="max-h-[480px]"
      resources={odalar}
      items={items}
      startDate={new Date(2026, 11, 4)}
      days={21}
      now={new Date(2026, 11, 7, 11, 20)}
      onItemChange={onItemChange}
      onCellSelect={() => undefined}
      itemMenuItems={(item) => [
        { type: "label", label: item.title },
        {
          label: "Giriş yaptı",
          onSelect: () => setItems((l) => l.map((x) => (x.id === item.id ? { ...x, status: "confirmed" } : x))),
        },
        {
          label: "Rezervasyonu iptal et",
          destructive: true,
          onSelect: () => setItems((l) => l.map((x) => (x.id === item.id ? { ...x, status: "cancelled" } : x))),
        },
      ]}
    />
  );
}

/** Otel konaklamaları: sürükle (gün + oda), sağ kenardan çıkış tarihi, klavye ile taşıma. */
export const OtelOdalari: Story = {
  render: () => <OtelOrnegi />,
};

/** Salt okunur, dar gün sütunları. */
export const SaltOkunur: Story = {
  render: () => (
    <ResourceTimeline
      resources={odalar.slice(0, 3)}
      items={konaklamalar}
      startDate={new Date(2026, 11, 4)}
      days={14}
      dayWidth={36}
      now={new Date(2026, 11, 7)}
    />
  ),
};
