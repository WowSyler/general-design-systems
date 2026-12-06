import type { Meta, StoryObj } from "@storybook/react-vite";

import { MegaMenu, type MegaMenuSection } from "@wowsyler/ds-ui";

const groups: Array<[string, string, string[]]> = [
  ["case", "Case", ["Uppercase", "Lowercase", "Title Case", "Sentence case", "camelCase", "snake_case"]],
  ["count", "Counting", ["Word counter", "Character counter", "Line counter", "Reading time"]],
  ["clean", "Cleaning", ["Remove duplicates", "Remove extra spaces", "Remove line breaks", "Trim lines"]],
  ["find", "Find and replace", ["Find and replace", "Regex tester", "Replace in lines"]],
  ["sort", "Sorting", ["Sort lines", "Reverse lines", "Shuffle lines", "Sort words"]],
  ["encode", "Encoding", ["Base64", "URL encode", "HTML entities", "Binary to text"]],
  ["json", "JSON", ["JSON formatter", "JSON minifier", "JSON to CSV"]],
  ["gen", "Generators", ["Lorem ipsum", "Random text", "Password generator"]],
  ["diff", "Compare", ["Text diff", "Similarity checker"]],
  ["fun", "Fun text", ["Reverse text", "Upside down text", "Morse code"]],
];

const sections: MegaMenuSection[] = groups.map(([id, title, labels]) => ({
  id,
  title,
  href: `/tools/${id}`,
  items: labels.map((label) => ({
    id: label.toLowerCase().replace(/\W+/g, "-"),
    label,
    href: `/tools/${id}/${label.toLowerCase().replace(/\W+/g, "-")}`,
  })),
}));

const meta: Meta<typeof MegaMenu> = {
  title: "Composites/MegaMenu",
  component: MegaMenu,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof MegaMenu>;

/** 10 bölüm, 3 sütun. */
export const ThreeColumns: Story = {
  args: {
    label: "Tools",
    sections,
    columns: 3,
    footer: <a href="/tools" className="font-medium text-primary hover:underline">All tools →</a>,
  },
};

export const TwoColumns: Story = {
  args: { label: "Tools", sections: sections.slice(0, 4), columns: 2 },
};

export const FourColumns: Story = {
  args: { label: "Tools", sections, columns: 4 },
};

/** Footer render fonksiyonu: `link()` renderLink ile baglanti uretir, ok tuslarina katilir ve tiklaninca menuyu kapatir. */
export const FooterRenderFunction: Story = {
  args: {
    label: "Tools",
    sections: sections.slice(0, 6),
    columns: 3,
    footer: ({ link }) =>
      link({ href: "/tools", className: "font-medium text-primary hover:underline", children: "All tools →" }),
  },
};
