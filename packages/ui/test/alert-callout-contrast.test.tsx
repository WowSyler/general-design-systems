/**
 * 0.5.3 — Alert `appearance="callout"` / `"banner"` metin kontrastı (WCAG 2.1 AA).
 *
 * Renkler bileşenin GERÇEKTEN çizdiği sınıflardan okunur (ör. kök `bg-info/10`, açıklama `text-foreground`,
 * kapatma `text-muted-foreground`), token'lardan çözülür ve ton tint'i sayfa zemini (`background`) ile kart zemini
 * (`card`) üzerine karıştırılır: 7 tema × light/dark × 6 ton × 2 zemin. Sınıf geri `text-muted-foreground`'a
 * dönerse test kırılır (0.5.2: en düşük 4,1:1).
 */
import { render } from "@testing-library/react";
import { contrastRatio, mix, resolveColors, themes } from "@wowsyler/ds-tokens";
import { describe, expect, it } from "vitest";

import { Alert, type AlertTone } from "@/components/ui/alert";

const TONES: AlertTone[] = ["info", "success", "warning", "destructive", "primary", "neutral"];
type Colors = ReturnType<typeof resolveColors>;
const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** `bg-info/10` → { token: "info", alpha: 0.1 } */
function colorClass(classes: string, prefix: "bg" | "text"): { token: string; alpha: number } {
  const re = new RegExp(`(?:^|\\s)${prefix}-([a-z-]+?)(?:/(\\d+))?(?=\\s|$)`, "g");
  const found = [...classes.matchAll(re)].filter(([, name]) => !/^(sm|xs|base|lg|xl|start|end|center|left|right|sheen)$/.test(name!));
  if (found.length !== 1) throw new Error(`${prefix}-* sınıfı tek değil: ${classes}`);
  const [, name, pct] = found[0]!;
  return { token: camel(name!), alpha: pct ? Number(pct) / 100 : 1 };
}

function hex(c: Colors, token: string): string {
  const v = (c as unknown as Record<string, string>)[token];
  if (!v) throw new Error(`token yok: ${token}`);
  return v;
}

function measure(tone: AlertTone, appearance: "callout" | "banner") {
  const { container, unmount } = render(
    <Alert appearance={appearance} tone={tone} title="Başlık" description="Açıklama metni" dismissible />,
  );
  const root = container.firstElementChild!;
  const description = root.querySelector("[data-slot='description']")!;
  const dismiss = root.querySelector("button")!;
  const out = {
    bg: colorClass(root.className, "bg"),
    description: colorClass(description.className, "text"),
    dismiss: colorClass(dismiss.className, "text"),
  };
  unmount();
  return out;
}

// banner + primary ayrı bir dal: gradyan duyuru bandı (primary-foreground metin, token testinde)
const cases = TONES.flatMap((tone) => (["callout", "banner"] as const).map((appearance) => ({ tone, appearance }))).filter(
  (c) => !(c.appearance === "banner" && c.tone === "primary"),
);

describe("Alert callout/banner açıklama ve kapatma kontrastı", () => {
  it.each(cases)("$appearance · $tone: açıklama ≥ 4.5:1, kapatma ikonu ≥ 3:1 (7 tema × 2 mod × 2 zemin)", ({ tone, appearance }) => {
    const m = measure(tone, appearance);
    const failures: string[] = [];
    for (const theme of themes) {
      for (const mode of ["light", "dark"] as const) {
        const c = resolveColors(theme, mode);
        for (const surface of ["background", "card"] as const) {
          const bg = mix(hex(c, m.bg.token), hex(c, surface), m.bg.alpha);
          const text = mix(hex(c, m.description.token), bg, m.description.alpha);
          const icon = mix(hex(c, m.dismiss.token), bg, m.dismiss.alpha);
          const rText = contrastRatio(text, bg);
          const rIcon = contrastRatio(icon, bg);
          if (rText < 4.5) failures.push(`${theme.name}/${mode}/${surface} açıklama ${rText.toFixed(2)}`);
          if (rIcon < 3) failures.push(`${theme.name}/${mode}/${surface} kapatma ${rIcon.toFixed(2)}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it("0.5.2'deki muted-foreground açıklama en az bir temada AA'nın altındaydı (regresyon kanıtı)", () => {
    let min = Infinity;
    for (const theme of themes) {
      for (const mode of ["light", "dark"] as const) {
        const c = resolveColors(theme, mode);
        for (const token of ["info", "warning"]) {
          const bg = mix(hex(c, token), c.background, 0.1);
          min = Math.min(min, contrastRatio(c.mutedForeground, bg));
        }
      }
    }
    expect(min).toBeLessThan(4.5);
  });
});
