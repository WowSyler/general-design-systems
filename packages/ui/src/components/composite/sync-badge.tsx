"use client";

/**
 * SyncBadge — eşitleme durumu rozeti: `synced` · `syncing` · `pending`
 * (`pendingCount` ile "3 değişiklik bekliyor") · `error` (+ `onRetry` →
 * "Tekrar dene" düğmesi). Durum bir alan değeridir (tone değil); renk + ikon +
 * metin birlikte verilir. Rozet `role="status"` (kibar duyuru).
 */
import * as React from "react";
import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { queueStatusMessages } from "@/lib/dict/queueStatus";
import { syncBadgeMessages } from "@/lib/dict/syncBadge";
import { Icon } from "@/components/ui/icon";
import { subtleToneClasses, type DsTone } from "@/lib/tone-classes";

export type SyncStatus = "synced" | "syncing" | "pending" | "error";

export interface SyncBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: SyncStatus;
  /** `pending` durumunda bekleyen değişiklik sayısı. */
  pendingCount?: number;
  /** Hata durumunda "Tekrar dene". */
  onRetry?: () => void;
  retryLabel?: React.ReactNode;
  /** Durum metnini ezer. */
  label?: React.ReactNode;
  size?: "sm" | "md";
}

const statusTone: Record<SyncStatus, DsTone> = {
  synced: "success",
  syncing: "info",
  pending: "warning",
  error: "destructive",
};

const statusIcon = {
  synced: CheckCircle2,
  syncing: Loader2,
  pending: Clock,
  error: AlertCircle,
} as const;

const SyncBadge = React.forwardRef<HTMLSpanElement, SyncBadgeProps>(
  (
    { status, pendingCount, onRetry, retryLabel, label, size = "sm", className, ...props },
    ref
  ) => {
    const m = useDsMessagesFor({ queueStatus: queueStatusMessages, syncBadge: syncBadgeMessages });
    const text =
      label ??
      (status === "pending" && pendingCount !== undefined
        ? m.syncBadge.pending(pendingCount)
        : status === "pending"
          ? m.queueStatus.status.pending
          : m.syncBadge[status]);
    return (
      <span
        ref={ref}
        data-status={status}
        className={cn("inline-flex items-center gap-2", className)}
        {...props}
      >
        <span
          role="status"
          className={cn(
            "inline-flex items-center gap-1 rounded-full border font-medium",
            size === "sm" ? "h-6 px-2 text-xs" : "h-7 px-2.5 text-sm",
            subtleToneClasses[statusTone[status]]
          )}
        >
          <Icon
            as={statusIcon[status]}
            size="xs"
            className={cn(status === "syncing" && "motion-safe:animate-spin")}
          />
          <span>{text}</span>
        </span>
        {status === "error" && onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-sm text-xs font-semibold text-destructive underline-offset-2 touch-hitbox hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
          >
            {retryLabel ?? m.syncBadge.retry}
          </button>
        ) : null}
      </span>
    );
  }
);
SyncBadge.displayName = "SyncBadge";

export { SyncBadge };
