/** A title may include a version, but "Notes" must never claim "Notes Plus". */
function normalized(value: string) {
  return value.normalize('NFKC').trim().toLowerCase().replace(/[\s._·-]+/gu, '');
}

function pluginPanelKey(value: string) {
  return normalized(value.replace(/\s*[（(【[]?v?\d+\.\d+(?:\.\d+)*(?:-[\w.-]+)?[）)】\]]?\s*$/i, ''));
}

type Plugin = { name: string; id: string };
function panelOwners(extensions: Plugin[]) {
  const owners = new Map<string, string | null>();
  for (const ext of extensions) {
    for (const key of [pluginPanelKey(ext.name), normalized(ext.id)]) {
      if (key) owners.set(key, owners.has(key) && owners.get(key) !== ext.id ? null : ext.id);
    }
  }
  return owners;
}

export function uniquePanelOwner(title: string, extensions: Plugin[]) {
  return panelOwners(extensions).get(pluginPanelKey(title)) ?? null;
}

// These are dedicated built-in mount points in the native Luker / Tavern markup.
// installedExtensions() lists third-party manifests only, so title uniqueness alone cannot exclude them.
const builtIns = new Set((
  'assets typing_indicator expressions sd tts rvc stt audio silence objective blip live2d vrm timelines webllm rss ' +
  'websearch emulatorjs qr translation caption idle summarize hypebot regex vectors randomizer chromadb message_limit injects accuweather dice'
).split(' ').map(k => k + '_container'));

export type PluginPanel = { container: HTMLElement; drawer: HTMLElement; body: HTMLElement };

export interface SettingsPanel extends PluginPanel {
  title: string;
  owner: string | null;
  self: boolean;
}

/** Inventory only. Keep native columns in place until a single detail is opened. */
export function settingsPanels(extensions: Plugin[]): SettingsPanel[] {
  const panels: SettingsPanel[] = [];
  const owners = panelOwners(extensions);
  for (const container of document.querySelectorAll<HTMLElement>('#extensions_settings, #extensions_settings2')) {
    for (const drawer of container.querySelectorAll<HTMLElement>('.inline-drawer')) {
      const outer = drawer.parentElement?.closest('.inline-drawer');
      if (outer && container.contains(outer)) continue;
      const head = drawer.querySelector<HTMLElement>(':scope > .inline-drawer-header');
      const body = drawer.querySelector<HTMLElement>(':scope > .inline-drawer-content');
      if (!head || !body) continue;
      const title = (head.querySelector('b, strong')?.textContent || head.textContent || '').trim();
      const self = !!drawer.closest('#stm_settings');
      const nativeHost = drawer.closest<HTMLElement>('.extension_container[id]');
      const builtin = nativeHost && builtIns.has(nativeHost.id);
      const owner = self || builtin ? null : owners.get(pluginPanelKey(title)) ?? null;
      panels.push({ container, drawer, body, title, self, owner });
    }
  }
  return panels;
}

export function findPluginPanels(id: string, self: boolean, extensions: Plugin[]): PluginPanel[] {
  return settingsPanels(extensions).filter(panel => self ? panel.self : panel.owner === id);
}

export function additionalSettings(panels: SettingsPanel[]) {
  const counts = new Map<string, number>();
  for (const { owner } of panels) if (owner) counts.set(owner, (counts.get(owner) ?? 0) + 1);
  return panels.filter(p => !p.self && p.title && (!p.owner || counts.get(p.owner) !== 1));
}

export interface HostSettingsLink {
  kind: 'inspector' | 'workbench';
  title: string;
  keywords: string;
  button: HTMLElement;
}

export function hostLinkAvailable(button: HTMLElement) {
  return button.isConnected && !button.matches('[hidden], :disabled, [aria-disabled="true"], .disabled');
}

/** Luker registers these separately from inline drawers. Let the host own
 * activation, access checks and the contents of the resulting window. */
export function hostSettingsLinks(doc: Document = document): HostSettingsLink[] {
  const links: HostSettingsLink[] = [];
  const inspector = doc.querySelector<HTMLElement>('#account_controls #request_inspector_button, #user-settings-block #request_inspector_button');
  if (inspector) links.push({ kind: 'inspector', title: '请求查看器', keywords: '请求检查器 Request Inspector Luker', button: inspector });
  for (const row of doc.querySelectorAll<HTMLElement>(':is(#extensions_settings,#extensions_settings2) .lns-entry')) {
    if (row.closest('.inline-drawer, #stm_settings') || row.matches('[hidden], [inert]')) continue;
    const button = row.querySelector<HTMLElement>('.lns-open-wb');
    const title = row.querySelector('.lns-title')?.textContent?.trim();
    if (title && button) links.push({ kind: 'workbench', title, keywords: '工作台 Workbench Luker', button });
  }
  return links.filter(({ button }) => hostLinkAvailable(button));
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
    || container.closest('.stm-plugin-slot')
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
