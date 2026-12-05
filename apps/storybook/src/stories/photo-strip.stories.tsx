import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { PhotoStrip, type PhotoStripItem } from "@wowsyler/ds-ui";

function foto(etiket: string, hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="hsl(${hue} 60% 50%)"/><text x="150" y="160" font-family="sans-serif" font-size="36" fill="white" text-anchor="middle">${etiket}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const baslangic: PhotoStripItem[] = [
  { id: "1", src: foto("Ön", 250), alt: "Elbise önden" },
  { id: "2", src: foto("Arka", 290), alt: "Elbise arkadan" },
  { id: "3", src: foto("Etiket", 20), alt: "Beden etiketi" },
  { id: "4", alt: "Yüklenemeyen fotoğraf" },
];

const meta: Meta<typeof PhotoStrip> = {
  title: "Composites/PhotoStrip",
  component: PhotoStrip,
};

export default meta;
type Story = StoryObj<typeof PhotoStrip>;

/** Dolap ilan fotoğrafları: ekle, kaldır, sırala (öne/arkaya taşı), kapak rozeti, en fazla 6. */
export const Varsayilan: Story = {
  render: () => {
    const [items, setItems] = React.useState(baslangic);
    const n = React.useRef(5);
    return (
      <PhotoStrip
        value={items}
        onValueChange={setItems}
        max={6}
        onAdd={() => {
          const id = String(n.current++);
          setItems((prev) => [...prev, { id, src: foto(`#${id}`, (Number(id) * 47) % 360), alt: `Fotoğraf ${id}` }]);
        }}
      />
    );
  },
};

export const Dolu: Story = {
  args: { defaultValue: baslangic.slice(0, 3), max: 3, onAdd: () => {}, size: "lg" },
};

export const SaltOkunur: Story = {
  args: { defaultValue: baslangic.slice(0, 3), reorderable: false, removable: false, size: "sm" },
};
