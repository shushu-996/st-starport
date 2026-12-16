// Runs inside QuickJS. No bridge to the extension or the host.
function renderPreview({ template, message, state }) {
  const missing = new Set();
  const observed = new WeakMap();
  const paths = new WeakMap();
  function watch(value, path) {
    if (!value || typeof value !== 'object') return value;
    if (observed.has(value)) return observed.get(value);
    const proxy = new Proxy(value, {
      get(target, key, receiver) {
        const result = Reflect.get(target, key, receiver);
        if (typeof key !== 'string' || key === 'toJSON') return result;
        const next = path + '.' + key;
        if (!(key in target)) missing.add(next);
        return watch(result, next);
      },
    });
    observed.set(value, proxy);
    paths.set(proxy,path);
    return proxy;
  }

  const stat_data = watch(state, 'stat_data');
  const data = { stat_data };
  function get(root, path, fallback) {
    const parts = Array.isArray(path) ? path : Array.from(
      String(path).matchAll(/\["([^"]*)"\]|\['([^']*)'\]|([^[\].]+)/g), m => m[1] ?? m[2] ?? m[3]);
    let value = root;
    for (const key of parts) {
      if (value == null || !Object.hasOwn(value, key)) {
        const prefix = paths.has(root) ? paths.get(root)+'.' : '';
        missing.add(prefix + parts.join('.'));
        return fallback;
      }
      value = value[key];
    }
    return value;
  }
  const locals = {
    stat_data, message,
    getvar: (path, options = {}) => get(data, path, options.defaults ?? ''),
    getVariables: () => data,
    Mvu: { getMvuData: () => data },
    getCurrentMessageId: () => 0,
    getChatMessages: (id=0) => [0,-1,'0','-1'].includes(id) ? [{ message, data }] : [],
    _: { get, has: (obj, path) => get(obj, path) !== undefined },
  };
  try {
    const html = ejs.render(template, locals, { filename: 'preview.ejs' });
    return { html, missing: [...missing] };
  } catch (err) {
    return { html: '', missing: [...missing], error: String(err) };
  }
}
