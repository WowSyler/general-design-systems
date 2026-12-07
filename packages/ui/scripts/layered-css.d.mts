export declare const LAYER_ORDER: string;
export declare const LEGACY_LAYER_ORDER: string;
export declare function isVariantClass(name: string): boolean;
export declare function classNamesOf(selector: string): string[];
export declare function isVariantSelector(selector: string): boolean;
export declare function splitDsCss(css: string): {
  base: string;
  variants: string;
  counts: { base: number; variants: number };
};
export declare function buildLayeredCss(css: string): { css: string; counts: { base: number; variants: number } };
