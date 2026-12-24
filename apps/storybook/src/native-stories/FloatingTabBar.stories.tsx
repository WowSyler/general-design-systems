import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Avatar,
  Card,
  Fab,
  FloatingTabBar,
  HStack,
  NativeThemeProvider,
  Screen,
  TabBarScrollProvider,
  Text,
  VStack,
  useNativeTheme,
  type FloatingTabBarItem,
  type TextDirection,
} from "@wowsyler/ds-ui-native";
import { Bell, House, MessageCircle, Search, Shirt, type LucideIcon } from "lucide-react";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/FloatingTabBar",
  component: FloatingTabBar,
  ...nativeMeta,
  args: { items: [], value: "home", onValueChange: () => undefined },
} satisfies Meta<typeof FloatingTabBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Etkin sekme dolu ikon alır; renk ve boyut menüden gelir. */
const icon = (Icon: LucideIcon): FloatingTabBarItem["icon"] =>
  function TabIcon({ active, color, size }) {
    return <Icon aria-hidden color={color} fill={active ? color : "none"} size={size} strokeWidth={active ? 2.25 : 2} />;
  };

const TABS: FloatingTabBarItem[] = [
  { value: "home", label: "Home", icon: icon(House) },
  { value: "search", label: "Search", icon: icon(Search) },
  { value: "wardrobe", label: "Wardrobe", icon: icon(Shirt) },
  { value: "alerts", label: "Notifications", icon: icon(Bell) },
  { value: "messages", label: "Messages", icon: icon(MessageCircle) },
];
const BADGED = TABS.map((tab) =>
  tab.value === "home" ? { ...tab, badge: true } : tab.value === "alerts" ? { ...tab, badge: 3 } : tab.value === "messages" ? { ...tab, badge: 120 } : tab,
);

/** Yazı yönünü react-native-web kabına da bildirir (gerçek uygulamada I18nManager yapar). */
function dirProps(direction: TextDirection): object {
  return { dir: direction };
}

/** Telefon çerçevesi: menü ve Fab, ekranı kaplayan kabın içine yerleşir. */
function Phone({ children, height = 640 }: { children: React.ReactNode; height?: number }) {
  const { theme, direction } = useNativeTheme();
  return (
    <VStack
      gap="none"
      {...dirProps(direction)}
      style={{
        height,
        width: "100%",
        maxWidth: 390,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.radius.xl,
        backgroundColor: theme.colors.background,
      }}
    >
      {children}
    </VStack>
  );
}

/** Etkin temanın verilen kipi ve yönü. */
function Variant({ mode, direction, children }: { mode?: "light" | "dark"; direction?: TextDirection; children: React.ReactNode }) {
  const outer = useNativeTheme();
  return (
    <NativeThemeProvider theme={outer.definition} mode={mode ?? outer.theme.mode} direction={direction ?? outer.direction}>
      {children}
    </NativeThemeProvider>
  );
}

const PEOPLE = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Katherine Johnson", "Edsger Dijkstra", "Barbara Liskov"];

function Feed({ rows = 18 }: { rows?: number }) {
  const { theme } = useNativeTheme();
  const swatches = [theme.colors.primary, theme.colors.warning, theme.colors.foreground, theme.colors.success];
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <Card key={i}>
          <HStack gap="md" align="center">
            <Avatar name={PEOPLE[i % PEOPLE.length]!} size="sm" />
            <VStack gap="none" style={{ flexShrink: 1 }}>
              <Text variant="bodyMedium">{PEOPLE[i % PEOPLE.length]}</Text>
              <Text variant="caption" color="muted">{`Post ${i + 1} of ${rows}`}</Text>
            </VStack>
          </HStack>
          {i % 3 === 1 ? (
            <VStack style={{ height: 96, marginTop: theme.space.md, borderRadius: theme.radius.md, backgroundColor: swatches[i % swatches.length] }} />
          ) : null}
        </Card>
      ))}
    </>
  );
}

/** Gerçek kaydırma: Screen menüye kendiliğinden bağlanır; aşağı kaydırınca menü küçülür. */
function ScrollingApp({ items = BADGED, rows }: { items?: FloatingTabBarItem[]; rows?: number }) {
  const [value, setValue] = React.useState(items[0]!.value);
  return (
    <Phone>
      <TabBarScrollProvider>
        <Screen key={value} scroll edges={["top"]} scrollViewProps={{ showsVerticalScrollIndicator: false }}>
          <Text variant="h2">{items.find((item) => item.value === value)?.label}</Text>
          <Feed rows={rows} />
        </Screen>
        <Fab position="tab-bar" accessibilityLabel="New post" />
        <FloatingTabBar items={items} value={value} onValueChange={setValue} />
      </TabBarScrollProvider>
    </Phone>
  );
}

/** Aşağı kaydırın: menü etkin sekmenin düğmesine küçülür, Fab yanına iner. Yukarı kaydırınca açılır. */
export const Kaydirilan: Story = { render: () => <ScrollingApp /> };

/** Koyu tema, kaydırılabilir. */
export const Koyu: Story = {
  render: () => (
    <Variant mode="dark">
      <ScrollingApp />
    </Variant>
  ),
};

/** Sağdan sola: sekmeler ters dizilir, küçük düğme sağda, Fab solda. */
export const SagdanSola: Story = {
  render: () => (
    <Variant direction="rtl">
      <ScrollingApp />
    </Variant>
  ),
};

/** Ekrana sığan içerikte menü küçülmez. */
export const SiganIcerik: Story = { render: () => <ScrollingApp rows={2} /> };

/** Kaydırma olmadan sabit hâller: açık ve küçük, açık ve koyu temada. */
export const AcikVeKucuk: Story = {
  render: () => (
    <VStack gap="lg">
      {(["light", "dark"] as const).map((mode) => (
        <Variant key={mode} mode={mode}>
          {[false, true].map((collapsed) => (
            <Phone key={String(collapsed)} height={300}>
              <Screen edges={[]}>
                <Feed rows={4} />
              </Screen>
              <Fab position="tab-bar" tabBarCollapsed={collapsed} accessibilityLabel="New post" />
              <FloatingTabBar items={BADGED} value="home" onValueChange={() => undefined} collapsed={collapsed} />
            </Phone>
          ))}
        </Variant>
      ))}
    </VStack>
  ),
};

/** 3, 4 ve 5 sekme; dokunma hedefi 320px ekranda da en az 44pt. */
export const SekmeSayisi: Story = {
  render: () => (
    <VStack gap="lg">
      {[3, 4, 5].map((count) => (
        <TabCount key={count} count={count} />
      ))}
    </VStack>
  ),
};

function TabCount({ count }: { count: number }) {
  const [value, setValue] = React.useState("search");
  return (
    <Phone height={110}>
      <FloatingTabBar items={TABS.slice(0, count)} value={value} onValueChange={setValue} accessibilityLabel={`${count} tabs`} />
    </Phone>
  );
}
