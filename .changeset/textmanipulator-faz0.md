---
"@wowsyler/ds-tokens": minor
"@wowsyler/ds-ui": minor
---

Add the `textmanipulator` theme (tokens) and new `@wowsyler/ds-ui` pieces for the textmanipulator.com frontend: `useHotkey` hook, `MegaMenu` and `NoticeStack` components.

Localizable / accessible labels for multi-locale consumers (`@wowsyler/ds-ui`):

- `LanguageSelector`: new `triggerAriaLabel?: string | ((selected) => string)`. The default trigger label is now `"{label}: {name} ({code})"` (`compact`) or `"{label}: {nativeName} {code}"` (`full`), so it contains the visible text (WCAG 2.5.3) and follows `label` instead of a hardcoded Turkish "Dil: …". `name` / `nativeName` semantics are documented (UI-language name vs endonym).
- `UserAccountMenu`: new `triggerAriaLabel`, `signOutShortcut`, `profileLabel`, `settingsLabel`, `themeLabel`, `shortcutsLabel`. **Behavior change:** the sign-out row no longer shows a ⇧⌘Q shortcut by default (pass `signOutShortcut={["⇧", "⌘", "Q"]}` to restore it). The `full` trigger no longer sets an `aria-label` by default (its name comes from the visible name + e-mail), and the trigger avatar is `aria-hidden`.
- `SheetContent` / `DialogContent`: new `closeLabel?: string` (default `"Close"`) for the screen-reader text of the close button; `SheetContentProps` and `DialogContentProps` are exported.
- `MegaMenu`: `footer` can be a render function `({ close, link }) => ReactNode`; `link()` renders through `renderLink`, joins arrow-key navigation (`data-mega-link`) and closes the menu. The footer is now an arrow-key section. Trigger and links get `pointer-coarse:min-h-11` (the trigger is `min-h-9` on fine pointers instead of `min-h-11` below `sm`).

Accessible target size for close buttons (`@wowsyler/ds-ui`, WCAG 2.2 SC 2.5.8):

- `SheetContent` / `DialogContent`: the X close button is now 24x24 (`size-6`, 44x44 with `pointer-coarse:size-11`) with a centered 16px icon, adjusted offsets (icon does not move) and a `focus-visible` ring (was ~16px with `focus:` ring).
- `ResponsiveDialogContent`: new `closeLabel?: string`, forwarded to `DialogContent` on desktop and not passed to the mobile `Drawer`.
- `BottomSheetDraggable` and `LightboxViewer` close buttons get `touch-hitbox` (44x44 on coarse pointers).

Theme border colour and keyboard layouts:

- `@wowsyler/ds-tokens` Tailwind preset: `borderColor.DEFAULT` is now `hsl(var(--border))`. A bare `border` (and Tailwind preflight's `*` border colour) follows the theme, also in dark mode, instead of Tailwind's gray-200 (`#e5e7eb`). Consumers that relied on gray-200 for bare borders will see the theme border colour.
- `useHotkey` (`@wowsyler/ds-ui`): letter combos also match the physical key (`e.code`, e.g. `KeyK`) when `e.key` is not a Latin letter, so `mod+k` works on Cyrillic and other non-Latin layouts. On Latin layouts (AZERTY, QWERTZ) the typed letter still decides.
