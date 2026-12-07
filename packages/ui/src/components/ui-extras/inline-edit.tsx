/**
 * InlineEdit — Satır içi düzenlenebilir metin.
 *
 * Görüntü kipinde metin bir düğmedir: tıklama / Enter / Boşluk düzenlemeye geçer.
 * Düzenleme kipinde:
 * - **Enter** kaydeder (`multiline`'da Enter kaydeder, **Shift+Enter** yeni satır),
 * - **Escape** iptal eder (değer geri alınır),
 * - odak dışarı çıkınca (blur) kaydeder (`saveOnBlur={false}` ile kapatılır).
 * Kaydet/iptal sonrası odak görüntü düğmesine döner.
 *
 * - Değer: `value` / `defaultValue` / `onValueChange(next)`; düzenleme kipi:
 *   `editing` / `defaultEditing` / `onEditingChange`.
 * - `validate(next) → string | null | undefined` hata metni döndürürse kipte kalınır
 *   (`aria-invalid` + `aria-describedby`).
 * - `onSave(next)` Promise döndürebilir: beklerken alan salt okunur + "Kaydediliyor"
 *   durumu; reddedilirse kipte kalınır ve hata gösterilir (değer işlenmez).
 */
"use client";

import * as React from "react";
import { Check, Loader2, Pencil, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { inlineEditMessages } from "@/lib/dict/inlineEdit";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Icon } from "@/components/ui/icon";

export interface InlineEditProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  /** Düzenleme kipi (kontrollü). */
  editing?: boolean;
  defaultEditing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  /** Kaydetmeden önce çağrılır; Promise reddedilirse değer işlenmez. */
  onSave?: (next: string) => void | Promise<void>;
  /** Hata metni döndürürse kaydetme engellenir. */
  validate?: (next: string) => string | null | undefined;
  /** Alanın erişilebilir adı (ör. "Proje adı"). */
  label?: string;
  /** Değer boşken görüntüde ve alanda gösterilen metin (sözlüğü ezer). */
  placeholder?: string;
  /** Çok satırlı (Textarea). */
  multiline?: boolean;
  /** Odak dışına çıkınca kaydet. Varsayılan true. */
  saveOnBlur?: boolean;
  /** Düzenlemeye geçince metni seç. Varsayılan true. */
  selectOnEdit?: boolean;
  /** Kaydet / iptal ikon düğmelerini göster (dokunmatik için önerilir). */
  showActions?: boolean;
  disabled?: boolean;
  maxLength?: number;
  /** Görüntü kipindeki içeriği özelleştirir. */
  renderDisplay?: (value: string) => React.ReactNode;
  /** Alan (Input/Textarea) sınıfı. */
  inputClassName?: string;
}

