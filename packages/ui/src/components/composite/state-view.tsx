"use client";

/**
 * StateView — Birleşik boş / sonuç / hata durumu gösterimi (Faz 3).
 * Eski EmptyState, ResultState ve ErrorPageState tek bileşende birleşti:
 *  - size="inline" + tone="neutral" → boş durum (kesikli çerçeve, yumuşak ikon dairesi).
 *  - size="inline" + tone≠neutral  → işlem sonucu (büyük tonlu ikon dairesi, rol status/alert).
 *  - size="page" → tam sayfa durum ekranı (tonlu ışıma, illüstrasyon halkası,
 *    durum kodu rozeti, varsayılan Ana Sayfa / Tekrar Dene / Geri aksiyonları).
 * `preset` hazır içerik getirir: "empty" (inline) ve "404" · "500" · "offline" ·
 * "maintenance" · "forbidden" (page). Preset'in tüm metinleri/ikonları prop'larla ezilebilir.
 */
import * as React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Construction,
  FileQuestion,
  Home,
  Inbox,
  Info,
  RotateCw,
  ServerCrash,
  ShieldOff,
  WifiOff,
  XCircle,
} from "lucide-react";
import { cva } from "class-variance-authority";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { stateViewMessages } from "@/lib/dict/stateView";

export type StateViewTone =
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | "destructive"
  | "info";
export type StateViewSize = "inline" | "page";
export type StateViewPagePreset = "404" | "500" | "offline" | "maintenance" | "forbidden";
export type StateViewPreset = "empty" | StateViewPagePreset;
export type StateViewAction = "home" | "retry" | "back";

/** size="page" illüstrasyon halkası (eski errorPageStateIllustration). */
export const stateViewIllustrationVariants = cva(
  "relative flex items-center justify-center rounded-full ring-1 transition-all duration-300",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground ring-border",
        primary: "bg-primary/10 text-primary ring-primary/20",
        success: "bg-success/10 text-success ring-success/20",
        warning: "bg-warning/10 text-warning ring-warning/20",
        destructive: "bg-destructive/10 text-destructive ring-destructive/20",
        info: "bg-info/10 text-info ring-info/20",
      },
      size: {
        md: "size-28",
        lg: "size-32",
      },
    },
    defaultVariants: { tone: "primary", size: "md" },
  }
);

const pageGlow: Record<StateViewTone, string> = {
  neutral: "bg-muted",
  primary: "bg-primary/20",
  success: "bg-success/20",
  warning: "bg-warning/20",
  destructive: "bg-destructive/20",
  info: "bg-info/20",
};

const pageBadge: Record<StateViewTone, string> = {
  neutral: "bg-muted text-muted-foreground ring-border",
  primary: "bg-primary/10 text-primary ring-primary/20",
  success: "bg-success/10 text-success ring-success/20",
  warning: "bg-warning/10 text-warning ring-warning/20",
  destructive: "bg-destructive/10 text-destructive ring-destructive/20",
  info: "bg-info/10 text-info ring-info/20",
};

const resultCircle: Record<Exclude<StateViewTone, "neutral">, string> = {
  primary: "bg-primary/15 text-primary",
  success: "bg-success/15 text-success",
  destructive: "bg-destructive/15 text-destructive",
  warning: "bg-warning/15 text-warning",
  info: "bg-info/15 text-info",
};

const toneIcons: Record<StateViewTone, React.ElementType> = {
  neutral: Inbox,
  primary: Info,
  success: CheckCircle2,
  destructive: XCircle,
  warning: AlertTriangle,
  info: Info,
};

interface PresetConfig {
  size: StateViewSize;
  tone: StateViewTone;
  icon: React.ElementType;
  code?: string;
  title: string;
  description?: string;
  primary?: StateViewAction;
  secondary?: StateViewAction;
}

