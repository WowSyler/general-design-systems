"use client";

/**
 * TagInput — Serbest metinli etiket (token) girişi + isteğe bağlı öneriler.
 *
 * - Enter veya ayırıcı (varsayılan virgül/noktalı virgül) etiket ekler; boş girişte
 *   Backspace son etiketi kaldırır. Yapıştırılan metin ayırıcı/satır sonlarından bölünür.
 * - Tekrarlar (büyük/küçük harf duyarsız, Türkçe kurallarıyla) eklenmez; `max` sınırı;
 *   `validate(tag, mevcut)` → `false` (geçersiz) ya da hata metni döndürebilir.
 * - `suggestions` verilirse giriş WAI-ARIA combobox desenini uygular (liste kutusu,
 *   Yukarı/Aşağı ile gezinme, Enter ile seçme, Escape ile kapatma).
 * - `allowCustom={false}` yalnız önerilerden seçime izin verir.
 * - `value` + `defaultValue` + `onValueChange(string[])`. Eklemeler/kaldırmalar ve hatalar
 *   canlı bölgeden duyurulur.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { tagInputMessages } from "@/lib/dict/tagInput";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Tag } from "@/components/ui-extras/tag";
import { Button } from "@/components/ui/button";

/**
 * Tekrar karşılaştırma anahtarı: Türkçe küçük harf + noktasız ı → i katlaması; böylece
 * "VINTAGE" ile "vintage", "İpek" ile "ipek" aynı sayılır.
 */
export function tagKey(tag: string): string {
  return tag.normalize("NFC").trim().toLocaleLowerCase("tr-TR").replace(/ı/g, "i");
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Metni ayırıcılara ve satır sonlarına göre böler, boşlukları kırpar, boşları atar. */
export function splitTags(text: string, separators: readonly string[] = [",", ";"]): string[] {
  const pattern = new RegExp(`[\\n\\r\\t${separators.map(escapeRegExp).join("")}]+`);
  return text
    .split(pattern)
    .map((part) => part.trim())
    .filter(Boolean);
}

export interface TagInputProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  /** Öneri listesi (combobox). */
  suggestions?: string[];
  /** Önerilerde gösterilecek azami satır. Varsayılan 8. */
  maxSuggestions?: number;
  /** Öneri dışı serbest metin eklenebilir mi. Varsayılan true. */
  allowCustom?: boolean;
  /** En fazla etiket sayısı. */
  max?: number;
  /** Doğrulama: false → geçersiz, string → hata metni, true/undefined → geçerli. */
  validate?: (tag: string, current: readonly string[]) => boolean | string | undefined;
  /** Eklemeden önce etiketi dönüştür (ör. küçük harf). Varsayılan: kırpma. */
  transform?: (tag: string) => string;
  /** Ekleme tetikleyen ayırıcı karakterler. Varsayılan [",", ";"]. */
  separators?: string[];
  /** Odak ayrılırken yazılanı ekle. Varsayılan false. */
  addOnBlur?: boolean;
  placeholder?: string;
  disabled?: boolean;
  /** İç `<input>` kimliği (`<label htmlFor>` için). */
  id?: string;
  /** Form alanı adı: her etiket aynı adla gizli bir `<input>` olarak gönderilir. */
  name?: string;
  "aria-invalid"?: boolean;
  tagVariant?: "default" | "primary" | "outline";
  /**
   * Etiket kaldırma düğmesinin erişilebilir adı (0.7; örnek başına). Metin ya da etiketten ad
   * üreten fonksiyon. Verilmezse sözlük (`m.tagInput.remove`).
   */
  removeLabel?: string | ((tag: string) => string);
  /**
   * Görünür "Ekle" düğmesi (0.7). Varsayılan false: ekleme Enter / ayırıcı ile. Dokunmatik
   * klavyesinde Enter'ı bulmakta zorlanan kullanıcılar ve keşfedilebilirlik için.
   */
  showAddButton?: boolean;
  /** "Ekle" düğmesinin metni / adı (0.7; `showAddButton`). Verilmezse sözlük (`m.tagInput.addButton`). */
  addLabel?: string;
}

