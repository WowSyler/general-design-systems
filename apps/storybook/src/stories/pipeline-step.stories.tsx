import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { ArrowDownAZ, CaseUpper, Eraser, ListOrdered, MoreHorizontal, Regex } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DsLocaleProvider,
  Icon,
  Input,
  Label,
  PipelineStep,
  SortableList,
  type PipelineStepStatus,
} from "@wowsyler/ds-ui";

/** Metinler sözlükten gelir (`DsLocaleProvider`); `labels` yalnızca ezmek istenen anahtarları alır. */
const settingsLabels = { expand: "Show settings", collapse: "Hide settings" };

const mobile375 = {
  viewport: {
    options: { mobile375: { name: "Mobil 375", styles: { width: "375px", height: "812px" } } },
  },
};

interface Step {
  id: string;
  name: string;
  icon: React.ReactNode;
  status: PipelineStepStatus;
  summary?: string;
  message?: string;
}

const steps: Step[] = [
  { id: "trim", name: "Trim lines", icon: <Eraser />, status: "ok", summary: "1,204 → 1,180 characters" },
  { id: "sort", name: "Sort lines", icon: <ArrowDownAZ />, status: "pending" },
  {
    id: "count",
    name: "Count words",
    icon: <ListOrdered />,
    status: "warning",
    summary: "= 212",
    message: "The next step expects text, but this step outputs a number.",
  },
  {
    id: "regex",
    name: "Regex replace",
    icon: <Regex />,
    status: "error",
    message: "The regular expression is not valid.",
  },
  { id: "case", name: "Convert case", icon: <CaseUpper />, status: "disabled" },
];

function Settings({ id }: { id: string }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={`${id}-sep`}>Separator</Label>
      <Input id={`${id}-sep`} defaultValue="," />
    </div>
  );
}

function StepMenu({ name }: { name: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`${name} actions`}
          className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11"
        >
          <Icon as={MoreHorizontal} size="sm" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuItem>Duplicate</DropdownMenuItem>
        <DropdownMenuItem>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Builder'daki kullanım: SortableList (tutamaç, klavye, duyurular) + PipelineStep satırı;
 * aynı anda tek adım açık. Sıra `value`/`onValueChange` ile kimlik dizisidir.
 */
function Flow() {
  const [order, setOrder] = React.useState(() => steps.map((step) => step.id));
  const [open, setOpen] = React.useState<string | null>("trim");
  const [selected, setSelected] = React.useState<string>("trim");
  return (
    <DsLocaleProvider locale="en">
      <SortableList
        aria-label="Flow steps"
        className="max-w-xl"
        itemClassName="items-start border-0 bg-transparent p-0 shadow-none"
        items={steps.map((step) => ({ id: step.id, label: step.name }))}
        value={order}
        onValueChange={setOrder}
        renderItem={(item, { index, dragging }) => {
          const step = steps.find((s) => s.id === item.id)!;
          return (
            <PipelineStep
              index={index + 1}
              title={step.name}
              icon={step.icon}
              summary={step.summary}
              message={step.message}
              status={step.status}
              selected={selected === step.id}
              open={open === step.id}
              onOpenChange={(next) => {
                setSelected(step.id);
                setOpen(next ? step.id : null);
              }}
              labels={settingsLabels}
              className={dragging ? "shadow-lg" : undefined}
              menu={<StepMenu name={step.name} />}
            >
              <Settings id={step.id} />
            </PipelineStep>
          );
        }}
      />
    </DsLocaleProvider>
  );
}

const meta: Meta<typeof PipelineStep> = {
  title: "Composites/PipelineStep",
  component: PipelineStep,
  parameters: { layout: "padded" },
  globals: { theme: "textmanipulator", mode: "light" },
};

export default meta;
type Story = StoryObj<typeof PipelineStep>;

/** Kontrolsüz kullanım: başlığa tıklamak ayarları açar/kapar; durum metni sözlükten (en). */
export const Default: Story = {
  render: () => (
    <DsLocaleProvider locale="en">
      <div className="max-w-xl">
        <PipelineStep
          index={1}
          title="Trim lines"
          icon={<Eraser />}
          summary="1,204 → 1,180 characters"
          status="ok"
          labels={settingsLabels}
        >
          <Settings id="default" />
        </PipelineStep>
      </div>
    </DsLocaleProvider>
  ),
};

/** Beş durum: ok, pending, warning, error, disabled; durum metinleri sözlükten (`labels` yok). */
export const AllStatuses: Story = {
  render: () => (
    <DsLocaleProvider locale="en">
      <div className="flex max-w-xl flex-col gap-2">
        {steps.map((step, i) => (
          <PipelineStep
            key={step.id}
            index={i + 1}
            title={step.name}
            icon={step.icon}
            summary={step.summary}
            message={step.message}
            status={step.status}
            selected={i === 0}
          />
        ))}
      </div>
    </DsLocaleProvider>
  ),
};

/** SortableList içinde: tutamaç SortableList'ten, menü PipelineStep yuvasından. */
export const InSortableList: Story = {
  render: () => <Flow />,
};

export const Dark: Story = {
  ...InSortableList,
  globals: { theme: "textmanipulator", mode: "dark" },
};

export const Mobile375: Story = {
  ...InSortableList,
  parameters: mobile375,
  globals: { theme: "textmanipulator", mode: "light", viewport: { value: "mobile375", isRotated: false } },
};
