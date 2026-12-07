// One switch for everything on the homepage that moves by itself (WCAG 2.2.2): motion stops when the
// OS asks for reduced motion or when the visitor presses the pause-motion toggle, which sets
// html.motion-paused (restored before first paint from localStorage crc-motion=paused).

export const MOTION_EVENT = 'crc:motionchange';
export const PAUSED_CLASS = 'motion-paused';

// Wraps a prefers-reduced-motion MediaQueryList so existing `.matches` / `change` code also
// honours the visitor's pause.
export function motionGate(query, doc = globalThis.document) {
  return {
    get matches() {
      return Boolean(query?.matches) || Boolean(doc?.documentElement?.classList?.contains(PAUSED_CLASS));
    },
    addEventListener(type, listener) {
      if (type !== 'change') return;
      query?.addEventListener?.('change', listener);
      doc?.addEventListener?.(MOTION_EVENT, listener);
    },
  };
}

export function setMotionPaused(paused, doc = globalThis.document, storage = globalThis.localStorage) {
  doc.documentElement.classList.toggle(PAUSED_CLASS, paused);
  try { storage?.setItem('crc-motion', paused ? 'paused' : 'on'); } catch {}
  doc.dispatchEvent(new Event(MOTION_EVENT));
}
