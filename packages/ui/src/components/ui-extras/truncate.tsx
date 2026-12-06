/**
 * Truncate — Tek satır metin kırpma.
 *
 * - `position="end"` (varsayılan): klasik sonda üç nokta (CSS `truncate`).
 * - `position="middle"`: ortadan kırpma — dosya adı, hash, e-posta gibi sonu
 *   anlamlı metinlerde son `tailLength` karakter her zaman görünür
 *   (`rapor-2026-…-final.pdf`). Saf CSS: baş kısmı kırpılır, kuyruk sabit kalır.
 * - Tam metin `title` ile (ya da `tooltip` ile Tooltip içinde) gösterilir;
 *   ekran okuyucu metni bir kez ve bütün olarak okur.
 */
"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export type TruncatePosition = "end" | "middle";

/** Ortadan kırpma için varsayılan kuyruk uzunluğu: uzantı + 4 karakter (en az 6). */
export function defaultTailLength(text: string): number {
  const dot = text.lastIndexOf(".");
  const ext = dot > 0 && text.length - dot <= 6 ? text.length - dot : 0;
  return Math.max(6, ext + 4);
}

/** Metni baş + kuyruk olarak böler; kuyruk metnin yarısını aşmaz. */
export function splitMiddle(text: string, tailLength = defaultTailLength(text)): [string, string] {
  const tail = Math.max(0, Math.min(Math.floor(text.length / 2), tailLength));
  if (tail === 0) return [text, ""];
  return [text.slice(0, text.length - tail), text.slice(text.length - tail)];
}

export interface TruncateProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Kırpılacak tam metin. */
  children: string;
  /** Kırpma konumu. Varsayılan "end". */
  position?: TruncatePosition;
  /** `middle` kipinde her zaman görünen son karakter sayısı. */
  tailLength?: number;
  /** Tam metni `title` yerine Tooltip'te gösterir. */
  tooltip?: boolean;
  /** `title` niteliğini kapatır (tooltip yokken). */
  disableTitle?: boolean;
}

const Truncate = React.forwardRef<HTMLSpanElement, TruncateProps>(
  ({ children: text, position = "end", tailLength, tooltip, disableTitle, className, ...props }, ref) => {
    const title = tooltip || disableTitle ? undefined : text;

    const content =
      position === "middle" ? (
        (() => {
          const [head, tail] = splitMiddle(text, tailLength);
          return (
            <span
              ref={ref}
              title={title}
              data-position="middle"
              className={cn("inline-flex min-w-0 max-w-full", className)}
              {...props}
            >
              <span aria-hidden="true" className="flex min-w-0 max-w-full">
                <span className="min-w-0 truncate">{head}</span>
                <span className="shrink-0 whitespace-pre">{tail}</span>
              </span>
              <span className="sr-only">{text}</span>
            </span>
          );
        })()
      ) : (
        <span
          ref={ref}
          title={title}
          data-position="end"
          className={cn("block min-w-0 max-w-full truncate", className)}
          {...props}
        >
          {text}
        </span>
      );

    if (!tooltip) return content;
    return (
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent className="max-w-sm break-all">{text}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  },
);
Truncate.displayName = "Truncate";

export { Truncate };
