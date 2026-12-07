"use client";

/**
 * PipelineStep — Bir akış (pipeline) adımının etkileşimli satırı.
 *
 * Satır: [handle] [başlık düğmesi: sıra no · ikon · başlık/özet · durum rozeti · ok] [menu]
 * Altında isteğe bağlı mesaj satırı (hata/uyarı) ve açılan bölge (ayarlar).
 *
 * Sözleşme:
 *  - Durum rozeti ikonla gösterilir; yanında `sr-only` durum metni bulunur
 *    (`labels.status[status]` → `useDsMessagesFor({ pipelineStep: pipelineStepMessages }).pipelineStep.status`). Renkler semantik
 *    token'lardır. `pending` dönen ikon gösterir (`motion-safe`); satırda canlı bölge
 *    (role="status") yoktur, `animate-pulse` kullanılmaz.
 *  - Başlık düğmesi `aria-expanded` ve açılan bölgenin id'sini gösteren `aria-controls`
 *    taşır. Bölge her zaman DOM'dadır (kapalıyken `hidden`), `children` yalnızca açıkken
 *    render edilir.
 *  - Açık/kapalı: `open` + `defaultOpen` + `onOpenChange` (API sözleşmesi v2;
 *    `useControllableState`). Kontrollü modda tıklama yalnızca `onOpenChange(!open)` bildirir.
 *  - `handle` ve `menu` yuvaları başlık düğmesinin DIŞINDA render edilir
 *    (iç içe etkileşimli öğe olmaz).
 *  - `message` düz metindir (canlı bölge değil); düğmeye `aria-describedby` ile bağlanır.
 *    `labels.expand`/`labels.collapse` düğmenin açıklamasıdır.
 *  - Devre dışı satır `opacity-60` ve üstü çizili başlıkla gösterilir.
 *  - Metinler: açık `labels` (kısmi) → `DsLocaleProvider messages` → yerleşik sözlük.
 *  - İkonlar `<Icon>` sistemindendir (`IconProvider` ile değiştirilebilir:
 *    `check-circle`, `alert-triangle`, `x-circle`, `pause-circle`, `loader`, `chevron-down`).
 */
import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { pipelineStepMessages } from "@/lib/dict/pipelineStep";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Icon } from "@/components/ui/icon";

export type PipelineStepStatus = "ok" | "warning" | "error" | "disabled" | "pending";

export interface PipelineStepLabels {
  /** Durum rozetinin yanındaki ekran okuyucu metni. */
  status: Record<PipelineStepStatus, string>;
  /** Kapalıyken başlık düğmesinin açıklaması (ör. "Ayarları göster"). */
  expand: string;
  /** Açıkken başlık düğmesinin açıklaması (ör. "Ayarları gizle"). */
  collapse: string;
}

/** Kısmi metin ezmeleri; verilmeyen anahtarlar `useDsMessagesFor({ pipelineStep: pipelineStepMessages }).pipelineStep`'ten gelir. */
export type PipelineStepLabelsOverride = Partial<Omit<PipelineStepLabels, "status">> & {
  status?: Partial<PipelineStepLabels["status"]>;
};

export interface PipelineStepProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Görünen sıra numarası (1'den). */
  index: number;
  title: React.ReactNode;
  icon?: React.ReactNode;
  /** Kısa özet (ör. "1.204 → 1.180 karakter"). */
  summary?: React.ReactNode;
  /** Hata/uyarı satırı; düz metin (canlı bölge değil). */
  message?: React.ReactNode;
  status: PipelineStepStatus;
  selected?: boolean;
  /** Kontrollü açık durumu. */
  open?: boolean;
  /** Kontrolsüz başlangıç durumu (varsayılan kapalı). */
  defaultOpen?: boolean;
  /** Başlık düğmesine basıldığında istenen yeni durum. */
  onOpenChange?: (open: boolean) => void;
  /** Sürükleme tutamacı yuvası (başlık düğmesinin dışında). */
  handle?: React.ReactNode;
  /** İşlem menüsü yuvası (başlık düğmesinin dışında). */
  menu?: React.ReactNode;
  /** Açılan bölge (ayarlar); yalnızca açıkken render edilir. */
  children?: React.ReactNode;
  /**
   * Metin ezmeleri; verilmeyen anahtarlar `useDsMessagesFor({ pipelineStep: pipelineStepMessages }).pipelineStep` sözlüğünden gelir
   * (öncelik: `labels` → `DsLocaleProvider` → yerleşik `tr`).
   */
  labels?: PipelineStepLabelsOverride;
}

