// Each wrapper owns only its own descriptor. A later plugin may wrap it in turn.
export type GuardLevel = 0 | 1 | 2 | 3;
export const skippedWrites = { classes: 0, styles: 0, attributes: 0, text: 0, html: 0 };
let removeGuard: (() => void) | undefined;

export function configureGuard(level: GuardLevel, busy: () => boolean) {
  removeGuard?.();
  if (!level) return;
  let active = true;
  const restore: (() => void)[] = [];
  function intercept<T extends object>(target: T, key: keyof T & string, counter: keyof typeof skippedWrites,
    redundant: (this: T, ...args: any[]) => boolean) {
    const descriptor = Object.getOwnPropertyDescriptor(target, key);
    if (!descriptor?.configurable) return;
    const slot = descriptor.set ? 'set' : 'value';
    const original = descriptor[slot];
    function write(this: T, ...args: any[]) {
      if (active && redundant.apply(this, args)) {
        skippedWrites[counter]++;
        return;
      }
      return Reflect.apply(original, this, args);
    }
    Object.defineProperty(target, key, { ...descriptor, [slot]: write });
    restore.push(() => {
      if (Object.getOwnPropertyDescriptor(target, key)?.[slot] === write)
        Object.defineProperty(target, key, descriptor);
    });
  }
  removeGuard = () => {
    active = false;
    restore.forEach(fn => fn());
    removeGuard = undefined;
  };
  for (const op of ['add', 'remove'] as const) {
    intercept(DOMTokenList.prototype, op, 'classes', function (...names) {
      return names.length > 0 && names.every(n => typeof n === 'string' && n && !/\s/.test(n) && this.contains(n) === (op === 'add'));
    });
  }
  intercept(CSSStyleDeclaration.prototype, 'setProperty', 'styles', function (key, value, priority = '') {
    return typeof key === 'string' && typeof value === 'string' && value !== '' &&
      this.getPropertyValue(key) === value && this.getPropertyPriority(key) === priority;
  });
  if (level < 2) return;
  intercept(Element.prototype, 'setAttribute', 'attributes', function (name, value) {
    return typeof name === 'string' && /^(class|title|data-[\w-]+|aria-[\w-]+)$/i.test(name)
      && typeof value === 'string' && this.getAttribute(name) === value;
  });
  intercept(Node.prototype, 'textContent', 'text', function (value) {
    return this instanceof HTMLElement && !this.isContentEditable && !this.matches('script,textarea,style,option,title')
      && this.childNodes.length === 1 && this.firstChild!.nodeType === Node.TEXT_NODE && this.firstChild!.nodeValue === value;
  });
  if (level === 3) intercept(Element.prototype, 'innerHTML', 'html', function (value) {
    return typeof value === 'string' && !busy() && this instanceof HTMLElement && !this.isContentEditable
      && this.matches('div,span,section,aside') && !this.closest('#chat,form,dialog,[contenteditable]')
      && !/<(?:[\w]+-|input|label|button|a\b|select|textarea|iframe|script|style|audio|video|canvas|img|object|embed|details|svg)/i.test(value)
      && this.innerHTML === value;
  });
}
