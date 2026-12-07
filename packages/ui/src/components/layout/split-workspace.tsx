"use client";

/**
 * SplitWorkspace — Iki panelli calisma alani (or. girdi | cikti).
 * SSR / JS'siz: iki panel de gorunur; < md alt alta, ≥ md iki sutun (saf CSS).
 * Hidrasyondan sonra:
 *  - ≥ md ve `resizable` (varsayilan): sutun arasindaki ayiraca surukleme +
 *    klavye (role=separator, ok tuslari, Home/End, cift tik = %50) gelir.
 *    Ayirac SSR'da da ayni genislikte vardir; geometri degismez (CLS 0).
 *  - < md ve `mobileLayout="tabs"` (varsayilan): panellerin ustune bir
 *    sekme listesi eklenir, pasif panel `hidden` olur.
 *  - `mobileLayout="stack"`: < md her zaman alt alta.
 * Panel sarmalayicilari her durumda AGACTA AYNI YERDE kalir; viewport,
 * sekme veya hidrasyon degisince icerik yeniden mount edilmez (kontrolsuz
 * textarea'daki metin kaybolmaz). Bu yuzden ResizableSplitPane'i sarmalamak
 * yerine onun ayirac semantigini kendi sabit agacinda uygular.
 * Etiketler (`tabLabels`, `handleLabel`) verilmezse `useDsMessagesFor({ splitWorkspace: splitWorkspaceMessages }).splitWorkspace`
 * sozlugunden gelir; stack modunda `tabLabels`, resizable={false} iken `handleLabel` verilemez.
 */
import * as React from "react";
import { cva } from "class-variance-authority";
import { GripVertical } from "lucide-react";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { splitWorkspaceMessages } from "@/lib/dict/splitWorkspace";
import { cn, isRtl, logicalArrowKey } from "@/lib/utils";
import { useMediaQuery } from "@/components/ui-extras/use-breakpoint";

export interface SplitWorkspaceProps extends React.HTMLAttributes<HTMLDivElement> {
  first: React.ReactNode;
  second: React.ReactNode;
}

/** Etiket varsayilanlari sozlukten (`m.splitWorkspace`); kullanilmayan etiket tip duzeyinde verilemez. */
export type SplitWorkspaceLayoutProps =
  | { mobileLayout?: "tabs"; tabLabels?: { first: string; second: string } }
  | { mobileLayout: "stack"; tabLabels?: never };

export type SplitWorkspaceResizeProps =
  | { resizable?: true; handleLabel?: string }
  | { resizable: false; handleLabel?: never };

export type SplitWorkspaceAllProps = SplitWorkspaceProps &
  SplitWorkspaceLayoutProps &
  SplitWorkspaceResizeProps;

const MIN = 20;
const MAX = 80;
const STEP = 4;
const DEFAULT_RATIO = 50;
const MD_QUERY = "(min-width: 768px)";

