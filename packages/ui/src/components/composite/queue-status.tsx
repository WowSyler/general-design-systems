"use client";

/**
 * QueueStatus — çevrimdışı eşitleme kuyruğu: özet sayılar (bekliyor / eşitleniyor
 * / hatalı) + bekleyen öğe listesi. Hatalı öğelerde "Tekrar dene" (`onRetry(id)`),
 * tüm öğelerde "Kaldır" (`onDiscard(id)`); hata varsa "Tümünü tekrar dene"
 * (`onRetryAll`). Kuyruk boşsa başarı metni. Özet `role="status"` (kibar duyuru).
 * Aksiyon düğmeleri `aria-describedby` ile öğe etiketine bağlanır.
 */
import * as React from "react";
import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { queueStatusMessages } from "@/lib/dict/queueStatus";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { subtleToneClasses } from "@/lib/tone-classes";

export type QueueItemStatus = "pending" | "syncing" | "error";

export interface QueueItem {
  id: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  status: QueueItemStatus;
  /** Hata açıklaması (status="error"). */
  error?: React.ReactNode;
}

export interface QueueStatusProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  items: QueueItem[];
  /** Başlık; varsayılan sözlükten "Eşitleme kuyruğu". `null` gizler. */
  title?: React.ReactNode | null;
  onRetry?: (id: string) => void;
  onDiscard?: (id: string) => void;
  onRetryAll?: () => void;
  emptyLabel?: React.ReactNode;
}

export function queueCounts(items: QueueItem[]): Record<QueueItemStatus, number> {
  const counts: Record<QueueItemStatus, number> = { pending: 0, syncing: 0, error: 0 };
  for (const item of items) counts[item.status] += 1;
  return counts;
}

const itemIcon = { pending: Clock, syncing: Loader2, error: AlertCircle } as const;
const itemIconClass = {
  pending: "text-muted-foreground",
  syncing: "text-info motion-safe:animate-spin",
  error: "text-destructive",
} as const;

const QueueStatus = React.forwardRef<HTMLElement, QueueStatusProps>(
  (
    { items, title, onRetry, onDiscard, onRetryAll, emptyLabel, className, ...props },
    ref
  ) => {
    const m = useDsMessagesFor({ queueStatus: queueStatusMessages });
    const baseId = React.useId();
    const counts = queueCounts(items);
    const heading = title === undefined ? m.queueStatus.title : title;

    return (
      <section
        ref={ref}
        aria-labelledby={heading !== null ? `${baseId}-title` : undefined}
        className={cn("flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground", className)}
        {...props}
      >
        <header className="flex flex-wrap items-center justify-between gap-2">
          {heading !== null ? (
            <h3 id={`${baseId}-title`} className="text-sm font-semibold">
              {heading}
            </h3>
          ) : null}
          <div role="status" className="flex flex-wrap items-center gap-1.5 text-xs">
            {counts.pending > 0 ? (
              <span className={cn("rounded-full border px-2 py-0.5 font-medium", subtleToneClasses.warning)}>
                {m.queueStatus.pending(counts.pending)}
              </span>
            ) : null}
            {counts.syncing > 0 ? (
              <span className={cn("rounded-full border px-2 py-0.5 font-medium", subtleToneClasses.info)}>
                {m.queueStatus.syncing(counts.syncing)}
              </span>
            ) : null}
            {counts.error > 0 ? (
              <span className={cn("rounded-full border px-2 py-0.5 font-medium", subtleToneClasses.destructive)}>
                {m.queueStatus.failed(counts.error)}
              </span>
            ) : null}
            {items.length === 0 ? (
              <span className="flex items-center gap-1 text-success-subtle-foreground">
                <Icon as={CheckCircle2} size="xs" />
                {emptyLabel ?? m.queueStatus.empty}
              </span>
            ) : null}
          </div>
        </header>

        {items.length > 0 ? (
          <ul className="flex flex-col divide-y rounded-lg border">
            {items.map((item, index) => {
              const labelId = `${baseId}-item-${index}`;
              return (
                <li key={item.id} data-status={item.status} className="flex items-start gap-3 px-3 py-2.5">
                  <Icon
                    as={itemIcon[item.status]}
                    size="sm"
                    className={cn("mt-0.5 shrink-0", itemIconClass[item.status])}
                  />
                  <div className="min-w-0 flex-1">
                    <p id={labelId} className="truncate text-sm font-medium">
                      {item.label}
                    </p>
                    {item.description ? (
                      <p className="truncate text-xs text-muted-foreground">{item.description}</p>
                    ) : null}
                    {item.status === "error" && item.error ? (
                      <p className="text-xs text-destructive">{item.error}</p>
                    ) : null}
                    <span className="sr-only">{m.queueStatus.status[item.status]}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {item.status === "error" && onRetry ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-describedby={labelId}
                        onClick={() => onRetry(item.id)}
                      >
                        {m.queueStatus.retry}
                      </Button>
                    ) : null}
                    {onDiscard && item.status !== "syncing" ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-muted-foreground"
                        aria-describedby={labelId}
                        onClick={() => onDiscard(item.id)}
                      >
                        {m.queueStatus.discard}
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}

        {counts.error > 0 && onRetryAll ? (
          <Button size="sm" variant="outline" className="self-end" onClick={onRetryAll}>
            {m.queueStatus.retryAll}
          </Button>
        ) : null}
      </section>
    );
  }
);
QueueStatus.displayName = "QueueStatus";

export { QueueStatus };
