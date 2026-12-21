import { atRule, type AtRule, type ChildNode, type Plugin } from 'postcss';

// Keep gated rules at their original position in the one offline stylesheet.
// A negated unknown media type matches by default. Standalone previews and
// hosts without CSSOM access therefore retain the unmodified selector guards.
function gate(node: ChildNode): string {
  if (node.type === 'atrule' && node.nodes && ['media', 'layer'].includes(node.name)) {
    const groups = new Set(node.nodes.filter(n => n.type !== 'comment').map(gate));
    return groups.size === 1 ? [...groups][0] : '';
  }
  if (node.type !== 'rule') return '';
  const roots = node.selectors.map(s => s.split(/\s/)[0].replace(/["']/g, ''));
  if (!roots.every(s => s.startsWith('html[') && s.includes('[data-stn-template=paper]'))) return '';
  if (roots.every(s => s.includes('[data-stn-controls=shared]'))) return 'shared';
  if (roots.every(s => s.includes('[data-stn-dock=floating]'))) return 'floating';
  if (roots.every(s => s.includes('[data-stn-dock=framed]'))) return 'framed';
  return 'base';
}

export const paperRules: Plugin = {
  postcssPlugin: 'starport-paper-rules',
  OnceExit(root) {
    const file = root.source?.input.file?.replace(/\\/g, '/') ?? '';
    if (!/\/look\/paper\w+\.css$/.test(file)) return;
    if (file.endsWith('/paperFrames.css')) {
      // Match the actual frame first. A nested universal exclusion otherwise
      // makes every element of a native drawer a potential frame.
      root.walkRules(outer => {
        if (outer.parent?.type !== 'rule' || !outer.selector.startsWith('& :not(:where(')) return;
        const children = outer.nodes.filter(n => n.type !== 'comment');
        if (!children.every(n => n.type === 'rule' && n.selectors.length === 1 && n.selector.startsWith('&:where('))) return;
        for (const child of children) {
          if (child.type !== 'rule') continue;
          child.selector = '& ' + child.selector.slice(1) + outer.selector.slice(2);
          outer.before(child);
        }
        outer.remove();
      });
    }
    let group: AtRule | undefined;
    for (const node of [...root.nodes]) {
      if (node.type === 'comment') continue;
      const kind = gate(node);
      if (!kind) { group = undefined; continue; }
      const params = 'not stn-paper-' + kind;
      if (!group || group.params !== params) {
        group = atRule({name: 'media', params});
        node.before(group);
      }
      group.append(node);
    }
  },
};