const InlineEdit = React.forwardRef<HTMLDivElement, InlineEditProps>(
  (
    {
      value: valueProp,
      defaultValue = "",
      onValueChange,
      editing: editingProp,
      defaultEditing = false,
      onEditingChange,
      onSave,
      validate,
      label,
      placeholder,
      multiline = false,
      saveOnBlur = true,
      selectOnEdit = true,
      showActions = false,
      disabled = false,
      maxLength,
      renderDisplay,
      inputClassName,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ inlineEdit: inlineEditMessages });
    const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onValueChange });
    const [editing, setEditing] = useControllableState({
      value: editingProp,
      defaultValue: defaultEditing,
      onValueChange: onEditingChange,
    });
    const [draft, setDraft] = React.useState(value);
    const [error, setError] = React.useState<string | null>(null);
    const [saving, setSaving] = React.useState(false);

    const fieldRef = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null);
    const displayRef = React.useRef<HTMLButtonElement>(null);
    /** Escape/kaydet sonrası gelen blur'un yeniden kaydetmesini engeller. */
    const skipBlurRef = React.useRef(false);
    const savingRef = React.useRef(false);
    const restoreFocusRef = React.useRef(false);
    const mountedRef = React.useRef(true);
    React.useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
      };
    }, []);

    const errorId = React.useId();
    const statusId = React.useId();
    const placeholderText = placeholder ?? m.inlineEdit.placeholder;

    // Görüntü kipindeyken taslak her zaman güncel değeri izler (türetilmiş durum).
    if (!editing && draft !== value) setDraft(value);

    // Kipe girişte (ilk render dahil) alanı eşzamanlı odakla; çıkışta istenirse
    // odağı görüntü düğmesine döndür.
    const wasEditing = React.useRef(false);
    React.useLayoutEffect(() => {
      if (editing && !wasEditing.current) {
        setError(null);
        skipBlurRef.current = false;
        const el = fieldRef.current;
        if (el) {
          el.focus();
          if (selectOnEdit) el.select();
        }
      }
      if (!editing && wasEditing.current && restoreFocusRef.current) {
        restoreFocusRef.current = false;
        displayRef.current?.focus();
      }
      wasEditing.current = editing;
    }, [editing, selectOnEdit]);

    const exit = (restoreFocus: boolean) => {
      restoreFocusRef.current = restoreFocus;
      setError(null);
      setEditing(false);
    };

    const cancel = (restoreFocus = true) => {
      if (savingRef.current) return;
      skipBlurRef.current = true;
      setDraft(value);
      exit(restoreFocus);
    };

    const commit = async (restoreFocus: boolean) => {
      if (savingRef.current) return;
      const next = draft;
      if (next === value) {
        skipBlurRef.current = true;
        exit(restoreFocus);
        return;
      }
      const validation = validate?.(next);
      if (validation) {
        setError(validation);
        return;
      }
      if (onSave) {
        savingRef.current = true;
        setSaving(true);
        setError(null);
        try {
          await onSave(next);
        } catch (e) {
          savingRef.current = false;
          if (!mountedRef.current) return;
          setSaving(false);
          setError(e instanceof Error && e.message ? e.message : m.inlineEdit.saveError);
          return;
        }
        savingRef.current = false;
        if (!mountedRef.current) return;
        setSaving(false);
      }
      skipBlurRef.current = true;
      setValue(next);
      exit(restoreFocus);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (e.nativeEvent.isComposing) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        cancel();
      } else if (e.key === "Enter" && !(multiline && e.shiftKey)) {
        e.preventDefault();
        void commit(true);
      }
    };

    // Blur satır (alan + eylem düğmeleri) düzeyinde ele alınır: odak satır içinde
    // kalıyorsa (ör. Tab ile Kaydet/Vazgeç'e) kaydetme/iptal tetiklenmez.
    const rowRef = React.useRef<HTMLDivElement>(null);
    const onRowBlur = (e: React.FocusEvent<HTMLDivElement>) => {
      const next = e.relatedTarget as Node | null;
      if (next && rowRef.current?.contains(next)) return;
      if (skipBlurRef.current || savingRef.current) return;
      if (saveOnBlur) void commit(false);
      else cancel(false);
    };

    if (!editing) {
      const empty = value.length === 0;
      return (
        <div ref={ref} className={cn("inline-flex max-w-full", className)} {...props}>
          <button
            ref={displayRef}
            type="button"
            disabled={disabled}
            onClick={() => setEditing(true)}
            className={cn(
              "group -mx-2 inline-flex min-h-9 max-w-full touch-hitbox items-center gap-2 rounded-md px-2 text-start transition-colors duration-fast",
              "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent",
              multiline ? "whitespace-pre-wrap py-1.5" : "",
            )}
          >
            {label ? <span className="sr-only">{label}: </span> : null}
            <span className={cn("min-w-0", !multiline && "truncate", empty && "text-muted-foreground")}>
              {empty ? placeholderText : renderDisplay ? renderDisplay(value) : value}
            </span>
            <Icon
              as={Pencil}
              size="xs"
              className="text-muted-foreground opacity-0 transition-opacity duration-fast group-hover:opacity-100 group-focus-visible:opacity-100 hover-none:opacity-100"
            />
            <span className="sr-only">{` (${m.inlineEdit.edit})`}</span>
          </button>
        </div>
      );
    }

    const fieldProps = {
      ref: fieldRef,
      value: draft,
      maxLength,
      placeholder: placeholderText,
      "aria-label": label,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": [error && errorId, saving && statusId].filter(Boolean).join(" ") || undefined,
      "aria-busy": saving || undefined,
      readOnly: saving,
      onKeyDown,
      className: cn(saving && "opacity-70", inputClassName),
    };

    return (
      <div ref={ref} className={cn("flex w-full flex-col gap-1", className)} {...props}>
        <div ref={rowRef} onBlur={onRowBlur} className="flex items-start gap-1.5">
          {multiline ? (
            <Textarea {...fieldProps} onChange={(e) => setDraft(e.target.value)} />
          ) : (
            <Input {...fieldProps} onChange={(e) => setDraft(e.target.value)} />
          )}
          {saving ? (
            <span id={statusId} role="status" className="inline-flex h-9 shrink-0 items-center px-1">
              <Loader2 className="size-icon-sm animate-spin text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">{m.inlineEdit.saving}</span>
            </span>
          ) : showActions ? (
            <span className="inline-flex shrink-0 items-center gap-1">
              {[
                {
                  key: "save",
                  label: m.inlineEdit.save,
                  icon: Check,
                  // Odak alana taşınır: kaydetme sürerken düğmeler kalkınca odak kaybolmasın.
                  onClick: () => {
                    fieldRef.current?.focus();
                    void commit(true);
                  },
                },
                { key: "cancel", label: m.inlineEdit.cancel, icon: X, onClick: () => cancel(true) },
              ].map((a) => (
                <button
                  key={a.key}
                  type="button"
                  aria-label={a.label}
                  // Alanın blur'u (kaydet) eylemden önce tetiklenmesin.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={a.onClick}
                  className="inline-flex size-9 touch-hitbox items-center justify-center rounded-md border border-input text-muted-foreground transition-colors duration-fast hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
                >
                  <Icon as={a.icon} size="sm" />
                </button>
              ))}
            </span>
          ) : null}
        </div>
        {error ? (
          <p id={errorId} role="alert" className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
InlineEdit.displayName = "InlineEdit";

export { InlineEdit };
