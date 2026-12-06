import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Card,
  HStack,
  NativeThemeProvider,
  Tag,
  Text,
  VStack,
  createThemeBridge,
  type NativeThemeOverrides,
} from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

/** Uygulamanın kendi tema nesnesi (ör. NovaDermIQ / Fisly) — DS'ten bağımsız biçim. */
const appTheme = {
  light: { colors: { brand: "#0E7490", background: "#F7FBFC", text: "#0B2530" }, radius: 14, spacing: { page: 20 } },
  dark: { colors: { brand: "#67E8F9", background: "#061A21", text: "#E6F6FA" }, radius: 14, spacing: { page: 20 } },
};

type AppTheme = (typeof appTheme)["light"];

const mapping = {
  colors: { primary: "colors.brand", background: "colors.background", foreground: "colors.text", ring: "colors.brand" },
  space: { lg: (t: AppTheme) => t.spacing.page },
  radiusBase: "radius",
};

const overrides: NativeThemeOverrides = {
  light: createThemeBridge(appTheme.light, mapping),
  dark: createThemeBridge(appTheme.dark, mapping),
};

function Sample({ title }: { title: string }) {
  return (
    <Card>
      <VStack gap="sm">
        <Text variant="h3">{title}</Text>
        <HStack gap="sm" wrap>
          <Button title="Birincil" />
          <Button title="İkincil" variant="secondary" />
          <Tag label="Etiket" tone="primary" />
        </HStack>
      </VStack>
    </Card>
  );
}

const meta = { title: "Native/ThemeBridge", component: Sample, ...nativeMeta, args: { title: "DS teması" } } satisfies Meta<typeof Sample>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Solda DS teması, sağda aynı bileşenler uygulama temasıyla köprülenmiş. */
export const Karsilastirma: Story = {
  render: () => (
    <VStack gap="lg">
      <Sample title="DS teması" />
      <NativeThemeProvider theme="glowscan" mode="light" overrides={overrides}>
        <Sample title="Köprülenmiş uygulama teması" />
      </NativeThemeProvider>
      <NativeThemeProvider theme="glowscan" mode="dark" overrides={overrides}>
        <Sample title="Köprülenmiş (koyu)" />
      </NativeThemeProvider>
    </VStack>
  ),
};
