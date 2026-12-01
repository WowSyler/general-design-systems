import type { Meta, StoryObj } from "@storybook/react-vite";

import { TextWorkspace, type TextWorkspaceLabels } from "@wowsyler/ds-ui";

const labels: TextWorkspaceLabels = {
  paste: "Paste",
  upload: "Upload",
  copy: "Copy",
  copied: "Copied",
  clear: "Clear",
  download: "Download",
  characters: (n) => `${n.toLocaleString("en")} characters`,
  words: (n) => `${n.toLocaleString("en")} words`,
  lines: (n) => `${n.toLocaleString("en")} lines`,
};

const sample = "banana\napple\ncherry\napple";

/** Storybook'un hazır listesinde 375 px yok; story düzeyinde eklenir. */
const mobile375 = {
  viewport: {
    options: { mobile375: { name: "Mobil 375", styles: { width: "375px", height: "812px" } } },
  },
};

const meta: Meta<typeof TextWorkspace> = {
  title: "Composites/TextWorkspace",
  component: TextWorkspace,
  parameters: { layout: "padded" },
  globals: { theme: "textmanipulator", mode: "light" },
  args: { labels },
};

export default meta;
type Story = StoryObj<typeof TextWorkspace>;

/** Düzenlenebilir girdi: kontrolsüz textarea, Yapıştır / Yükle / Temizle. */
export const Editable: Story = {
  args: { label: "Input", textareaId: "tw-input", defaultValue: sample },
};

/** Salt okunur çıktı: Kopyala / İndir ve sağda süre rozeti. */
export const ReadOnlyOutput: Story = {
  args: {
    label: "Output",
    textareaId: "tw-output",
    readOnly: true,
    value: "apple\nbanana\ncherry",
    downloadFileName: "sorted-lines.txt",
    footerEnd: <span className="text-success">✓ 0.4 ms</span>,
  },
};

/** Geçersiz girdi: aria-invalid + yıkıcı kenarlık. */
export const Invalid: Story = {
  args: { label: "Input", textareaId: "tw-invalid", defaultValue: "%E0%A4%A", invalid: true },
};

export const Dark: Story = {
  args: { label: "Input", textareaId: "tw-dark", defaultValue: sample },
  globals: { theme: "textmanipulator", mode: "dark" },
};

/** 375 px: eylem çubuğu sarar, dokunmatik hedefler büyür. */
export const Mobile375: Story = {
  args: { label: "Input", textareaId: "tw-mobile", defaultValue: sample, rows: 6 },
  parameters: mobile375,
  globals: { theme: "textmanipulator", mode: "light", viewport: { value: "mobile375", isRotated: false } },
};
