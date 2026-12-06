import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  DsLocaleProvider,
  WeeklyHoursEditor,
  type WeeklyHours,
  type WeeklyHoursIssue,
} from "@wowsyler/ds-ui";

const meta: Meta<typeof WeeklyHoursEditor> = {
  title: "Composites/WeeklyHoursEditor",
  component: WeeklyHoursEditor,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof WeeklyHoursEditor>;

const salon: WeeklyHours = {
  mon: { open: true, ranges: [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "19:00" }] },
  tue: { open: true, ranges: [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "19:00" }] },
  wed: { open: true, ranges: [{ start: "09:00", end: "19:00" }] },
  thu: { open: true, ranges: [{ start: "09:00", end: "19:00" }] },
  fri: { open: true, ranges: [{ start: "09:00", end: "20:00" }] },
  sat: { open: true, ranges: [{ start: "10:00", end: "17:00" }] },
  sun: { open: false, ranges: [] },
};

function SalonOrnegi({ initial }: { initial: WeeklyHours }) {
  const [value, setValue] = React.useState(initial);
  const [issues, setIssues] = React.useState<WeeklyHoursIssue[]>([]);
  return (
    <div className="max-w-2xl space-y-3">
      <WeeklyHoursEditor value={value} onValueChange={setValue} onValidationChange={setIssues} />
      <p className="text-xs text-muted-foreground">
        {issues.length === 0 ? "Kaydetmeye hazır." : `${issues.length} hata var — kaydetmeden önce düzeltin.`}
      </p>
      <pre className="max-h-48 overflow-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(value, null, 2)}</pre>
    </div>
  );
}

/** Greetside salon saatleri: öğle arası, cumartesi kısa gün, pazar kapalı. */
export const SalonSaatleri: Story = {
  render: () => <SalonOrnegi initial={salon} />,
};

/** Doğrulama: çakışan aralık ve bitişi başlangıçtan önce olan aralık. */
export const DogrulamaHatalari: Story = {
  render: () => (
    <SalonOrnegi
      initial={{
        ...salon,
        mon: { open: true, ranges: [{ start: "09:00", end: "13:00" }, { start: "12:00", end: "18:00" }] },
        tue: { open: true, ranges: [{ start: "18:00", end: "09:00" }] },
      }}
    />
  ),
};

/** İngilizce sözlük + pazar başlangıçlı hafta. */
export const Ingilizce: Story = {
  render: () => (
    <DsLocaleProvider locale="en">
      <div className="max-w-2xl">
        <WeeklyHoursEditor defaultValue={salon} weekStartsOn={0} />
      </div>
    </DsLocaleProvider>
  ),
};
