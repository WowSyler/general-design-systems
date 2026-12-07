"use client";

/**
 * OfflineBanner — bağlantı durumu bandı (Dolap, Fisly çevrimdışı akışları).
 *
 * `status`: `offline` (uyarı tonu + isteğe bağlı "Tekrar dene"), `reconnecting`
 * (bilgi tonu + dönen ikon), `online`. Yalnızca offline/reconnecting'den
 * `online`'a GEÇİŞTE "Tekrar çevrimiçisiniz" (başarı tonu) gösterilir ve
 * `autoHideDelay` ms sonra gizlenir (`onHide`). İlk render'da `online` → boş.
 *
 * Canlı bölge (`role="status"`, `aria-live="polite"`) her zaman DOM'dadır; gizliyken
 * içi boştur — böylece durum değişiklikleri ekran okuyucuya duyurulur.
 */
import * as React from "react";
import { Loader2, Wifi, WifiOff } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { offlineBannerMessages } from "@/lib/dict/offlineBanner";
import { Icon } from "@/components/ui/icon";
import { subtleToneClasses } from "@/lib/tone-classes";

export type NetworkStatus = "online" | "offline" | "reconnecting";

export interface OfflineBannerLabels {
  offlineTitle?: React.ReactNode;
  offlineMessage?: React.ReactNode;
  reconnecting?: React.ReactNode;
  online?: React.ReactNode;
  retry?: React.ReactNode;
}

export interface OfflineBannerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "role"> {
  status: NetworkStatus;
  /** "Tekrar çevrimiçi" bildiriminin görünme süresi (ms). Varsayılan 3000; 0 → gizlenmez. */
  autoHideDelay?: number;
  /** Geri-çevrimiçi bildirimi gizlendiğinde. */
  onHide?: () => void;
  /** Çevrimdışıyken "Tekrar dene" düğmesi. */
  onRetry?: () => void;
  labels?: OfflineBannerLabels;
}

type Visible = "offline" | "reconnecting" | "back-online" | null;

const OfflineBanner = React.forwardRef<HTMLDivElement, OfflineBannerProps>(
  (
    { status, autoHideDelay = 3000, onHide, onRetry, labels, className, ...props },
    ref
  ) => {
    const m = useDsMessagesFor({ offlineBanner: offlineBannerMessages });
    const [prevStatus, setPrevStatus] = React.useState<NetworkStatus>(status);
    const [backOnline, setBackOnline] = React.useState(false);
    const onHideRef = React.useRef(onHide);
    onHideRef.current = onHide;

    // Geçiş render sırasında algılanır (boş kare / titreme olmaz).
    if (status !== prevStatus) {
      setPrevStatus(status);
      setBackOnline(status === "online" && prevStatus !== "online");
    }

    React.useEffect(() => {
      if (!backOnline || autoHideDelay <= 0) return undefined;
      const timer = setTimeout(() => {
        setBackOnline(false);
        onHideRef.current?.();
      }, autoHideDelay);
      return () => clearTimeout(timer);
    }, [backOnline, autoHideDelay]);

    const visible: Visible =
      status === "offline" ? "offline" : status === "reconnecting" ? "reconnecting" : backOnline ? "back-online" : null;

    const tone = visible === "offline" ? "warning" : visible === "reconnecting" ? "info" : "success";

    return (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-state={visible ?? "hidden"}
        className={cn(className)}
        {...props}
      >
        {visible ? (
          <div
            className={cn(
              "flex w-full flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-2 text-sm",
              subtleToneClasses[tone]
            )}
          >
            <Icon
              as={visible === "offline" ? WifiOff : visible === "reconnecting" ? Loader2 : Wifi}
              size="sm"
              className={cn("shrink-0", visible === "reconnecting" && "motion-safe:animate-spin")}
            />
            {visible === "offline" ? (
              <>
                <span className="font-semibold">{labels?.offlineTitle ?? m.offlineBanner.offlineTitle}</span>
                <span className="min-w-0 flex-1 opacity-90">
                  {labels?.offlineMessage ?? m.offlineBanner.offlineMessage}
                </span>
                {onRetry ? (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="shrink-0 rounded-sm font-semibold underline underline-offset-2 touch-hitbox hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
                  >
                    {labels?.retry ?? m.offlineBanner.retry}
                  </button>
                ) : null}
              </>
            ) : (
              <span className="font-medium">
                {visible === "reconnecting"
                  ? (labels?.reconnecting ?? m.offlineBanner.reconnecting)
                  : (labels?.online ?? m.offlineBanner.online)}
              </span>
            )}
          </div>
        ) : null}
      </div>
    );
  }
);
OfflineBanner.displayName = "OfflineBanner";

export { OfflineBanner };
