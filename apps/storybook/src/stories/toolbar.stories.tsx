import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Link2, Redo2, Underline, Undo2 } from "lucide-react";

import {
  Toolbar,
  ToolbarButton,
  ToolbarLink,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@wowsyler/ds-ui";

/**
 * Toolbar — WAI-ARIA toolbar: tek Tab durağı, ok tuşları odağı taşır
 * (RTL'de ters), Home/End uçlara. Toggle grupları çoklu ya da tekli seçim.
 */
const meta: Meta<typeof Toolbar> = {
  title: "Primitives/Toolbar",
  component: Toolbar,
};

export default meta;
type Story = StoryObj<typeof Toolbar>;

function Editor(props: { orientation?: "horizontal" | "vertical"; dir?: "ltr" | "rtl" }) {
  return (
    <Toolbar aria-label="Metin biçimlendirme" orientation={props.orientation} dir={props.dir}>
      <ToolbarButton size="icon" aria-label="Geri al">
        <Undo2 aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton size="icon" aria-label="Yinele">
        <Redo2 aria-hidden="true" />
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarToggleGroup type="multiple" aria-label="Yazı stili" defaultValue={["bold"]}>
        <ToolbarToggleItem value="bold" aria-label="Kalın">
          <Bold aria-hidden="true" />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="italic" aria-label="İtalik">
          <Italic aria-hidden="true" />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="underline" aria-label="Altı çizili">
          <Underline aria-hidden="true" />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup type="single" aria-label="Hizalama" defaultValue="left">
        <ToolbarToggleItem value="left" aria-label="Sola hizala">
          <AlignLeft aria-hidden="true" />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="center" aria-label="Ortala">
          <AlignCenter aria-hidden="true" />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="right" aria-label="Sağa hizala">
          <AlignRight aria-hidden="true" />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
    </Toolbar>
  );
}

/** Randevu — not düzenleyici araç çubuğu. */
export const MetinBicimlendirme: Story = { render: () => <Editor /> };

/** Dikey yönelim (↑/↓ ile gezinme). */
export const Dikey: Story = { render: () => <Editor orientation="vertical" /> };

/** RTL — ←/→ yer değiştirir. */
export const RTL: Story = {
  render: () => (
    <div dir="rtl">
      <Editor dir="rtl" />
    </div>
  ),
};

/** Metin düğmeleri + bağlantı. */
export const Eylemler: Story = {
  render: () => (
    <Toolbar aria-label="Liste eylemleri">
      <ToolbarButton variant="outline">Dışa aktar</ToolbarButton>
      <ToolbarButton variant="outline">Arşivle</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarLink href="#yardim">
        <Link2 aria-hidden="true" /> Yardım
      </ToolbarLink>
    </Toolbar>
  ),
};
