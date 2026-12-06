import type { Meta, StoryObj } from "@storybook/react-vite";

import { NoticeStackProvider, useNotice } from "@wowsyler/ds-ui";

function NoticeCard({
  title,
  body,
  action,
  onDismiss,
}: {
  title: string;
  body: string;
  action: string;
  onDismiss: () => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 text-card-foreground shadow-lg">
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="mt-3 inline-flex h-9 touch-hitbox items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {action}
      </button>
    </div>
  );
}

function CookieAndAdblock() {
  useNotice({
    id: "cookie",
    priority: 10,
    render: ({ dismiss }) => (
      <NoticeCard
        title="Cookies"
        body="We use cookies to improve your experience."
        action="Accept"
        onDismiss={dismiss}
      />
    ),
  });
  useNotice({
    id: "adblock",
    priority: 5,
    render: ({ dismiss }) => (
      <NoticeCard
        title="Ad blocker detected"
        body="Please consider allowing ads to support this site."
        action="Got it"
        onDismiss={dismiss}
      />
    ),
  });
  return <p className="text-sm text-muted-foreground">Dismiss the cookie notice to see the ad blocker notice.</p>;
}

const meta: Meta<typeof NoticeStackProvider> = {
  title: "Composites/NoticeStack",
  component: NoticeStackProvider,
  parameters: { layout: "fullscreen" },
  argTypes: {
    position: { control: "select", options: ["bottom", "bottom-start", "bottom-end"] },
  },
};

export default meta;
type Story = StoryObj<typeof NoticeStackProvider>;

/** Cookie (priority 10) is shown first; adblock (priority 5) follows after dismiss. */
export const CookieThenAdblock: Story = {
  render: (args) => (
    <NoticeStackProvider {...args}>
      <div className="min-h-screen p-6">
        <CookieAndAdblock />
      </div>
    </NoticeStackProvider>
  ),
};

export const BottomEnd: Story = {
  ...CookieThenAdblock,
  args: { position: "bottom-end" },
};
