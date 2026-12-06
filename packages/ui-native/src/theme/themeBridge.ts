/**
 * Tema köprüsü — mevcut bir uygulama temasını (NovaDermIQ, Fisly gibi kendi
 * `theme` nesnesi olan projeler) DS'i çatallamadan DS token'larına eşler.
 *
 * İki parça:
 * 1. `NativeThemeOverrides` — `NativeThemeProvider overrides` prop'unun biçimi.
 *    Çekirdek renkler (`primary`, `background`, `foreground` …) tema tanımına
 *    yazılır ve türetilmiş token'lar (`primarySubtle`, `link`, `chartSeq*` …)
 *    YENİDEN türetilir; türetilmiş bir anahtar verilirse doğrudan o kullanılır.
 *    `space` / `radius` çözümlenmiş temaya, `radiusBase` tüm köşe ölçeğine uygulanır.
 *    Kök düzey değerler iki moda da, `light` / `dark` katmanları yalnız o moda uygulanır.
 * 2. `createThemeBridge(appTheme, mapping)` — uygulama temasından bu nesneyi
 *    üretir. Eşleme değeri nokta yolu ("colors.brand") ya da fonksiyondur.
 *
 * const overrides = {
 *   light: createThemeBridge(appLight, { colors: { primary: "colors.brand", background: "colors.background", foreground: "colors.text" } }),
 *   dark: createThemeBridge(appDark, { colors: { primary: "colors.brand", background: "colors.background", foreground: "colors.text" } }),
 * };
 * <NativeThemeProvider theme="glowscan" overrides={overrides}>…
 */
import type { NativeTheme, ThemeDefinition } from "@wowsyler/ds-tokens/native";

type ColorKey = keyof NativeTheme["colors"];
type SpaceKey = keyof NativeTheme["space"];
type RadiusKey = keyof NativeTheme["radius"];

/** Tek mod için ezme katmanı. */
export interface NativeThemeOverrideLayer {
  /** Çekirdek ya da türetilmiş renk token'ları (hex / rgb). */
  colors?: Partial<Record<ColorKey, string>>;
  /** Semantik aralıklar (pt). */
  space?: Partial<Record<SpaceKey, number>>;
  /** Köşe yarıçapları (pt) — tek tek. */
  radius?: Partial<Record<RadiusKey, number>>;
  /** Taban köşe yarıçapı (= `radius.lg`); sm/md/xl bundan türetilir. */
  radiusBase?: number;
}

/** `NativeThemeProvider overrides` prop'u: ortak katman + mod katmanları. */
export interface NativeThemeOverrides extends NativeThemeOverrideLayer {
  light?: NativeThemeOverrideLayer;
  dark?: NativeThemeOverrideLayer;
}

/** Eşleme kaynağı: uygulama temasında nokta yolu ya da seçici fonksiyon. */
export type ThemeBridgeSource<A> = string | ((appTheme: A) => string | number | null | undefined);

export interface ThemeBridgeMapping<A> {
  colors?: Partial<Record<ColorKey, ThemeBridgeSource<A>>>;
  space?: Partial<Record<SpaceKey, ThemeBridgeSource<A>>>;
  radius?: Partial<Record<RadiusKey, ThemeBridgeSource<A>>>;
  radiusBase?: ThemeBridgeSource<A>;
}

