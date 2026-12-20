"use client";

/**
 * Modal açıkken arkadaki sayfayı `inert` yapar.
 *
 * Radix, modal içeriğin dışındaki ağaçlara `aria-hidden` (ve `data-aria-hidden` işareti) koyar
 * ama odaklanabilir öğeleri etkin bırakır (axe `aria-hidden-focus`). Burada o işaretler
 * izlenir: işaretli her öğe, açık bir modal içerik varken `inert` de taşır. Hangi ağacın dışarıda
 * kaldığına, iç içe katmanlara, `modal={false}`'a ve canlı bölgelere (toast) Radix karar verir.
 */
import * as React from "react";

const MARKED = '[data-aria-hidden="true"]';
/** İçinde canlı bölge olan denetimi (ör. CopyButton) Radix işaretlemez, yalnız içindekileri: düğme adsız ve odaklanabilir kalır. */
const CONTROL = "button, a[href], summary, [role='button'], [role='link']";

interface PageState {
  /** DOM'daki modal içerikler (çıkış animasyonundakiler dahil). */
  contents: Set<HTMLElement>;
  /** `inert`'i bizim koyduğumuz öğeler; uygulamanın kendi `inert`'ine dokunulmaz. */
  owned: Set<Element>;
  observer: MutationObserver;
}

const pages = new WeakMap<Document, PageState>();

/** Boş ve odaklanamayan öğede (modal perdesi) `inert` yalnızca tıklamayı öldürürdü. */
function needsInert(el: Element): boolean {
  return el.hasChildNodes() || (el as HTMLElement).tabIndex >= 0;
}

function sync(doc: Document, page: PageState) {
  // Kapanan (çıkış animasyonundaki) modal sayfayı bekletmez.
  const open = [...page.contents].some((el) => el.dataset.state !== "closed");
  const marked = new Set<Element>(open ? doc.querySelectorAll(MARKED) : []);
  for (const el of [...marked]) {
    const control = el.parentElement?.closest(CONTROL);
    if (control) marked.add(control);
  }
  for (const el of page.owned) {
    if (marked.has(el)) continue;
    el.removeAttribute("inert");
    page.owned.delete(el);
  }
  for (const el of marked) {
    if (page.owned.has(el) || el.hasAttribute("inert") || !needsInert(el)) continue;
    el.setAttribute("inert", "");
    page.owned.add(el);
  }
}

function addContent(content: HTMLElement): () => void {
  const doc = content.ownerDocument;
  let page = pages.get(doc);
  if (!page) {
    const created: PageState = {
      contents: new Set(),
      owned: new Set(),
      observer: new MutationObserver(() => sync(doc, created)),
    };
    page = created;
    pages.set(doc, page);
    page.observer.observe(doc.body, { subtree: true, attributes: true, attributeFilter: ["data-aria-hidden"] });
  }
  const current = page;
  current.contents.add(content);
  current.observer.observe(content, { attributes: true, attributeFilter: ["data-state"] });
  sync(doc, current);
  return () => {
    current.contents.delete(content);
    sync(doc, current);
    if (current.contents.size === 0) {
      current.observer.disconnect();
      pages.delete(doc);
    }
  };
}

/** Radix modal içeriğinin ref'i: iletilen ref'i bağlar ve arkadaki sayfanın `inert`'ini yönetir. */
export function useModalContentRef<T extends HTMLElement>(forwarded: React.ForwardedRef<T>): React.RefCallback<T> {
  const release = React.useRef<(() => void) | null>(null);
  return React.useCallback(
    (node: T | null) => {
      release.current?.();
      release.current = node ? addContent(node) : null;
      if (typeof forwarded === "function") {
        const cleanup: unknown = forwarded(node);
        // React 19: temizleme döndüren ref null ile yeniden çağrılmaz.
        if (typeof cleanup === "function") {
          return () => {
            release.current?.();
            release.current = null;
            cleanup();
          };
        }
      } else if (forwarded) {
        forwarded.current = node;
      }
    },
    [forwarded],
  );
}
