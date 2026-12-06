# TextWorkspace

A labelled text area with an action bar (paste, upload, copy, clear, download) and a character / word / line counter strip. It is built for text-tool pages: an editable input and a read-only output. Pair two of them with `SplitWorkspace` (see the end of this file).

## When to use
- Use it for free-form text input or output that users paste, upload, copy or download.
- Do not use it for short single-line fields (use `Input`) or for forms with validation messages (use `FormField`).

## API
- `label: ReactNode`, which is the visible `<label>` bound to the textarea through `htmlFor`.
- `textareaId: string`. It is required and must be unique on the page.
- `labels?: Partial<TextWorkspaceLabels>`. Optional overrides; missing keys come from the DS dictionary `m.textWorkspace` (tr default, en via `DsLocaleProvider`).
  - Strings: `paste`, `upload`, `copy`, `copied`, `clear`, `download`.
  - Functions: `characters(n)`, `words(n)`, `lines(n)`. Format the numbers for the page locale in these functions.
- `defaultValue?: string` sets the editable mode. The textarea is **uncontrolled**.
- `value?: string` and `readOnly?: boolean` set the read-only mode. The textarea is controlled, and `value` is shown.
- `onValueChange?: (value) => void` fires on every input, paste, upload, drop and clear with the raw value. Debounce it in the consumer.
- `actions?: ("paste" | "upload" | "copy" | "clear" | "download")[]`.
  - Editable default: `paste`, `upload`, `clear`.
  - Read-only default: `copy`, `download`.
  - In read-only mode `paste`, `upload` and `clear` are never shown (and do nothing), even if listed: they would change the value.
- `downloadFileName?` defaults to `m.textWorkspace.downloadFileName` (tr `"cikti.txt"`, en `"output.txt"`).
- `accept?` defaults to `".txt,.csv,.json,.md,.xml,.html,.log,text/*"`. It is applied strictly: pass `text/*` in a narrower `accept` if any text file should still be allowed.
- `onFileRejected?: (file) => void` is called when a file is not accepted.
- `footerEnd?: ReactNode` sits at the right of the counter strip, for example a timing badge.
- `rows?` defaults to `10`.
- `invalid?` sets `aria-invalid` and a destructive border.
- `ref` forwards to the `<textarea>`.
- Other `div` props go to the root, which is also the drop zone.
- `countText(text)` returns `{ characters, words, lines }`.
  - `characters` counts Unicode code points, not graphemes.
  - `words` counts runs of non-whitespace.
  - `lines` counts lines split on CRLF, CR and LF.
  - An empty string returns `0/0/0`.

## Behaviour
- **Text typed before hydration is kept.**
  - On mount, if the DOM value differs from `defaultValue`, `onValueChange(domValue)` is called once.
  - React 19 resets a hydrated textarea to its server text when `defaultValue` is non-empty. To work around that, the component reads the DOM value by `textareaId` during the hydration render only, then restores it in the mount effect.
  - It never reads the DOM value on a fresh client mount. On a client-side navigation, a stale textarea with the same id may still be in the DOM.
- **Paste** uses `navigator.clipboard.readText()` and replaces the content.
  - If permission is denied or the API is missing, the error is swallowed, the button stays enabled and the textarea is focused, so the user can press Ctrl/Cmd+V.
- **Upload and drag-and-drop** go through a hidden file input or a drop on the root, then `FileReader.readAsText`.
  - A file is accepted when it is **5 MB or smaller** and its extension or MIME type matches `accept` (wildcards such as `text/*` included). `text/*` files have no special pass: with `accept=".csv"` a `.txt` is rejected. With the default `accept`, `.json` (`application/json`), Windows `.csv` (`application/vnd.ms-excel`) and untyped `.md` files are accepted by extension.
  - Any other file goes to `onFileRejected`.
  - Drops are checked with the same rule.
- **Clear** empties the value, calls `onValueChange("")` and focuses the textarea.
- **Switching modes:** the editable textarea is remounted with `defaultValue` when `readOnly` goes from `true` to `false`, and the counters are reset to it. `onValueChange` is not called for that; pass the text you want to show again as `defaultValue`.
- **Copy** uses `CopyButton` with `labels.copy` and `labels.copied`.
- **Download** uses `Blob` and `URL.createObjectURL`. The object URL is revoked right after the click.
- **Counters** use `useDeferredValue` and are **not** `aria-live`, so they are not announced on every key press.

## Styling
- Only semantic tokens are used: `border-input`, `bg-background`, `bg-muted/40` for read-only, `border-destructive`, `text-muted-foreground`, `outline-primary` while dragging.
- The layout is mobile first: the action bar wraps, and buttons grow to 44 px on coarse pointers.

## Example
```tsx
const labels = {
  paste: t("paste"), upload: t("upload"), copy: t("copy"), copied: t("copied"),
  clear: t("clear"), download: t("download"),
  characters: (n) => t("chars", { n }), words: (n) => t("words", { n }), lines: (n) => t("lines", { n }),
};

<SplitWorkspace
  mobileLayout="stack"
  handleLabel={t("resize")}
  first={<TextWorkspace label={t("input")} textareaId="input" labels={labels}
           defaultValue={example} onValueChange={setInput} />}
  second={<TextWorkspace label={t("output")} textareaId="output" labels={labels}
            readOnly value={output} footerEnd={<span>✓ {ms} ms</span>} />}
/>
```

## SplitWorkspace (companion layout)
- **Props:**
  - `first` and `second` are the two panels.
  - `mobileLayout` is `"tabs"` (the default, optional `tabLabels: { first, second }`) or `"stack"` (`tabLabels` is not allowed).
  - `resizable` is `true` (the default, optional `handleLabel`) or `false` (`handleLabel` is not allowed).
  - Missing labels come from the DS dictionary `m.splitWorkspace` (tr "Girdi" / "Çıktı" / "Panelleri yeniden boyutlandır"; en via `DsLocaleProvider`).
- **Without JS or SSR:** both panels are visible. They stack below `md` and form two columns from `md` up.
- **After hydration:**
  - From `md` up, the column gutter becomes a `role="separator"`.
    - It supports dragging, arrow keys, Home and End, with a 20–80 % range.
    - Double-click resets it to 50 %.
    - The gutter exists in the SSR markup at the same width, so there is no layout shift.
  - Below `md` in `"tabs"` mode, a tablist is added above the panels and the inactive panel gets `hidden`.
- The panel wrappers keep their tree position through hydration, viewport changes and tab switches. Panel content is never remounted, so uncontrolled textareas keep their text.
