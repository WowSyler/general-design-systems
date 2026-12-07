"use client";

/**
 * TextWorkspace — Etiketli metin alani + eylem cubugu (Yapistir, Yukle,
 * Kopyala, Temizle, Indir) + karakter/kelime/satir sayac seridi.
 * Duzenlenebilir modda KONTROLSUZ `<textarea defaultValue>` kullanir; boylece
 * JS yuklenmeden yazilan metin hidrasyonda kaybolmaz: mount'ta DOM degeri
 * `defaultValue`'dan farkliysa `onValueChange` bir kez cagrilir.
 * readOnly modda `value` gosterilir (cikti alani).
 * Sayaclar `useDeferredValue` ile hesaplanir ve aria-live DEGILDIR.
 * Metinler `labels` prop'undan, verilmeyen anahtarlar `useDsMessages().textWorkspace`
 * sozlugunden gelir (oncelik: `labels` → `DsLocaleProvider` → yerlesik `tr`).
 * Mobil oncelikli: eylem cubugu sarar, dokunmatikte hedefler buyur.
 */
import * as React from "react";
import { cva } from "class-variance-authority";
import { ClipboardPaste, Download, Eraser, Upload } from "lucide-react";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { textWorkspaceMessages } from "@/lib/dict/textWorkspace";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui-extras/copy-button";

export type TextWorkspaceAction = "paste" | "upload" | "copy" | "clear" | "download";

export interface TextWorkspaceLabels {
  paste: string;
  upload: string;
  copy: string;
  copied: string;
  clear: string;
  download: string;
  characters: (n: number) => string;
  words: (n: number) => string;
  lines: (n: number) => string;
}

export interface TextWorkspaceProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Gorunen etiket; textarea'ya htmlFor ile baglidir. */
  label: React.ReactNode;
  textareaId: string;
  /** Metin ezmeleri; verilmeyen anahtarlar `m.textWorkspace` sozlugunden gelir. */
  labels?: Partial<TextWorkspaceLabels>;
  /** Duzenlenebilir mod: kontrolsuz textarea'nin baslangic degeri. */
  defaultValue?: string;
  /** readOnly modda gosterilen deger. */
  value?: string;
  readOnly?: boolean;
  /** Her input'ta ham deger; debounce tuketicide. */
  onValueChange?: (value: string) => void;
  /**
   * Varsayilan: duzenlenebilir → paste, upload, clear; readOnly → copy, download.
   * readOnly modda paste/upload/clear verilse de gosterilmez (degeri degistirirlerdi).
   */
  actions?: Array<TextWorkspaceAction>;
  /** Varsayilan `m.textWorkspace.downloadFileName` (tr "cikti.txt", en "output.txt"). */
  downloadFileName?: string;
  /**
   * Yukleme/surukle-birak icin; varsayilan ".txt,.csv,.json,.md,.xml,.html,.log,text/*".
   * Kesin uygulanir: `text/*` MIME'li dosyalar yalniz `accept` `text/*` (ya da
   * ilgili MIME'yi) iceriyorsa kabul edilir.
   */
  accept?: string;
  /** Dosya `accept` ile eslesmiyorsa veya 5 MB ustuyse. */
  onFileRejected?: (file: File) => void;
  /** Sayac seridinin sagi (or. "✓ 0,4 ms"). */
  footerEnd?: React.ReactNode;
  /** Varsayilan 10. */
  rows?: number;
  /** aria-invalid. */
  invalid?: boolean;
}

