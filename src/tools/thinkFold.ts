/**
 * 收起回复开头的思考过程。只改两处「副本」，消息原文和酒馆设置都不动，关掉就和没开过一样：
 * - 画消息时：酒馆的消息格式化钩子（正则之后）把开头的思考块切走，Markdown 之后拼成一个收起的框。
 *   预设自带正则已经藏起来 / 美化过的，到这一步已经没有标签，自然不会动；酒馆的「自动解析」挪走了的也一样。
 * - 发给 AI 前：generate_interceptor 拿到的是聊天记录的副本（酒馆已经跑完只发送正则），去掉旧回复开头的思考块。
 * 钩子是 2026-05 加进酒馆的（1.19 起）；更老的酒馆没有，整个功能不启用。
 */
import { DEFAULT_THINK_TAGS, partialThinkOpen, prefixTag, splitThink } from '../core/think';
import { ctx, escHtml, settings, type Any } from '../st/st';
import { thoughtHeader } from '../look/thoughtHeader';
import { TaggedThoughtClock } from '../look/thoughtTiming';
import { openDrawer } from '../shell/drawers';
import { nativeDrawersOn } from '../shell/nativeMode';
import { openGlobal } from '../ui/views';

/** 正则之后到 Markdown 之后，思考块先换成这个记号，Markdown 不会改动它 */
const MARK = 'STNTHINKFOLDMARK';
/** 同一次格式化里，正则之后切下来的思考块，等 Markdown 之后拼回去（酒馆的格式化是同步的） */
let pending: { think: string; closed: boolean } | null = null;
/** 玩家展开过的（按消息序号）：生成中每次刷新都会重画，不记着就会自己收回去 */
const opened = new Set<number>();

/** 现在当作思考的标签：设置里的名单，加上酒馆「推理」里填的前缀。 */
export function thinkTags(): string[] {
  const tags = [...(settings().thinkTags ?? DEFAULT_THINK_TAGS)];
  const own = prefixTag(String(ctx().powerUserSettings?.reasoning?.prefix ?? ''));
  if (own && !tags.includes(own)) tags.push(own);
  return tags;
}

export function thinkFoldSupported(): boolean {
  return typeof ctx().messageFormatter?.addHook === 'function';
}

/** 这条消息正在流式生成（没写完的思考块才是「思考中」；停了、断了就不是）。 */
function generating(id: number): boolean {
  const sp = ctx().streamingProcessor;
  return !!sp && Number(sp.messageId) === id && !sp.isFinished && !sp.isStopped;
}

/** 想的时候：前面一个小圈在转、后面浅色的字数一直在涨，看得出没卡住。
 * 每来一段字消息就整条重画，动画会从头开始；按现在的时间往回拨，重画了也接着转。 */
const SPIN_MS = 900;
function thinkingLabel(think: string): string {
  const n = think.replace(/\s/g, '').length;
  return `<span class="stn-think-spin" style="animation-delay:-${Date.now() % SPIN_MS}ms"></span>思考中…`
    + (n ? `<span class="stn-think-count">${n} 字</span>` : '');
}

function foldHtml(think: string, closed: boolean, id: number): string {
  const open = id >= 0 && opened.has(id) ? ' open' : '';
  const stopped = !closed && !generating(id);
  // 停在思考中途：框外面放「继续生成」，不用展开就看得到。只有最后一条能接着写。
  const last = id === (ctx().chat?.length ?? 0) - 1;
  const state = closed ? '' : stopped ? 'stopped' : 'thinking';
  const legacy = closed ? '思考过程' : stopped ? '思考到一半停了' : thinkingLabel(think);
  return `<details class="stn-think"${open} data-stn-mesid="${id}"><summary><span class="stn-think-legacy">${legacy}</span>`
    + thoughtHeader(state, state === 'thinking' ? think.replace(/\s/g, '').length : 0) + '</summary>'
    + `<div class="stn-think-body">${escHtml(think.trim())}</div>`
    + '<div class="stn-think-foot"><span class="stn-think-set">在设置里修改 ›</span></div></details>'
    + (stopped && last ? '<div class="stn-think-stop"><span class="stn-think-go">继续生成</span></div>' : '');
}

/** 打开常规设置里的思考折叠配置（默认进星航台，开启原生抽屉模式时回退扩展抽屉）。 */
function openThinkSettings(): void {
  if (!nativeDrawersOn.value) {
    openGlobal('settings', { asSheet: true });
    return;
  }
  openDrawer('extensions');
  setTimeout(() => {
    const box = document.getElementById('stm_settings');
    const content = box?.querySelector<HTMLElement>('.inline-drawer-content');
    if (content && getComputedStyle(content).display === 'none') box?.querySelector<HTMLElement>('.inline-drawer-toggle')?.click();
    setTimeout(() => document.getElementById('stm_chat_group')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 200);
  }, 300);
}

/** 设置改了：重画开头是思考块的消息（只重画这些，别的消息里有前端界面，重画会重新加载）。 */
export function refreshThinkFold(oldTags: readonly string[] = thinkTags()): void {
  const c = ctx();
  const tags = thinkTags();
  (c.chat as Any[] ?? []).forEach((m, id) => {
    if (m?.is_user || m?.is_system) return;
    const text = String(m?.extra?.display_text ?? m?.mes ?? '');
    if (splitThink(text, oldTags) || splitThink(text, tags)) c.updateMessageBlock?.(id, m);
  });
}

