/** A title may include a version, but "Notes" must never claim "Notes Plus". */
function normalized(value: string) {
  return value.normalize('NFKC').trim().toLowerCase().replace(/[\s._·-]+/gu, '');
}

function pluginPanelKey(value: string) {
  return normalized(value.replace(/\s*[（(【[]?v?\d+\.\d+(?:\.\d+)*(?:-[\w.-]+)?[）)】\]]?\s*$/i, ''));
}

type Plugin = { name: string; id: string };
export function uniquePanelOwner(title: string, extensions: Plugin[]) {
  const key = pluginPanelKey(title);
  if (!key) return null;
  const hits = extensions.filter(e => pluginPanelKey(e.name) === key || normalized(e.id) === key);
  return hits.length === 1 ? hits[0].id : null;
}

// These are dedicated built-in mount points in the native Luker / Tavern markup.
// installedExtensions() lists third-party manifests only, so title uniqueness alone cannot exclude them.
const builtIns = new Set((
  'assets typing_indicator expressions sd tts rvc stt audio silence objective blip live2d vrm timelines webllm rss ' +
  'websearch emulatorjs qr translation caption idle summarize hypebot regex vectors randomizer chromadb message_limit injects accuweather dice'
).split(' ').map(k => k + '_container'));

export type PluginPanel = { container: HTMLElement; drawer: HTMLElement; body: HTMLElement };

export function findPluginPanels(id: string, self: boolean, extensions: Plugin[]): PluginPanel[] {
  const hits: PluginPanel[] = [];
  for (const container of document.querySelectorAll<HTMLElement>('#extensions_settings, #extensions_settings2')) {
    for (const drawer of container.querySelectorAll<HTMLElement>('.inline-drawer')) {
      const nativeHost = drawer.closest<HTMLElement>('.extension_container[id]');
      if (nativeHost && builtIns.has(nativeHost.id)) continue;
      const outer = drawer.parentElement?.closest('.inline-drawer');
      if (outer && container.contains(outer)) continue;
      if (!!drawer.closest('#stm_settings') !== self) continue;
      const head = drawer.querySelector<HTMLElement>(':scope > .inline-drawer-header');
      const body = drawer.querySelector<HTMLElement>(':scope > .inline-drawer-content');
      if (!head || !body) continue;
      if (!self) {
        const label = head.querySelector('b, strong')?.textContent || head.textContent || '';
        if (uniquePanelOwner(label, extensions) !== id) continue;
      }
      hits.push({ container, drawer, body });
    }
  }
  return hits;
}

const mark = 'data-stm-plugin-path';
/**
 * Move the live COLUMN, not a cloned form or a detached fragment: #extensions_settings
 * delegates, IDs, labels and plugin instances survive. CSS isolates the path to one drawer
 * without changing sibling display styles, native collapse flags or opening other panels.
 */
export function mountPluginPanel(slot: HTMLElement, panel: PluginPanel): (() => void) | null {
  const { container, drawer, body } = panel;
  const parent = container.parentElement;
  if (!parent || !container.isConnected || !container.contains(drawer) || !drawer.contains(body)
    || container.closest('.stm-ext-settings-host, .stm-plugin-slot')
    || body.hidden || !body.hasChildNodes() || container.querySelector('dialog[open]')) return null;
  const path: HTMLElement[] = [];
  for (let el: HTMLElement | null = drawer; el && el !== container; el = el.parentElement) {
    if (el.hasAttribute(mark) || el.hidden || el.inert || el.style.display === 'none') return null;
    path.push(el);
  }
  // Detaching a frame restarts its browsing context. Only use state-preserving DOM moves there.
  type Movable = HTMLElement & { moveBefore?: (node: Node, child: Node | null) => void };
  const moveIn = (slot as Movable).moveBefore?.bind(slot);
  const moveBack = (parent as Movable).moveBefore?.bind(parent);
  const atomic = moveIn && moveBack;
  if (!atomic && container.querySelector('iframe, object, embed')) return null;
  const anchor = document.createComment('stm-plugin-panel');
  const next = container.nextSibling;
  parent.insertBefore(anchor, container);
  let live = true;
  const restore = () => {
    if (!live) return;
    live = false;
    for (const el of path) el.removeAttribute(mark);
    if (container.parentElement === slot) {
      const ref = anchor.parentNode === parent ? anchor : next?.parentNode === parent ? next : null;
      try {
        if (atomic && slot.isConnected && parent.isConnected) moveBack(container, ref);
        else parent.insertBefore(container, ref);
      } catch { parent.insertBefore(container, ref); }
    }
    anchor.remove();
  };
  try {
    path.forEach((el, i) => el.setAttribute(mark, i === 0 ? 'target' : 'branch'));
    if (atomic) moveIn(container, null);
    else slot.appendChild(container);
    if (body.getClientRects().length && body.scrollHeight > 0) return restore;
  } catch { /* unsupported host layout: restore before offering native settings */ }
  restore();
  return null;
}
