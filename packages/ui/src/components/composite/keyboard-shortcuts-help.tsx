"use client"
/**
 * KeyboardShortcutsHelp — klavye kısayolları yardım penceresi.
 *
 * - Gruplu kısayol listesi: `{ group, items: [{ keys: ["Mod", "K"], label }] }`.
 * - Platforma duyarlı `Mod`: macOS/iOS'ta ⌘, diğerlerinde Ctrl (`platform` ile zorlanabilir).
 *   Sembol kapakların (⌘ ⇧ ⌥ …) ekran okuyucu için yazılı adı vardır.
 * - Arama filtresi (etiket, açıklama, grup ve tuş adlarında; Türkçe İ/ı ve
 *   aksan duyarsız).
 * - `hotkey` (varsayılan `"?"`) basıldığında açılır; yazı alanlarında tetiklenmez
 *   (`useHotkey`). `hotkey={false}` ile kapatılır.
 * - `open` / `defaultOpen` / `onOpenChange` ile kontrollü ya da kontrolsüz.
 * Tuş kapakları `Kbd` / `KbdGroup` ile çizilir; `ShortcutKeys` tek başına da kullanılabilir.
 */
import * as React from "react"

import { cn } from "@/lib/utils"
import { useDsMessagesFor } from "@/lib/i18n-core";
import { keyboardShortcutsMessages } from "@/lib/dict/keyboardShortcuts";
import type { DsMessages } from "@/lib/messages";
import { useControllableState } from "@/hooks/use-controllable-state"
import {
  detectHotkeyPlatform,
  useHotkey,
  type HotkeyPlatform,
} from "@/hooks/use-hotkey"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Kbd, KbdGroup } from "@/components/ui-extras/kbd"

export interface KeyboardShortcutItem {
  /** Sırayla basılan tuşlar, ör. `["Mod", "K"]`, `["Shift", "?"]`. */
  keys: string[]
  label: string
  description?: string
}

export interface KeyboardShortcutGroup {
  group: string
  items: KeyboardShortcutItem[]
}

/** Platformu React'te SSR-güvenli çözer (ilk render `"other"`, sonra algılanan). */
export function useHotkeyPlatform(override?: HotkeyPlatform): HotkeyPlatform {
  const [detected, setDetected] = React.useState<HotkeyPlatform>("other")
  React.useEffect(() => {
    if (!override) setDetected(detectHotkeyPlatform())
  }, [override])
  return override ?? detected
}

type KeyNames = DsMessages["keyboardShortcuts"]["keyNames"]

/** Tuş adını görsel kapak + ekran okuyucu adına çevirir. */
function describeKey(
  key: string,
  platform: HotkeyPlatform,
  names: KeyNames
): { visual: string; spoken?: string } {
  const mac = platform === "mac"
  switch (key.toLowerCase()) {
    case "mod":
      return mac ? { visual: "⌘", spoken: names.command } : { visual: "Ctrl", spoken: names.control }
    case "meta":
    case "cmd":
    case "command":
      return mac ? { visual: "⌘", spoken: names.command } : { visual: "Win", spoken: names.meta }
    case "ctrl":
    case "control":
      return mac ? { visual: "⌃", spoken: names.control } : { visual: "Ctrl", spoken: names.control }
    case "alt":
    case "option":
      return mac ? { visual: "⌥", spoken: names.option } : { visual: "Alt" }
    case "shift":
      return mac ? { visual: "⇧", spoken: names.shift } : { visual: "Shift", spoken: names.shift }
    case "enter":
    case "return":
      return { visual: "↵", spoken: names.enter }
    case "escape":
    case "esc":
      return { visual: "Esc", spoken: names.escape }
    case "arrowup":
      return { visual: "↑", spoken: names.arrowUp }
    case "arrowdown":
      return { visual: "↓", spoken: names.arrowDown }
    case "arrowleft":
      return { visual: "←", spoken: names.arrowLeft }
    case "arrowright":
      return { visual: "→", spoken: names.arrowRight }
    case "backspace":
      return { visual: "⌫", spoken: names.backspace }
    case "tab":
      return { visual: "Tab" }
    case "space":
    case " ":
      return { visual: names.space }
    default:
      return { visual: key.length === 1 ? key.toUpperCase() : key }
  }
}

export interface ShortcutKeysProps extends React.HTMLAttributes<HTMLSpanElement> {
  keys: string[]
  /** Verilmezse `navigator`'dan algılanır. */
  platform?: HotkeyPlatform
}

