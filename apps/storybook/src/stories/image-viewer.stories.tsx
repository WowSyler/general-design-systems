import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { ImageViewer, LightboxViewer } from "@wowsyler/ds-ui";

function foto(etiket: string, c1: string, c2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="900" height="1200" fill="url(#g)"/><text x="450" y="600" font-family="sans-serif" font-size="48" fill="white" text-anchor="middle">${etiket}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const fis = foto("Fiş — TOPLAM 248,90 ₺", "hsl(200 60% 45%)", "hsl(230 60% 40%)");

const meta: Meta<typeof ImageViewer> = {
  title: "Composites/ImageViewer",
  component: ImageViewer,
  args: { src: fis, alt: "Market fişi", className: "h-96 w-full max-w-md bg-muted" },
};

export default meta;
type Story = StoryObj<typeof ImageViewer>;

/** Tekerlek / sıkıştırma / çift tık / +− / klavye (+, −, 0, oklar). */
export const Varsayilan: Story = {};

export const Kontrollu: Story = {
  render: (args) => {
    const [zoom, setZoom] = React.useState(2);
    return (
      <div className="flex flex-col gap-2">
        <ImageViewer {...args} zoom={zoom} onZoomChange={setZoom} />
        <p className="text-xs text-muted-foreground">Düzey: {zoom}×</p>
      </div>
    );
  },
};

/** LightboxViewer `viewer` modu: ana görsel ImageViewer ile (kademeli zoom + pan). */
export const LightboxIcinde: Story = {
  render: () => (
    <LightboxViewer
      viewer
      images={[
        { src: fis, alt: "Market fişi" },
        { src: foto("Fatura", "hsl(20 70% 50%)", "hsl(340 60% 45%)"), alt: "Elektrik faturası" },
      ]}
    />
  ),
};
