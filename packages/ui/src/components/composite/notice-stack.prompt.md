# NoticeStack

A single bottom notice slot that shows only the highest-priority registered notice (cookie consent, ad-block notice, tutorial hints, ...) so banners never compete.

## When to use
- Several independent banners/prompts could appear at the same time and only one should be visible.
- Not for transient toasts (use Sonner) or blocking dialogs.

## API
- `<NoticeStackProvider position? label? className?>` - wrap the app once (client component, SSR-safe).
  - `position`: `"bottom"` (default, centered) | `"bottom-start"` | `"bottom-end"`. Full width on mobile, `max-w-md` from `sm`.
  - `label`: accessible name of the region. Default from the DS dictionary `m.noticeStack.label` (tr "Bildirimler", en "Notifications" via `DsLocaleProvider`); pass a string only to override.
- `useNotice(notice: NoticeConfig | null)` - registers a notice; `null` registers nothing; unmount removes it.
- `NoticeConfig = { id: string; priority: number; render: ({ dismiss }) => ReactNode }`.

## Behavior
- Only the notice with the highest `priority` is rendered (ties: first registered). `dismiss()` hides it and the next one appears.
- Registration happens in an effect, so nothing renders on the server or in the first client render (no hydration mismatch).
- The region (`role="region"`, `aria-label`) is rendered only while a notice is visible; bottom safe-area padding is applied (`SafeArea`).
- `priority` and `render` changes update the entry in place (order and dismissed state are kept), so locale/text changes show immediately; only an `id` change re-registers.
- A dismissed notice stays dismissed while its component stays mounted; unmounting forgets the dismissal. Persist user choices (e.g. localStorage) in your own code and pass `null` when already answered.
- When the focused element inside a dismissed notice disappears, focus moves to the region (next notice) instead of falling to body. Only dismissing the **active** notice does this; dismissing a notice that is not shown never moves focus later.
- Each notice's `render` runs inside its own error boundary. A notice that throws is hidden (treated as dismissed until it re-registers) and the next one is shown; the rest of the app keeps working. React still reports the error (console / root `onCaughtError`).

## Styling
Container uses layout utilities only; style your notice content with semantic tokens (`bg-card`, `border-border`, `text-muted-foreground`).

## Example
```tsx
<NoticeStackProvider label={t("notices")}>
  <App />
</NoticeStackProvider>

function CookieBanner() {
  useNotice(consented ? null : {
    id: "cookie",
    priority: 10,
    render: ({ dismiss }) => <Card>...<button onClick={() => { save(); dismiss(); }}>OK</button></Card>,
  });
  return null;
}
```
