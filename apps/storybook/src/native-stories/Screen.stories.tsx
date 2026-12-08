import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Card, Header, Screen, StatCard, Stack, Text } from "@wowsyler/ds-ui-native";
import type { ScreenProps } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

/** ScrollView örneğinin tipi (story `react-native` tiplerini doğrudan import etmez). */
type ScrollHandle = NonNullable<ScreenProps["scrollRef"]> extends React.Ref<infer T> ? T : never;

const meta = { title: "Native/Screen", component: Screen, ...nativeMeta } satisfies Meta<typeof Screen>;
export default meta;

/** Tablette içerik 720pt ile sınırlanıp ortalanır. */
export const Ekran: StoryObj<typeof meta> = {
  render: () => (
    <Stack gap="none" style={{ height: 640 }}>
      <Header title="Özet" subtitle="Eylül 2026" />
      <Screen scroll edges={[]}>
        <StatCard label="Net" value="₺14.360" delta={{ value: "+%8", trend: "up" }} />
        <Card>
          <Text variant="h3">Screen</Text>
          <Text color="muted">Güvenli alan + kaydırma + tablette ortalanmış içerik genişliği.</Text>
        </Card>
      </Screen>
    </Stack>
  ),
};

/**
 * 0.7 — `scrollRef` ile ScrollView'a erişim ("Başa dön"), `scrollViewProps.style` ve başlık altında
 * `edges={["bottom"]}` (üst güvenli alan başlıkta).
 */
export const ScrollRef: StoryObj<typeof meta> = {
  render: () => <ScrollRefOrnek />,
};

function ScrollRefOrnek() {
  const scrollRef = React.useRef<ScrollHandle>(null);
  return (
    <Stack gap="none" style={{ height: 520 }}>
      <Header title="Gardırop" />
      <Screen scroll edges={["bottom"]} scrollRef={scrollRef}>
        {Array.from({ length: 8 }, (_, i) => (
          <Card key={i}>
            <Text variant="h3">{`Parça ${i + 1}`}</Text>
            <Text color="muted">Kaydırılabilir içerik.</Text>
          </Card>
        ))}
        <Button title="Başa dön" variant="outline" onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} />
      </Screen>
    </Stack>
  );
}
