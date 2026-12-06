import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { CropRotateEditor, type CropRotateValue } from "@wowsyler/ds-ui";

function foto(etiket: string, w: number, h: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(200 60% 50%)"/><stop offset="1" stop-color="hsl(260 60% 45%)"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><text x="${w / 2}" y="${h / 2}" font-family="sans-serif" font-size="40" fill="white" text-anchor="middle">${etiket}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const meta: Meta<typeof CropRotateEditor> = {
  title: "Composites/CropRotateEditor",
  component: CropRotateEditor,
  args: { src: foto("Fiş", 600, 900), alt: "Fiş fotoğrafı", imageAspectRatio: 600 / 900, maxStageHeight: "22rem" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-lg">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof CropRotateEditor>;

/** Fisly: fiş kırpma + döndürme; çıktı yalnızca geometri. */
export const Varsayilan: Story = {
  render: (args) => {
    const [value, setValue] = React.useState<CropRotateValue>({
      crop: { x: 0.1, y: 0.05, width: 0.8, height: 0.9 },
      rotation: 0,
    });
    return (
      <div className="flex flex-col gap-3">
        <CropRotateEditor {...args} value={value} onValueChange={setValue} />
        <pre className="overflow-x-auto rounded-md bg-muted p-2 text-xs">{JSON.stringify(value)}</pre>
      </div>
    );
  },
};

/** Dolap ürün kare kırpma (oran kilitli, ön ayarlar gizli). */
export const KareKilitli: Story = {
  args: { src: foto("Ürün", 1200, 900), imageAspectRatio: 4 / 3, defaultAspect: 1, aspectOptions: false },
};

export const DevreDisi: Story = { args: { disabled: true } };
