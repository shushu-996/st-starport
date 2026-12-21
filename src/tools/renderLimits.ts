/**
 * The host reads these fields from the same object it serializes, even for
 * unrelated settings saves. ST does not expose a per-render override. Give
 * only its two renderer reads a lower value. Editors, JSON, structuredClone,
 * exports and other extensions must always see the actual user setting.
 */
export type LimitKey = 'chat_truncation' | 'streaming_fps';
export type LimitOptions = { load: boolean; stream: boolean };

export function limitedValue(key: LimitKey, value: number, mobile: boolean): number {
  if (!Number.isFinite(value) || value < 0) return value;
  if (key === 'streaming_fps') return mobile ? Math.min(value, 15) : value;
  const cap = mobile ? 28 : 64;
  // ST uses 0 for "load all".
  return value === 0 ? cap : Math.min(value, cap);
}

/** Only examine the *immediate* caller, never a renderer further up a nested save. */
export function isRenderRead(key: LimitKey, stack: string | undefined, script: string): boolean {
  if (!stack) return false;
  const lines = stack.split('\n', 3);
  // Chromium uses "Error\n at getter ...\n at fn (...)", WebKit/Firefox
  // use "getter@...\nfn@...". Unknown engines fall back to native behavior.
  const frame = lines[lines[0].trim() === 'Error' ? 2 : 1]?.trim();
  if (!frame) return false;
  const match = /^(?:at\s+)?(?:async\s+)?([\w.$]+)(?:\s+\(|@)(.+?):\d+(?::\d+)?\)?$/.exec(frame);
  if (!match || match[2].split(/[?#]/, 1)[0] !== script) return false;
  const fn = match[1].split('.').pop();
  return key === 'chat_truncation' ? fn === 'printMessages' : fn === 'generate';
}

export function installRenderLimits(
  target: object, options: LimitOptions, mobile: () => boolean, managed: () => boolean,
  script = new URL('/script.js', document.baseURI).href,
): () => void {
  const restore: (() => void)[] = [];
  let active = true;
  function watch(key: LimitKey) {
    const original = Object.getOwnPropertyDescriptor(target, key);
    // Never replace a host or third-party accessor, or introduce missing fields.
    if (!original?.configurable || !original.writable || typeof original.value !== 'number') return;
    let value: unknown = original.value;
    function get() {
      if (!active || typeof value !== 'number') return value;
      try {
        if (isRenderRead(key, new Error().stack, script) && !managed()) return limitedValue(key, value, mobile());
      } catch { /* No stack information or host unavailable. */ }
      return value;
    }
    function set(next: unknown) { value = next; }
    Object.defineProperty(target, key, { configurable: true, enumerable: original.enumerable, get, set });
    restore.push(() => {
      const own = Object.getOwnPropertyDescriptor(target, key);
      if (own?.get === get && own.set === set && own.configurable) {
        Object.defineProperty(target, key, { ...original, value });
      }
    });
  }
  const stop = () => { active = false; for (const undo of restore) undo(); };
  try {
    if (options.load) watch('chat_truncation');
    if (options.stream) watch('streaming_fps');
  } catch { stop(); }
  return stop;
}
