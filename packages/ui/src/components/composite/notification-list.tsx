"use client";

/**
 * NotificationItem / NotificationList — Bildirim listesi.
 * NotificationItem: ikon, baslik, aciklama ve zaman; okunmamis
 * durumda bg-primary/5 zemin ve solda bg-primary nokta gosterir.
 * NotificationList: ogeleri divide-y ile ayrilmis kartta toplar.
 * `variant="panel"` + `tone`/`action`/`onActivate` ile NotificationCenterPanel
 * satirlari da bu bilesenle cizilir.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/** Ikon tonu (API sozlesmesi). */
export type NotificationTone =
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | "destructive"
  | "info";

export interface NotificationItemAction {
  label: string;
  onClick?: () => void;
}

export interface NotificationItemProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  time: React.ReactNode;
  unread?: boolean;
  /**
   * `list` (varsayilan): NotificationList icindeki tam genislik satir.
   * `panel`: NotificationCenterPanel'deki yuvarlak, hover'da yukselen satir.
   */
  variant?: "list" | "panel";
  /** Ikon dairesinin tonu. Varsayilan `neutral` (bg-muted). */
  tone?: NotificationTone;
  /** Aciklama altindaki kucuk satir aksiyonu. */
  action?: NotificationItemAction;
  /**
   * Verilirse satir tiklanabilir olur: satiri kaplayan ayri bir buton
   * (stretched button) eklenir; aksiyon butonu onun ustunde kalir.
   */
  onActivate?: () => void;
}

const toneClasses: Record<NotificationTone, string> = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  destructive: "bg-destructive/15 text-destructive",
  info: "bg-info/15 text-info",
};

const NotificationItem = React.forwardRef<HTMLDivElement, NotificationItemProps>(
  (
    {
      icon,
      title,
      description,
      time,
      unread = false,
      variant = "list",
      tone = "neutral",
      action,
      onActivate,
      className,
      ...props
    },
    ref
  ) => {
    const titleId = React.useId();
    const isPanel = variant === "panel";
    const clickable = Boolean(onActivate);

    return (
      <div
        ref={ref}
        className={cn(
          isPanel
            ? "group/row relative flex items-start gap-3 rounded-lg px-3 py-2.5 transition-all duration-200"
            : "relative flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/50",
          unread && "bg-primary/5",
          clickable &&
            (isPanel
              ? "cursor-pointer hover:-translate-y-0.5 hover:bg-muted/60 hover:shadow-sm active:scale-[0.99] has-[>button:focus-visible]:ring-2 has-[>button:focus-visible]:ring-ring has-[>button:focus-visible]:ring-offset-2 ring-offset-background"
              : "cursor-pointer has-[>button:focus-visible]:ring-2 has-[>button:focus-visible]:ring-inset has-[>button:focus-visible]:ring-ring"),
          className
        )}
        {...props}
      >
        {clickable ? (
          <button
            type="button"
            aria-labelledby={titleId}
            onClick={onActivate}
            className={cn(
              "absolute inset-0 focus-visible:outline-none",
              isPanel && "rounded-lg"
            )}
          />
        ) : null}
        {unread ? (
          <span
            className={cn(
              "absolute top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-primary",
              isPanel ? "start-1 shadow-glow" : "start-1.5"
            )}
            aria-hidden="true"
          />
        ) : null}
        {icon ? (
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full",
              isPanel && "[&_svg]:size-4",
              toneClasses[tone]
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <div
              id={titleId}
              className={cn(
                "truncate text-sm text-foreground",
                unread ? "font-semibold" : "font-medium"
              )}
            >
              {title}
            </div>
            <div
              className={cn(
                "shrink-0 text-xs text-muted-foreground",
                isPanel && "tabular-nums"
              )}
            >
              {time}
            </div>
          </div>
          {description ? (
            <div className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
              {description}
            </div>
          ) : null}
          {action ? (
            <div className="relative z-10 mt-2">
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={(event) => {
                  event.stopPropagation();
                  action.onClick?.();
                }}
              >
                {action.label}
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    );
  }
);
NotificationItem.displayName = "NotificationItem";

export type NotificationListProps = React.HTMLAttributes<HTMLDivElement>;

const NotificationList = React.forwardRef<HTMLDivElement, NotificationListProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("divide-y overflow-hidden rounded-xl border bg-card", className)}
      {...props}
    />
  )
);
NotificationList.displayName = "NotificationList";

export { NotificationItem, NotificationList };
