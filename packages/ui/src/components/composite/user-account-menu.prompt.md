# UserAccountMenu

Account trigger (avatar, optionally name + e-mail) with a DropdownMenu: account header, action rows, destructive sign-out row.

## When to use
- Signed-in user menu in an app or site header.

## Props
- `user: { name; email; avatarUrl?; initials?; role? }`.
- `variant?: "full" | "compact"` - `full` shows name + e-mail, `compact` only the avatar. Default `full`.
- `actions?: UserAccountMenuAction[]` - replaces the default rows (Profile / Settings / Theme / Keyboard shortcuts). Action: `{ key, label, icon?, shortcut?: string[], onSelect?, disabled? }`.
- Default row labels (used only without `actions`): `profileLabel`, `settingsLabel`, `themeLabel`, `shortcutsLabel` (defaults from the DS dictionary `m.userAccountMenu.*`; tr "Profil" / "Ayarlar" / "Tema" / "Klavye kısayolları", en via `DsLocaleProvider`); handlers `onProfileSelect`, `onSettingsSelect`, `onThemeSelect`, `onShortcutsSelect`.
- `onSignOut?`, `signOutLabel?: string` (default `m.userAccountMenu.signOut`, tr "Çıkış yap").
- `signOutShortcut?: string[]` - key caps for the sign-out row, e.g. `["⇧", "⌘", "Q"]`. Default: none, no `<kbd>` is rendered. Only pass a shortcut your app actually binds.
- `triggerAriaLabel?: string` - trigger `aria-label`. `compact` default: `m.userAccountMenu.trigger(user.name)` (tr "{name} hesap menüsü", en "{name} account menu"). `full` default: none (the accessible name is the visible name + e-mail); if you pass one it must contain the visible text (WCAG 2.5.3).
- `align?`, `side?`, `defaultOpen?`, `disabled?`, `className?` (trigger), `contentClassName?`. Ref points to the trigger button.

## Accessibility
- The trigger avatar is `aria-hidden`, so the initials are not part of the trigger's visible label.

## Example
```tsx
<UserAccountMenu
  variant="compact"
  user={{ name, email }}
  actions={[{ key: "profile", label: t("profile"), onSelect: openProfile }]}
  triggerAriaLabel={t("accountMenu", { name })}
  signOutLabel={t("logout")}
  onSignOut={logout}
/>
```