const noopSubscribe = () => () => {};
/** Sunucuda ve hidrasyon render'inda false; taze istemci render'inda true. */
function useIsClientRender(): boolean {
  return React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

const DEFAULT_ACCEPT = ".txt,.csv,.json,.md,.xml,.html,.log,text/*";
const MAX_FILE_BYTES = 5 * 1024 * 1024;
/** Degeri degistiren eylemler; readOnly modda gosterilmez. */
const WRITE_ACTIONS: ReadonlySet<TextWorkspaceAction> = new Set(["paste", "upload", "clear"]);

/** Karakter (code point, grafem degil), kelime ve satir sayisi. Bos metin → 0/0/0. */
export function countText(text: string): { characters: number; words: number; lines: number } {
  if (text === "") return { characters: 0, words: 0, lines: 0 };
  let characters = 0;
  for (const _ of text) characters++;
  const trimmed = text.trim();
  const words = trimmed === "" ? 0 : trimmed.split(/\s+/u).length;
  const lines = text.split(/\r\n|\r|\n/).length;
  return { characters, words, lines };
}

/**
 * Dosya kabul kurali: boyut ≤ 5 MB VE `accept` icindeki bir uzanti/MIME ile
 * eslesir (`text/*` gibi joker MIME dahil). `text/*` ayricalikli degildir:
 * dar bir `accept` (or. ".csv") verilirse .txt reddedilir. Varsayilan
 * `accept` `text/*` icerdigi icin varsayilan davranis degismez. `.json`
 * (application/json), Windows'ta `.csv` (application/vnd.ms-excel) ve tipi
 * bos `.md` uzantidan kabul edilir. Surukle-birak `accept`'i atlattigi icin
 * iki yol da bu kontrolden gecer.
 */
function isAcceptedFile(file: File, accept: string): boolean {
  if (file.size > MAX_FILE_BYTES) return false;
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .some((token) => {
      if (token.startsWith(".")) return name.endsWith(token);
      if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
      return type === token;
    });
}

const rootVariants = cva(
  "flex min-w-0 flex-col gap-2 rounded-xl transition-colors",
  {
    variants: {
      dragging: {
        true: "outline-dashed outline-2 outline-offset-2 outline-primary",
        false: "",
      },
    },
    defaultVariants: { dragging: false },
  }
);

const textareaVariants = cva(
  "block w-full min-w-0 resize-y rounded-lg border bg-background px-3 py-2 font-mono text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
  {
    variants: {
      invalid: {
        true: "border-destructive focus-visible:ring-destructive",
        false: "border-input",
      },
      readOnly: {
        true: "bg-muted/40",
        false: "",
      },
    },
    defaultVariants: { invalid: false, readOnly: false },
  }
);

const TextWorkspace = React.forwardRef<HTMLTextAreaElement, TextWorkspaceProps>(
  (
    {
      label,
      textareaId,
      labels: labelsProp,
      defaultValue,
      value,
      readOnly = false,
      onValueChange,
      actions,
      downloadFileName: downloadFileNameProp,
      accept = DEFAULT_ACCEPT,
      onFileRejected,
      footerEnd,
      rows = 10,
      invalid = false,
      className,
      onDragOver,
      onDragLeave,
      onDrop,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ textWorkspace: textWorkspaceMessages });
    const labels: TextWorkspaceLabels = { ...m.textWorkspace };
    if (labelsProp) {
      for (const key of Object.keys(labelsProp) as (keyof TextWorkspaceLabels)[]) {
        const v = labelsProp[key];
        if (v !== undefined) (labels as unknown as Record<string, unknown>)[key] = v;
      }
    }
    const downloadFileName = downloadFileNameProp ?? m.textWorkspace.downloadFileName;
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const mountChecked = React.useRef(false);
    const [editableText, setEditableText] = React.useState(defaultValue ?? "");
    const [dragging, setDragging] = React.useState(false);

    // readOnly → duzenlenebilir: `key="editable"` textarea `defaultValue` ile
    // yeniden mount edilir; sayaclar da ona esitlenir (render sirasinda ayar).
    const [prevReadOnly, setPrevReadOnly] = React.useState(readOnly);
    if (prevReadOnly !== readOnly) {
      setPrevReadOnly(readOnly);
      if (!readOnly) setEditableText(defaultValue ?? "");
    }

    React.useImperativeHandle(ref, () => textareaRef.current as HTMLTextAreaElement);

    const text = readOnly ? (value ?? "") : editableText;
    const deferredText = React.useDeferredValue(text);
    const counts = React.useMemo(() => countText(deferredText), [deferredText]);

    const onValueChangeRef = React.useRef(onValueChange);
    React.useEffect(() => {
      onValueChangeRef.current = onValueChange;
    });

    const commit = React.useCallback((next: string) => {
      setEditableText(next);
      onValueChangeRef.current?.(next);
    }, []);

    // React 19 hidrasyonda (react-dom `initTextarea`) textContent === defaultValue
    // ve bos degilse `textarea.value`'yu textContent'e geri yazar; JS'den once
    // yazilan metin silinir. Effect'ler bundan sonra calisir, bu yuzden DOM
    // degeri SADECE hidrasyon render'inda (host textarea tamamlanmadan once)
    // okunur. State'e yazilmaz (sayaclar SSR HTML'iyle uyusmazdi). Taze istemci
    // mount'unda okunmaz: ayni id'li eski sayfa textarea'si hala DOM'da olabilir.
    const isHydrating = !useIsClientRender();
    const preHydrationValue = React.useRef<string | null | undefined>(undefined);
    if (preHydrationValue.current === undefined) {
      preHydrationValue.current = null;
      if (isHydrating && !readOnly && typeof document !== "undefined") {
        const existing = document.getElementById(textareaId);
        if (existing instanceof HTMLTextAreaElement) preHydrationValue.current = existing.value;
      }
    }

    // Hidrasyondan once yazilan/yapistirilan metni yakala (bir kez).
    React.useEffect(() => {
      if (readOnly || mountChecked.current) return;
      mountChecked.current = true;
      const el = textareaRef.current;
      if (!el) return;
      const initial = defaultValue ?? "";
      const captured = preHydrationValue.current;
      const next = captured != null && captured !== initial ? captured : el.value;
      if (next === initial) return;
      if (el.value !== next) {
        const focused = document.activeElement === el;
        el.value = next;
        if (focused) el.setSelectionRange(next.length, next.length);
      }
      commit(next);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /** Uncontrolled textarea'ya programatik deger yazar ve bildirir. */
    const setValue = React.useCallback(
      (next: string) => {
        const el = textareaRef.current;
        if (el) el.value = next;
        commit(next);
      },
      [commit]
    );

    const resolvedActions: TextWorkspaceAction[] = readOnly
      ? (actions ?? ["copy", "download"]).filter((a) => !WRITE_ACTIONS.has(a))
      : (actions ?? ["paste", "upload", "clear"]);

    const handlePaste = async () => {
      if (readOnly) return;
      try {
        const clip = await navigator.clipboard.readText();
        setValue(clip);
      } catch {
        // Izin yok / desteklenmiyor: sessizce yut, kullanici kendisi yapistirsin.
      }
      textareaRef.current?.focus();
    };

    const readFile = (file: File) => {
      if (readOnly) return;
      if (!isAcceptedFile(file, accept)) {
        onFileRejected?.(file);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") setValue(reader.result);
      };
      reader.readAsText(file);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (file) readFile(file);
    };

    const hasFiles = (event: React.DragEvent) =>
      Array.from(event.dataTransfer?.types ?? []).includes("Files");

    const dropEnabled = !readOnly;

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
      onDragOver?.(event);
      if (!dropEnabled || !hasFiles(event)) return;
      event.preventDefault();
      if (!dragging) setDragging(true);
    };

    const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
      onDragLeave?.(event);
      if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
      setDragging(false);
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
      onDrop?.(event);
      setDragging(false);
      if (!dropEnabled) return;
      const file = event.dataTransfer?.files?.[0];
      if (!file) return;
      event.preventDefault();
      readFile(file);
    };

    const handleClear = () => {
      if (readOnly) return;
      setValue("");
      textareaRef.current?.focus();
    };

    const handleDownload = () => {
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = downloadFileName;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    };

    const actionButton = (key: TextWorkspaceAction) => {
      const common = { type: "button" as const, variant: "ghost" as const, size: "sm" as const };
      switch (key) {
        case "paste":
          return (
            <Button key={key} {...common} onClick={handlePaste}>
              <ClipboardPaste aria-hidden="true" />
              <span>{labels.paste}</span>
            </Button>
          );
        case "upload":
          return (
            <Button key={key} {...common} onClick={() => fileInputRef.current?.click()}>
              <Upload aria-hidden="true" />
              <span>{labels.upload}</span>
            </Button>
          );
        case "copy":
          return (
            <CopyButton
              key={key}
              value={text}
              label={labels.copy}
              copiedLabel={labels.copied}
              variant="ghost"
              size="sm"
            />
          );
        case "clear":
          return (
            <Button key={key} {...common} onClick={handleClear}>
              <Eraser aria-hidden="true" />
              <span>{labels.clear}</span>
            </Button>
          );
        case "download":
          return (
            <Button key={key} {...common} onClick={handleDownload}>
              <Download aria-hidden="true" />
              <span>{labels.download}</span>
            </Button>
          );
        default:
          return null;
      }
    };

    return (
      <div
        className={cn(rootVariants({ dragging }), className)}
        data-dragging={dragging ? "" : undefined}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        {...props}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <label htmlFor={textareaId} className="text-sm font-medium text-foreground">
            {label}
          </label>
          {resolvedActions.length > 0 ? (
            <div className="-me-2 flex flex-wrap items-center gap-1">
              {resolvedActions.map(actionButton)}
            </div>
          ) : null}
        </div>

        {readOnly ? (
          <textarea
            key="read-only"
            ref={textareaRef}
            id={textareaId}
            rows={rows}
            readOnly
            value={text}
            aria-invalid={invalid || undefined}
            spellCheck={false}
            className={textareaVariants({ invalid, readOnly: true })}
          />
        ) : (
          <textarea
            key="editable"
            ref={textareaRef}
            id={textareaId}
            rows={rows}
            defaultValue={defaultValue}
            onInput={(e) => commit(e.currentTarget.value)}
            aria-invalid={invalid || undefined}
            spellCheck={false}
            className={textareaVariants({ invalid, readOnly: false })}
          />
        )}

        {resolvedActions.includes("upload") ? (
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            hidden
            tabIndex={-1}
            onChange={handleFileChange}
          />
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <p className="flex flex-wrap gap-x-3 tabular-nums">
            <span>{labels.characters(counts.characters)}</span>
            <span>{labels.words(counts.words)}</span>
            <span>{labels.lines(counts.lines)}</span>
          </p>
          {footerEnd != null ? <div className="tabular-nums">{footerEnd}</div> : null}
        </div>
      </div>
    );
  }
);
TextWorkspace.displayName = "TextWorkspace";

export { TextWorkspace };
