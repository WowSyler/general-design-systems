import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";

import {
  Button,
  KeyboardShortcutsHelp,
  ShortcutKeys,
  useHotkey,
  type KeyboardShortcutGroup,
} from "@wowsyler/ds-ui";

/**
 * KeyboardShortcutsHelp — `?` ile açılan kısayol yardımı (yazı alanlarında
 * tetiklenmez). `Mod` macOS'ta ⌘, diğerlerinde Ctrl gösterilir; arama Türkçe
 * İ/ı ve aksan duyarsızdır.
 */
const meta: Meta<typeof KeyboardShortcutsHelp> = {
  title: "Composites/KeyboardShortcutsHelp",
  component: KeyboardShortcutsHelp,
};

export default meta;
type Story = StoryObj<typeof KeyboardShortcutsHelp>;

const groups: KeyboardShortcutGroup[] = [
  {
    group: "Genel",
    items: [
      { keys: ["Mod", "K"], label: "Komut paletini aç" },
      { keys: ["?"], label: "Kısayolları göster" },
      { keys: ["Escape"], label: "Pencereyi kapat" },
    ],
  },
  {
    group: "Deploy",
    items: [
      { keys: ["G", "D"], label: "Deploy listesine git", description: "Sırayla basın" },
      { keys: ["Mod", "Shift", "R"], label: "Yeniden deploy et" },
      { keys: ["Mod", "Enter"], label: "Onayla ve yayınla" },
    ],
  },
  {
    group: "Gezinme",
    items: [
      { keys: ["ArrowUp"], label: "Önceki satır" },
      { keys: ["ArrowDown"], label: "Sonraki satır" },
      { keys: ["Alt", "ArrowLeft"], label: "İçe aktarılan kayda dön" },
    ],
  },
];

/** DeployLens — `?` ile açılır; düğmeyle de açılabilir. */
export const SoruIsaretiIleAcilir: Story = {
  render: () => {
    const [open, setOpen] = React.useState(false);
    return (
      <div className="space-y-3 text-sm">
        <p>
          Sayfada <ShortcutKeys keys={["?"]} /> tuşuna basın.
        </p>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Kısayolları göster
        </Button>
        <KeyboardShortcutsHelp groups={groups} open={open} onOpenChange={setOpen} />
      </div>
    );
  },
};

/** Açık durum (Windows/Linux gösterimi). */
export const AcikWindows: Story = {
  args: { groups, defaultOpen: true, platform: "other" },
};

/** Açık durum (macOS gösterimi). */
export const AcikMac: Story = {
  args: { groups, defaultOpen: true, platform: "mac" },
};

/** `useHotkey` — kendi kısayolunuzu bağlayın (Mod+K). */
export const UseHotkey: Story = {
  render: () => {
    const [count, setCount] = React.useState(0);
    useHotkey("Mod+K", () => setCount((c) => c + 1));
    return (
      <p className="text-sm" aria-live="polite">
        <ShortcutKeys keys={["Mod", "K"]} /> basıldı: {count}
      </p>
    );
  },
};
