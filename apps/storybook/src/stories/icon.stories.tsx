import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, Search } from "lucide-react";

import { Icon, IconProvider, defaultIcons, type IconName } from "@wowsyler/ds-ui";

const meta: Meta<typeof Icon> = {
  title: "Primitives/Icon",
  component: Icon,
};

export default meta;
type Story = StoryObj<typeof Icon>;

/** Token boyut ölçeği: xs 12 · sm 16 · md 20 · lg 24 · xl 32. */
export const Boyutlar: Story = {
  render: () => (
    <div className="flex items-end gap-4 text-foreground">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
        <div key={size} className="flex flex-col items-center gap-1.5">
          <Icon as={Search} size={size} />
          <span className="text-xs text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  ),
};

/** Ton verilmezse currentColor; tonlar semantik token renklerini kullanır. */
export const Tonlar: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      {(["neutral", "primary", "success", "warning", "destructive", "info"] as const).map((tone) => (
        <Icon key={tone} as={Bell} size="lg" tone={tone} label={`${tone} bildirimi`} />
      ))}
    </div>
  ),
};

/** Kütüphanenin içeride kullandığı ad kayıt defteri (varsayılan: lucide). */
export const AdKayitDefteri: Story = {
  render: () => (
    <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
      {(Object.keys(defaultIcons) as IconName[]).map((name) => (
        <div key={name} className="flex flex-col items-center gap-1.5 rounded-md border p-2">
          <Icon name={name} size="md" />
          <span className="text-2xs text-muted-foreground">{name}</span>
        </div>
      ))}
    </div>
  ),
};

/** IconProvider ile ikon seti değiştirme: "close" adı özel bir SVG'ye bağlanır. */
export const OzelIkonSeti: Story = {
  render: () => (
    <IconProvider
      icons={{
        close: (props) => (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} {...props}>
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        ),
      }}
    >
      <div className="flex items-center gap-4">
        <Icon name="close" size="lg" label="Kapat (özel set)" />
        <Icon name="check" size="lg" label="Onay (varsayılan set)" />
      </div>
    </IconProvider>
  ),
};