const TagInput = React.forwardRef<HTMLDivElement, TagInputProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      suggestions,
      maxSuggestions = 8,
      allowCustom = true,
      max,
      validate,
      transform,
      separators = [",", ";"],
      addOnBlur = false,
      placeholder,
      disabled = false,
      id,
      name,
      tagVariant = "default",
      removeLabel,
      showAddButton = false,
      addLabel,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      "aria-describedby": ariaDescribedby,
      "aria-invalid": ariaInvalid,
      onClick,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ tagInput: tagInputMessages });
    const uid = React.useId();
    const inputId = id ?? `${uid}-input`;
    const listId = `${uid}-listbox`;
    const errorId = `${uid}-error`;
    const inputRef = React.useRef<HTMLInputElement>(null);

    const [tags, setTags] = useControllableState<string[]>({
      value,
      defaultValue: defaultValue ?? [],
      onValueChange,
    });
    const [text, setText] = React.useState("");
    const [open, setOpen] = React.useState(false);
    const [activeIndex, setActiveIndex] = React.useState(-1);
    const [error, setError] = React.useState<string | null>(null);
    const [announcement, setAnnouncement] = React.useState("");

    const hasSuggestions = suggestions !== undefined;
    const selectedKeys = React.useMemo(() => new Set(tags.map(tagKey)), [tags]);
    const query = tagKey(text);
    const options = React.useMemo(() => {
      if (!suggestions) return [];
      return suggestions
        .filter((s) => !selectedKeys.has(tagKey(s)) && (!query || tagKey(s).includes(query)))
        .slice(0, maxSuggestions);
    }, [suggestions, selectedKeys, query, maxSuggestions]);
    const expanded = hasSuggestions && open && options.length > 0 && !disabled;
    const suggestionKeys = React.useMemo(
      () => new Set((suggestions ?? []).map(tagKey)),
      [suggestions]
    );

    /** Etiketleri sırayla dener; geçerlileri tek seferde ekler. Eklenen sayısını döndürür. */
    const addTags = (raw: string[]): number => {
      const next = tags.slice();
      const keys = new Set(next.map(tagKey));
      const added: string[] = [];
      let firstError: string | null = null;
      for (const candidate of raw) {
        const tag = transform ? transform(candidate.trim()) : candidate.trim();
        if (!tag) continue;
        const key = tagKey(tag);
        if (keys.has(key)) {
          firstError ??= m.tagInput.duplicate(tag);
          continue;
        }
        if (!allowCustom && !suggestionKeys.has(key)) {
          firstError ??= m.tagInput.invalid;
          continue;
        }
        if (max !== undefined && next.length >= max) {
          firstError ??= m.tagInput.max(max);
          break;
        }
        const verdict = validate?.(tag, next);
        if (verdict === false || typeof verdict === "string") {
          firstError ??= typeof verdict === "string" ? verdict : m.tagInput.invalid;
          continue;
        }
        keys.add(key);
        next.push(tag);
        added.push(tag);
      }
      setError(firstError);
      if (added.length > 0) {
        setTags(next);
        setAnnouncement(added.map((tag) => m.tagInput.added(tag)).join(". "));
      } else if (firstError) {
        setAnnouncement(firstError);
      }
      return added.length;
    };

    const removeAt = (index: number) => {
      const tag = tags[index];
      if (tag === undefined) return;
      setTags(tags.filter((_, i) => i !== index));
      setError(null);
      setAnnouncement(m.tagInput.removed(tag));
    };

    /** Yazılanı ekler; hiçbiri eklenemezse metin düzeltilebilsin diye kalır. */
    const commitText = (raw = text) => {
      const parts = splitTags(raw, separators);
      if (parts.length === 0) return;
      if (addTags(parts) > 0) setText("");
      setActiveIndex(-1);
    };

    const pickOption = (index: number) => {
      const option = options[index];
      if (option === undefined) return;
      addTags([option]);
      setText("");
      setActiveIndex(-1);
      inputRef.current?.focus();
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.nativeEvent.isComposing) return;
      const key = event.key;
      if (key === "Enter") {
        if (expanded && activeIndex >= 0) {
          event.preventDefault();
          pickOption(activeIndex);
        } else if (text.trim()) {
          event.preventDefault();
          commitText();
        }
        return;
      }
      if (separators.includes(key)) {
        event.preventDefault();
        commitText();
        return;
      }
      if (key === "Backspace" && text === "" && tags.length > 0) {
        event.preventDefault();
        removeAt(tags.length - 1);
        return;
      }
      if (!hasSuggestions) return;
      if (key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
        setActiveIndex((i) => (options.length === 0 ? -1 : (i + 1) % options.length));
      } else if (key === "ArrowUp") {
        event.preventDefault();
        setOpen(true);
        setActiveIndex((i) => (options.length === 0 ? -1 : i <= 0 ? options.length - 1 : i - 1));
      } else if (key === "Escape" && expanded) {
        event.preventDefault();
        setOpen(false);
        setActiveIndex(-1);
      }
    };

    const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      // Mobil klavyeler keydown'da ayırıcıyı bildirmeyebilir: metinde ayırıcı varsa böl
      if (separators.some((sep) => next.includes(sep))) {
        const endsWithSeparator = separators.some((sep) => next.endsWith(sep));
        const parts = splitTags(next, separators);
        const rest = endsWithSeparator ? "" : (parts.pop() ?? "");
        if (parts.length > 0) addTags(parts);
        setText(rest);
      } else {
        setText(next);
        if (error) setError(null);
      }
      setOpen(true);
      setActiveIndex(-1);
    };

    const onPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
      const pasted = event.clipboardData.getData("text");
      if (!/[\n\r\t]/.test(pasted) && !separators.some((sep) => pasted.includes(sep))) return;
      event.preventDefault();
      addTags(splitTags(`${text}${pasted}`, separators));
      setText("");
    };

    const describedBy = [ariaDescribedby, error ? errorId : null].filter(Boolean).join(" ") || undefined;
    const activeOptionId = expanded && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined;

    return (
      <div className="relative">
        <div
          ref={ref}
          onClick={(event) => {
            onClick?.(event);
            if (!disabled && event.target === event.currentTarget) inputRef.current?.focus();
          }}
          data-disabled={disabled || undefined}
          // Kutunun boş alanına tıklamak iç <input>'a odaklanır: kutunun tamamı
          // giriş alanının dokunma hedefidir (dokunmatikte Input gibi ≥44px).
          data-touch-target=""
          className={cn(
            "flex min-h-9 pointer-coarse:min-h-11 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 text-sm shadow-sm ring-offset-background transition-colors duration-200 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:border-ring/60 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
            (error || ariaInvalid) && "border-destructive focus-within:ring-destructive",
            className
          )}
          {...props}
        >
          {tags.map((tag, index) => (
            <Tag
              key={`${tagKey(tag)}-${index}`}
              label={tag}
              variant={tagVariant}
              onRemove={disabled ? undefined : () => removeAt(index)}
              removeLabel={
                typeof removeLabel === "function"
                  ? removeLabel(tag)
                  : (removeLabel ?? m.tagInput.remove(tag))
              }
            />
          ))}
          {name
            ? tags.map((tag, index) => (
                <input key={`h-${tagKey(tag)}-${index}`} type="hidden" name={name} value={tag} />
              ))
            : null}
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            value={text}
            disabled={disabled}
            autoComplete="off"
            enterKeyHint="enter"
            placeholder={tags.length === 0 ? (placeholder ?? m.tagInput.placeholder) : undefined}
            aria-label={ariaLabelledby ? undefined : (ariaLabel ?? (id ? undefined : (placeholder ?? m.tagInput.placeholder)))}
            aria-labelledby={ariaLabelledby}
            aria-describedby={describedBy}
            aria-invalid={error || ariaInvalid ? true : undefined}
            {...(hasSuggestions
              ? {
                  role: "combobox",
                  "aria-autocomplete": "list" as const,
                  "aria-expanded": expanded,
                  "aria-controls": listId,
                  "aria-activedescendant": activeOptionId,
                }
              : {})}
            onChange={onChange}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            onFocus={() => setOpen(true)}
            onBlur={() => {
              setOpen(false);
              setActiveIndex(-1);
              if (addOnBlur && text.trim()) commitText();
            }}
            className="min-w-24 flex-1 bg-transparent px-1 py-0.5 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          />
          {showAddButton ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              // Odak girişte kalsın (addOnBlur ile çift ekleme olmasın); tık yine ekler.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                commitText();
                inputRef.current?.focus();
              }}
              disabled={disabled || !text.trim()}
              className="h-7 shrink-0 touch-hitbox"
            >
              {addLabel ?? m.tagInput.addButton}
            </Button>
          ) : null}
        </div>
        {hasSuggestions ? (
          <ul
            id={listId}
            role="listbox"
            aria-label={m.tagInput.suggestions}
            hidden={!expanded}
            className="absolute inset-x-0 top-full z-dropdown mt-1 max-h-60 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
          >
            {options.map((option, index) => (
              <li
                key={option}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pickOption(index)}
                onMouseEnter={() => setActiveIndex(index)}
                className={cn(
                  "cursor-pointer rounded-sm px-2 py-1.5 text-sm pointer-coarse:min-h-11 pointer-coarse:py-3",
                  index === activeIndex && "bg-accent text-accent-foreground"
                )}
              >
                {option}
              </li>
            ))}
          </ul>
        ) : null}
        {error ? (
          <p id={errorId} className="mt-1 text-xs text-destructive">
            {error}
          </p>
        ) : null}
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </div>
      </div>
    );
  }
);
TagInput.displayName = "TagInput";

export { TagInput };
