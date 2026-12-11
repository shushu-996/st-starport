import { describe, expect, it } from 'vitest';
import { mountNativeExtensionSettings } from './extSettingsMount';

class MiniNode {
  id = '';
  hidden = false;
  textContent = '';
  style = { display: '' };
  parentNode: MiniNode | null = null;
  childNodes: MiniNode[] = [];
  classes = new Set<string>();
  clicked = 0;
  isComment = false;

  constructor(opts: { id?: string; classes?: string[]; text?: string; display?: string; isComment?: boolean } = {}) {
    this.id = opts.id ?? '';
    this.textContent = opts.text ?? '';
    if (opts.display) this.style.display = opts.display;
    this.isComment = Boolean(opts.isComment);
    for (const c of opts.classes ?? []) this.classes.add(c);
  }

  get parentElement(): MiniNode | null {
    return this.parentNode;
  }

  get children(): MiniNode[] {
    return this.childNodes.filter((c) => !c.isComment);
  }

  classList = {
    contains: (c: string) => this.classes.has(c),
  };

  click(): void {
    this.clicked += 1;
  }

  appendChild(node: MiniNode): MiniNode {
    node.remove();
    node.parentNode = this;
    this.childNodes.push(node);
    return node;
  }

  insertBefore(node: MiniNode, ref: MiniNode | null): MiniNode {
    node.remove();
    node.parentNode = this;
    const idx = ref ? this.childNodes.indexOf(ref) : -1;
    if (idx >= 0) this.childNodes.splice(idx, 0, node);
    else this.childNodes.push(node);
    return node;
  }

  remove(): void {
    if (!this.parentNode) return;
    const idx = this.parentNode.childNodes.indexOf(this);
    if (idx >= 0) this.parentNode.childNodes.splice(idx, 1);
    this.parentNode = null;
  }

  matches(sel: string): boolean {
    if (this.isComment) return false;
    return sel.split(',').some((part) => {
      const s = part.trim();
      if (s.startsWith('#')) return this.id === s.slice(1);
      if (s.startsWith('.')) return this.classes.has(s.slice(1));
      return false;
    });
  }

  querySelector(sel: string): MiniNode | null {
    for (const child of this.children) {
      if (child.matches(sel)) return child;
      const found = child.querySelector(sel);
      if (found) return found;
    }
    return null;
  }
}

describe('mountNativeExtensionSettings', () => {
  it('reparents live extension containers, hides self block, filters drawers, and restores exact positions', () => {
    const root = new MiniNode({ id: 'doc_root' });
    const host = new MiniNode({ id: 'rm_extensions_block' });
    const beforeMarker = new MiniNode({ id: 'before_marker' });
    const ext1 = new MiniNode({ id: 'extensions_settings' });
    const middleMarker = new MiniNode({ id: 'middle_marker' });
    const ext2 = new MiniNode({ id: 'extensions_settings2' });
    const afterMarker = new MiniNode({ id: 'after_marker' });

    const summarizeDrawer = new MiniNode({ id: 'summarize_box', classes: ['inline-drawer'] });
    summarizeDrawer.appendChild(
      new MiniNode({ classes: ['inline-drawer-toggle', 'inline-drawer-header'], text: '聊天总结 Summarize' }),
    );
    summarizeDrawer.appendChild(new MiniNode({ classes: ['inline-drawer-content'], display: 'none' }));
    ext1.appendChild(summarizeDrawer);

    const thOuter = new MiniNode({ id: 'tavern_helper' });
    const thDrawer = new MiniNode({ classes: ['inline-drawer'] });
    const thToggle = new MiniNode({
      classes: ['inline-drawer-toggle', 'inline-drawer-header'],
      text: '酒馆助手 Tavern Helper',
    });
    thDrawer.appendChild(thToggle);
    thDrawer.appendChild(new MiniNode({ classes: ['inline-drawer-content'], display: 'none' }));
    thOuter.appendChild(thDrawer);
    ext2.appendChild(thOuter);

    const selfBox = new MiniNode({ id: 'stm_settings' });
    const selfDrawer = new MiniNode({ classes: ['inline-drawer'] });
    selfDrawer.appendChild(new MiniNode({ classes: ['inline-drawer-header'], text: '星港' }));
    selfBox.appendChild(selfDrawer);
    ext2.appendChild(selfBox);

    host.appendChild(beforeMarker);
    host.appendChild(ext1);
    host.appendChild(middleMarker);
    host.appendChild(ext2);
    host.appendChild(afterMarker);

    const slotLeft = new MiniNode({ id: 'slot_left' });
    const slotRight = new MiniNode({ id: 'slot_right' });
    root.appendChild(host);
    root.appendChild(slotLeft);
    root.appendChild(slotRight);

    const fakeDoc = {
      getElementById: (id: string) => root.querySelector(`#${id}`),
      querySelector: (sel: string) => root.querySelector(sel),
      createComment: (text: string) => new MiniNode({ text, isComment: true }),
    } as unknown as Document;

    const session = mountNativeExtensionSettings(
      slotLeft as unknown as HTMLElement,
      slotRight as unknown as HTMLElement,
      fakeDoc,
    );

    expect(ext1.parentElement).toBe(slotLeft);
    expect(ext2.parentElement).toBe(slotRight);
    expect(selfBox.hidden).toBe(true);
    expect(selfBox.style.display).toBe('none');

    // Filter by keyword
    expect(session.filter('酒馆助手')).toBe(1);
    expect(summarizeDrawer.style.display).toBe('none');
    expect(thOuter.style.display).toBe('');

    // Clear filter
    expect(session.filter('')).toBe(2);
    expect(summarizeDrawer.style.display).toBe('');

    // Expand closed target drawer
    const expanded = session.expandTarget('#tavern_helper');
    expect(expanded).not.toBeNull();
    expect(thToggle.clicked).toBe(1);

    // Restore back to original host in exact sibling order
    session.restore();
    expect(host.children.map((c) => c.id)).toEqual([
      'before_marker',
      'extensions_settings',
      'middle_marker',
      'extensions_settings2',
      'after_marker',
    ]);
    expect(selfBox.hidden).toBe(false);
    expect(selfBox.style.display).toBe('');
  });
});
