import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, HStack, ToastProvider, VStack, useDsMessages, useToast } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/ToastQueue",
  component: ToastProvider,
  ...nativeMeta,
  args: { max: 3, position: "bottom" },
} satisfies Meta<typeof ToastProvider>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const { toast, dismiss } = useToast();
  const m = useDsMessages();
  const shown = React.useRef(false);
  React.useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    toast({ title: "Fiş silindi", description: "Market · ₺342,50", duration: 0, action: { label: m.toast.undo, onPress: () => toast.success("Fiş geri alındı") } });
  }, [toast, m.toast.undo]);
  return (
    <VStack gap="sm">
      <HStack gap="sm" wrap>
        <Button title="Başarılı" size="sm" onPress={() => toast.success("Kaydedildi")} />
        <Button title="Hata" size="sm" variant="destructive" onPress={() => toast.error({ title: "Ödeme başarısız", description: "Kartınız reddedildi." })} />
        <Button title="Uyarı" size="sm" variant="outline" onPress={() => toast.warning("Bağlantı zayıf")} />
        <Button title="Hepsini kapat" size="sm" variant="ghost" onPress={() => dismiss()} />
      </HStack>
    </VStack>
  );
}

/** Kuyruk: en fazla 3 görünür, fazlası sırada; kaydırarak kapatılır; "Geri al" deseni. */
export const Kuyruk: Story = {
  render: (args) => (
    <VStack gap="none" style={{ height: 420 }}>
      <ToastProvider {...args}>
        <Demo />
      </ToastProvider>
    </VStack>
  ),
};

export const Ustte: Story = {
  args: { position: "top", max: 2 },
  render: (args) => (
    <VStack gap="none" style={{ height: 320, justifyContent: "flex-end" }}>
      <ToastProvider {...args}>
        <Demo />
      </ToastProvider>
    </VStack>
  ),
};
