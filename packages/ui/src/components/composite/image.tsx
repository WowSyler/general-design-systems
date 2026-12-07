"use client";

/**
 * Image — yer tutuculu ve hata yedekli görsel (Faz 5b).
 *
 * - Yüklenirken `Skeleton` parıltısı (placeholder="skeleton") ya da düz zemin.
 * - Yükleme hatasında (veya `src` yoksa) yedek ikon + erişilebilir ad (`alt`).
 * - `aspectRatio` ile yer önceden ayrılır (CLS yok): sayı (4/3) ya da ön ayar.
 * - `src` değişince durum sıfırlanır. Durum `data-status` ile dışarı yansır
 *   (`loading` · `loaded` · `error`).
 *
 * Ref kök kutuya (div) iletilir; `<img>` özellikleri `imgProps` ile verilir.
 */
import * as React from "react";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { imageMessages } from "@/lib/dict/image";
import { Skeleton } from "@/components/ui/skeleton";
import { Icon } from "@/components/ui/icon";

export type ImageStatus = "loading" | "loaded" | "error";
export type ImageAspectPreset = "square" | "video" | "portrait" | "landscape";
export type ImageFit = "cover" | "contain";

const aspectPresets: Record<ImageAspectPreset, number> = {
  square: 1,
  video: 16 / 9,
  portrait: 3 / 4,
  landscape: 4 / 3,
};

export interface ImageProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onLoad" | "onError" | "children"> {
  src?: string;
  /** Erişilebilir metin; dekoratif görsel için "" verin. */
  alt: string;
  /** En-boy oranı (genişlik / yükseklik) ya da ön ayar. Verilmezse kutu içeriğe göre boyutlanır. */
  aspectRatio?: number | ImageAspectPreset;
  /** object-fit. Varsayılan "cover". */
  fit?: ImageFit;
  /** Yüklenirken gösterilecek yer tutucu. Varsayılan "skeleton". */
  placeholder?: "skeleton" | "none";
  /** Hata durumunda gösterilecek özel içerik (varsayılan: ImageOff ikonu). */
  fallback?: React.ReactNode;
  /** Köşe yuvarlaklığı. Varsayılan "md". */
  radius?: "none" | "sm" | "md" | "lg" | "full";
  loading?: "eager" | "lazy";
  onLoad?: React.ReactEventHandler<HTMLImageElement>;
  onError?: React.ReactEventHandler<HTMLImageElement>;
  /** Durum değişince çağrılır. */
  onStatusChange?: (status: ImageStatus) => void;
  /** `<img>` öğesine ek özellikler. */
  imgProps?: Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">;
  /** `<img>` öğesine ek sınıf. */
  imgClassName?: string;
}

const radiusClasses: Record<NonNullable<ImageProps["radius"]>, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

const Image = React.forwardRef<HTMLDivElement, ImageProps>(
  (
    {
      src,
      alt,
      aspectRatio,
      fit = "cover",
      placeholder = "skeleton",
      fallback,
      radius = "md",
      loading = "lazy",
      onLoad,
      onError,
      onStatusChange,
      imgProps,
      imgClassName,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ image: imageMessages });
    const [status, setStatus] = React.useState<ImageStatus>(src ? "loading" : "error");
    const imgRef = React.useRef<HTMLImageElement>(null);

    const onStatusRef = React.useRef(onStatusChange);
    React.useEffect(() => {
      onStatusRef.current = onStatusChange;
    });

    const statusRef = React.useRef(status);
    const update = React.useCallback((next: ImageStatus) => {
      if (statusRef.current === next) return;
      statusRef.current = next;
      setStatus(next);
      onStatusRef.current?.(next);
    }, []);

    // src değişince sıfırla; önbellekten anında yüklenmiş görseli yakala.
    React.useEffect(() => {
      if (!src) {
        update("error");
        return;
      }
      const img = imgRef.current;
      if (img && img.complete && img.naturalWidth > 0) update("loaded");
      else update("loading");
    }, [src, update]);

    const ratio =
      typeof aspectRatio === "string" ? aspectPresets[aspectRatio] : aspectRatio;
    const showError = status === "error";

    return (
      <div
        ref={ref}
        data-status={status}
        aria-busy={status === "loading" || undefined}
        className={cn(
          "relative overflow-hidden bg-muted",
          radiusClasses[radius],
          className,
        )}
        style={ratio ? { aspectRatio: String(ratio), ...style } : style}
        {...props}
      >
        {status === "loading" && placeholder === "skeleton" ? (
          <Skeleton className="absolute inset-0 rounded-none" aria-hidden="true" />
        ) : null}

        {src && !showError ? (
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading={loading}
            decoding="async"
            {...imgProps}
            onLoad={(event) => {
              update("loaded");
              onLoad?.(event);
            }}
            onError={(event) => {
              update("error");
              onError?.(event);
            }}
            className={cn(
              "size-full transition-opacity duration-base ease-standard",
              fit === "cover" ? "object-cover" : "object-contain",
              status === "loaded" ? "opacity-100" : "opacity-0",
              imgClassName,
            )}
          />
        ) : null}

        {showError ? (
          <div
            role={alt ? "img" : undefined}
            aria-label={alt ? `${alt} — ${m.image.error}` : undefined}
            aria-hidden={alt ? undefined : true}
            className="absolute inset-0 flex items-center justify-center text-muted-foreground"
          >
            {fallback ?? <Icon as={ImageOff} size="lg" />}
          </div>
        ) : null}
      </div>
    );
  },
);
Image.displayName = "Image";

export { Image };
