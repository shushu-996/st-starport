let texts: string[];
self.onmessage = ({ data }) => {
  if (data.texts) {
    texts = data.texts;
    self.postMessage(null);
    return;
  }
  const { pattern, replace } = data;
  try {
    const parts = /^\/(.*)\/([a-z]*)$/s.exec(pattern);
    const re = parts ? new RegExp(parts[1], parts[2]) : new RegExp(pattern);
    const start = performance.now();
    let hits = 0;
    for (const text of texts) {
      re.lastIndex = 0;
      if (!re.test(text)) continue;
      hits++;
      re.lastIndex = 0;
      text.replace(re, replace);
    }
    self.postMessage({ hits, ms: performance.now() - start });
  } catch (err) {
    self.postMessage({ error: String(err) });
  }
};
export {};