function readPath(obj: unknown, path: string): unknown {
  let cur: unknown = obj;
  for (const part of path.split(".")) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

function resolveSource<A>(app: A, source: ThemeBridgeSource<A>): unknown {
  return typeof source === "function" ? source(app) : readPath(app, source);
}

function mapGroup<A, K extends string, V extends string | number>(
  app: A,
  group: Partial<Record<K, ThemeBridgeSource<A>>> | undefined,
  kind: "string" | "number",
): Partial<Record<K, V>> | undefined {
  if (group === undefined) return undefined;
  const out: Partial<Record<K, V>> = {};
  let any = false;
  for (const key of Object.keys(group) as K[]) {
    const source = group[key];
    if (source === undefined) continue;
    const value = resolveSource(app, source);
    // Eksik / yanlış türde değerler atlanır: DS değeri kalır.
    if (typeof value !== kind) continue;
    if (kind === "number" && !Number.isFinite(value as number)) continue;
    out[key] = value as V;
    any = true;
  }
  return any ? out : undefined;
}

/**
 * Uygulama temasından DS ezme katmanı üretir. Çözülemeyen eşlemeler atlanır
 * (DS değeri korunur). Mod başına ayrı çağırıp `{ light, dark }` olarak verin.
 */
export function createThemeBridge<A>(appTheme: A, mapping: ThemeBridgeMapping<A>): NativeThemeOverrideLayer {
  const layer: NativeThemeOverrideLayer = {};
  const colors = mapGroup<A, ColorKey, string>(appTheme, mapping.colors, "string");
  const space = mapGroup<A, SpaceKey, number>(appTheme, mapping.space, "number");
  const radius = mapGroup<A, RadiusKey, number>(appTheme, mapping.radius, "number");
  if (colors) layer.colors = colors;
  if (space) layer.space = space;
  if (radius) layer.radius = radius;
  if (mapping.radiusBase !== undefined) {
    const base = resolveSource(appTheme, mapping.radiusBase);
    if (typeof base === "number" && Number.isFinite(base)) layer.radiusBase = base;
  }
  return layer;
}

function layerFor(overrides: NativeThemeOverrides, mode: "light" | "dark"): NativeThemeOverrideLayer {
  const m = overrides[mode] ?? {};
  return {
    colors: { ...overrides.colors, ...m.colors },
    space: { ...overrides.space, ...m.space },
    radius: { ...overrides.radius, ...m.radius },
    radiusBase: m.radiusBase ?? overrides.radiusBase,
  };
}

/**
 * Ezmeleri tema TANIMINA uygular (çözümlemeden önce): çekirdek renkler
 * `colors[mode]`'a, türetilmiş renkler `extended[mode]`'a yazılır; böylece
 * `resolveNativeTheme` türetilmiş token'ları yeni çekirdekten üretir.
 */
export function applyThemeOverrides(definition: ThemeDefinition, overrides: NativeThemeOverrides | undefined): ThemeDefinition {
  if (overrides === undefined) return definition;
  const next: ThemeDefinition = {
    ...definition,
    colors: { light: { ...definition.colors.light }, dark: { ...definition.colors.dark } },
    extended: { light: { ...definition.extended?.light }, dark: { ...definition.extended?.dark } },
    radius: { ...definition.radius },
  };
  for (const mode of ["light", "dark"] as const) {
    const layer = layerFor(overrides, mode);
    const core = next.colors[mode] as unknown as Record<string, string>;
    const ext = next.extended![mode] as Record<string, string>;
    for (const [key, value] of Object.entries(layer.colors ?? {})) {
      if (typeof value !== "string") continue;
      if (key in core) core[key] = value;
      else ext[key] = value;
    }
  }
  // Taban yarıçap mod bağımsızdır: kök ya da light katmanı kullanılır.
  const base = overrides.radiusBase ?? overrides.light?.radiusBase ?? overrides.dark?.radiusBase;
  if (base !== undefined) next.radius.base = base;
  return next;
}

/** Çözümlenmiş temaya `space` / `radius` ezmelerini uygular. */
export function applyResolvedOverrides(theme: NativeTheme, overrides: NativeThemeOverrides | undefined): NativeTheme {
  if (overrides === undefined) return theme;
  const layer = layerFor(overrides, theme.mode);
  const hasSpace = Object.keys(layer.space ?? {}).length > 0;
  const hasRadius = Object.keys(layer.radius ?? {}).length > 0;
  if (!hasSpace && !hasRadius) return theme;
  return {
    ...theme,
    space: hasSpace ? ({ ...theme.space, ...layer.space } as NativeTheme["space"]) : theme.space,
    radius: hasRadius ? { ...theme.radius, ...layer.radius } : theme.radius,
  };
}
