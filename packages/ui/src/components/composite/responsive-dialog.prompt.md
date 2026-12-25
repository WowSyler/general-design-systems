# ResponsiveDialog (and Dialog / Sheet close button)

Centered Radix `Dialog` on desktop (md+), bottom `Drawer` (vaul) below md. Same focus trap, Esc, overlay click and title/description wiring in both modes.

## Close button (Dialog, Sheet, ResponsiveDialog desktop)
- `DialogContent` / `SheetContent` render a built-in X close button. Its hit area is `size-6` (24x24 CSS px, WCAG 2.2 SC 2.5.8) and `pointer-coarse:size-11` (44x44, same convention as `Button`). The 16px icon stays visually in the same place (offsets shift from `end-3 top-3` to `pointer-coarse:end-0.5 pointer-coarse:top-0.5`). Keyboard focus shows a `focus-visible` ring.
- `closeLabel?: string` is the screen-reader name. Default comes from the DS dictionary (`m.dialog.close` / `m.sheet.close`: tr "Kapat", en "Close" via `DsLocaleProvider`); pass a string only to override.
- `ResponsiveDialogContent` accepts `closeLabel` and forwards it to `DialogContent` on desktop. On the mobile Drawer branch there is no X button (the drawer closes by dragging, overlay or Esc), so `closeLabel` is dropped and never reaches the DOM.
- Do not override the button with your own positioning; use `ResponsiveDialogClose` / `DialogClose` for extra close controls and give them at least a 24px target.

## Initial focus
- Desktop: first focusable element (Radix default). Mobile drawer: the dialog content itself, so the title is announced and the on-screen keyboard stays closed. Reopening while the exit animation is still running moves focus back inside too.
- To focus a specific field, call `event.preventDefault()` in `onOpenAutoFocus` and focus it yourself; this works in both modes.

## Other dismiss buttons
`DrawerContent variant="sheet"` (the former `BottomSheetDraggable`) and `LightboxViewer` close buttons use `touch-hitbox` (44x44 on coarse pointers); `Alert` (`appearance="callout" | "banner"`, the former `AlertCallout` / `AnnouncementBar` / `PromoBanner`), `ProductTourCoachmark` and `OnboardingChecklist` already meet 24px.
