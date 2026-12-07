"use client";

/**
 * FilterSheet — Filtre paneli kabugu: baslik (+ aktif filtre sayaci),
 * kaydirilabilir govde (children: FilterPanel bolumleri, FacetedFilter vb.)
 * ve "Temizle" / "Uygula" altligi.
 *
 * Mobilde (md alti) alttan acilan `Drawer` (variant="sheet"), masaustunde
 * sagdan kayan `Sheet` olarak render edilir. Govde serbest bir slot'tur;
 * mevcut `FilterPanel` icerigi (`hideActions` olmadan da) dogrudan konabilir.
 *
 * - `activeCount`: baslikta rozet + Uygula dugmesinde sayi.
 * - `onClear`: Temizle (sayfa acik kalir). `onApply`: Uygula (sayfa kapanir;
 *   `closeOnApply={false}` ile acik kalir).
 * - `open` + `defaultOpen` + `onOpenChange`; `presentation` ile elle zorlama.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { filterSheetMessages } from "@/lib/dict/filterSheet";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSheetPresentation, type SheetPresentation } from "./action-sheet";

export interface FilterSheetProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  /** Baslik. Varsayilan sozlukten "Filtreler". */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Kaydirilabilir govde (filtre kontrolleri). */
  children?: React.ReactNode;
  /** Aktif filtre sayisi (0 iken rozet gizlenir). */
  activeCount?: number;
  onApply?: () => void;
  onClear?: () => void;
  applyLabel?: string;
  clearLabel?: string;
  /** Uygula sonrasi kapat. Varsayilan true. */
  closeOnApply?: boolean;
  presentation?: SheetPresentation;
  className?: string;
  /** Govde kapsayicisina ek sinif. */
  bodyClassName?: string;
}

const FilterSheet = React.forwardRef<HTMLDivElement, FilterSheetProps>(
  (
    {
      open: openProp,
      defaultOpen,
      onOpenChange,
      trigger,
      title,
      description,
      children,
      activeCount = 0,
      onApply,
      onClear,
      applyLabel,
      clearLabel,
      closeOnApply = true,
      presentation = "auto",
      className,
      bodyClassName,
    },
    ref
  ) => {
    const m = useDsMessagesFor({ filterSheet: filterSheetMessages });
    const mobile = useSheetPresentation(presentation);
    const [open, setOpen] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen ?? false,
      onValueChange: onOpenChange,
    });

    const apply = () => {
      onApply?.();
      if (closeOnApply) setOpen(false);
    };

    const titleNode = (
      <span className="flex items-center gap-2">
        <span className="truncate">{title ?? m.filterSheet.title}</span>
        {activeCount > 0 ? (
          <Badge variant="secondary" className="tabular-nums">
            <span aria-hidden="true">{activeCount}</span>
            <span className="sr-only">{m.filterSheet.active(activeCount)}</span>
          </Badge>
        ) : null}
      </span>
    );

    const actions = (
      <div className="flex w-full gap-2">
        <Button
          variant="outline"
          size={mobile ? "touch" : "md"}
          className="flex-1"
          disabled={!onClear}
          onClick={() => onClear?.()}
        >
          {clearLabel ?? m.filterSheet.clear}
        </Button>
        <Button size={mobile ? "touch" : "md"} className="flex-1" onClick={apply}>
          {applyLabel ?? m.filterSheet.apply}
          {activeCount > 0 ? (
            <span className="tabular-nums" aria-hidden="true">
              ({activeCount})
            </span>
          ) : null}
        </Button>
      </div>
    );

    const describedBy = description ? {} : { "aria-describedby": undefined };

    if (mobile) {
      return (
        <Drawer open={open} onOpenChange={setOpen}>
          {trigger ? <DrawerTrigger asChild>{trigger}</DrawerTrigger> : null}
          <DrawerContent
            ref={ref}
            variant="sheet"
            className={cn("max-h-[92dvh]", className)}
            {...describedBy}
          >
            <DrawerHeader>
              <DrawerTitle>{titleNode}</DrawerTitle>
              {description ? <DrawerDescription>{description}</DrawerDescription> : null}
            </DrawerHeader>
            <DrawerBody className={bodyClassName}>{children}</DrawerBody>
            <DrawerFooter>{actions}</DrawerFooter>
          </DrawerContent>
        </Drawer>
      );
    }

    return (
      <Sheet open={open} onOpenChange={setOpen}>
        {trigger ? <SheetTrigger asChild>{trigger}</SheetTrigger> : null}
        <SheetContent
          ref={ref}
          side="right"
          className={cn("flex w-full flex-col gap-0 p-0 sm:max-w-sm", className)}
          {...describedBy}
        >
          <SheetHeader className="shrink-0 border-b border-border px-6 py-4 text-start">
            <SheetTitle>{titleNode}</SheetTitle>
            {description ? <SheetDescription>{description}</SheetDescription> : null}
          </SheetHeader>
          <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4", bodyClassName)}>
            {children}
          </div>
          <SheetFooter className="shrink-0 border-t border-border px-6 py-4">
            {actions}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    );
  }
);
FilterSheet.displayName = "FilterSheet";

export { FilterSheet };
