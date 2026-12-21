import { afterEach, expect, it, vi } from 'vitest';
import {
  additionalSettings,
  hostSettingsLinks,
  mountPluginPanel,
  settingsPanels,
  uniquePanelOwner,
  type SettingsPanel,
} from './pluginPanel';

class MiniNode {
  parentElement: MiniNode | null = null;
  children: MiniNode[] = [];
  hidden = false;
  inert = false;
  textContent = '';
  style = { display: '' };
  attrs = new Map<string, string>();
  connected = false;
  rects: object[] = [{ width: 1 }];
  scrollHeight = 10;
  constructor(public readonly tag = 'div', public readonly classes = new Set<string>(), public id = '') {}
  get parentNode() { return this.parentElement; }
  get isConnected(): boolean { return this.connected || Boolean(this.parentElement?.isConnected); }
  get nextSibling(): MiniNode | null {
    if (!this.parentElement) return null;
    const i = this.parentElement.children.indexOf(this);
    return this.parentElement.children[i + 1] ?? null;
  }
  appendChild(node: MiniNode) { node.parentElement?.removeChild(node); this.children.push(node); node.parentElement = this; return node; }
  insertBefore(node: MiniNode, ref: MiniNode | null) { node.parentElement?.removeChild(node); const i = ref ? this.children.indexOf(ref) : -1; this.children.splice(i < 0 ? this.children.length : i, 0, node); node.parentElement = this; return node; }
  removeChild(node: MiniNode) { const i = this.children.indexOf(node); if (i >= 0) this.children.splice(i, 1); node.parentElement = null; }
  remove() { this.parentElement?.removeChild(this); }
  contains(node: MiniNode): boolean { return this === node || this.children.some(child => child.contains(node)); }
  hasChildNodes() { return this.children.length > 0; }
  getClientRects() { return this.rects; }
  hasAttribute(name: string) { return this.attrs.has(name); }
  setAttribute(name: string, value: string) { this.attrs.set(name, value); }
  removeAttribute(name: string) { this.attrs.delete(name); }
  matches(selector: string) { if (selector.includes('[hidden]') && !this.hidden) return false; if (selector.includes('[inert]') && !this.inert) return false; if (selector.includes(':disabled') && !this.attrs.has('disabled')) return false; if (selector.includes('[aria-disabled="true"]') && this.attrs.get('aria-disabled') !== 'true') return false; if (selector.includes('.disabled') && !this.classes.has('disabled')) return false; return this.hidden || this.inert || this.attrs.has('disabled') || this.attrs.get('aria-disabled') === 'true' || this.classes.has('disabled'); }
  closest(selector: string): MiniNode | null { for (let node: MiniNode | null = this; node; node = node.parentElement) { if (selector.includes('#stm_settings') && node.id === 'stm_settings') return node; if (selector.includes('.stm-plugin-slot') && node.classes.has('stm-plugin-slot')) return node; if (selector.includes('.inline-drawer') && node.classes.has('inline-drawer')) return node; if (selector.includes('.extension_container') && node.classes.has('extension_container') && node.id) return node; } return null; }
  querySelector(selector: string): MiniNode | null { const wanted = selector.replace(':scope > ', ''); const nodes = selector.startsWith(':scope > ') ? this.children : [this, ...this.descendants()]; return nodes.find(node => (wanted === 'b, strong' && (node.tag === 'b' || node.tag === 'strong')) || (wanted.includes('.inline-drawer-header') && node.classes.has('inline-drawer-header')) || (wanted.includes('.inline-drawer-content') && node.classes.has('inline-drawer-content')) || (wanted.includes('dialog[open]') && node.tag === 'dialog' && node.attrs.has('open')) || (wanted.includes('iframe, object, embed') && ['iframe', 'object', 'embed'].includes(node.tag)) || (wanted.includes('.lns-open-wb') && node.classes.has('lns-open-wb')) || (wanted.includes('.lns-title') && node.classes.has('lns-title'))) ?? null; }
  querySelectorAll(selector: string): MiniNode[] { const all = [this, ...this.descendants()]; if (selector === '.inline-drawer') return all.filter(node => node.classes.has('inline-drawer')); if (selector.includes('.lns-entry')) return all.filter(node => node.classes.has('lns-entry')); return []; }
  descendants(): MiniNode[] { return this.children.flatMap(child => [child, ...child.descendants()]); }
}

function node(tag = 'div', classes: string[] = [], id = '') { return new MiniNode(tag, new Set(classes), id); }
function drawer(title: string, classes: string[] = [], id = '') { const outer = node('div', ['inline-drawer', ...classes], id); const head = node('div', ['inline-drawer-header']); const strong = node('strong'); strong.textContent = title; head.appendChild(strong); const body = node('div', ['inline-drawer-content']); body.appendChild(node('span')); outer.appendChild(head); outer.appendChild(body); return { outer, body }; }
afterEach(() => vi.unstubAllGlobals());

