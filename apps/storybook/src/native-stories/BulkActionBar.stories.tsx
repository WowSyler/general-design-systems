import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkActionBar, Checkbox, Text, VStack, useNativeTheme } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/BulkActionBar", component: BulkActionBar, ...nativeMeta, args: { count: 2 } } satisfies Meta<typeof BulkActionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

function Glif({ children, color }: { children: string; color?: string }) {
  const { theme } = useNativeTheme();
  return <Text style={{ color: color ?? theme.colors.foreground, fontSize: 18, lineHeight: 20 }}>{children}</Text>;
}

/** Fisly — fiş listesinde çoklu seçim; seçim yapınca çubuk alttan kayarak gelir. */
export const SecimAkisi: Story = {
  render: () => {
    const { theme } = useNativeTheme();
    const items = ["Migros", "Shell", "Netflix", "A101"];
    const [selected, setSelected] = React.useState<string[]>(["Migros", "Shell"]);
    const toggle = (t: string) => setSelected((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));
    return (
      <VStack style={{ position: "relative", height: 340, padding: theme.space.lg, borderRadius: theme.radius.lg, borderWidth: 1, borderColor: theme.colors.border, overflow: "hidden" }}>
        {items.map((t) => (
          <Checkbox key={t} label={t} value={selected.includes(t)} onValueChange={() => toggle(t)} />
        ))}
        <BulkActionBar
          count={selected.length}
          onClearSelection={() => setSelected([])}
          actions={[
            { id: "export", label: "Dışa aktar", icon: <Glif>⇩</Glif>, onPress: () => undefined },
            { id: "delete", label: "Sil", tone: "destructive", icon: <Glif color={theme.colors.destructive}>⌫</Glif>, onPress: () => setSelected([]) },
          ]}
        />
      </VStack>
    );
  },
};

/** 3'ten fazla eylem: ilk ikisi satırda, kalanı "Diğer işlemler" → ActionSheet. */
export const TasmaMenusu: Story = {
  render: () => {
    const { theme } = useNativeTheme();
    return (
      <BulkActionBar
        position="static"
        tone="primary"
        count={12}
        onClearSelection={() => undefined}
        actions={[
          { id: "archive", label: "Arşivle", icon: <Glif>▤</Glif>, onPress: () => undefined },
          { id: "share", label: "Paylaş", icon: <Glif>↗</Glif>, onPress: () => undefined },
          { id: "move", label: "Kategoriye taşı", onPress: () => undefined },
          { id: "delete", label: "Sil", tone: "destructive", icon: <Glif color={theme.colors.destructive}>⌫</Glif>, onPress: () => undefined },
        ]}
      />
    );
  },
};

/** Metin eylemleri (ikonsuz) dar ekranda da etiketle gösterilir. */
export const MetinEylemleri: Story = {
  render: () => (
    <BulkActionBar
      position="static"
      count={1}
      onClearSelection={() => undefined}
      actions={[{ id: "done", label: "Tamamla", onPress: () => undefined }]}
    />
  ),
};
