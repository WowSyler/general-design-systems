"use client";

/**
 * NoticeStack — Sayfa altinda ayni anda yalnizca en yuksek oncelikli tek
 * bildirimi gosteren yigin (cerez onayi, adblock, egitim vb. rekabet eden
 * bannerlar icin). `NoticeStackProvider` uygulamayi sarar; her bildirim
 * `useNotice(config)` ile kaydolur (null = kayit yok, unmount'ta kayit silinir).
 * `dismiss` bildirimi kapatir ve siradaki gosterilir. Kayit effect icinde
 * yapilir: SSR'da bildirim render edilmez, hydration uyumsuzlugu olmaz.
 * Kap `role="region"` tasir; guvenli alan alt bosluguyla sabit konumludur.
 */
import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { SafeArea } from "@/components/layout/safe-area";

export interface NoticeConfig {
  id: string;
  /** Yuksek deger once gosterilir. Esitlikte ilk kaydolan gosterilir. */
  priority: number;
  render: (api: { dismiss: () => void }) => React.ReactNode;
}

export interface NoticeStackProviderProps {
  children: React.ReactNode;
  position?: "bottom" | "bottom-start" | "bottom-end";
  /** Region erisilebilir adi. Varsayilan "Bildirimler". */
  label?: string;
  className?: string;
}

interface Entry {
  id: string;
  priority: number;
  render: NoticeConfig["render"];
  seq: number;
}

interface NoticeHandle {
  unregister: () => void;
  update: (patch: { priority: number; render: NoticeConfig["render"] }) => void;
}

interface NoticeContextValue {
  register: (entry: Omit<Entry, "seq">) => NoticeHandle;
  dismiss: (id: string) => void;
}

const NoticeContext = React.createContext<NoticeContextValue | null>(null);

const stackVariants = cva(
  "pointer-events-none focus:outline-none fixed inset-x-0 bottom-0 z-50 flex w-full justify-center px-4 sm:px-0",
  {
    variants: {
      position: {
        bottom: "sm:inset-x-auto sm:left-1/2 sm:max-w-md sm:-translate-x-1/2",
        "bottom-start": "sm:inset-x-auto sm:left-4 sm:max-w-md",
        "bottom-end": "sm:inset-x-auto sm:right-4 sm:max-w-md",
      },
    },
    defaultVariants: { position: "bottom" },
  }
);

const NoticeStackProvider = React.forwardRef<HTMLDivElement, NoticeStackProviderProps>(
  ({ children, position = "bottom", label = "Bildirimler", className }, ref) => {
    const [entries, setEntries] = React.useState<Entry[]>([]);
    const [dismissed, setDismissed] = React.useState<string[]>([]);
    const seq = React.useRef(0);

    const register = React.useCallback((entry: Omit<Entry, "seq">): NoticeHandle => {
      const mine = ++seq.current;
      setEntries((prev) => [...prev.filter((e) => e.id !== entry.id), { ...entry, seq: mine }]);
      return {
        unregister: () => {
          setEntries((prev) => prev.filter((e) => !(e.id === entry.id && e.seq === mine)));
          setDismissed((prev) => prev.filter((id) => id !== entry.id));
        },
        // seq ve dismissed korunur; yalniz oncelik/icerik guncellenir.
        update: (patch) => {
          setEntries((prev) => {
            const cur = prev.find((e) => e.id === entry.id && e.seq === mine);
            if (!cur || (cur.priority === patch.priority && cur.render === patch.render)) return prev;
            return prev.map((e) => (e === cur ? { ...e, ...patch } : e));
          });
        },
      };
    }, []);

    const regionRef = React.useRef<HTMLDivElement | null>(null);
    const restoreFocus = React.useRef(false);
    const activeIdRef = React.useRef<string | undefined>(undefined);

    const dismiss = React.useCallback((id: string) => {
      // Odak kapatilan bildirimin icindeyse, sonraki render'da bolgeye tasinir.
      const el = regionRef.current;
      if (id === activeIdRef.current) {
        restoreFocus.current = !!el && el.contains(document.activeElement);
      }
      setDismissed((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }, []);

    const ctx = React.useMemo(() => ({ register, dismiss }), [register, dismiss]);

    const active = entries
      .filter((e) => !dismissed.includes(e.id))
      .sort((a, b) => b.priority - a.priority || a.seq - b.seq)[0];

    const activeId = active?.id;
    activeIdRef.current = activeId;
    React.useEffect(() => {
      if (restoreFocus.current) {
        restoreFocus.current = false;
        regionRef.current?.focus();
      }
    }, [activeId]);

    return (
      <NoticeContext.Provider value={ctx}>
        {children}
        {active ? (
          <div
            ref={(node) => {
              regionRef.current = node;
              if (typeof ref === "function") ref(node);
              else if (ref) ref.current = node;
            }}
            tabIndex={-1}
            role="region"
            aria-label={label}
            className={cn(stackVariants({ position }), className)}
          >
            <SafeArea sides="bottom" base="1rem" className="pointer-events-auto w-full">
              <React.Fragment key={active.id}>
                {active.render({ dismiss: () => dismiss(active.id) })}
              </React.Fragment>
            </SafeArea>
          </div>
        ) : null}
      </NoticeContext.Provider>
    );
  }
);
NoticeStackProvider.displayName = "NoticeStackProvider";

/**
 * Bildirimi kaydeder. `null` kayit yok demektir; unmount'ta kayit silinir.
 * `priority` ve `render` degisince kayit yerinde guncellenir (sira ve
 * kapatilmis durumu korunur); yalniz `id` degisince yeniden kaydolur.
 */
function useNotice(notice: NoticeConfig | null): void {
  const ctx = React.useContext(NoticeContext);
  const id = notice?.id ?? null;
  const priority = notice?.priority ?? 0;
  const render = notice?.render ?? null;
  const register = ctx?.register;
  const handle = React.useRef<NoticeHandle | null>(null);
  const latest = React.useRef({ priority, render });
  latest.current = { priority, render };

  React.useEffect(() => {
    if (!register || id === null) return;
    const h = register({
      id,
      priority: latest.current.priority,
      render: latest.current.render as NoticeConfig["render"],
    });
    handle.current = h;
    return () => {
      handle.current = null;
      h.unregister();
    };
  }, [register, id]);

  React.useEffect(() => {
    if (render) handle.current?.update({ priority, render });
  }, [priority, render]);
}

export { NoticeStackProvider, useNotice };
