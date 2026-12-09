"use client";

/**
 * MultiSelect — Coklu secim + kaldirilabilir cip (token) girisi.
 * Combobox tek deger secerken bu bilesen birden fazla degeri bir arada tutar:
 * secilenler girisin icinde X ile kaldirilabilir cip olarak gorunur, Popover +
 * Command ile aranabilir bir liste sunulur (secili ogede Check isareti). Opsiyonel
 * creatable ile listede olmayan yeni deger eklenir; maxItems ile secim adedi
 * sinirlanir. value string[] + onValueChange ile kontrollu/kontrolsuz calisir.
 */
import * as React from "react";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { multiSelectMessages } from "@/lib/dict/multiSelect";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface MultiSelectOption {
  value: string;
  label: string;
}

export interface MultiSelectProps {
  options: MultiSelectOption[];
  /** Kontrollu secili degerler. */
  value?: string[];
  /** Kontrolsuz baslangic degerleri. */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  /** Listede olmayan yeni deger eklemeye izin verir. */
  creatable?: boolean;
  /** "Ekle" satirinin etiketini uretir. */
  createLabel?: (query: string) => string;
  /** En fazla secilebilecek oge sayisi. */
  maxItems?: number;
  /** Statik onizleme icin listeyi acik baslatir. */
  defaultOpen?: boolean;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
  /** Erişilebilir ad (görünür bir <label> yoksa). Verilmezse placeholder kullanılır. */
  "aria-label"?: string;
  /** Görünür etiketin id'si (aria-labelledby). */
  "aria-labelledby"?: string;
  /**
   * Açıklama/hata öğelerinin id'leri (0.7). Tetikleyiciye iletilir; `FormControl` içinde
   * `FormDescription` / `FormMessage` bağı otomatik gelir.
   */
  "aria-describedby"?: string;
  /**
   * Çip kaldırma düğmesinin erişilebilir adı (0.7; örnek başına). Metin ya da seçenekten ad üreten
   * fonksiyon (`(item) => \`${item.label} kaldır\``). Verilmezse sözlük (`m.multiSelect.remove`).
   */
  removeLabel?: string | ((item: MultiSelectOption) => string);
  /**
   * `maxItems` sayacının metni (0.7; örnek başına). Metin "3/5 {selectedLabel}" biçiminde sözcüğü,
   * fonksiyon `(count, max) => …` satırın tamamını değiştirir. Verilmezse sözlük (`m.multiSelect.selected`).
   */
  selectedLabel?: string | ((count: number, max: number) => React.ReactNode);
  /** Bir <label htmlFor> ile eşlemek için tetikleyici id'si. */
  id?: string;
  /** Gecersiz durum: tetikleyicide aria-invalid + destructive cerceve/odak halkasi (FormControl bunu otomatik verir). */
  "aria-invalid"?: boolean | "true" | "false";
}

const normalize = (value: string) => value.trim().toLocaleLowerCase("tr-TR");