export const stateViewPresets: Record<StateViewPreset, PresetConfig> = {
  empty: {
    size: "inline",
    tone: "neutral",
    icon: Inbox,
    title: "Kayıt bulunamadı",
  },
  "404": {
    size: "page",
    tone: "primary",
    icon: FileQuestion,
    code: "Hata 404",
    title: "Sayfa bulunamadı",
    description:
      "Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir. Adresi kontrol edin veya panele geri dönün.",
    primary: "home",
    secondary: "back",
  },
  "500": {
    size: "page",
    tone: "destructive",
    icon: ServerCrash,
    code: "Hata 500",
    title: "Beklenmeyen bir sorun oluştu",
    description:
      "Sunucularımızda geçici bir hata yaşandı. Ekibimiz durumdan haberdar; birkaç dakika içinde tekrar deneyebilirsiniz.",
    primary: "retry",
    secondary: "home",
  },
  offline: {
    size: "page",
    tone: "info",
    icon: WifiOff,
    code: "Bağlantı yok",
    title: "İnternet bağlantısı kesildi",
    description:
      "Şu an çevrimdışı görünüyorsunuz. Bağlantınızı kontrol edip yeniden deneyin; değişiklikleriniz bağlantı gelince eşlenecek.",
    primary: "retry",
    secondary: "home",
  },
  maintenance: {
    size: "page",
    tone: "warning",
    icon: Construction,
    code: "Bakım modu",
    title: "Kısa bir bakım yapıyoruz",
    description:
      "Servisi daha iyi hale getirmek için planlı bakım çalışması sürdürülüyor. Çok yakında tekrar aramızda olacaksınız.",
    primary: "retry",
  },
  forbidden: {
    size: "page",
    tone: "destructive",
    icon: ShieldOff,
    code: "Hata 403",
    title: "Bu sayfaya erişim izniniz yok",
    description:
      "Bu içeriği görüntülemek için gerekli yetkiye sahip değilsiniz. Yanlışlık olduğunu düşünüyorsanız hesap yöneticinizle iletişime geçin.",
    primary: "home",
    secondary: "back",
  },
};

const actionMeta: Record<StateViewAction, { icon: React.ElementType }> = {
  home: { icon: Home },
  retry: { icon: RotateCw },
  back: { icon: ArrowLeft },
};

export interface StateViewProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Hazır içerik: "empty" (inline) veya sayfa durumları (404/500/offline/maintenance/forbidden). */
  preset?: StateViewPreset;
  /** Anlam rengi. Varsayılan: preset'in tonu, yoksa "neutral". */
  tone?: StateViewTone;
  /** "inline" (kart/bölüm içi) veya "page" (tam sayfa). Varsayılan: preset'ten. */
  size?: StateViewSize;
  /**
   * İkon / illüstrasyon. inline-neutral'da verilmezse ikon dairesi çizilmez;
   * tonlu inline ve page boyutunda verilmezse tonun/preset'in ikonu kullanılır.
   */
  icon?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Aksiyon alanı (page'de varsayılan aksiyonların yerine geçer). */
  actions?: React.ReactNode;
  /** page — durum kodu rozetini ezer; null ile gizlenir. */
  code?: React.ReactNode;
  /** page — "Ana Sayfa" aksiyonunun hedef adresi. */
  homeHref?: string;
  /** page — "Tekrar Dene" aksiyonuna bağlanan geri çağırım. */
  onRetry?: () => void;
  /** page — "Geri" aksiyonuna bağlanan geri çağırım. */
  onBack?: () => void;
  /** page — birincil aksiyonu tamamen ezer. */
  primaryAction?: React.ReactNode;
  /** page — ikincil aksiyonu tamamen ezer. */
  secondaryAction?: React.ReactNode;
  /** page — aksiyonların altındaki ince yardımcı metin. */
  footer?: React.ReactNode;
  /**
   * Tonlu inline görünümde ikon dairesindeki ekran okuyucu metni (tonun adı), ör. "Error".
   * Verilmezse `m.stateView.tones[tone]` sözlüğünden gelir (`DsLocaleProvider` ile yerelleşir).
   */
  toneLabel?: string;
}

