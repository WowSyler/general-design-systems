/**
 * Toast kuyruğu — React'ten bağımsız saf store. `ToastProvider` bunu
 * `useSyncExternalStore` ile okur; mantık (kuyruk, azami görünür sayısı,
 * zamanlayıcılar, duraklatma) burada test edilir.
 *
 * - FIFO: ilk `max` açık toast görünür, gerisi sırada bekler. Görünür olan
 *   kapanınca sıradaki öne geçer ve zamanlayıcısı o an başlar.
 * - `dismiss(id)` toast'u "kapanıyor" durumuna alır (çıkış animasyonu için
 *   görünür kalır), `exitDuration` sonra (ya da host `remove(id)` çağırınca)
 *   listeden silinir.
 * - `duration` <= 0 ya da Infinity → otomatik kapanmaz.
 * - Aynı `id` ile `add` mevcut toast'u günceller ve süresini sıfırlar
 *   (ör. "Yükleniyor…" → "Kaydedildi").
 */

export type ToastTone = "neutral" | "primary" | "success" | "warning" | "destructive" | "info";

export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface ToastOptions {
  /** Verilirse aynı id'li toast güncellenir. */
  id?: string;
  title?: string;
  description?: string;
  /** Varsayılan "neutral". */
  tone?: ToastTone;
  /** Tek eylem (ör. "Geri al"). Basılınca çağrılır ve toast kapanır. */
  action?: ToastAction;
  /** ms; varsayılan 4000 (eylemliyse 6000). <= 0 / Infinity → kalıcı. */
  duration?: number;
  /** Haptik geri bildirim (ton → success/warning/error); varsayılan true. */
  haptic?: boolean;
  /** Toast kapanmaya başladığında (süre, kaydırma, kapat, eylem) çağrılır. */
  onDismiss?: (id: string) => void;
}

export interface ToastRecord {
  id: string;
  title?: string;
  description?: string;
  tone: ToastTone;
  action?: ToastAction;
  duration: number;
  haptic: boolean;
  onDismiss?: (id: string) => void;
  /** false → çıkış animasyonu sürüyor. */
  open: boolean;
  /** Güncellemede artar (host animasyonu yeniden başlatabilir). */
  version: number;
}

export interface ToastState {
  /** Açık + kapanmakta olan tüm toast'lar (FIFO). */
  toasts: ReadonlyArray<ToastRecord>;
  /** Şu an çizilenler: ilk `max` açık + kapanmakta olanlar (sıra korunur). */
  visible: ReadonlyArray<ToastRecord>;
  /** Sırada bekleyen açık toast sayısı. */
  queued: number;
}

export interface ToastStoreOptions {
  /** Aynı anda görünür azami toast; varsayılan 3. */
  max?: number;
  /** Varsayılan süre (ms); varsayılan 4000. */
  duration?: number;
  /** Eylemli toast'ların varsayılan süresi; varsayılan 6000. */
  actionDuration?: number;
  /** Kapanış → silme arası (çıkış animasyonu payı); varsayılan 250. */
  exitDuration?: number;
}

export interface ToastStore {
  getSnapshot(): ToastState;
  subscribe(listener: () => void): () => void;
  /** Toast ekler (ya da aynı id'yi günceller); id döndürür. */
  add(options: ToastOptions): string;
  /** Kapatır; id verilmezse hepsini. */
  dismiss(id?: string): void;
  /** Hemen siler (çıkış animasyonu bitti). */
  remove(id: string): void;
  /** Zamanlayıcıyı duraklatır (ör. kaydırma sürerken). */
  pause(id: string): void;
  resume(id: string): void;
  setOptions(options: ToastStoreOptions): void;
  /** Tüm zamanlayıcıları temizler. */
  destroy(): void;
}

const DEFAULTS: Required<ToastStoreOptions> = { max: 3, duration: 4000, actionDuration: 6000, exitDuration: 250 };

interface TimerEntry {
  handle: ReturnType<typeof setTimeout> | null;
  remaining: number;
  startedAt: number;
  paused: boolean;
}

let idSeq = 0;

function isTimed(duration: number): boolean {
  return Number.isFinite(duration) && duration > 0;
}

