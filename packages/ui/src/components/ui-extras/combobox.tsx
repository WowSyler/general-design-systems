"use client";

/**
 * Combobox — Aranabilir açılır seçim kutusu.
 * Popover + Command birleşimiyle klasik shadcn combobox deseni:
 * outline tetik butonu, arama girişi, seçili öğede Check işareti.
 */
import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { comboboxMessages } from "@/lib/dict/combobox";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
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

export interface ComboboxOption {
  value: string;
  label: string;
  /**
   * İkinci, soluk satır (0.7) — ör. model kimliği. Seçeneğin erişilebilir açıklamasıdır
   * (`aria-describedby`); ad yalnız `label`'dır. Aramada da eşleşir.
   */
  description?: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  /** Statik önizleme için listeyi açık başlatır. */
  defaultOpen?: boolean;
  disabled?: boolean;
  className?: string;
  /** Erişilebilir ad (görünür bir <label> yoksa). Verilmezse placeholder kullanılır. */
  "aria-label"?: string;
  /** Görünür etiketin id'si (aria-labelledby). */
  "aria-labelledby"?: string;
  /**
   * Açıklama/hata öğelerinin id'leri (0.6). Tetiğe iletilir; `FormControl` içinde
   * `FormDescription` / `FormMessage` bağı otomatik gelir.
   */
  "aria-describedby"?: string;
  /** Bir <label htmlFor> ile eşlemek için tetikleyici id'si. */
  id?: string;
  /** Gecersiz durum: tetikleyicide aria-invalid + destructive cerceve/odak halkasi (FormControl bunu otomatik verir). */
  "aria-invalid"?: boolean | "true" | "false";
  /**
   * Seçili seçeneği yeniden seçmek değeri temizler mi (0.7.1). Varsayılan `true` (önceki davranış: `""`).
   * `false`: değer korunur, liste kapanır, `onValueChange` çağrılmaz.
   */
  allowDeselect?: boolean;
  /** Liste kutusunun (`listbox`) erişilebilir adı (0.7.1; örnek başına). Verilmezse sözlük (`m.commandPalette.suggestions`). */
  listLabel?: string;
}

const Combobox = React.forwardRef<HTMLButtonElement, ComboboxProps>(
  (
    {
      options,
      value,
      onValueChange,
      placeholder: placeholderProp,
      searchPlaceholder: searchPlaceholderProp,
      emptyMessage: emptyMessageProp,
      defaultOpen = false,
      disabled,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      "aria-describedby": ariaDescribedby,
      "aria-invalid": ariaInvalid,
      id,
      allowDeselect = true,
      listLabel,
    },
    ref
  ) => {
    const m = useDsMessagesFor({ combobox: comboboxMessages });
    const placeholder = placeholderProp === undefined ? m.combobox.placeholder : placeholderProp;
    const searchPlaceholder = searchPlaceholderProp === undefined ? m.combobox.searchPlaceholder : searchPlaceholderProp;
    const emptyMessage = emptyMessageProp === undefined ? m.combobox.empty : emptyMessageProp;
    const [open, setOpen] = React.useState(defaultOpen);
    const [internalValue, setInternalValue] = React.useState(value ?? "");
    const currentValue = value ?? internalValue;
    const selected = options.find((option) => option.value === currentValue);
    const uid = React.useId();

    const handleSelect = (next: string) => {
      if (next === currentValue && !allowDeselect) {
        setOpen(false);
        return;
      }
      const resolved = next === currentValue ? "" : next;
      setInternalValue(resolved);
      onValueChange?.(resolved);
      setOpen(false);
    };

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            variant="outline"
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-label={ariaLabelledby || id ? ariaLabel : (ariaLabel ?? placeholder)}
            aria-labelledby={ariaLabelledby}
            aria-describedby={ariaDescribedby}
            aria-invalid={ariaInvalid}
            disabled={disabled}
            className={cn(
              "h-11 w-full justify-between font-normal",
              "aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive",
              !selected && "text-muted-foreground",
              className
            )}
          >
            <span className="truncate">
              {selected ? selected.label : placeholder}
            </span>
            <ChevronsUpDown
              className="ms-2 size-4 shrink-0 opacity-50"
              aria-hidden="true"
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
          <Command>
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList label={listLabel}>
              <CommandEmpty>{emptyMessage}</CommandEmpty>
              <CommandGroup>
                {options.map((option, index) => {
                  const check = (
                    <Check
                      className={cn(
                        "me-2 size-4",
                        option.description ? "shrink-0 self-start mt-0.5" : null,
                        currentValue === option.value
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                      aria-hidden="true"
                    />
                  );
                  if (!option.description) {
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        keywords={[option.label]}
                        onSelect={handleSelect}
                      >
                        {check}
                        {option.label}
                      </CommandItem>
                    );
                  }
                  // 0.7: açıklamalı seçenek — ad etiketten, açıklama ikinci satırdan.
                  const labelId = `${uid}-o${index}`;
                  const descriptionId = `${uid}-d${index}`;
                  return (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      keywords={[option.label, option.description]}
                      onSelect={handleSelect}
                      aria-labelledby={labelId}
                      aria-describedby={descriptionId}
                    >
                      {check}
                      <span className="flex min-w-0 flex-col">
                        <span id={labelId} className="truncate">
                          {option.label}
                        </span>
                        <span id={descriptionId} className="truncate text-xs text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  }
);
Combobox.displayName = "Combobox";

export { Combobox };
