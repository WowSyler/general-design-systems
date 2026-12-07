"use client";

/**
 * NoticeStack — Sayfa altinda ayni anda yalnizca en yuksek oncelikli tek
 * bildirimi gosteren yigin (cerez onayi, adblock, egitim vb. rekabet eden
 * bannerlar icin). `NoticeStackProvider` uygulamayi sarar; her bildirim
 * `useNotice(config)` ile kaydolur (null = kayit yok, unmount'ta kayit silinir).
 * `dismiss` bildirimi kapatir ve siradaki gosterilir. Kayit effect icinde
 * yapilir: SSR'da bildirim render edilmez, hydration uyumsuzlugu olmaz.
 * Kap `role="region"` tasir; guvenli alan alt bosluguyla sabit konumludur.
 * Her bildirimin `render`'i kendi hata sinirinda calisir: hata atan bildirim
 * gizlenir (kapatilmis sayilir), siradaki gosterilir, uygulama cokmez.
 */
import * as React from "react";
import { cva } from "class-variance-authority";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { noticeStackMessages } from "@/lib/dict/noticeStack";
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
  /** Region erisilebilir adi. Varsayilan `m.noticeStack.label` ("Bildirimler"). */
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

/** `render`'i bir alt bilesende cagirir: hata siniri ancak boyle yakalayabilir. */
function NoticeContent({ render, dismiss }: { render: NoticeConfig["render"]; dismiss: () => void }) {
  return <>{render({ dismiss })}</>;
}

interface NoticeBoundaryProps {
  onError: () => void;
  children: React.ReactNode;
}

/** Tek bildirimin hata siniri; hata atinca hicbir sey render etmez ve bildirir. */
class NoticeBoundary extends React.Component<NoticeBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render(): React.ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

const stackVariants = cva(
  "pointer-events-none focus:outline-none fixed inset-x-0 bottom-0 z-sticky flex w-full justify-center px-4 sm:px-0",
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
  ({ children, position = "bottom", label: labelProp, className }, ref) => {
    const m = useDsMessagesFor({ noticeStack: noticeStackMessages });
    const label = labelProp ?? m.noticeStack.label;
    const [entries, setEntries] = React.useState<Entry[]>([]);
    const [dismissed, setDismissed] = React.useState<string[]>([]);
    // render'i hata atan bildirimler; kapatilmis gibi gizlenir.
    const [failed, setFailed] = React.useState<string[]>([]);
    const seq = React.useRef(0);

    const register = React.useCallback((entry: Omit<Entry, "seq">): NoticeHandle => {
      const mine = ++seq.current;
      setEntries((prev) => [...prev.filter((e) => e.id !== entry.id), { ...entry, seq: mine }]);
      return {
        unregister: () => {
          setEntries((prev) => prev.filter((e) => !(e.id === entry.id && e.seq === mine)));
          setDismissed((prev) => prev.filter((id) => id !== entry.id));
          setFailed((prev) => prev.filter((id) => id !== entry.id));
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
    // Odagi bolgeye geri tasimayi bekleyen (kapatilan aktif) bildirimin id'si.
    const restoreFocusFor = React.useRef<string | null>(null);
    const activeIdRef = React.useRef<string | undefined>(undefined);

    const dismiss = React.useCallback((id: string) => {
      // Yalniz AKTIF bildirim, odak icindeyken kapatilirsa: odak bolgeye tasinir.
      // Aktif olmayan bir bildirimin kapatilmasi bayragi hic kurmaz.
      const el = regionRef.current;
      if (id === activeIdRef.current && !!el && el.contains(document.activeElement)) {
        restoreFocusFor.current = id;
      }
      setDismissed((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }, []);

    const markFailed = React.useCallback((id: string) => {
      setFailed((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }, []);

    const ctx = React.useMemo(() => ({ register, dismiss }), [register, dismiss]);

    const active = entries
      .filter((e) => !dismissed.includes(e.id) && !failed.includes(e.id))
      .sort((a, b) => b.priority - a.priority || a.seq - b.seq)[0];

    const activeId = active?.id;
    activeIdRef.current = activeId;
    // Her commit'te: bayrak en fazla bir commit yasar, asla bayatlamaz.
    React.useEffect(() => {
      const pending = restoreFocusFor.current;
      if (pending === null) return;
      restoreFocusFor.current = null;
      if (pending !== activeId) regionRef.current?.focus();
    });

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
              <NoticeBoundary key={active.id} onError={() => markFailed(active.id)}>
                <NoticeContent render={active.render} dismiss={() => dismiss(active.id)} />
              </NoticeBoundary>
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
