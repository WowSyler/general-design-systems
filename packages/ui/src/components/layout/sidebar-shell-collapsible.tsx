"use client";

/**
 * SidebarShell daraltma kabı (0.6) — yalnız `SidebarShell collapsible` verildiğinde render edilir.
 * Ayrı istemci modülüdür: `SidebarShell` sunucu bileşeni olarak kalır (durum yalnız burada).
 * Daraltılmış kenar çubuğu ikon şeridi genişliğindedir (`w-16`); içerik `data-collapsed` /
 * `useSidebarShell()` ile kendini uyarlar.
 */
import * as React from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { sidebarMessages } from "@/lib/dict/sidebar";
import { cn } from "@/lib/utils";

interface SidebarShellState {
  /** Kenar çubuğu daraltılmış mı (ikon şeridi). */
  collapsed: boolean;
  setCollapsed: (next: boolean) => void;
}

const SidebarShellContext = React.createContext<SidebarShellState | null>(null);

/**
 * `SidebarShell collapsible` içindeki daraltma durumu (0.6). Daraltılabilir kabuk dışında
 * `{ collapsed: false }` döner (setCollapsed etkisiz) — gezinme bileşeni her iki kullanımda çalışır.
 */
function useSidebarShell(): SidebarShellState {
  return React.useContext(SidebarShellContext) ?? { collapsed: false, setCollapsed: () => {} };
}

export interface SidebarShellCollapsibleAsideProps {
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Daralt/genişlet düğmesinin erişilebilir adı; varsayılan sözlükten (`m.sidebar.toggle`). */
  toggleLabel?: string;
  sidebar: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  /** Kabuğun geri kalanı (header + main); bağlam bunları da sarar. */
  children: React.ReactNode;
}

function SidebarShellCollapsibleAside({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  toggleLabel,
  sidebar,
  sidebarFooter,
  children,
}: SidebarShellCollapsibleAsideProps) {
  const m = useDsMessagesFor({ sidebar: sidebarMessages });
  const [collapsed, setCollapsed] = useControllableState<boolean>({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    onValueChange: onCollapsedChange,
  });
  const asideId = React.useId();
  const state = React.useMemo<SidebarShellState>(
    () => ({ collapsed, setCollapsed }),
    [collapsed, setCollapsed]
  );
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <SidebarShellContext.Provider value={state}>
      <aside
        id={asideId}
        data-collapsed={collapsed ? "true" : "false"}
        className={cn(
          "group/sidebar-shell hidden shrink-0 flex-col overflow-x-hidden border-e border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm md:flex",
          "motion-safe:transition-[width] motion-safe:duration-base motion-safe:ease-standard",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <div className="flex-1 overflow-y-auto">{sidebar}</div>
        <div
          className={cn(
            "flex shrink-0 p-2",
            collapsed ? "justify-center" : "justify-end"
          )}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={toggleLabel ?? m.sidebar.toggle}
            aria-expanded={!collapsed}
            aria-controls={asideId}
            onClick={() => setCollapsed(!collapsed)}
          >
            <Icon className="rtl:-scale-x-100" aria-hidden="true" />
          </Button>
        </div>
        {sidebarFooter ? (
          <div className="shrink-0 border-t border-sidebar-border">
            {sidebarFooter}
          </div>
        ) : null}
      </aside>
      {children}
    </SidebarShellContext.Provider>
  );
}

export { SidebarShellCollapsibleAside, useSidebarShell };
