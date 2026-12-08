"use client";

/**
 * ThemeModeToggle — light/dark geçiş düğmesi (Sun/Moon).
 * ThemeDirectionToggle — ltr/rtl yazı yönü geçişi.
 * ThemeSelect — tema seçici (kayıtlı temalar arasında geçiş).
 * Hepsi DsThemeProvider bağlamını kullanır.
 */
import * as React from "react";
import { Languages, Moon, Palette, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { themeToggleMessages } from "@/lib/dict/themeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDsTheme } from "@/components/theme/theme-provider";

export interface ThemeModeToggleProps {
  className?: string;
  /**
   * Kullanıcı düğmeye bastığında seçilen mod (0.7) — ör. profile kaydetmek için.
   * `setMode`'dan sonra çağrılır; sağlayıcı denetimli (`mode` prop'u) ise değeri buradan yazın.
   */
  onModeChange?: (mode: "light" | "dark") => void;
}

const subscribeNoop = () => () => {};

/**
 * Hidrasyon tamamlandı mı (0.7). Sunucuda ve hidrasyon geçişinde `false`, sonrasında `true`;
 * yalnız istemcide ilk kez render edilen ağaçta doğrudan `true` (yer tutucu yanıp sönmez).
 */
function useHydrated(): boolean {
  return React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

export function ThemeModeToggle({ className, onModeChange }: ThemeModeToggleProps) {
  const { mode, resolvedMode, setMode } = useDsTheme();
  const m = useDsMessagesFor({ themeToggle: themeToggleMessages });
  const hydrated = useHydrated();
  // 0.7 (React 418): "system" modu sunucuda bilinmez (matchMedia yok) — hidrasyon bitene dek
  // ad ve ikon `resolvedMode`'dan türetilmez. Açık mod (light/dark) sunucuda da aynıdır.
  const known: "light" | "dark" | null = hydrated
    ? resolvedMode
    : mode === "system"
      ? null
      : mode;
  const next = (known ?? resolvedMode) === "dark" ? "light" : "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      aria-label={
        known === null
          ? m.themeToggle.toggle
          : next === "dark"
            ? m.themeToggle.toDark
            : m.themeToggle.toLight
      }
      data-mode-pending={known === null || undefined}
      onClick={() => {
        setMode(next);
        onModeChange?.(next);
      }}
    >
      {known === null ? (
        // Yer tutucu: iki ikon, görünürlük `.dark` sınıfından (CSS) — JS moduna bağlı değil.
        <>
          <Sun className="hidden size-4 dark:block" />
          <Moon className="size-4 dark:hidden" />
        </>
      ) : known === "dark" ? (
        <Sun className="size-4" />
      ) : (
        <Moon className="size-4" />
      )}
    </Button>
  );
}

export function ThemeDirectionToggle({ className }: { className?: string }) {
  const { dir, setDir } = useDsTheme();
  const m = useDsMessagesFor({ themeToggle: themeToggleMessages });
  const next = dir === "rtl" ? "ltr" : "rtl";
  return (
    <Button
      variant="ghost"
      size="sm"
      className={className}
      aria-label={next === "rtl" ? m.themeToggle.toRtl : m.themeToggle.toLtr}
      onClick={() => setDir(next)}
    >
      <Languages className="size-4" />
      <span className="font-mono text-xs uppercase">{dir}</span>
    </Button>
  );
}

export interface ThemeSelectProps {
  /** {name, label} listesi — genelde @wowsyler/ds-tokens'taki themes kaydından gelir */
  themes: { name: string; label: string }[];
  className?: string;
}

export function ThemeSelect({ themes, className }: ThemeSelectProps) {
  const { theme, setTheme } = useDsTheme();
  const active = themes.find((t) => t.name === theme);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <Palette className="me-2 size-4" />
          {active?.label ?? theme}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map((t) => (
          <DropdownMenuItem key={t.name} onSelect={() => setTheme(t.name)}>
            {t.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