export function createToastStore(initial: ToastStoreOptions = {}): ToastStore {
  let options: Required<ToastStoreOptions> = { ...DEFAULTS, ...initial };
  let toasts: ToastRecord[] = [];
  let snapshot: ToastState = { toasts: [], visible: [], queued: 0 };
  const listeners = new Set<() => void>();
  const timers = new Map<string, TimerEntry>();
  const removals = new Map<string, ReturnType<typeof setTimeout>>();

  function computeSnapshot(): ToastState {
    const max = Math.max(1, options.max);
    let shownOpen = 0;
    const visible: ToastRecord[] = [];
    let queued = 0;
    for (const t of toasts) {
      if (!t.open) {
        visible.push(t);
      } else if (shownOpen < max) {
        shownOpen += 1;
        visible.push(t);
      } else {
        queued += 1;
      }
    }
    return { toasts: toasts.slice(), visible, queued };
  }

  function clearTimer(id: string): void {
    const entry = timers.get(id);
    if (entry?.handle) clearTimeout(entry.handle);
    timers.delete(id);
  }

  function startTimer(id: string, ms: number): void {
    const entry: TimerEntry = { handle: null, remaining: ms, startedAt: Date.now(), paused: false };
    entry.handle = setTimeout(() => {
      timers.delete(id);
      dismiss(id);
    }, ms);
    timers.set(id, entry);
  }

  /** Görünür + açık + süreli toast'ların zamanlayıcısını başlatır. */
  function syncTimers(): void {
    for (const t of snapshot.visible) {
      if (!t.open || !isTimed(t.duration) || timers.has(t.id)) continue;
      startTimer(t.id, t.duration);
    }
  }

  function emit(): void {
    snapshot = computeSnapshot();
    syncTimers();
    for (const l of Array.from(listeners)) l();
  }

  function scheduleRemoval(id: string): void {
    const prev = removals.get(id);
    if (prev) clearTimeout(prev);
    if (options.exitDuration <= 0) {
      remove(id);
      return;
    }
    removals.set(
      id,
      setTimeout(() => {
        removals.delete(id);
        remove(id);
      }, options.exitDuration),
    );
  }

  function add(input: ToastOptions): string {
    const id = input.id ?? `ds-toast-${++idSeq}`;
    const duration = input.duration ?? (input.action ? options.actionDuration : options.duration);
    const existing = toasts.find((t) => t.id === id);
    const record: ToastRecord = {
      id,
      title: input.title,
      description: input.description,
      tone: input.tone ?? "neutral",
      action: input.action,
      duration,
      haptic: input.haptic ?? true,
      onDismiss: input.onDismiss,
      open: true,
      version: existing ? existing.version + 1 : 0,
    };
    if (existing) {
      clearTimer(id);
      const removal = removals.get(id);
      if (removal) {
        clearTimeout(removal);
        removals.delete(id);
      }
      toasts = toasts.map((t) => (t.id === id ? record : t));
    } else {
      toasts = [...toasts, record];
    }
    emit();
    return id;
  }

  function dismiss(id?: string): void {
    const targets = toasts.filter((t) => t.open && (id === undefined || t.id === id));
    if (targets.length === 0) return;
    const ids = new Set(targets.map((t) => t.id));
    toasts = toasts.map((t) => (ids.has(t.id) ? { ...t, open: false } : t));
    for (const t of targets) clearTimer(t.id);
    emit();
    for (const t of targets) {
      t.onDismiss?.(t.id);
      scheduleRemoval(t.id);
    }
  }

  function remove(id: string): void {
    if (!toasts.some((t) => t.id === id)) return;
    clearTimer(id);
    const removal = removals.get(id);
    if (removal) {
      clearTimeout(removal);
      removals.delete(id);
    }
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }

  function pause(id: string): void {
    const entry = timers.get(id);
    if (!entry || entry.paused) return;
    if (entry.handle) clearTimeout(entry.handle);
    entry.handle = null;
    entry.remaining = Math.max(0, entry.remaining - (Date.now() - entry.startedAt));
    entry.paused = true;
  }

  function resume(id: string): void {
    const entry = timers.get(id);
    if (!entry || !entry.paused) return;
    entry.paused = false;
    entry.startedAt = Date.now();
    entry.handle = setTimeout(() => {
      timers.delete(id);
      dismiss(id);
    }, entry.remaining);
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    add,
    dismiss,
    remove,
    pause,
    resume,
    setOptions(next) {
      const merged = { ...options, ...next };
      if (merged.max === options.max && merged.duration === options.duration && merged.actionDuration === options.actionDuration && merged.exitDuration === options.exitDuration) return;
      options = merged;
      emit();
    },
    destroy() {
      for (const id of Array.from(timers.keys())) clearTimer(id);
      for (const h of removals.values()) clearTimeout(h);
      removals.clear();
    },
  };
}
