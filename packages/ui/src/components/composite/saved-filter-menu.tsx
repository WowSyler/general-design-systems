"use client";

/**
 * SavedFilterMenu — Kayıtlı filtre ön ayarları (FilterToolbar'ın yanında).
 *
 * Tetik düğmesi FilterToolbar düğmeleriyle aynı yükseklikte (`Button variant="outline"`);
 * açılan Popover'da:
 * - Ön ayar listesi: ada basmak uygular (`value` + `defaultValue` + `onValueChange(id)`),
 *   uygulanan satır işaretlidir (aria-pressed).
 * - Yıldız düğmesi varsayılan ön ayarı belirler/kaldırır (`onDefaultChange(id | null)`).
 * - Kalem: satır içinde yeniden adlandırma (`onRename`), çöp kutusu: silme (`onDelete`).
 * - "Mevcut filtreyi kaydet" (`onSave(name)`, `canSave`): ad istemi satır içinde açılır;
 *   boş ad ve aynı ad (büyük/küçük harf duyarsız) reddedilir.
 * Menü rolleri yerine düz düğmeler kullanılır: satır başına birden çok eylem iç içe
 * etkileşimli öğe sorunu yaratmadan Tab ile gezilebilir. Açık/kapalı: `open` + `defaultOpen`
 * + `onOpenChange`.
 */
import * as React from "react";
import { Bookmark, Check, Pencil, Plus, Star, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { savedFilterMenuMessages } from "@/lib/dict/savedFilterMenu";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface SavedFilterPreset {
  id: string;
  name: string;
  /** Kısa özet (ör. "Beden M · 0–500 ₺"). */
  description?: string;
  isDefault?: boolean;
}

export interface SavedFilterMenuProps {
  presets: SavedFilterPreset[];
  /** Uygulanan ön ayar kimliği (kontrollü). */
  value?: string | null;
  defaultValue?: string | null;
  /** Ön ayar uygulanınca. */
  onValueChange?: (id: string | null) => void;
  /** Verilirse "Mevcut filtreyi kaydet" eylemi. */
  onSave?: (name: string) => void;
  /** Şu anki filtreler kaydedilebilir mi (ör. aktif filtre var). Varsayılan true. */
  canSave?: boolean;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
  onDefaultChange?: (id: string | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Tetik etiketi; verilmezse sözlükten. */
  triggerLabel?: string;
  /** Tetikte etiket metni gizlensin (yalnız ikon; erişilebilir ad korunur). */
  iconOnly?: boolean;
  align?: "start" | "center" | "end";
  disabled?: boolean;
  className?: string;
}

const nameKey = (name: string) => name.trim().toLocaleLowerCase("tr-TR").replace(/ı/g, "i");

const iconButton =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground ring-offset-background transition-colors duration-200 pointer-coarse:min-h-11 pointer-coarse:min-w-11 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

interface NameFormProps {
  initial: string;
  existing: SavedFilterPreset[];
  ignoreId?: string;
  onSubmit: (name: string) => void;
  onCancel: () => void;
}

function NameForm({ initial, existing, ignoreId, onSubmit, onCancel }: NameFormProps) {
  const m = useDsMessagesFor({ savedFilterMenu: savedFilterMenuMessages });
  const uid = React.useId();
  const [name, setName] = React.useState(initial);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <form
      className="space-y-2 p-1"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        const trimmed = name.trim();
        if (!trimmed) return setError(m.savedFilterMenu.nameRequired);
        if (existing.some((p) => p.id !== ignoreId && nameKey(p.name) === nameKey(trimmed))) {
          return setError(m.savedFilterMenu.nameTaken);
        }
        onSubmit(trimmed);
      }}
    >
      <Input
        ref={inputRef}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          if (error) setError(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            onCancel();
          }
        }}
        placeholder={m.savedFilterMenu.namePlaceholder}
        aria-label={m.savedFilterMenu.nameLabel}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${uid}-error` : undefined}
        className="h-8"
      />
      {error ? (
        <p id={`${uid}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          {m.savedFilterMenu.cancel}
        </Button>
        <Button type="submit" size="sm">
          {m.savedFilterMenu.save}
        </Button>
      </div>
    </form>
  );
}

