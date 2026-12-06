import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge, Button, Inline } from "@wowsyler/ds-ui";

const meta: Meta<typeof Inline> = {
  title: "Layout/Inline",
  component: Inline,
  args: { gap: "sm" },
};

export default meta;
type Story = StoryObj<typeof Inline>;

const etiketler = ["vintage", "keten", "yazlık", "oversize", "pamuk", "el yapımı", "ikinci el", "bohem", "minimal"];

/** Dolap — sığmayınca alt satıra geçen etiket kümesi. */
export const Varsayilan: Story = {
  render: (args) => (
    <Inline {...args} className="max-w-xs rounded-md border border-dashed border-border p-3">
      {etiketler.map((e) => (
        <Badge key={e} variant="secondary">
          {e}
        </Badge>
      ))}
    </Inline>
  ),
};

export const DugmeGrubu: Story = {
  name: "Düğme grubu (justify=end)",
  render: () => (
    <Inline justify="end" className="max-w-md">
      <Button variant="ghost">Vazgeç</Button>
      <Button variant="outline">Taslak kaydet</Button>
      <Button>Yayınla</Button>
    </Inline>
  ),
};

/** Anlamsal liste: `as="ul"`, satır arası boşluk ayrı (`rowGap`). */
export const AnlamsalListe: Story = {
  name: "as=ul + rowGap",
  render: () => (
    <Inline as="ul" gap="lg" rowGap="xs" className="max-w-sm text-sm text-muted-foreground">
      {["Hakkımızda", "Kariyer", "Basın", "Destek", "Gizlilik", "Koşullar"].map((l) => (
        <li key={l}>{l}</li>
      ))}
    </Inline>
  ),
};
