// @vitest-environment node
/**
 * 0.5.2 — tüketici paketi ölçümleri (dist + esbuild metafile) ve `dsUiContentFor`.
 * esbuild jsdom'da çalışmadığı için node ortamında koşar; dist yoksa atlanır (`pnpm build` sonrası).
 *
 *  1. DsLocaleProvider / Dialog tüm tr+en sözlüğünü pakete çekmez.
 *  6. DropdownMenu + DropdownMenuItem import'u diğer alt bileşenleri düşürür; dist'te
 *     üst seviye `X.displayName =` kalmaz, displayName değerleri korunur.
 *  2. dsUiContentFor yalnız istenen modülleri + iç bağımlılıklarını döndürür.
 */
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "..");
const DIST = resolve(ROOT, "dist");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

interface EsbuildLike {
  build(options: Record<string, unknown>): Promise<{
    metafile: { outputs: Record<string, { bytes: number; inputs: Record<string, { bytesInOutput: number }> }> };
    outputFiles?: { text: string }[];
  }>;
}

/** esbuild — tsup'ın bağımlılığı (pnpm katı; tsup'ın gerçek yolundan çözülür). */
function loadEsbuild(): EsbuildLike | null {
  try {
    const tsupDir = realpathSync(join(ROOT, "node_modules/tsup"));
    return createRequire(join(tsupDir, "package.json"))("esbuild") as EsbuildLike;
  } catch {
    return null;
  }
}

async function bundleBytes(contents: string) {
  const esbuild = loadEsbuild()!;
  const r = await esbuild.build({
    stdin: { contents, resolveDir: ROOT, loader: "js" },
    bundle: true,
    minify: true,
    write: false,
    metafile: true,
    format: "esm",
    platform: "browser",
    logLevel: "silent",
    external: ["react", "react-dom", "react/*", "react-dom/*", "@radix-ui/*", "lucide-react", "clsx", "tailwind-merge", "class-variance-authority"],
    alias: { ds: join(DIST, "index.js") },
  });
  const out = Object.values(r.metafile.outputs)[0]!;
  const inputs = Object.fromEntries(
    Object.entries(out.inputs).map(([f, v]) => [relative(DIST, resolve(ROOT, f)).split(sep).join("/"), v.bytesInOutput]),
  );
  return { bytes: out.bytes, inputs, text: r.outputFiles![0]!.text };
}

const canBundle = existsSync(join(DIST, "index.js")) && existsSync(join(DIST, "lib/dict/dialog.js")) && loadEsbuild() !== null;

describe.skipIf(!canBundle)("1 + 6 · tüketici paketi (esbuild metafile, dist)", () => {
  it("DsLocaleProvider tek başına sözlük taşımaz", async () => {
    const { bytes, inputs } = await bundleBytes(`import { DsLocaleProvider } from "ds"; console.log(DsLocaleProvider);`);
    expect(inputs["lib/messages.js"] ?? 0).toBe(0);
    expect(bytes).toBeLessThan(3 * 1024);
  });

  it("Dialog yalnız kendi ad alanını taşır", async () => {
    const { inputs } = await bundleBytes(`import { Dialog, DialogContent } from "ds"; console.log(Dialog, DialogContent);`);
    expect(inputs["lib/messages.js"] ?? 0).toBe(0);
    expect(inputs["lib/dict/dialog.js"]).toBeGreaterThan(0);
    expect(Object.keys(inputs).filter((k) => k.startsWith("lib/dict/"))).toEqual(["lib/dict/dialog.js"]);
  });

  it("DropdownMenu + DropdownMenuItem diğer alt bileşenleri düşürür", async () => {
    const { text } = await bundleBytes(
      `import { DropdownMenu, DropdownMenuItem } from "ds"; console.log(DropdownMenu, DropdownMenuItem);`,
    );
    for (const dropped of ["CheckboxItem", "RadioItem", "SubContent", "SubTrigger", "Label", "Separator", "Shortcut"]) {
      expect(text, dropped).not.toMatch(new RegExp(`DropdownMenuPrimitive\\.${dropped}\\b|"DropdownMenu${dropped}"`));
    }
    expect(text).toMatch(/\.Item\b/);
  });

  it("dist'te üst seviye `X.displayName =` ataması kalmaz", () => {
    const left = walk(DIST)
      .filter((f) => f.endsWith(".js"))
      .filter((f) => /^[A-Za-z_$][\w$]*\.displayName\s*=/m.test(readFileSync(f, "utf8")))
      .map((f) => relative(DIST, f));
    expect(left).toEqual([]);
  });

  it("displayName değeri korunur (dist modülü)", async () => {
    const mod = (await import(/* @vite-ignore */ pathToFileURL(join(DIST, "components/ui/card.js")).href)) as Record<string, { displayName?: string }>;
    expect(mod.CardTitle!.displayName).toBe("CardTitle");
    expect(mod.CardDescription!.displayName).toBe("CardDescription");
  });
});

describe.skipIf(!existsSync(join(DIST, "components/ui/dialog.js")))("2 · dsUiContentFor", () => {
  it("modül + paket içi bağımlılıklar; bilinmeyen ad hata", async () => {
    const { dsUiContentFor, dsUiContent } = (await import(/* @vite-ignore */ pathToFileURL(join(ROOT, "tailwind-preset.js")).href)) as {
      dsUiContentFor: (m: readonly string[]) => string[];
      dsUiContent: string;
    };
    const rel = (files: string[]) => files.map((f) => relative(DIST, f).split(sep).join("/"));
    const files = rel(dsUiContentFor(["button", "card", "dialog"]));
    expect(files).toEqual(expect.arrayContaining(["components/ui/button.js", "components/ui/card.js", "components/ui/dialog.js", "lib/utils.js"]));
    expect(files.some((f) => f.includes("dropdown-menu") || f === "index.js" || f.startsWith("entries/"))).toBe(false);
    // AlertDialog → Button (iç bağımlılık) kendiliğinden gelir; bileşen adı ve klasörlü ad da olur
    expect(rel(dsUiContentFor(["AlertDialog"]))).toContain("components/ui/button.js");
    expect(rel(dsUiContentFor(["ui/card"]))).toContain("components/ui/card.js");
    expect(() => dsUiContentFor(["olmayan-bilesen"])).toThrow(/bulunamadı/);
    // Çerez bandı pencereden ayrı modüldür; eski ad ikisini de tarar (yoksa bileşen sessizce stilsiz kalır).
    const banner = rel(dsUiContentFor(["cookie-consent-banner"]));
    expect(banner).toContain("components/composite/cookie-consent-banner.js");
    expect(banner.filter((f) => /dialog|drawer|switch/.test(f))).toEqual([]);
    expect(rel(dsUiContentFor(["cookie-consent"]))).toEqual(
      expect.arrayContaining([
        "components/composite/cookie-consent-banner.js",
        "components/composite/cookie-preferences-dialog.js",
        "components/ui/drawer.js",
      ]),
    );
    // Pencere ortalama sınıfları ortak modüldedir; taranmazsa Tailwind 4'te pencere yandan kayar.
    for (const name of ["dialog", "alert-dialog"]) expect(rel(dsUiContentFor([name]))).toContain("lib/dialog-centering.js");
    expect(dsUiContent).toMatch(/dist\/\*\*\/\*\.js$/);
  });
});