const StateView = React.forwardRef<HTMLDivElement, StateViewProps>(
  (
    {
      preset,
      tone: toneProp,
      size: sizeProp,
      icon,
      title,
      description,
      actions,
      code,
      homeHref = "/",
      onRetry,
      onBack,
      primaryAction,
      secondaryAction,
      footer,
      toneLabel,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ stateView: stateViewMessages });
    const config = preset ? stateViewPresets[preset] : undefined;
    const presetText: { code?: string; title: string; description?: string } | undefined =
      preset ? m.stateView.presets[preset] : undefined;
    const tone: StateViewTone = toneProp ?? config?.tone ?? "neutral";
    const size: StateViewSize = sizeProp ?? config?.size ?? "inline";
    const resolvedTitle = title ?? presetText?.title;
    const resolvedDescription = description ?? presetText?.description;
    const DefaultIcon = config?.icon ?? toneIcons[tone];

    // ------------------------------- Tam sayfa -------------------------------
    if (size === "page") {
      const severe = tone === "destructive";

      const renderAction = (kind: StateViewAction, emphasis: "primary" | "secondary") => {
        const { icon: ActionIcon } = actionMeta[kind];
        const label = m.stateView.actions[kind];
        const buttonVariant = emphasis === "primary" ? "default" : "outline";
        if (kind === "home") {
          return (
            <Button asChild variant={buttonVariant} size="lg">
              <a href={homeHref}>
                <ActionIcon aria-hidden="true" />
                {label}
              </a>
            </Button>
          );
        }
        return (
          <Button
            variant={buttonVariant}
            size="lg"
            onClick={kind === "retry" ? onRetry : onBack}
          >
            <ActionIcon aria-hidden="true" />
            {label}
          </Button>
        );
      };

      const primaryNode =
        primaryAction ?? (config?.primary ? renderAction(config.primary, "primary") : null);
      const secondaryNode =
        secondaryAction ??
        (config?.secondary ? renderAction(config.secondary, "secondary") : null);
      const codeNode = code === null ? null : (code ?? presetText?.code ?? null);

      return (
        <div
          ref={ref}
          role={severe ? "alert" : "status"}
          aria-live={severe ? "assertive" : "polite"}
          className={cn(
            "relative flex min-h-[70vh] w-full animate-fade-up flex-col items-center justify-center overflow-hidden px-6 py-16 text-center",
            className
          )}
          {...props}
        >
          {/* Dekoratif tonlu ışıma + grain dokusu */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-1/2 top-1/3 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-3xl",
              pageGlow[tone]
            )}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-grain opacity-[0.04]"
          />

          <div className="relative flex flex-col items-center gap-6">
            <div className={cn(stateViewIllustrationVariants({ tone }))}>
              <span
                aria-hidden="true"
                className="absolute inset-3 rounded-full border border-dashed border-current opacity-20"
              />
              {icon ?? <DefaultIcon className="size-12" aria-hidden="true" />}
            </div>

            {codeNode !== null ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ring-1",
                  pageBadge[tone]
                )}
              >
                {codeNode}
              </span>
            ) : null}

            <div className="space-y-3">
              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {resolvedTitle}
              </h1>
              {resolvedDescription ? (
                <p className="mx-auto max-w-md text-balance text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {resolvedDescription}
                </p>
              ) : null}
            </div>

            {actions ??
              (primaryNode || secondaryNode ? (
                <div className="mt-1 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  {primaryNode}
                  {secondaryNode}
                </div>
              ) : null)}

            {footer ? <div className="mt-2 text-xs text-muted-foreground">{footer}</div> : null}
          </div>
        </div>
      );
    }

    // ------------------------- Satır içi: boş durum -------------------------
    if (tone === "neutral") {
      const emptyIcon = icon ?? (preset === "empty" ? <Inbox className="size-5" /> : null);
      return (
        <div
          ref={ref}
          className={cn(
            "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center",
            className
          )}
          {...props}
        >
          {emptyIcon ? (
            <div
              className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-muted to-muted/40 text-muted-foreground shadow-inner"
              aria-hidden="true"
            >
              {emptyIcon}
            </div>
          ) : null}
          <div className="text-base font-semibold text-foreground">{resolvedTitle}</div>
          {resolvedDescription ? (
            <div className="max-w-sm text-sm text-muted-foreground">{resolvedDescription}</div>
          ) : null}
          {actions ? <div className="mt-2">{actions}</div> : null}
        </div>
      );
    }

    // ------------------------ Satır içi: işlem sonucu ------------------------
    return (
      <div
        ref={ref}
        role={tone === "destructive" ? "alert" : "status"}
        className={cn(
          "flex w-full animate-fade-up flex-col items-center justify-center gap-4 px-6 py-12 text-center",
          className
        )}
        {...props}
      >
        <div
          className={cn(
            "flex size-16 items-center justify-center rounded-full",
            resultCircle[tone]
          )}
        >
          {icon ?? <DefaultIcon className="size-8" aria-hidden="true" />}
          <span className="sr-only">{toneLabel ?? m.stateView.tones[tone]}</span>
        </div>
        <div className="text-xl font-semibold text-foreground">{resolvedTitle}</div>
        {resolvedDescription ? (
          <div className="max-w-md text-sm text-muted-foreground">{resolvedDescription}</div>
        ) : null}
        {actions ? (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">{actions}</div>
        ) : null}
      </div>
    );
  }
);
StateView.displayName = "StateView";

export { StateView };
