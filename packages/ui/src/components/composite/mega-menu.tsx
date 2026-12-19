"use client";

/**
 * MegaMenu — Cok sutunlu, gruplu baglanti menusu (ornegin site basligindaki
 * "Araclar" menusu). Mevcut Popover uzerine kuruludur; tetikleyici bir
 * dugmedir ve aria-expanded / aria-controls tasir.
 * Tikla, Enter, Space veya ArrowDown ile acilir; ince isaretcili
 * ((hover: hover)) cihazlarda 150 ms gecikmeli hover ile de acilir.
 * Esc kapatir ve odagi tetikleyiciye dondurur. Acilinca odak ilk baglantiya
 * gider; ArrowDown/ArrowUp bolum icinde, ArrowRight/ArrowLeft bolumler
 * arasinda gezer. Bir baglantiya tiklaninca menu kapanir.
 * Mobil oncelikli: tek sutun, sm'de 2, lg'de `columns` kadar sutun.
 */
import * as React from "react";
import { cva } from "class-variance-authority";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface MegaMenuItem {
  id: string;
  label: string;
  href: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface MegaMenuSection {
  id: string;
  title: string;
  /** Verilirse bolum basligi da bir baglanti olur. */
  href?: string;
  icon?: React.ReactNode;
  items: MegaMenuItem[];
}

export interface MegaMenuLinkRenderProps {
  href: string;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

/** `footer` render fonksiyonuna verilen yardimcilar. */
export interface MegaMenuFooterRenderProps {
  /** Menuyu kapatir (odak tetikleyiciye doner). */
  close: () => void;
  /**
   * `renderLink` ile bir baglanti uretir; `data-mega-link` isaretini ekler
   * (ok tuslariyla gezinmeye katilir) ve tiklaninca menuyu kapatir
   * (verilen `onClick` de cagrilir).
   */
  link: (p: MegaMenuLinkRenderProps) => React.ReactElement;
}

export interface MegaMenuProps {
  /** Tetikleyici dugme icerigi. */
  label: React.ReactNode;
  sections: MegaMenuSection[];
  /**
   * Ornegin "Tum araclar →" baglantisi. ReactNode ya da
   * `({ close, link }) => ReactNode` render fonksiyonu. Footer, ok tuslariyla
   * gezinmede son "bolum"dur: icindeki `data-mega-link` isaretli ogeler
   * (veya `link()` ile uretilenler) ArrowRight/ArrowLeft ile erisilir.
   */
  footer?: React.ReactNode | ((api: MegaMenuFooterRenderProps) => React.ReactNode);
  /** Genis ekrandaki sutun sayisi. Varsayilan 3. */
  columns?: 2 | 3 | 4;
  /** Framework baglantisi (ornegin next/link) icin. Varsayilan <a>. */
  renderLink?: (p: MegaMenuLinkRenderProps) => React.ReactElement;
  /** Acilan panelin erisilebilir adi. Varsayilan: tetikleyicinin adi. */
  "aria-label"?: string;
  className?: string;
}

const HOVER_DELAY_MS = 150;

const gridVariants = cva("grid grid-cols-1 gap-x-6 gap-y-5", {
  variants: {
    columns: {
      2: "sm:grid-cols-2",
      3: "sm:grid-cols-2 lg:grid-cols-3",
      4: "sm:grid-cols-2 lg:grid-cols-4",
    },
  },
  defaultVariants: { columns: 3 },
});

/** Panel ile gorunum alani arasindaki en az bosluk (px); max-w'deki 2rem'in yarisi. */
const VIEWPORT_MARGIN = 16;

const widthVariants = cva("max-h-[70vh] w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] overflow-y-auto p-4 sm:p-5", {
  variants: {
    columns: {
      2: "sm:w-[36rem]",
      3: "sm:w-[44rem] lg:w-[54rem]",
      4: "sm:w-[44rem] lg:w-[68rem]",
    },
  },
  defaultVariants: { columns: 3 },
});

const linkClass =
  "flex items-start gap-2 rounded-md px-2 py-1.5 pointer-coarse:min-h-11 text-sm text-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring";

const defaultRenderLink = ({ href, className, children, onClick }: MegaMenuLinkRenderProps) => (
  <a href={href} className={className} onClick={onClick}>
    {children}
  </a>
);

type OpenSource = "pointer" | "keyboard" | "hover";

/** renderLink ciktisina klavye gezinmesi icin `data-mega-link` isareti ekler. */
function TaggedLink({
  renderLink,
  ...props
}: MegaMenuLinkRenderProps & { renderLink: NonNullable<MegaMenuProps["renderLink"]> }) {
  const el = renderLink(props);
  return React.cloneElement(el as React.ReactElement<Record<string, unknown>>, {
    "data-mega-link": "",
  });
}

const MegaMenu = React.forwardRef<HTMLButtonElement, MegaMenuProps>(
  (
    { label, sections, footer, columns = 3, renderLink = defaultRenderLink, "aria-label": panelLabel, className },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);
    const sourceRef = React.useRef<OpenSource>("pointer");
    const contentRef = React.useRef<HTMLDivElement | null>(null);
    const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const baseId = React.useId();
    const triggerId = `${baseId}-trigger`;
    // Panelin adi tetikleyicinin DOM'daki id'sinden gelir: hidrasyon oznitelikleri
    // duzeltmez, useId sunucudan ayrisirsa DOM'da sunucunun id'si kalir.
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    React.useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement, []);
    const [labelledBy, setLabelledBy] = React.useState(triggerId);
    const show = () => {
      setLabelledBy(triggerRef.current?.id || triggerId);
      setOpen(true);
    };

    const clearTimer = React.useCallback(() => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }, []);
    React.useEffect(() => clearTimer, [clearTimer]);

    const canHover = (e: React.PointerEvent) =>
      e.pointerType !== "touch" &&
      e.pointerType !== "pen" &&
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover)").matches;

    const handleHoverEnter = (e: React.PointerEvent) => {
      if (!canHover(e)) return;
      clearTimer();
      if (open) return;
      timerRef.current = setTimeout(() => {
        sourceRef.current = "hover";
        show();
      }, HOVER_DELAY_MS);
    };

    const handleHoverLeave = (e: React.PointerEvent) => {
      if (!canHover(e)) return;
      clearTimer();
      if (sourceRef.current !== "hover") return;
      timerRef.current = setTimeout(() => setOpen(false), HOVER_DELAY_MS);
    };

    const handleOpenChange = (next: boolean) => {
      clearTimer();
      if (next && !open) sourceRef.current = "pointer";
      if (next) show();
      else setOpen(false);
    };

    const getSectionLinks = () =>
      Array.from(contentRef.current?.querySelectorAll<HTMLElement>("[data-mega-section]") ?? []).map(
        (s) => Array.from(s.querySelectorAll<HTMLElement>("[data-mega-link]")),
      );

    const handleContentKeyDown = (e: React.KeyboardEvent) => {
      if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      const groups = getSectionLinks();
      const active = document.activeElement as HTMLElement | null;
      const s = groups.findIndex((g) => active && g.includes(active));
      if (s === -1 || !active) return;
      const group = groups[s] ?? [];
      const i = group.indexOf(active);
      let target: HTMLElement | undefined;
      switch (e.key) {
        case "ArrowDown":
          target = group[Math.min(i + 1, group.length - 1)];
          break;
        case "ArrowUp":
          target = group[Math.max(i - 1, 0)];
          break;
        case "ArrowRight":
          target = groups[Math.min(s + 1, groups.length - 1)]?.[0];
          break;
        case "ArrowLeft":
          target = groups[Math.max(s - 1, 0)]?.[0];
          break;
        case "Home":
          target = group[0];
          break;
        case "End":
          target = group[group.length - 1];
          break;
      }
      e.preventDefault();
      target?.focus();
    };

    const close = React.useCallback(() => {
      clearTimer();
      setOpen(false);
    }, [clearTimer]);

    const footerContent =
      typeof footer === "function"
        ? footer({
            close,
            link: ({ onClick, ...p }) => (
              <TaggedLink
                {...p}
                onClick={() => {
                  onClick?.();
                  close();
                }}
                renderLink={renderLink}
              />
            ),
          })
        : footer;

    return (
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            ref={triggerRef}
            id={triggerId}
            type="button"
            className={cn(
              "inline-flex min-h-9 items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-foreground outline-none transition-colors pointer-coarse:min-h-11 hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent data-[state=open]:text-accent-foreground",
              className,
            )}
            onPointerEnter={handleHoverEnter}
            onPointerLeave={handleHoverLeave}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                sourceRef.current = "keyboard";
                clearTimer();
                if (open) {
                  contentRef.current?.querySelector<HTMLElement>("[data-mega-link]")?.focus();
                } else {
                  show();
                }
              } else if (e.key === "Enter" || e.key === " ") {
                sourceRef.current = "keyboard";
              }
            }}
          >
            {label}
            <ChevronDown
              aria-hidden="true"
              className={cn("size-4 transition-transform", open && "rotate-180")}
            />
          </button>
        </PopoverTrigger>
        <PopoverContent
          ref={contentRef}
          aria-label={panelLabel}
          aria-labelledby={panelLabel ? undefined : labelledBy}
          align="start"
          collisionPadding={VIEWPORT_MARGIN}
          className={widthVariants({ columns })}
          onPointerEnter={() => clearTimer()}
          onPointerLeave={handleHoverLeave}
          onKeyDown={handleContentKeyDown}
          onCloseAutoFocus={(e) => {
            // Hover ile acilip kapaninca odagi tetikleyiciye cekme.
            if (sourceRef.current === "hover") e.preventDefault();
          }}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            if (sourceRef.current === "hover") return;
            contentRef.current?.querySelector<HTMLElement>("[data-mega-link]")?.focus();
          }}
        >
          <div className={gridVariants({ columns })}>
            {sections.map((section) => {
              const headingId = `${baseId}-${section.id}`;
              const titleInner = (
                <>
                  {section.icon ? (
                    <span aria-hidden="true" className="mt-0.5 shrink-0">
                      {section.icon}
                    </span>
                  ) : null}
                  <span>{section.title}</span>
                </>
              );
              return (
                <div key={section.id} data-mega-section={section.id} className="min-w-0">
                  <h3
                    id={headingId}
                    className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    {section.href ? (
                      <TaggedLink
                        href={section.href}
                        className={cn(linkClass, "text-xs font-semibold uppercase tracking-wide text-muted-foreground")}
                        onClick={close}
                        renderLink={renderLink}
                      >
                        {titleInner}
                      </TaggedLink>
                    ) : (
                      <span className="flex items-start gap-2 px-2">{titleInner}</span>
                    )}
                  </h3>
                  <ul aria-labelledby={headingId} className="m-0 list-none p-0">
                    {section.items.map((item) => (
                      <li key={item.id}>
                        <TaggedLink
                          href={item.href}
                          className={linkClass}
                          onClick={close}
                          renderLink={renderLink}
                        >
                          {item.icon ? (
                            <span aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground">
                              {item.icon}
                            </span>
                          ) : null}
                          <span className="min-w-0">
                            <span className="block font-medium">{item.label}</span>
                            {item.description ? (
                              <span className="block text-xs text-muted-foreground">
                                {item.description}
                              </span>
                            ) : null}
                          </span>
                        </TaggedLink>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          {footerContent ? (
            <div data-mega-section="footer" className="mt-4 border-t border-border pt-3 text-sm">
              {footerContent}
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
    );
  },
);
MegaMenu.displayName = "MegaMenu";

export { MegaMenu };