const SavedFilterMenu = React.forwardRef<HTMLButtonElement, SavedFilterMenuProps>(
  (
    {
      presets,
      value,
      defaultValue,
      onValueChange,
      onSave,
      canSave = true,
      onRename,
      onDelete,
      onDefaultChange,
      open,
      defaultOpen,
      onOpenChange,
      triggerLabel,
      iconOnly = false,
      align = "end",
      disabled,
      className,
    },
    ref
  ) => {
    const m = useDsMessagesFor({ savedFilterMenu: savedFilterMenuMessages });
    const [isOpen, setOpen] = useControllableState<boolean>({
      value: open,
      defaultValue: defaultOpen ?? false,
      onValueChange: onOpenChange,
    });
    const [applied, setApplied] = useControllableState<string | null>({
      value,
      defaultValue: defaultValue ?? null,
      onValueChange,
    });
    const [renaming, setRenaming] = React.useState<string | null>(null);
    const [saving, setSaving] = React.useState(false);
    const [announcement, setAnnouncement] = React.useState("");
    const label = triggerLabel ?? m.savedFilterMenu.trigger;
    const appliedPreset = presets.find((p) => p.id === applied);

    const handleOpenChange = (next: boolean) => {
      setOpen(next);
      if (!next) {
        setRenaming(null);
        setSaving(false);
      }
    };

    return (
      <Popover open={isOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={appliedPreset ? `${label}: ${appliedPreset.name}` : label}
            className={cn("shrink-0", className)}
          >
            <Icon as={Bookmark} size="sm" />
            {iconOnly ? null : (
              <span className="hidden max-w-40 truncate sm:inline">{appliedPreset?.name ?? label}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align={align} className="w-80 p-1">
          <p className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">{label}</p>
          {presets.length === 0 ? (
            <p className="px-2 py-4 text-center text-sm text-muted-foreground">{m.savedFilterMenu.empty}</p>
          ) : (
            <ul className="max-h-72 overflow-y-auto">
              {presets.map((preset) => {
                const isApplied = preset.id === applied;
                if (renaming === preset.id) {
                  return (
                    <li key={preset.id}>
                      <NameForm
                        initial={preset.name}
                        existing={presets}
                        ignoreId={preset.id}
                        onCancel={() => setRenaming(null)}
                        onSubmit={(name) => {
                          onRename?.(preset.id, name);
                          setRenaming(null);
                        }}
                      />
                    </li>
                  );
                }
                return (
                  <li
                    key={preset.id}
                    className={cn(
                      "flex items-center gap-0.5 rounded-md pe-1 transition-colors duration-200 hover:bg-accent/60",
                      isApplied && "bg-accent/60"
                    )}
                  >
                    <button
                      type="button"
                      aria-pressed={isApplied}
                      aria-label={m.savedFilterMenu.apply(preset.name)}
                      onClick={() => {
                        setApplied(preset.id);
                        handleOpenChange(false);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm ring-offset-background pointer-coarse:min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <Icon
                        as={Check}
                        size="sm"
                        className={cn("text-primary", isApplied ? "opacity-100" : "opacity-0")}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-foreground">{preset.name}</span>
                        {preset.description ? (
                          <span className="block truncate text-xs text-muted-foreground">
                            {preset.description}
                          </span>
                        ) : null}
                      </span>
                      {preset.isDefault ? (
                        <span className="shrink-0 rounded-full bg-secondary px-1.5 text-2xs font-medium text-secondary-foreground">
                          {m.savedFilterMenu.isDefault}
                        </span>
                      ) : null}
                    </button>
                    {onDefaultChange ? (
                      <button
                        type="button"
                        aria-pressed={preset.isDefault === true}
                        aria-label={m.savedFilterMenu.setDefault(preset.name)}
                        onClick={() => onDefaultChange(preset.isDefault ? null : preset.id)}
                        className={cn(iconButton, preset.isDefault && "text-warning hover:text-warning")}
                      >
                        <Icon as={Star} size="sm" className={preset.isDefault ? "fill-current" : undefined} />
                      </button>
                    ) : null}
                    {onRename ? (
                      <button
                        type="button"
                        aria-label={m.savedFilterMenu.rename(preset.name)}
                        onClick={() => {
                          setSaving(false);
                          setRenaming(preset.id);
                        }}
                        className={iconButton}
                      >
                        <Icon as={Pencil} size="sm" />
                      </button>
                    ) : null}
                    {onDelete ? (
                      <button
                        type="button"
                        aria-label={m.savedFilterMenu.remove(preset.name)}
                        onClick={() => {
                          onDelete(preset.id);
                          if (isApplied) setApplied(null);
                          setAnnouncement(m.savedFilterMenu.removed(preset.name));
                        }}
                        className={cn(iconButton, "hover:text-destructive")}
                      >
                        <Icon as={Trash2} size="sm" />
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
          {onSave ? (
            <div className="mt-1 border-t pt-1">
              {saving ? (
                <NameForm
                  initial=""
                  existing={presets}
                  onCancel={() => setSaving(false)}
                  onSubmit={(name) => {
                    onSave(name);
                    setSaving(false);
                    setAnnouncement(m.savedFilterMenu.saved(name));
                  }}
                />
              ) : (
                <button
                  type="button"
                  disabled={!canSave}
                  onClick={() => {
                    setRenaming(null);
                    setSaving(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-foreground ring-offset-background transition-colors duration-200 pointer-coarse:min-h-11 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                >
                  <Icon as={Plus} size="sm" />
                  {m.savedFilterMenu.saveCurrent}
                </button>
              )}
            </div>
          ) : null}
          <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
            {announcement}
          </div>
        </PopoverContent>
      </Popover>
    );
  }
);
SavedFilterMenu.displayName = "SavedFilterMenu";

export { SavedFilterMenu };
