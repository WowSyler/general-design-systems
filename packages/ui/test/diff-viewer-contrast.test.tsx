/**
 * DiffViewer metin kontrastı (WCAG 2.1 AA, 1.4.3). jsdom'da axe `color-contrast` ölçemez; renkler
 * bileşenin çizdiği sınıflardan okunur, token'lardan çözülür ve `/10` gibi tint'ler kart zeminine
 * karıştırılır: görünen her metin (satır numarası, +/- işareti, satır, özet, rozet) tüm temalarda ≥ 4,5.
 */
import { render } from "@testing-library/react";
import { contrastRatio, mix, resolveColors, themes } from "@wowsyler/ds-tokens";
import { describe, expect, it } from "vitest";

import { DiffViewer, type DiffViewerLine } from "@/components/composite/diff-viewer";

const lines: DiffViewerLine[] = [
  { type: "context", oldLineNumber: 1, newLineNumber: 1, content: "ayni" },
  { type: "remove", oldLineNumber: 2, content: "eski" },
  { type: "add", newLineNumber: 2, content: "yeni" },
];

type Colors = Record<string, string>;
const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** Öğenin renk sınıfı (`text-success`, `bg-muted/40`); renk olmayan `text-xs` gibi sınıflar null. */
function colorClass(el: Element, prefix: "bg" | "text", c: Colors): { hex: string; alpha: number } | null {
  for (const cls of el.classList) {
    const m = new RegExp(`^${prefix}-([a-z-]+)(?:/(\\d+))?$`).exec(cls);
    if (!m) continue;
    // Tailwind v3 preset'i: metin olarak `destructive`, metin-güvenli token'a bağlıdır.
    const token = prefix === "text" && m[1] === "destructive" ? "destructiveText" : camel(m[1]!);
    if (c[token]) return { hex: c[token], alpha: m[2] ? Number(m[2]) / 100 : 1 };
  }
  return null;
}

function ratioOf(textEl: Element, root: Element, c: Colors): number {
  const chain: Element[] = [];
  for (let el: Element | null = textEl; el && root.contains(el); el = el.parentElement) chain.push(el);
  let bg = c.background!;
  for (const el of [...chain].reverse()) {
    const own = colorClass(el, "bg", c);
    if (own) bg = mix(own.hex, bg, own.alpha);
  }
  const text = chain.map((el) => colorClass(el, "text", c)).find(Boolean) ?? { hex: c.foreground!, alpha: 1 };
  return contrastRatio(mix(text.hex, bg, text.alpha), bg);
}

describe("DiffViewer kontrastı", () => {
  it.each(["unified", "split"] as const)("%s: görünen her metin ≥ 4.5:1 (tüm temalar, light + dark)", (view) => {
    const { container } = render(<DiffViewer fileName="yeni.ts" renamedFrom="eski.ts" lines={lines} view={view} />);
    const root = container.firstElementChild!;
    const visible = [...root.querySelectorAll("*")].filter(
      (el) => !el.closest(".sr-only") && [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== ""),
    );
    const texts = visible.map((el) => el.textContent);
    expect(texts).toEqual(expect.arrayContaining(["1", "2", "+", "-", "eski", "yeni", "+1", "-1"]));

    const failures: string[] = [];
    for (const theme of themes) {
      for (const mode of ["light", "dark"] as const) {
        const colors = resolveColors(theme, mode) as unknown as Colors;
        for (const el of visible) {
          const ratio = ratioOf(el, root, colors);
          if (ratio < 4.5) failures.push(`${theme.name}/${mode} "${el.textContent}" ${ratio.toFixed(2)}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });
});