const pipelineStepVariants = cva(
  "rounded-lg border bg-card text-card-foreground motion-safe:transition-colors motion-safe:duration-base motion-safe:ease-standard",
  {
    variants: {
      selected: {
        true: "border-primary ring-1 ring-primary",
        false: "border-border",
      },
      disabled: {
        true: "opacity-60",
        false: "",
      },
    },
    defaultVariants: { selected: false, disabled: false },
  }
);

/** Durum → rozet rengi (semantik token'lar). */
const statusColor: Record<PipelineStepStatus, string> = {
  ok: "text-success",
  warning: "text-warning",
  error: "text-destructive",
  disabled: "text-muted-foreground",
  pending: "text-muted-foreground",
};

/** Durum → mesaj satırı rengi. */
const messageColor: Record<PipelineStepStatus, string> = {
  ok: "text-muted-foreground",
  warning: "text-warning",
  error: "text-destructive",
  disabled: "text-muted-foreground",
  pending: "text-muted-foreground",
};

function StatusIcon({ status }: { status: PipelineStepStatus }) {
  switch (status) {
    case "ok":
      return <Icon name="check-circle" size="sm" />;
    case "warning":
      return <Icon name="alert-triangle" size="sm" />;
    case "error":
      return <Icon name="x-circle" size="sm" />;
    case "disabled":
      return <Icon name="pause-circle" size="sm" />;
    case "pending":
      // Spinner yerine dekoratif dönen ikon: satır canlı bölge olmamalı,
      // durum metni rozetin yanındaki sr-only metinden gelir.
      return <Icon name="loader" size="sm" className="motion-safe:animate-spin" />;
  }
}

const PipelineStep = React.forwardRef<HTMLDivElement, PipelineStepProps>(
  (
    {
      index,
      title,
      icon,
      summary,
      message,
      status,
      selected = false,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      handle,
      menu,
      children,
      labels,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ pipelineStep: pipelineStepMessages });
    const [open, setOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onValueChange: onOpenChange,
    });

    const baseId = React.useId();
    const buttonId = `${baseId}-button`;
    const titleId = `${baseId}-title`;
    const regionId = `${baseId}-region`;
    const messageId = `${baseId}-message`;
    const hintId = `${baseId}-hint`;

    const disabled = status === "disabled";
    const statusText = labels?.status?.[status] ?? m.pipelineStep.status[status];
    const hint = open
      ? (labels?.collapse ?? m.pipelineStep.collapse)
      : (labels?.expand ?? m.pipelineStep.expand);

    return (
      <div
        ref={ref}
        data-status={status}
        data-selected={selected ? "true" : undefined}
        aria-current={selected ? "true" : undefined}
        className={cn(pipelineStepVariants({ selected, disabled }), className)}
        {...props}
      >
        <div className="flex items-center gap-1 p-1 sm:gap-2 sm:p-1.5">
          {handle ? <div className="flex shrink-0 items-center">{handle}</div> : null}

          <button
            type="button"
            id={buttonId}
            aria-expanded={open}
            aria-controls={regionId}
            aria-describedby={message ? `${messageId} ${hintId}` : hintId}
            onClick={() => setOpen(!open)}
            className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-start ring-offset-background hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-safe:transition-colors motion-safe:duration-base motion-safe:ease-standard"
          >
            <span className="w-5 shrink-0 text-center text-xs font-medium tabular-nums text-muted-foreground">
              {index}
            </span>
            {icon ? (
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-icon-sm"
              >
                {icon}
              </span>
            ) : null}
            <span className="min-w-0 flex-1">
              <span
                id={titleId}
                className={cn("block truncate text-sm font-medium text-foreground", disabled && "line-through")}
              >
                {title}
              </span>
              {summary ? (
                <span className="block truncate text-xs tabular-nums text-muted-foreground">{summary}</span>
              ) : null}
            </span>
            <span data-slot="status" className={cn("flex shrink-0 items-center", statusColor[status])}>
              <StatusIcon status={status} />
              <span className="sr-only">{statusText}</span>
            </span>
            <Icon
              name="chevron-down"
              size="sm"
              className={cn(
                "text-muted-foreground motion-safe:transition-transform motion-safe:duration-base motion-safe:ease-standard",
                open && "rotate-180"
              )}
            />
            <span id={hintId} hidden>
              {hint}
            </span>
          </button>

          {menu ? <div className="flex shrink-0 items-center">{menu}</div> : null}
        </div>

        {message ? (
          <p id={messageId} className={cn("px-2.5 pb-2 text-xs sm:px-3", messageColor[status])}>
            {message}
          </p>
        ) : null}

        <div
          id={regionId}
          role="region"
          aria-labelledby={titleId}
          hidden={!open}
          className="border-t border-border p-3"
        >
          {open ? children : null}
        </div>
      </div>
    );
  }
);
PipelineStep.displayName = "PipelineStep";

export { PipelineStep, pipelineStepVariants };