const plugins = [{ name: '回声编辑台', id: 'echo-editor' }, { name: '回声编辑台 Plus', id: 'echo-plus' }];
it('matches a unique header or directory, including version badges', () => {
  expect(uniquePanelOwner('回声编辑台 v0.1.9', plugins)).toBe('echo-editor');
  expect(uniquePanelOwner('Echo Editor', plugins)).toBe('echo-editor');
  expect(uniquePanelOwner('回声编辑台 Plus', plugins)).toBe('echo-plus');
});
it('does not open partial matches or ambiguous display names', () => {
  expect(uniquePanelOwner('回声', plugins)).toBeNull();
  expect(uniquePanelOwner('回声编辑台', [...plugins, { name: '回声编辑台', id: 'fork' }])).toBeNull();
  expect(uniquePanelOwner('回声编辑台', [plugins[1]])).toBeNull();
  expect(uniquePanelOwner('', plugins)).toBeNull();
});

it('只补充内置、未匹配和多面板设置，排除已有唯一入口和星港自身', () => {
  const panel = (title: string, owner: string | null, self = false) => ({title, owner, self} as SettingsPanel);
  const extras = additionalSettings([
    panel('星港', null, true), panel('有唯一入口', 'one'), panel('角色表情', null),
    panel('面板一', 'multi'), panel('面板二', 'multi'), panel('', null),
  ]);
  expect(extras.map(p => p.title)).toEqual(['角色表情', '面板一', '面板二']);
});

it('盘点双容器里的顶层面板并区分第三方、内置和星港自身', () => {
  const root = node();
  root.connected = true;
  const container = node('div', [], 'extensions_settings');
  const other = node('div', [], 'extensions_settings2');
  root.appendChild(container);
  root.appendChild(other);
  const third = drawer('回声编辑台 v1.2.0');
  const self = drawer('星港');
  const selfBox = node('div', [], 'stm_settings');
  selfBox.appendChild(self.outer);
  const builtin = drawer('原生音频', ['extension_container'], 'assets_container');
  const unknown = drawer('角色表情');
  const nested = drawer('嵌套抽屉');
  third.outer.appendChild(nested.outer);
  container.appendChild(third.outer);
  container.appendChild(selfBox);
  container.appendChild(builtin.outer);
  other.appendChild(unknown.outer);
  vi.stubGlobal('document', { querySelectorAll: () => [container, other] });
  const panels = settingsPanels([{ name: '回声编辑台', id: 'echo-editor' }]);
  expect(panels.map(p => [p.title, p.owner, p.self])).toEqual([
    ['回声编辑台 v1.2.0', 'echo-editor', false],
    ['星港', null, true],
    ['原生音频', null, false],
    ['角色表情', null, false],
  ]);
});

it('只保留已连接且可用的请求查看器和工作台入口', () => {
  const inspector = node('button');
  inspector.connected = true;
  const row = node('div', ['lns-entry']);
  const title = node('span', ['lns-title']);
  title.textContent = '请求工作台';
  const button = node('button', ['lns-open-wb']);
  button.connected = true;
  row.appendChild(title);
  row.appendChild(button);
  const hidden = node('div', ['lns-entry']);
  hidden.hidden = true;
  const disabledButton = node('button', ['lns-open-wb']);
  disabledButton.attrs.set('disabled', '');
  hidden.appendChild(disabledButton);
  const fakeDoc = { querySelector: () => inspector, querySelectorAll: () => [row, hidden] } as unknown as Document;
  const links = hostSettingsLinks(fakeDoc);
  expect(links.map(link => link.title)).toEqual(['请求查看器', '请求工作台']);
});

it('挂载后可恢复原位置，布局不可用时立即恢复且重复恢复无副作用', () => {
  const root = node();
  root.connected = true;
  const parent = node();
  const before = node('span');
  const container = node();
  const after = node('span');
  root.appendChild(parent);
  parent.appendChild(before);
  parent.appendChild(container);
  parent.appendChild(after);
  const panel = drawer('回声编辑台');
  container.appendChild(panel.outer);
  const slotRoot = node();
  slotRoot.connected = true;
  const slot = node('div', ['stm-plugin-slot']);
  slotRoot.appendChild(slot);
  vi.stubGlobal('document', { createComment: () => node('comment') });
  const restore = mountPluginPanel(slot as unknown as HTMLElement, { container: container as unknown as HTMLElement, drawer: panel.outer as unknown as HTMLElement, body: panel.body as unknown as HTMLElement });
  expect(typeof restore).toBe('function');
  expect(container.parentElement).toBe(slot);
  expect(panel.outer.attrs.get('data-stm-plugin-path')).toBe('target');
  restore?.();
  restore?.();
  expect(parent.children).toEqual([before, container, after]);
  expect(panel.outer.attrs.has('data-stm-plugin-path')).toBe(false);

  const failedContainer = node();
  const failedPanel = drawer('失败面板');
  failedContainer.appendChild(failedPanel.outer);
  parent.insertBefore(failedContainer, after);
  failedPanel.body.rects = [];
  const failed = mountPluginPanel(slot as unknown as HTMLElement, { container: failedContainer as unknown as HTMLElement, drawer: failedPanel.outer as unknown as HTMLElement, body: failedPanel.body as unknown as HTMLElement });
  expect(failed).toBeNull();
  expect(failedContainer.parentElement).toBe(parent);
});
