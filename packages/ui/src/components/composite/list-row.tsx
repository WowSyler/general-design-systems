/**
 * ListRow / ListGroup — Uygulama liste satiri ve grubu.
 * ListRow: bas ikon, baslik/altbaslik, meta ve kuyruk alani; onClick
 * verildiginde tiklanabilir olur ve kuyruk yoksa ChevronRight gosterir.
 * ListGroup: satirlari divide-y ile ayrilmis kart icinde toplar.
 */
"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

export interface ListRowProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  /**
   * Sarma kipi (0.6); varsayılan false (başlık/alt başlık tek satıra kırpılır, meta küçülmez).
   * `true`: başlık ve alt başlık satır kırar, meta daralıp sarabilir (uzun çeviriler, dar ekran).
   */
  wrap?: boolean;
  /**
   * Kök öğe (0.6); varsayılan `"div"` (tıklanabilirken `role="button"` + klavye işleyicisi).
   * `"button"`: yerel `<button type="button">` — form içinde, `disabled` ve yerel klavye/odak
   * davranışı için. Ref tipi geriye uyum için `HTMLDivElement` olarak kalır.
   */
  as?: "div" | "button";
  /** Yalnız `as="button"` ile: yerel pasif durum. */
  disabled?: boolean;
}

const ListRow = React.forwardRef<HTMLDivElement, ListRowProps>(
  (
    {
      leading,
      title,
      subtitle,
      meta,
      trailing,
      onClick,
      wrap = false,
      as = "div",
      disabled,
      className,
      ...props
    },
    ref
  ) => {
    const native = as === "button";
    const clickable = Boolean(onClick) || native;
    const resolvedTrailing =
      trailing ??
      (clickable ? (
        <ChevronRight className="size-4 text-muted-foreground rtl:-scale-x-100" aria-hidden="true" />
      ) : null);
    // <button> içinde yalnız satır içi öğeler geçerlidir: blok span'ler.
    const Block = native ? "span" : "div";

    const inner = (
      <>
        {leading ? (
          <span className="flex shrink-0 items-center text-muted-foreground">
            {leading}
          </span>
        ) : null}
        <Block className={cn("min-w-0 flex-1", native && "block")}>
          <Block
            className={cn(
              "text-sm font-medium text-foreground",
              wrap ? "break-words" : "truncate",
              native && "block"
            )}
          >
            {title}
          </Block>
          {subtitle ? (
            <Block
              className={cn(
                "text-sm text-muted-foreground",
                wrap ? "break-words" : "truncate",
                native && "block"
              )}
            >
              {subtitle}
            </Block>
          ) : null}
        </Block>
        {meta ? (
          <span
            className={cn(
              "text-sm tabular-nums text-muted-foreground",
              wrap ? "min-w-0 max-w-[50%] shrink break-words text-end" : "shrink-0"
            )}
          >
            {meta}
          </span>
        ) : null}
        {resolvedTrailing ? (
          <span className="flex shrink-0 items-center">{resolvedTrailing}</span>
        ) : null}
      </>
    );

    const rowClass = cn(
      "flex min-h-[44px] items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50",
      clickable &&
        "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
      className
    );

    if (native) {
      return (
        <button
          ref={ref as unknown as React.Ref<HTMLButtonElement>}
          type="button"
          disabled={disabled}
          onClick={onClick as unknown as React.MouseEventHandler<HTMLButtonElement>}
          className={cn(
            rowClass,
            "w-full text-start disabled:pointer-events-none disabled:opacity-50"
          )}
          {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          {inner}
        </button>
      );
    }

    return (
      <div
        ref={ref}
        role={clickable ? "button" : undefined}
        tabIndex={clickable ? 0 : undefined}
        onClick={onClick}
        onKeyDown={
          clickable
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.currentTarget.click();
                }
              }
            : undefined
        }
        className={rowClass}
        {...props}
      >
        {inner}
      </div>
    );
  }
);
ListRow.displayName = "ListRow";

export type ListGroupProps = React.HTMLAttributes<HTMLDivElement>;

const ListGroup = React.forwardRef<HTMLDivElement, ListGroupProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("divide-y rounded-xl border bg-card", className)}
      {...props}
    />
  )
);
ListGroup.displayName = "ListGroup";

export { ListRow, ListGroup };
