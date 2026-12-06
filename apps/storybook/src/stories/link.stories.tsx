import type { Meta, StoryObj } from "@storybook/react-vite";

import { Link, Text } from "@wowsyler/ds-ui";

const meta: Meta<typeof Link> = {
  title: "Primitives/Link",
  component: Link,
  args: { href: "#", children: "Kullanım koşulları" },
};

export default meta;
type Story = StoryObj<typeof Link>;

export const Varsayilan: Story = {};

export const Harici: Story = {
  args: { href: "https://example.com", external: true, children: "Yardım merkezi" },
};

export const AltCizgiVeTonlar: Story = {
  name: "Alt çizgi ve tonlar",
  render: () => (
    <div className="flex flex-col gap-3">
      <Link href="#">underline="always"</Link>
      <Link href="#" underline="hover">
        underline="hover"
      </Link>
      <Link href="#" underline="none">
        underline="none"
      </Link>
      <Link href="#" tone="muted" underline="hover">
        tone="muted"
      </Link>
    </div>
  ),
};

/** Gövde metni içinde; router bağlantısı `asChild` ile sarılır. */
export const MetinIcinde: Story = {
  name: "Metin içinde / asChild",
  render: () => (
    <Text variant="bodySm" className="max-w-md">
      Devam ederek{" "}
      <Link asChild>
        <a href="#gizlilik">gizlilik politikasını</a>
      </Link>{" "}
      ve{" "}
      <Link href="https://example.com/kvkk" external>
        KVKK aydınlatma metnini
      </Link>{" "}
      kabul etmiş olursunuz.
    </Text>
  ),
};
