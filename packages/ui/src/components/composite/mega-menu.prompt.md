# MegaMenu

Popover-based multi-column grouped link menu (for example a site header "Tools" menu with ~70 links).

## When to use
- A header navigation entry that lists many links in named groups.
- Not for actions or selection (use DropdownMenu), not for a handful of links.

## Props
- `label: ReactNode` - trigger button content.
- `sections: MegaMenuSection[]` - `{ id, title, href?, icon?, items: MegaMenuItem[] }`; item is `{ id, label, href, description?, icon? }`. A section `href` turns its title into a link.
- `footer?: ReactNode` - for example an "All tools" link.
- `columns?: 2 | 3 | 4` - default 3. One column on mobile, two from `sm`, `columns` from `lg`.
- `renderLink?` - `({ href, className, children, onClick }) => ReactElement`; use it to render framework links such as `next/link`. Pass through `onClick` (it closes the menu) and `className`. Default is a plain `<a>`. A custom `renderLink` must forward unknown props (the `data-*` attributes MegaMenu injects, e.g. `data-mega-link`) to the DOM element, otherwise keyboard navigation breaks.
- `className?` - applied to the trigger button. Ref points to the trigger button.

## Behavior
- Opens on click, Enter, Space, ArrowDown, and (with `(hover: hover)` pointers) after a 150 ms hover delay.
- Esc closes and returns focus to the trigger. On open, focus moves to the first link (not for hover opens).
- ArrowDown/ArrowUp move within a section, ArrowRight/ArrowLeft jump to the first link of the next/previous section, Home/End go to the section start/end.
- Clicking a link closes the menu.
- Trigger has `aria-expanded`; `aria-controls` is set while open (Radix). The panel is a dialog labelled by the trigger.

## Styling
Semantic tokens only (`bg-popover`, `text-muted-foreground`, `bg-accent`, `ring-ring`, `border-border`).

## Example
```tsx
<MegaMenu
  label="Tools"
  sections={sections}
  footer={<a href="/tools">All tools →</a>}
  renderLink={({ href, ...rest }) => <Link href={href} {...rest} />}
/>
```
