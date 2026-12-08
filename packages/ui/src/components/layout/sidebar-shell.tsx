/**
 * SidebarShell — kenar cubuklu yonetim paneli iskeleti.
 * Solda sabit genislikte, kaydirilabilir kenar cubugu (altina sabitlenen
 * footer alani ile); sagda istege bagli header ve ana icerik bulunur.
 * Not: Etkilesimli/katlanabilir shadcn Sidebar primitifi ayridir;
 * bu bilesen basit ve deterministik bir kompozittir.
 *
 * 0.6: `collapsible` ile masaüstünde ikon şeridine daraltılabilir (düğme kenar çubuğunun
 * altında; `collapsed` / `defaultCollapsed` / `onCollapsedChange`). Durum ayrı istemci
 * modülündedir — `collapsible` verilmeyen kabuk sunucu bileşeni ve DOM'u aynen kalır.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { SidebarShellCollapsibleAside } from "./sidebar-shell-collapsible";

interface SidebarShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Kenar cubugu icerigi (kaydirilabilir alan). */
  sidebar: React.ReactNode;
  /** Kenar cubugunun altina sabitlenen alan (kullanici karti vb.). */
  sidebarFooter?: React.ReactNode;
  /** Sag taraf ust cubugu. */
  header?: React.ReactNode;
  /**
   * Masaüstünde daraltma düğmesi (0.6); varsayılan false. Daraltılmış kenar çubuğu `w-16`
   * ikon şerididir: içeriği `group-data-[collapsed=true]/sidebar-shell:…` sınıflarıyla ya da
   * istemci bileşeninde `useSidebarShell()` ile uyarlayın.
   */
  collapsible?: boolean;
  /** Denetimli daraltma durumu (`collapsible` ile). */
  collapsed?: boolean;
  /** Denetimsiz başlangıç durumu (`collapsible` ile); varsayılan false. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Daralt/genişlet düğmesinin erişilebilir adı; varsayılan sözlükten. */
  toggleLabel?: string;
}

const SidebarShell = React.forwardRef<HTMLDivElement, SidebarShellProps>(
  (
    {
      className,
      sidebar,
      sidebarFooter,
      header,
      children,
      collapsible = false,
      collapsed,
      defaultCollapsed,
      onCollapsedChange,
      toggleLabel,
      ...props
    },
    ref
  ) => {
    const content = (
      <div className="flex min-w-0 flex-1 flex-col">
        {header ? (
          <header className="flex h-14 items-center border-b border-border px-4 sm:px-6">
            {header}
          </header>
        ) : null}
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    );
    if (collapsible) {
      // Prop'lar nesneyle geçirilir: bu modül "use client" olmadan kalır (sunucu bileşeni).
      const collapseProps = { collapsed, defaultCollapsed, onCollapsedChange, toggleLabel };
      return (
        <div
          ref={ref}
          className={cn("flex min-h-screen bg-background", className)}
          {...props}
        >
          <SidebarShellCollapsibleAside
            {...collapseProps}
            sidebar={sidebar}
            sidebarFooter={sidebarFooter}
          >
            {content}
          </SidebarShellCollapsibleAside>
        </div>
      );
    }
    return (
    <div
      ref={ref}
      className={cn("flex min-h-screen bg-background", className)}
      {...props}
    >
      <aside className="hidden w-60 shrink-0 flex-col border-e border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm md:flex">
        <div className="flex-1 overflow-y-auto">{sidebar}</div>
        {sidebarFooter ? (
          <div className="shrink-0 border-t border-sidebar-border">
            {sidebarFooter}
          </div>
        ) : null}
      </aside>
      {content}
    </div>
    );
  }
);
SidebarShell.displayName = "SidebarShell";

export { SidebarShell };
export { useSidebarShell } from "./sidebar-shell-collapsible";
export type { SidebarShellProps };