const MultiSelect = React.forwardRef<HTMLDivElement, MultiSelectProps>(
  (
    {
      options,
      value,
      defaultValue,
      onValueChange,
      placeholder: placeholderProp,
      searchPlaceholder: searchPlaceholderProp,
      emptyMessage: emptyMessageProp,
      creatable = false,
      createLabel: createLabelProp,
      maxItems,
      defaultOpen = false,
      disabled,
      className,
      contentClassName,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      "aria-describedby": ariaDescribedby,
      "aria-invalid": ariaInvalid,
      removeLabel,
      selectedLabel,
      id,
    },
    ref
  ) => {
    const m = useDsMessagesFor({ multiSelect: multiSelectMessages });
    const placeholder = placeholderProp === undefined ? m.multiSelect.placeholder : placeholderProp;
    const searchPlaceholder = searchPlaceholderProp === undefined ? m.multiSelect.searchPlaceholder : searchPlaceholderProp;
    const emptyMessage = emptyMessageProp === undefined ? m.multiSelect.empty : emptyMessageProp;
    const createLabel = createLabelProp === undefined ? m.multiSelect.create : createLabelProp;
    const [open, setOpen] = React.useState(defaultOpen);
    const [uncontrolled, setUncontrolled] = React.useState<string[]>(
      defaultValue ?? []
    );
    const [search, setSearch] = React.useState("");

    const selected = value ?? uncontrolled;
    const atLimit =
      typeof maxItems === "number" && selected.length >= maxItems;

    const labelByValue = React.useMemo(() => {
      const map = new Map<string, string>();
      for (const option of options) map.set(option.value, option.label);
      return map;
    }, [options]);
    const labelFor = (val: string) => labelByValue.get(val) ?? val;

    const commit = (next: string[]) => {
      if (value === undefined) setUncontrolled(next);
      onValueChange?.(next);
    };

    const toggle = (val: string) => {
      if (selected.includes(val)) {
        commit(selected.filter((item) => item !== val));
      } else if (!atLimit) {
        commit([...selected, val]);
      }
    };

    const remove = (val: string) => {
      commit(selected.filter((item) => item !== val));
    };

    const query = search.trim();
    const normalizedQuery = normalize(query);
    const filtered = query
      ? options.filter((option) =>
          normalize(option.label).includes(normalizedQuery)
        )
      : options;

    const exactExists =
      options.some((option) => normalize(option.label) === normalizedQuery) ||
      selected.some((val) => normalize(labelFor(val)) === normalizedQuery);
    const showCreate = creatable && query.length > 0 && !exactExists && !atLimit;

    const create = () => {
      if (!query || atLimit || selected.includes(query)) return;
      commit([...selected, query]);
      setSearch("");
    };

    return (
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (disabled) return;
          setOpen(next);
          if (!next) setSearch("");
        }}
      >
        <PopoverTrigger asChild>
          <div
            ref={ref}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-label={ariaLabelledby || id ? ariaLabel : (ariaLabel ?? placeholder)}
            aria-labelledby={ariaLabelledby}
            aria-describedby={ariaDescribedby}
            aria-invalid={ariaInvalid}
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : 0}
            onKeyDown={(event) => {
              if (disabled) return;
              if (
                event.key === "Enter" ||
                event.key === " " ||
                event.key === "ArrowDown"
              ) {
                event.preventDefault();
                setOpen(true);
              }
            }}
            className={cn(
              "group flex min-h-11 w-full cursor-pointer flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm ring-offset-background transition-all duration-200 hover:border-ring/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=open]:ring-2 data-[state=open]:ring-ring data-[state=open]:ring-offset-2 aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive",
              className
            )}
          >
            {selected.length === 0 ? (
              <span className="text-muted-foreground">{placeholder}</span>
            ) : (
              selected.map((val) => (
                <span
                  key={val}
                  className="inline-flex items-center gap-1 rounded-full bg-secondary py-0.5 ps-2.5 pe-1 text-xs font-medium text-secondary-foreground transition-all duration-200"
                >
                  <span className="max-w-[10rem] truncate">{labelFor(val)}</span>
                  <button
                    type="button"
                    aria-label={
                      typeof removeLabel === "function"
                        ? removeLabel({ value: val, label: labelFor(val) })
                        : (removeLabel ?? m.multiSelect.remove(labelFor(val)))
                    }
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      remove(val);
                    }}
                    className="-me-0.5 inline-flex size-4 touch-hitbox items-center justify-center rounded-full transition-colors duration-200 hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </span>
              ))
            )}
            <ChevronsUpDown
              className="ms-auto size-4 shrink-0 self-center opacity-50"
              aria-hidden="true"
            />
          </div>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className={cn(
            "w-[--radix-popover-trigger-width] p-0",
            contentClassName
          )}
        >
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={searchPlaceholder}
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              {filtered.length === 0 && !showCreate ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  {emptyMessage}
                </p>
              ) : null}
              {showCreate ? (
                <CommandGroup>
                  <CommandItem
                    value={`__create__${query}`}
                    onSelect={create}
                    className="text-primary"
                  >
                    <Plus className="me-2 size-4" aria-hidden="true" />
                    {createLabel(query)}
                  </CommandItem>
                </CommandGroup>
              ) : null}
              {filtered.length > 0 ? (
                <CommandGroup>
                  {filtered.map((option) => {
                    const isSelected = selected.includes(option.value);
                    const isDisabled = !isSelected && atLimit;
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        disabled={isDisabled}
                        // 0.7.1: secili durum ekran okuyucuya. cmdk `aria-selected`i vurgu (aktif satir)
                        // icin kullandigindan secim `aria-checked` ile verilir (ad degismez).
                        aria-checked={isSelected}
                        onSelect={() => toggle(option.value)}
                        className={cn(isDisabled && "opacity-50")}
                      >
                        <Check
                          className={cn(
                            "me-2 size-4 text-primary",
                            isSelected ? "opacity-100" : "opacity-0"
                          )}
                          aria-hidden="true"
                        />
                        <span className="flex-1 truncate">{option.label}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ) : null}
            </CommandList>
            {typeof maxItems === "number" ? (
              <div className="border-t px-3 py-2 text-xs text-muted-foreground">
                {typeof selectedLabel === "function" ? (
                  selectedLabel(selected.length, maxItems)
                ) : (
                  <>
                    <span className="tabular-nums">
                      {selected.length}/{maxItems}
                    </span>{" "}
                    {selectedLabel ?? m.multiSelect.selected}
                  </>
                )}
              </div>
            ) : null}
          </Command>
        </PopoverContent>
      </Popover>
    );
  }
);
MultiSelect.displayName = "MultiSelect";

export { MultiSelect };
