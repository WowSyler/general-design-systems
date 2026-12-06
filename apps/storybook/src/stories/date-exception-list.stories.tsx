import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { DateExceptionList, type DateException } from "@wowsyler/ds-ui";

const meta: Meta<typeof DateExceptionList> = {
  title: "Composites/DateExceptionList",
  component: DateExceptionList,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof DateExceptionList>;

const tatiller: DateException[] = [
  { id: "yilbasi", start: new Date(2027, 0, 1), type: "closed", note: "Yılbaşı" },
  {
    id: "arife",
    start: new Date(2027, 2, 9),
    type: "special",
    ranges: [{ start: "10:00", end: "14:00" }],
    note: "Ramazan Bayramı arifesi",
  },
  { id: "ramazan", start: new Date(2027, 2, 10), end: new Date(2027, 2, 12), type: "closed", note: "Ramazan Bayramı" },
  { id: "bakim", start: new Date(2027, 1, 15), type: "special", ranges: [{ start: "13:00", end: "19:00" }], note: "Sabah tadilat" },
];

function Ornek({ initial }: { initial: DateException[] }) {
  const [value, setValue] = React.useState(initial);
  return (
    <div className="max-w-xl">
      <DateExceptionList value={value} onValueChange={setValue} />
    </div>
  );
}

/** Greetside işletme tatilleri ve özel çalışma saatleri. */
export const ResmiTatiller: Story = {
  render: () => <Ornek initial={tatiller} />,
};

export const Bos: Story = {
  render: () => <Ornek initial={[]} />,
};
