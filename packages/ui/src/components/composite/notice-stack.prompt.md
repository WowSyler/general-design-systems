# NoticeStack

A single bottom notice slot that shows only the highest-priority registered notice (cookie consent, ad-block notice, tutorial hints, ...) so banners never compete.

## When to use
- Several independent banners/prompts could appear at the same time and only one should be visible.
- Not for transient toasts (use Sonner) or blocking dialogs.

## API
- `<NoticeStackProvider position? label? className?>` - wrap the app once (client component, SSR-safe).
  - `position`: `"bottom"` (default, centered) | `"bottom-start"` | `"bottom-end"`. Full width on mobile, `max-w-md` from `sm`.
  - `label`: accessible name of the region, default `"Bildirimler"`. Pass a localized string.
- `useNotice(notice: NoticeConfig | null)` - registers a notice; `null` registers nothing; unmount removes it.
- `NoticeConfig = { id: string; priority: number; render: ({ dismiss }) => ReactNode }`.

## Behavior
- Only the notice with the highest `priority` is rendered (ties: first registered). `dismiss()` hides it and the next one appears.
- Registration happens in an effect, so nothing renders on the server or in the first client render (no hydration mismatch).
- The region (`role="region"`, `aria-label`) is rendered only while a notice is visible; bottom safe-area padding is applied (`SafeArea`).
- Re-registration happens only when `id` or `priority` change; `render` is always the latest function but changing it alone does not re-render the stack.
- A dismissed notice stays dismissed while its component stays mounted; unmounting forgets the dismissal. Persist user choices (e.g. localStorage) in your own code and pass `null` when already answered.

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
