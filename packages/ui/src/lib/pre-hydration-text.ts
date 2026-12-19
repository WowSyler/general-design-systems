/**
 * Hidrasyondan önce sunucu textarea'sına yazılan metnin kaydı (TextWorkspace).
 *
 * React hidrasyonda `defaultValue`'yu textarea'ya geri yazar (react-dom `initTextarea`) ve
 * sayfa dilimler hâlinde hidratlanır: render, commit ve mount efekti ayrı görevlerde çalışabilir.
 * Bu yüzden metin ilk hidrasyon render'ında (textarea henüz React'in değilken) okunur ve mount
 * efektine kadar öğenin kendi olaylarından izlenir. Kayıt bileşen durumunda değil burada tutulur:
 * React hidrasyon render'ını baştan başlatabilir ya da sunucu HTML'ini atıp sayfayı yeniden
 * çizebilir; ikisinde de bileşenin ref'leri sıfırlanır.
 */

type Caret = [start: number, end: number, direction: "forward" | "backward" | "none"];

interface EarlyText {
  el: HTMLTextAreaElement;
  path: string;
  /** Kullanıcının bıraktığı son değer ve imleç. */
  value: string;
  caret: Caret;
  /** React'in sıfırladığı metinde IME birleştirmesi başladı: değere artık dokunulmaz. */
  lost: boolean;
  stop: () => void;
}

const records = new Map<string, EarlyText>();

function caretOf(el: HTMLTextAreaElement): Caret {
  return [el.selectionStart, el.selectionEnd, el.selectionDirection];
}

function put(el: HTMLTextAreaElement, value: string, caret: Caret) {
  el.value = value;
  // Odak yokken imleç yazmak Safari'de odağı çalar.
  if (el.ownerDocument.activeElement === el) el.setSelectionRange(...caret);
}

/**
 * Hidrasyon render'ında çağrılır (yan etkisi yinelenebilir): `id`'li sunucu textarea'sının
 * değerini okur ve `takeEarlyText`'e kadar izler. `initial`, sunucunun yazdığı metindir.
 */
export function trackEarlyText(id: string, initial: string): void {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!(el instanceof HTMLTextAreaElement)) return;
  const previous = records.get(id);
  // Baştan başlayan render: değer o arada sıfırlanmış olabilir, ilk kayıt geçerlidir.
  if (previous?.el === el) return;
  previous?.stop();

  const listening = new AbortController();
  const record: EarlyText = {
    el,
    path: window.location.pathname,
    value: el.value,
    caret: caretOf(el),
    lost: false,
    stop: () => listening.abort(),
  };
  records.set(id, record);

  let composing = false;
  const on = (types: string[], handler: (event: Event) => void) => {
    for (const type of types) el.addEventListener(type, handler, { signal: listening.signal });
  };
  on(["compositionstart"], () => {
    composing = true;
  });
  on(["compositionend"], () => {
    composing = false;
  });
  // Sıfırlanmış textarea'ya basılan tuş kullanıcının kendi metnine uygulanır.
  on(["beforeinput"], (event) => {
    if (record.lost || el.value === record.value || el.value !== initial) return;
    if (composing || (event as InputEvent).isComposing) record.lost = true;
    else put(el, record.value, record.caret);
  });
  on(["input"], () => {
    record.value = el.value;
    record.caret = caretOf(el);
  });
  on(["keyup", "pointerup", "select", "selectionchange"], () => {
    if (el.value === record.value) record.caret = caretOf(el);
  });
}

/**
 * Mount efektinde bir kez çağrılır: izlemeyi bitirir ve React sunucu metnini geri yazdıysa
 * kullanıcının metnini `el`'e döndürür. Başka bir değer (sonradan basılan tuş, Temizle,
 * uygulamanın yazdığı örnek) daha yenidir ve korunur.
 */
export function restoreEarlyText(id: string, el: HTMLTextAreaElement, initial: string): void {
  const record = records.get(id);
  if (!record) return;
  records.delete(id);
  record.stop();
  // Hiç commit edilmemiş bir sayfanın kaydı sonraki sayfaya taşınmaz.
  if (record.lost || record.path !== window.location.pathname) return;
  if (el.value === initial && record.value !== initial) put(el, record.value, record.caret);
}
