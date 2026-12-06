import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Calendar, Card, Text, VStack, WeekCalendar, type DateRange } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const TODAY = new Date(2026, 8, 22);

const meta = { title: "Native/Calendar", component: Calendar, ...nativeMeta, args: {} } satisfies Meta<typeof Calendar>;
export default meta;
type Story = StoryObj<typeof meta>;

const fmt = (d: Date | null) => (d ? `${d.getDate()}.${d.getMonth() + 1}` : "—");

/** Aralık seçimi — Pazar günleri kapalı, bugünden önceki günler devre dışı. */
export const Aralik: Story = {
  render: () => {
    const [range, setRange] = React.useState<DateRange>({ start: null, end: null });
    return (
      <VStack gap="sm">
        <Card style={{ paddingHorizontal: 8 }}>
          <Calendar mode="range" value={range} onValueChange={setRange} today={TODAY} minDate={TODAY} isDateDisabled={(d) => d.getDay() === 0} />
        </Card>
        <Text variant="caption">{`Seçim: ${fmt(range.start)} – ${fmt(range.end)}`}</Text>
      </VStack>
    );
  },
};

/** Kontrolsüz tek gün, İngilizce ve Pazar başlangıçlı hafta. */
export const IngilizceKontrolsuz: Story = {
  render: () => <Calendar defaultValue={TODAY} today={TODAY} locale="en" weekStartsOn={0} />,
};

/** Hafta şeridi — işaretli günlerde nokta; yatay kaydırarak hafta değişir. */
export const HaftaSeridi: Story = {
  render: () => {
    const [d, setD] = React.useState<Date | null>(TODAY);
    return (
      <VStack gap="sm">
        <WeekCalendar
          value={d}
          onValueChange={setD}
          today={TODAY}
          markedDates={[new Date(2026, 8, 23), new Date(2026, 8, 25), new Date(2026, 8, 30)]}
        />
        <Text variant="caption">{`Seçili gün: ${fmt(d)}`}</Text>
      </VStack>
    );
  },
};
