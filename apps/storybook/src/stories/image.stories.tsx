import type { Meta, StoryObj } from "@storybook/react-vite";

import { Image } from "@wowsyler/ds-ui";

function foto(etiket: string, c1: string, c2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="400" y="310" font-family="sans-serif" font-size="44" fill="white" text-anchor="middle">${etiket}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const meta: Meta<typeof Image> = {
  title: "Composites/Image",
  component: Image,
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Image>;

export const Varsayilan: Story = {
  args: { src: foto("Ürün", "hsl(250 80% 60%)", "hsl(280 70% 55%)"), alt: "Ürün görseli", aspectRatio: "landscape" },
};

export const KareContain: Story = {
  args: { src: foto("Fiş", "hsl(160 60% 45%)", "hsl(190 70% 45%)"), alt: "Fiş", aspectRatio: "square", fit: "contain", radius: "lg" },
};

/** Hata yedeği: geçersiz kaynak → ImageOff ikonu + erişilebilir ad. */
export const HataYedegi: Story = {
  args: { src: undefined, alt: "Yüklenemeyen ürün görseli", aspectRatio: "square" },
};

export const OzelYedek: Story = {
  args: {
    alt: "Profil",
    aspectRatio: 1,
    radius: "full",
    fallback: <span className="text-lg font-semibold">ÖK</span>,
  },
};
