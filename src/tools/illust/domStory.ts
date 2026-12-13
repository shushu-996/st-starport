/**
 * 聊天消息 DOM 正文段落采集与精准内嵌工具：
 * - 自动穿透预设/角色卡正则美化的外层容器 `<div>` / `<section>` / `<article>`，定位真正的叶子段落 `<p>` / `<div>`；
 * - 兼容单 `<div class="story">段1<br><br>段2</div>` 纯 `<br>` 分行排版，可在匹配的 `<br>` 后原位插入；
 * - 供 `engine.ts` 直接读取浏览器已渲染的真实可见正文送给 AI 导演，保证「导演看到的正文 == DOM 挂载匹配的段落」。
 */

export const MOUNT_CLS = 'stm-illust-mount';
export const STATUS_MOUNT_CLS = 'stm-illust-status-mount';

const SKIP_SUBTREE_TAGS = new Set([
  'STYLE', 'SCRIPT', 'DETAILS', 'SUMMARY', 'SMALL', 'PRE', 'CODE',
  'IFRAME', 'TABLE', 'SVG', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'SIDESTORY',
]);

const CONTAINER_BLOCK_TAGS = new Set([
  'DIV', 'SECTION', 'ARTICLE', 'MAIN', 'ASIDE', 'BLOCKQUOTE',
]);

const PARAGRAPH_CANDIDATE_TAGS = new Set([
  'P', 'DIV', 'SECTION', 'ARTICLE', 'MAIN', 'ASIDE', 'BLOCKQUOTE', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
]);

export function shouldSkipStoryElement(el: Element): boolean {
  if (SKIP_SUBTREE_TAGS.has(el.tagName.toUpperCase())) return true;
  if (
    el.classList.contains(MOUNT_CLS) ||
    el.classList.contains(STATUS_MOUNT_CLS) ||
    el.classList.contains('custom-stn-think') ||
    el.classList.contains('stn-sjc-clock-bar') ||
    el.classList.contains('custom-stn-sjc-clock-bar') ||
    el.classList.contains('stn-sjc-clock-mid') ||
    el.classList.contains('custom-stn-sjc-clock-mid') ||
    el.classList.contains('mes_reasoning')
  ) {
    return true;
  }
  return false;
}

/**
 * 递归穿透外层美化包裹壳，收集真正承载剧情正文的叶子段落块。
 */
export function collectStoryParagraphBlocks(root: Element): Element[] {
  const out: Element[] = [];
  const walk = (parent: Element) => {
    for (const child of parent.children) {
      if (shouldSkipStoryElement(child)) continue;
      const tag = child.tagName.toUpperCase();
      if (CONTAINER_BLOCK_TAGS.has(tag)) {
        const hasInnerBlockChildren = [...child.children].some(
          (c) => !shouldSkipStoryElement(c) && PARAGRAPH_CANDIDATE_TAGS.has(c.tagName.toUpperCase()),
        );
        if (hasInnerBlockChildren) {
          walk(child);
          continue;
        }
      }
      const txt = (child.textContent || '').trim();
      if (txt.length > 0) {
        out.push(child);
      }
    }
  };
  walk(root);
  return out;
}

/**
 * 若目标楼层已在 `#chat` 中渲染，直接提取可见正文段落（已由酒馆和预设正则剥离完 `<thinking>`/`<水印>`/状态栏/选项），
 * 让导演大模型拿到的 `<最新剧情正文>` 与页面可见正文 100% 对齐。
 */
export function readRenderedStoryTextForFloor(messageId: number): string {
  if (typeof document === 'undefined') return '';
  const mesEl = document.querySelector(`#chat > .mes[mesid="${messageId}"]`);
  if (!mesEl) return '';
  const mesText = mesEl.querySelector(':scope > .mes_block .mes_text') ?? mesEl.querySelector('.mes_text');
  if (!mesText) return '';
  const blocks = collectStoryParagraphBlocks(mesText);
  if (!blocks.length) return '';
  return blocks
    .map((el) => (el.textContent || '').trim())
    .filter((t) => t.length >= 2)
    .join('\n\n');
}

/**
 * 提取某楼可供「同楼多段点选生图」的可见自然段列表（兼容 <p>/<div> 叶子块与单 <div> 内 <br><br> 分段）。
 */
export function readRenderedFloorParagraphList(messageId: number, fallbackText = ''): string[] {
  const raw = readRenderedStoryTextForFloor(messageId) || fallbackText;
  if (!raw.trim()) return [];
  const seen = new Set<string>();
  const list: string[] = [];
  for (const line of raw.split(/\n+/)) {
    const t = line.trim();
    if (t.length < 4) continue;
    if (seen.has(t)) continue;
    seen.add(t);
    list.push(t);
  }
  return list;
}

function normSimple(s: string): string {
  return String(s ?? '').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '');
}

/**
 * 当某套正则把整篇小说放进单独一个 `<div>` 并仅靠 `<br>` 分段时，定位到包含 `anchorText` 的文本节点后的 `<br>` 插入。
 */
function tryInsertInsideBrDiv(container: Element, anchorText: string, host: HTMLElement): boolean {
  if (container.tagName.toUpperCase() !== 'DIV') return false;
  const brs = container.querySelectorAll(':scope > br');
  if (brs.length < 2) return false;

  const needle = normSimple(anchorText);
  if (needle.length < 4) return false;
  const clauses = String(anchorText ?? '')
    .split(/[，。！？；：“”‘’"—…\r\n]+/)
    .map(normSimple)
    .filter((c) => c.length >= 5);

  // 按顶层 `<br>` 切分段落片段
  const segments: { text: string; lastNode: ChildNode }[] = [];
  let curText = '';
  let lastNode: ChildNode | null = null;
  const nodes = [...container.childNodes];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.nodeType === Node.ELEMENT_NODE && (n as Element).classList.contains(MOUNT_CLS)) continue;
    if (n.nodeType === Node.ELEMENT_NODE && (n as Element).tagName.toUpperCase() === 'BR') {
      lastNode = n;
      // 合并连续的 `<br><br>`
      while (i + 1 < nodes.length && nodes[i + 1].nodeType === Node.ELEMENT_NODE && (nodes[i + 1] as Element).tagName.toUpperCase() === 'BR') {
        i++;
        lastNode = nodes[i];
      }
      if (curText.trim()) {
        segments.push({ text: curText.trim(), lastNode });
      }
      curText = '';
      lastNode = null;
    } else {
      curText += n.textContent || '';
      lastNode = n;
    }
  }
  if (curText.trim() && lastNode) {
    segments.push({ text: curText.trim(), lastNode });
  }
  if (segments.length < 2) return false;

  for (const seg of segments) {
    const hay = normSimple(seg.text);
    if (!hay) continue;
    if (hay.includes(needle) || clauses.some((cl) => hay.includes(cl))) {
      seg.lastNode.after(host);
      return true;
    }
  }
  return false;
}

export function mountHostInStory(
  mesText: Element,
  blocks: Element[],
  pIdx: number,
  anchorText: string,
  host: HTMLElement,
): void {
  if (pIdx >= 0 && pIdx < blocks.length) {
    const target = blocks[pIdx];
    if (blocks.length === 1 && tryInsertInsideBrDiv(target, anchorText, host)) {
      return;
    }
    target.after(host);
    return;
  }
  if (blocks.length > 0) {
    blocks[blocks.length - 1].after(host);
    return;
  }
  mesText.appendChild(host);
}
