import type { Meta, StoryObj } from "@storybook/react-vite";
import { Menu } from "lucide-react";

import {
  Button,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  navigationMenuTriggerStyle,
} from "@wowsyler/ds-ui";

/**
 * NavigationMenu — pazarlama / site başlığı gezinmesi. Paneller ortak viewport'ta
 * açılır; ok göstergesi etkin tetikleyiciyi işaretler. Mobilde yatay menü yerine
 * Sheet tabanlı hamburger menü kullanın ("Mobil yedek").
 */
const meta: Meta<typeof NavigationMenu> = {
  title: "Primitives/NavigationMenu",
  component: NavigationMenu,
};

export default meta;
type Story = StoryObj<typeof NavigationMenu>;

const urunler = [
  { title: "Deploy önizleme", href: "#onizleme", description: "Her PR için canlı önizleme ortamı." },
  { title: "Görsel fark", href: "#fark", description: "Ekran görüntüsü karşılaştırmasıyla regresyon yakalayın." },
  { title: "Tarayıcı matrisi", href: "#matris", description: "Chrome, Safari ve Firefox'ta paralel test." },
  { title: "Uyarılar", href: "#uyarilar", description: "Slack ve e-posta bildirimleri." },
];

function PanelLink({ title, href, description }: (typeof urunler)[number]) {
  return (
    <li>
      <NavigationMenuLink
        href={href}
        className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="text-sm font-medium leading-none">{title}</div>
        <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">{description}</p>
      </NavigationMenuLink>
    </li>
  );
}

function SiteNav() {
  return (
    <NavigationMenu aria-label="Ana gezinme">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Ürünler</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-2 p-3 md:w-[32rem] md:grid-cols-2">
              {urunler.map((u) => (
                <PanelLink key={u.href} {...u} />
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Kaynaklar</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-2 p-3">
              <PanelLink title="Dokümantasyon" href="#docs" description="Kurulum ve API başvurusu." />
              <PanelLink title="Blog" href="#blog" description="Sürüm notları ve vaka çalışmaları." />
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#fiyat" className={navigationMenuTriggerStyle()}>
            Fiyatlandırma
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuIndicator />
      </NavigationMenuList>
    </NavigationMenu>
  );
}

/** DeployLens — pazarlama sitesi başlığı. */
export const SiteBasligi: Story = {
  render: () => (
    <div className="flex min-h-80 items-start justify-center">
      <SiteNav />
    </div>
  ),
};

/**
 * Yalnız bağlantılar (panelsiz) — `viewport={false}`. Not: panel açıkken Radix,
 * odağı panele yönlendiren `aria-hidden` bir odak vekili ekler (tasarım gereği).
 */
export const YalnizBaglantilar: Story = {
  render: () => (
    <NavigationMenu aria-label="Alt gezinme" viewport={false}>
      <NavigationMenuList>
        {["Genel bakış", "Deploy'lar", "Ayarlar"].map((label, i) => (
          <NavigationMenuItem key={label}>
            <NavigationMenuLink href={`#${i}`} active={i === 0} className={navigationMenuTriggerStyle()}>
              {label}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  ),
};

/** Mobil yedek — `md` altında yatay menü gizlenir, Sheet içinde dikey liste gösterilir. */
export const MobilYedek: Story = {
  render: () => (
    <header className="flex items-center justify-between gap-4 border-b p-3">
      <span className="font-semibold">DeployLens</span>
      <div className="hidden md:block">
        <SiteNav />
      </div>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menüyü aç">
            <Menu aria-hidden="true" />
          </Button>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Menü</SheetTitle>
            <SheetDescription>Site bölümleri</SheetDescription>
          </SheetHeader>
          <nav aria-label="Mobil gezinme" className="mt-4 flex flex-col gap-1">
            {[...urunler, { title: "Fiyatlandırma", href: "#fiyat", description: "" }].map((u) => (
              <a key={u.href} href={u.href} className="rounded-md px-3 py-2 text-sm hover:bg-accent">
                {u.title}
              </a>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  ),
};