/** Bir kısayolun tuş kapakları (⌘ K / Ctrl K). */
const ShortcutKeys = React.forwardRef<HTMLSpanElement, ShortcutKeysProps>(
  ({ keys, platform: platformProp, className, ...props }, ref) => {
    const m = useDsMessagesFor({ keyboardShortcuts: keyboardShortcutsMessages })
    const platform = useHotkeyPlatform(platformProp)
    return (
      <KbdGroup ref={ref} className={cn("shrink-0", className)} {...props}>
        {keys.map((key, i) => {
          const { visual, spoken } = describeKey(key, platform, m.keyboardShortcuts.keyNames)
          return (
            <Kbd key={`${key}-${i}`}>
              {spoken ? (
                <>
                  <span aria-hidden="true">{visual}</span>
                  <span className="sr-only">{spoken}</span>
                </>
              ) : (
                visual
              )}
            </Kbd>
          )
        })}
      </KbdGroup>
    )
  }
)
ShortcutKeys.displayName = "ShortcutKeys"

/** Arama için normalize: Türkçe büyük/küçük harf, aksan ve noktasız ı duyarsız. */
function normalize(text: string): string {
  return text
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ı/g, "i")
}

/** Grupları sorguya göre süzer (boş gruplar düşer). */
export function filterShortcutGroups(
  groups: KeyboardShortcutGroup[],
  query: string
): KeyboardShortcutGroup[] {
  const q = normalize(query.trim())
  if (!q) return groups
  return groups
    .map((g) => {
      if (normalize(g.group).includes(q)) return g
      return {
        ...g,
        items: g.items.filter((item) =>
          normalize([item.label, item.description ?? "", item.keys.join(" ")].join(" ")).includes(q)
        ),
      }
    })
    .filter((g) => g.items.length > 0)
}

export interface KeyboardShortcutsHelpProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  groups: KeyboardShortcutGroup[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Pencereyi açan kısayol(lar). Varsayılan `"?"`; `false` dinlemez. */
  hotkey?: string | string[] | false
  /** `Mod` gösterimi için platform zorlaması. */
  platform?: HotkeyPlatform
  /** Arama kutusu. Varsayılan `true`. */
  searchable?: boolean
  title?: React.ReactNode
  description?: React.ReactNode
  searchPlaceholder?: string
  emptyMessage?: React.ReactNode
}

const KeyboardShortcutsHelp = React.forwardRef<HTMLDivElement, KeyboardShortcutsHelpProps>(
  (
    {
      groups,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      hotkey = "?",
      platform: platformProp,
      searchable = true,
      title,
      description,
      searchPlaceholder,
      emptyMessage,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ keyboardShortcuts: keyboardShortcutsMessages })
    const platform = useHotkeyPlatform(platformProp)
    const [open, setOpen] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen,
      onValueChange: onOpenChange,
    })
    const [query, setQuery] = React.useState("")

    useHotkey(hotkey === false ? [] : hotkey, () => setOpen(true), {
      enabled: hotkey !== false && !open,
      platform,
    })

    const handleOpenChange = (next: boolean) => {
      setOpen(next)
      if (!next) setQuery("")
    }

    const visible = filterShortcutGroups(groups, query)
    const headingId = React.useId()

    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          ref={ref}
          className={cn("flex max-h-[85vh] flex-col gap-4 sm:max-w-xl", className)}
          {...props}
        >
          <DialogHeader>
            <DialogTitle>{title ?? m.keyboardShortcuts.title}</DialogTitle>
            <DialogDescription>{description ?? m.keyboardShortcuts.description}</DialogDescription>
          </DialogHeader>
          {searchable ? (
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder ?? m.keyboardShortcuts.searchPlaceholder}
              aria-label={searchPlaceholder ?? m.keyboardShortcuts.search}
            />
          ) : null}
          <div className="-mx-6 min-h-0 flex-1 overflow-y-auto px-6">
            {visible.length === 0 ? (
              <p role="status" className="py-6 text-center text-sm text-muted-foreground">
                {emptyMessage ?? m.keyboardShortcuts.empty}
              </p>
            ) : (
              <div className="flex flex-col gap-5">
                {visible.map((g, gi) => (
                  <section key={g.group} aria-labelledby={`${headingId}-${gi}`}>
                    <h3
                      id={`${headingId}-${gi}`}
                      className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                    >
                      {g.group}
                    </h3>
                    <ul className="divide-y divide-border">
                      {g.items.map((item) => (
                        <li
                          key={`${item.label}-${item.keys.join("+")}`}
                          className="flex items-center justify-between gap-4 py-2"
                        >
                          <span className="min-w-0 text-sm">
                            {item.label}
                            {item.description ? (
                              <span className="block text-xs text-muted-foreground">
                                {item.description}
                              </span>
                            ) : null}
                          </span>
                          <ShortcutKeys keys={item.keys} platform={platform} />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    )
  }
)
KeyboardShortcutsHelp.displayName = "KeyboardShortcutsHelp"

export { KeyboardShortcutsHelp, ShortcutKeys }
