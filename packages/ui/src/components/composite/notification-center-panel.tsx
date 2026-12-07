"use client";

/**
 * NotificationCenterPanel — Tam bildirim merkezi paneli.
 * Ust barda baslik + okunmamis rozeti ve "Tumunu okundu isaretle" aksiyonu;
 * altinda Tumu/Okunmamis sekmeleri ve Bugun/Bu hafta/Daha eski zaman gruplari.
 * Her oge: tonlu ikon, baslik, aciklama, goreli zaman, okunmadi noktasi ve
 * opsiyonel satir aksiyonu icerir. Icerik ScrollArea ile kaydirilir.
 * onMarkAllRead ve onItemClick geri cagirimlariyla dis duruma baglanir.
 */
import * as React from "react";
import { BellOff, CheckCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { notificationCenterPanelMessages } from "@/lib/dict/notificationCenterPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  NotificationItem,
  type NotificationItemAction,
  type NotificationTone,
} from "@/components/composite/notification-list";

/** Bir bildirimin dustugu zaman kovasi. */
export type NotificationCenterGroup = "today" | "week" | "older";

/** Ikonun tonu — anlamli renk vurgusu icin (NotificationItem ile ortak). */
export type NotificationCenterTone = NotificationTone;

export type NotificationCenterAction = NotificationItemAction;

export interface NotificationCenterPanelItem {
  /** Benzersiz anahtar. */
  id: string;
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Goreli zaman metni, orn. "5 dk", "2 sa". */
  time: React.ReactNode;
  unread?: boolean;
  /** Varsayilan "today". */
  group?: NotificationCenterGroup;
  tone?: NotificationCenterTone;
  action?: NotificationCenterAction;
}

export interface NotificationCenterPanelProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onClick" | "title"> {
  items: NotificationCenterPanelItem[];
  /** Ust bar basligi. Varsayilan "Bildirimler". */
  title?: React.ReactNode;
  /** Baslangicta secili sekme. Varsayilan "all". */
  defaultTab?: "all" | "unread";
  markAllLabel?: string;
  emptyMessage?: React.ReactNode;
  onMarkAllRead?: () => void;
  onItemClick?: (item: NotificationCenterPanelItem) => void;
}

const GROUP_ORDER: NotificationCenterGroup[] = ["today", "week", "older"];

/** Ogeleri zaman kovalarina gore siralar ve gruplar. */
function groupItems(
  items: NotificationCenterPanelItem[]
): Array<{ group: NotificationCenterGroup; items: NotificationCenterPanelItem[] }> {
  return GROUP_ORDER.map((group) => ({
    group,
    items: items.filter((item) => (item.group ?? "today") === group),
  })).filter((section) => section.items.length > 0);
}

interface NotificationSectionsProps {
  items: NotificationCenterPanelItem[];
  emptyMessage: React.ReactNode;
  onItemClick?: (item: NotificationCenterPanelItem) => void;
}

function NotificationSections({
  items,
  emptyMessage,
  onItemClick,
}: NotificationSectionsProps) {
  const m = useDsMessagesFor({ notificationCenterPanel: notificationCenterPanelMessages });
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <BellOff className="size-5" aria-hidden="true" />
        </span>
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  const sections = groupItems(items);

  return (
    <div className="flex flex-col gap-4 p-2">
      {sections.map((section) => (
        <section key={section.group} className="space-y-1">
          <h3 className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {m.notificationCenterPanel.groups[section.group]}
          </h3>
          {section.items.map((item) => (
            <NotificationItem
              key={item.id}
              variant="panel"
              icon={item.icon}
              tone={item.tone}
              title={item.title}
              description={item.description}
              time={item.time}
              unread={item.unread}
              action={item.action}
              onActivate={onItemClick ? () => onItemClick(item) : undefined}
            />
          ))}
        </section>
      ))}
    </div>
  );
}

const NotificationCenterPanel = React.forwardRef<
  HTMLDivElement,
  NotificationCenterPanelProps
>(
  (
    {
      items,
      title: titleProp,
      defaultTab = "all",
      markAllLabel: markAllLabelProp,
      emptyMessage: emptyMessageProp,
      onMarkAllRead,
      onItemClick,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ notificationCenterPanel: notificationCenterPanelMessages });
    const title = titleProp === undefined ? m.notificationCenterPanel.title : titleProp;
    const markAllLabel = markAllLabelProp ?? m.notificationCenterPanel.markAll;
    const emptyMessage = emptyMessageProp === undefined ? m.notificationCenterPanel.empty : emptyMessageProp;
    const [tab, setTab] = React.useState<"all" | "unread">(defaultTab);

    const unreadItems = React.useMemo(
      () => items.filter((item) => item.unread),
      [items]
    );
    const unreadCount = unreadItems.length;

    return (
      <div
        ref={ref}
        className={cn(
          "flex w-full max-w-sm flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-lg",
          className
        )}
        {...props}
      >
        <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            {unreadCount > 0 ? (
              <Badge
                variant="secondary"
                className="h-5 min-w-5 justify-center px-1.5 tabular-nums"
              >
                {unreadCount}
              </Badge>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
            disabled={unreadCount === 0}
            onClick={onMarkAllRead}
          >
            <CheckCheck className="size-3.5" aria-hidden="true" />
            {markAllLabel}
          </Button>
        </div>

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as "all" | "unread")}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="px-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="all">{m.notificationCenterPanel.all}</TabsTrigger>
              <TabsTrigger value="unread" className="gap-1.5">
                {m.notificationCenterPanel.unread}
                {unreadCount > 0 ? (
                  <span className="rounded-full bg-primary/15 px-1.5 text-2xs font-semibold tabular-nums text-primary">
                    {unreadCount}
                  </span>
                ) : null}
              </TabsTrigger>
            </TabsList>
          </div>

          <Separator className="mt-3" />

          <TabsContent
            value="all"
            className="mt-0 min-h-0 flex-1 focus-visible:ring-0"
          >
            <ScrollArea className="h-[360px]">
              <NotificationSections
                items={items}
                emptyMessage={emptyMessage}
                onItemClick={onItemClick}
              />
            </ScrollArea>
          </TabsContent>

          <TabsContent
            value="unread"
            className="mt-0 min-h-0 flex-1 focus-visible:ring-0"
          >
            <ScrollArea className="h-[360px]">
              <NotificationSections
                items={unreadItems}
                emptyMessage={m.notificationCenterPanel.unreadEmpty}
                onItemClick={onItemClick}
              />
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    );
  }
);
NotificationCenterPanel.displayName = "NotificationCenterPanel";

export { NotificationCenterPanel };