export function installThinkFold(): void {
  const c = ctx();
  // 发给 AI 的那份：去掉旧回复开头已经写完的思考块；若独立版人设衣柜已停用，同步串联内置人设衣柜的随身设定/附加世界书注入。
  // 无论宿主是否支持 1.19 消息格式化钩子，都必须先挂载此拦截器，确保内置人设衣柜不漏注入。
  const interceptor = async (chat: Any[], _size: number, _abort: unknown, type: string) => {
    const disabled: string[] = ctx().extensionSettings?.disabledExtensions ?? [];
    const standalonePwActive = Array.from(document.querySelectorAll('script[src], link[href]')).some((el) => {
      const u = el.getAttribute('src') || el.getAttribute('href') || '';
      const m = u.match(/\/scripts\/extensions\/((?:third-party\/)?st-persona-wardrobe)\//);
      return Boolean(m && !disabled.includes(m[1]));
    });
    if (!standalonePwActive && typeof (globalThis as Any).PersonaWardrobe_interceptGeneration === 'function') {
      try {
        await (globalThis as Any).PersonaWardrobe_interceptGeneration(chat, _size, _abort, type);
      } catch (e) {
        console.warn('[StarNav] bundled wardrobe interceptor failed:', e);
      }
    }
    if (!thinkFoldSupported() || !settings().thinkFold) return;
    const tags = thinkTags();
    chat.forEach((m, i) => {
      if (!m || m.is_user || m.is_system || typeof m.mes !== 'string') return;
      if (type === 'continue' && i === chat.length - 1) return;
      const s = splitThink(m.mes, tags);
      if (s?.closed) m.mes = (s.lead + s.rest).replace(/^\s+/, '');
    });
  };
  (globalThis as Any).stmThinkInterceptor = interceptor;

  const mf = c.messageFormatter;
  const clock = new TaggedThoughtClock();
  if (!thinkFoldSupported()) {
    console.info('[StarNav] 酒馆没有消息格式化钩子（1.19 以前），跳过前端思考块收起');
    return;
  }
  mf.addHook((mes: string, f: Any) => {
    pending = null;
    if (!settings().thinkFold || f.isUser || f.isSystem || f.isReasoning) return mes;
    const tags = thinkTags();
    const s = splitThink(mes, tags);
    if (!s) return partialThinkOpen(mes, tags) ? '' : mes;
    pending = { think: s.think, closed: s.closed };
    return `${s.lead}${MARK}\n\n${s.rest.replace(/^\s+/, '')}`;
  }, { stage: mf.stage.AFTER_REGEX });
  mf.addHook((html: string, f: Any) => {
    const p = pending;
    pending = null;
    if (!p || !html.includes(MARK)) return html;
    const id = Number(f.messageId);
    const message = c.chat?.[id];
    if (message) clock.observe(message, p.closed, generating(id), performance.now());
    return html.replace(new RegExp(`<p>\\s*${MARK}\\s*</p>|${MARK}`), () => foldHtml(p.think, p.closed, id));
  }, { stage: mf.stage.AFTER_MARKDOWN });

  // 酒馆会给消息里的 class 加上 custom- 前缀（见 CSS）
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement | null;
    if (t?.closest('.custom-stn-think-set')) { e.preventDefault(); openThinkSettings(); return; }
    if (t?.closest('.custom-stn-think-go')) { e.preventDefault(); void ctx().executeSlashCommandsWithOptions?.('/continue'); return; }
    const sum = t?.closest('.custom-stn-think > summary');
    if (!sum) return;
    const box = sum.parentElement as HTMLDetailsElement;
    const id = Number(box.dataset.stnMesid);
    // click 在展开 / 收起之前触发
    if (id >= 0) { if (box.open) opened.delete(id); else opened.add(id); }
  });

  // 生成停了（点停止、出错）：酒馆不一定重画最后一条，「思考中…」会一直留着。停了以后重画一次。
  const redrawLast = () => setTimeout(() => {
    const id = (c.chat?.length ?? 0) - 1;
    const m = c.chat?.[id];
    if (!m || m.is_user || m.is_system || !settings().thinkFold) return;
    const s = splitThink(String(m.extra?.display_text ?? m.mes ?? ''), thinkTags());
    if (s && !s.closed) c.updateMessageBlock?.(id, m);
  }, 300);
  for (const k of ['GENERATION_STARTED', 'CHAT_CHANGED']) {
    const ev = c.eventTypes?.[k];
    if (ev) c.eventSource?.on(ev, () => clock.reset());
  }
  for (const k of ['GENERATION_STOPPED', 'GENERATION_ENDED', 'MESSAGE_RECEIVED']) {
    const ev = c.eventTypes?.[k];
    if (!ev) continue;
    c.eventSource?.on(ev, (value: unknown) => {
      const id = k === 'MESSAGE_RECEIVED' ? Number(value) : (c.chat?.length ?? 0) - 1;
      if (id >= 0 && clock.finish(c.chat?.[id], performance.now())) {
        if (k !== 'MESSAGE_RECEIVED') c.saveChatDebounced?.();
        document.getElementById('chat')?.dispatchEvent(new CustomEvent('stn-thought-timing', { detail: id }));
      }
      if (k !== 'MESSAGE_RECEIVED') redrawLast();
    });
  }
  // 工具箱加载前已经画好的消息
  refreshThinkFold();
}