const noopSubscribe = () => () => {};
function useHydrated(): boolean {
  return React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

function clamp(value: number): number {
  return Math.min(MAX, Math.max(MIN, value));
}

const separatorVariants = cva(
  "group relative hidden w-4 shrink-0 items-stretch justify-center outline-none md:flex",
  {
    variants: {
      interactive: {
        true: "cursor-col-resize touch-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
        false: "",
      },
      dragging: { true: "select-none", false: "" },
    },
    defaultVariants: { interactive: false, dragging: false },
  }
);

const tabTriggerVariants = cva(
  "inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium pointer-coarse:min-h-11 ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
  {
    variants: {
      active: {
        true: "bg-background text-foreground shadow-sm",
        false: "text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  }
);

const SplitWorkspace = React.forwardRef<HTMLDivElement, SplitWorkspaceAllProps>(
  (
    {
      first,
      second,
      mobileLayout = "tabs",
      tabLabels: tabLabelsProp,
      resizable = true,
      handleLabel: handleLabelProp,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ splitWorkspace: splitWorkspaceMessages });
    const tabLabels = tabLabelsProp ?? { first: m.splitWorkspace.first, second: m.splitWorkspace.second };
    const handleLabel = handleLabelProp ?? m.splitWorkspace.handle;
    const baseId = React.useId();
    const hydrated = useHydrated();
    const isMd = useMediaQuery(MD_QUERY);
    const rowRef = React.useRef<HTMLDivElement>(null);
    const [ratio, setRatio] = React.useState(DEFAULT_RATIO);
    const [dragging, setDragging] = React.useState(false);
    const [activeTab, setActiveTab] = React.useState<"first" | "second">("first");
    const tabRefs = { first: React.useRef<HTMLButtonElement>(null), second: React.useRef<HTMLButtonElement>(null) };

    const showTabs = hydrated && !isMd && mobileLayout === "tabs";
    const showHandle = hydrated && isMd && resizable !== false;

    const ids = {
      firstTab: `${baseId}-tab-first`,
      secondTab: `${baseId}-tab-second`,
      firstPanel: `${baseId}-panel-first`,
      secondPanel: `${baseId}-panel-second`,
    };

    const selectTab = (tab: "first" | "second", focus: boolean) => {
      setActiveTab(tab);
      if (focus) tabRefs[tab].current?.focus();
    };

    const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      switch (logicalArrowKey(event.key, event.currentTarget)) {
        case "ArrowLeft":
        case "ArrowRight":
          event.preventDefault();
          selectTab(activeTab === "first" ? "second" : "first", true);
          break;
        case "Home":
          event.preventDefault();
          selectTab("first", true);
          break;
        case "End":
          event.preventDefault();
          selectTab("second", true);
          break;
        default:
          break;
      }
    };

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!showHandle) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!showHandle || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
      const row = rowRef.current;
      if (!row) return;
      const rect = row.getBoundingClientRect();
      if (rect.width <= 0) return;
      const offset = isRtl(row) ? rect.right - event.clientX : event.clientX - rect.left;
      setRatio(clamp((offset / rect.width) * 100));
    };

    const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      setDragging(false);
    };

    // Dokunma/kalem iptali (pointercancel) ya da yakalamanin baska sebeple
    // kaybi pointerup getirmez; surukleme durumu takili kalmasin.
    const endDrag = () => setDragging(false);

    const handleSeparatorKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      switch (logicalArrowKey(event.key, event.currentTarget)) {
        case "ArrowLeft":
          event.preventDefault();
          setRatio((r) => clamp(r - STEP));
          break;
        case "ArrowRight":
          event.preventDefault();
          setRatio((r) => clamp(r + STEP));
          break;
        case "Home":
          event.preventDefault();
          setRatio(MIN);
          break;
        case "End":
          event.preventDefault();
          setRatio(MAX);
          break;
        default:
          break;
      }
    };

    const panelProps = (which: "first" | "second"): React.HTMLAttributes<HTMLDivElement> =>
      showTabs
        ? {
            id: which === "first" ? ids.firstPanel : ids.secondPanel,
            role: "tabpanel",
            "aria-labelledby": which === "first" ? ids.firstTab : ids.secondTab,
            tabIndex: 0,
            hidden: activeTab !== which,
          }
        : {};

    return (
      <div ref={ref} className={cn("flex min-w-0 flex-col gap-3", className)} {...props}>
        {showTabs ? (
          <div
            role="tablist"
            aria-orientation="horizontal"
            onKeyDown={handleTabKeyDown}
            className="flex h-auto items-center gap-1 rounded-lg bg-muted/70 p-1 text-muted-foreground"
          >
            {(["first", "second"] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  ref={tabRefs[tab]}
                  type="button"
                  role="tab"
                  id={tab === "first" ? ids.firstTab : ids.secondTab}
                  aria-selected={active}
                  aria-controls={tab === "first" ? ids.firstPanel : ids.secondPanel}
                  tabIndex={active ? 0 : -1}
                  data-state={active ? "active" : "inactive"}
                  onClick={() => selectTab(tab, false)}
                  className={tabTriggerVariants({ active })}
                >
                  {tabLabels[tab]}
                </button>
              );
            })}
          </div>
        ) : null}

        <div ref={rowRef} className="flex min-w-0 flex-col gap-4 md:flex-row md:gap-0">
          <div
            className="min-w-0 focus-visible:outline-none md:shrink-0 md:grow-0 md:basis-1/2"
            style={showHandle ? { flexBasis: `${ratio}%` } : undefined}
            {...panelProps("first")}
          >
            {first}
          </div>

          <div
            className={separatorVariants({ interactive: showHandle, dragging })}
            {...(showHandle
              ? {
                  role: "separator",
                  tabIndex: 0,
                  "aria-orientation": "vertical" as const,
                  "aria-label": handleLabel,
                  "aria-valuenow": Math.round(ratio),
                  "aria-valuemin": MIN,
                  "aria-valuemax": MAX,
                  onPointerDown: handlePointerDown,
                  onPointerMove: handlePointerMove,
                  onPointerUp: handlePointerUp,
                  onPointerCancel: endDrag,
                  onLostPointerCapture: endDrag,
                  onKeyDown: handleSeparatorKeyDown,
                  onDoubleClick: () => setRatio(DEFAULT_RATIO),
                }
              : { "aria-hidden": true })}
          >
            <span
              aria-hidden="true"
              className={cn(
                "w-px bg-border transition-colors",
                showHandle && "group-hover:bg-primary/40 group-focus-visible:bg-primary/40",
                dragging && "bg-primary/60"
              )}
            />
            {showHandle ? (
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute start-1/2 top-1/2 flex h-8 w-4 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-all duration-200 rtl:translate-x-1/2 ltr:-translate-x-1/2",
                  "group-hover:border-ring/60 group-hover:text-foreground",
                  dragging && "border-ring/60 text-foreground"
                )}
              >
                <GripVertical className="size-3.5" />
              </span>
            ) : null}
          </div>

          <div className="min-w-0 flex-1 focus-visible:outline-none" {...panelProps("second")}>
            {second}
          </div>
        </div>
      </div>
    );
  }
);
SplitWorkspace.displayName = "SplitWorkspace";

export { SplitWorkspace };
