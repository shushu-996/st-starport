import { chatOption } from './chatFeatures';
/**
 * 收起回复开头的思考过程。只改两处「副本」，消息原文和酒馆设置都不动，关掉就和没开过一样：
 * - 画消息时：酒馆的消息格式化钩子（正则之后）把开头的思考块切走，Markdown 之后拼成一个收起的框。
 *   预设自带正则已经藏起来 / 美化过的，到这一步已经没有标签，自然不会动；酒馆的「自动解析」挪走了的也一样。
 * - 发给 AI 前：generate_interceptor 拿到的是聊天记录的副本（酒馆已经跑完只发送正则），去掉旧回复开头的思考块。
 * 钩子是 2026-05 加进酒馆的（1.19 起）；更老的酒馆没有，整个功能不启用。
 */
import { effectiveThinkTags, foldOutgoingThoughts } from '../core/messageReplay';
import { partialThinkOpen, splitThink } from '../core/think';
import {
  extractClassicSummaryBlocks,
  extractVisibleStoryClockSpans,
  normalizeClassicSummaryTag,
  normalizeStarMemConfig,
  parseSjcTimeMarkers,
} from '../core/starmem';
import { ctx, escHtml, peekSettings, settings, type Any } from '../st/st';
import { thoughtHeader } from '../look/thoughtHeader';
import { TaggedThoughtClock } from '../look/thoughtTiming';
import { openDrawer } from '../shell/drawers';
import { nativeDrawersOn } from '../shell/nativeMode';
import { openGlobal, shellActive } from '../ui/views';
import { interceptGenerationForOrbit } from './orbit';
import { interceptGenerationForStarMem, isStarMemActiveNow } from './starmem/engine';

/** 正则之后到 Markdown 之后，思考块与古法摘要块先换成纯字母数字记号（零下划线，防止双占位符被 Markdown 误解析为 <em> 斜体） */
const MARK = 'STNTHINKFOLDMARK';
const CLASSIC_SUM_MARK = 'STNCLASSICSUMMARYMARK';
const SJC_HEADER_MARK = 'STNSJCHEADERMARKEND';
const SJC_INLINE_MARK = 'STNSJCINLINEMARK';
/** 同一次格式化里，正则之后切下来的思考块，等 Markdown 之后拼回去（酒馆的格式化是同步的） */
let pending: { think: string; closed: boolean } | null = null;
let pendingClassicSummaries: string[] | null = null;
let pendingSjcClock: { headerLabel: string; inlineItems: Array<{ kind: 'start' | 'mid' | 'end'; label: string }> } | null = null;
/** 玩家展开过的（按消息序号）：生成中每次刷新都会重画，不记着就会自己收回去 */
const opened = new Set<number>();
const openedClassic = new Set<string>();

/** 现在当作思考的标签：设置里的名单，加上酒馆「推理」里填的前缀。 */
export function thinkTags(): string[] {
  return effectiveThinkTags(settings().thinkTags, ctx().powerUserSettings?.reasoning?.prefix);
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
    + (shellActive.peek() ? thoughtHeader(state, state === 'thinking' ? think.replace(/\s/g, '').length : 0) : '') + '</summary>'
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

function sjcClockDividerHtml(label: string, kind: 'start' | 'mid' | 'end' = 'start'): string {
  const cls = kind === 'mid' ? 'stn-sjc-clock-mid' : 'stn-sjc-clock-bar';
  return (
    `<div class="${cls}">` +
    `<span class="stn-sjc-clock-inner">` +
    `<span class="stn-sjc-clock-star" aria-hidden="true">\u2726</span>` +
    `<span class="stn-sjc-clock-text">${escHtml(label)}</span>` +
    `<span class="stn-sjc-clock-star" aria-hidden="true">\u2726</span>` +
    `</span></div>`
  );
}

function classicSummaryFoldHtml(summaryText: string, id: number, idx: number): string {
  const key = `${id}:${idx}`;
  const open = id >= 0 && openedClassic.has(key) ? ' open' : '';
  const oneLine = summaryText.replace(/\s+/g, ' ').trim();
  const preview = oneLine.length > 46 ? `${oneLine.slice(0, 46)}…` : oneLine;
  const bodyHtml = escHtml(summaryText.trim()).replace(/\n/g, '<br>');
  return (
    `<details class="stn-classic-summary"${open} data-stn-mesid="${id}" data-stn-sumidx="${idx}">` +
    `<summary><span class="stn-classic-summary-badge">本楼摘要</span>` +
    `<span class="stn-classic-summary-preview">${escHtml(preview)}</span></summary>` +
    `<div class="stn-classic-summary-body">${bodyHtml}</div></details>`
  );
}

/** 故事时间戳（SJC / SDC / QQJ）气泡显示开关变更时：仅局部重绘含故事时间戳注释的消息。 */
export function refreshStoryClockDisplay(): void {
  if (!thinkFoldSupported()) return;
  const c = ctx();
  (c.chat as Any[] ?? []).forEach((m, id) => {
    if (m?.is_user || m?.is_system) return;
    const text = String(m?.extra?.display_text ?? m?.mes ?? '');
    if (parseSjcTimeMarkers(text)) {
      c.updateMessageBlock?.(id, m);
    }
  });
}

/** 古法 <summary> 折叠开关或标签名变更时：仅局部重绘含该独立摘要标签的消息。 */
export function refreshClassicSummaryFold(prevTag?: string): void {
  if (!thinkFoldSupported()) return;
  const c = ctx();
  const curTag = normalizeClassicSummaryTag(normalizeStarMemConfig(settings().starMem).classicSummaryTag);
  const oldTag = prevTag ? normalizeClassicSummaryTag(prevTag) : curTag;
  (c.chat as Any[] ?? []).forEach((m, id) => {
    if (m?.is_user || m?.is_system) return;
    const text = String(m?.extra?.display_text ?? m?.mes ?? '');
    if (
      extractClassicSummaryBlocks(text, curTag).length > 0 ||
      (oldTag !== curTag && extractClassicSummaryBlocks(text, oldTag).length > 0)
    ) {
      c.updateMessageBlock?.(id, m);
    }
  });
}
/** 设置改了：重画开头是思考块的消息（只重画这些，别的消息里有前端界面，重画会重新加载）。 */
export function refreshThinkFold(oldTags: readonly string[] = thinkTags()): void {
  if (!thinkFoldSupported()) return;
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
    if (chat === ctx().chat) return;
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
    try {
      await interceptGenerationForStarMem(chat, type);
    } catch (e) {
      console.warn('[StarNav] StarMem interceptor failed:', e);
    }
    try {
      await interceptGenerationForOrbit(chat, type);
    } catch (e) {
      console.warn('[StarNav] StarOrbit interceptor failed:', e);
    }
    if (!thinkFoldSupported() || !chatOption('thinkFold')) return;
    foldOutgoingThoughts(chat, thinkTags(), type === 'continue');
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
    pendingClassicSummaries = null;
    pendingSjcClock = null;
    if (f.isUser || f.isSystem || f.isReasoning) return mes;
    const stored = peekSettings().starMem;
    const fold = chatOption('thinkFold');
    if (!fold && !shellActive.peek() && !stored?.enabled && !stored?.cardPolicies) return mes;
    const activeStarMem = isStarMemActiveNow();
    if (!fold && !shellActive.peek() && !activeStarMem) return mes;
    let working = mes;
    const smCfg = normalizeStarMemConfig(stored);
    if (smCfg.recordEngine === 'classic-summary' && smCfg.classicFoldInChat && activeStarMem) {
      const spans = extractClassicSummaryBlocks(working, smCfg.classicSummaryTag).filter((s) => Boolean(s.content));
      if (spans.length > 0) {
        pendingClassicSummaries = spans.map((s) => s.content);
        let rebuilt = working;
        for (let i = spans.length - 1; i >= 0; i--) {
          const sp = spans[i]!;
          rebuilt = `${rebuilt.slice(0, sp.blockStart)}\n\n${CLASSIC_SUM_MARK}${i}END\n\n${rebuilt.slice(sp.blockEnd)}`;
        }
        working = rebuilt;
      }
    }

    const injectVisibleSjc = (bodyPart: string): string => {
      if (!smCfg.storyClockShowInChat || (!shellActive.peek() && !activeStarMem)) return bodyPart;
      const vis = extractVisibleStoryClockSpans(mes, bodyPart);
      if (!vis) return bodyPart;
      let nextBody = bodyPart;
      const inlineItems: Array<{ kind: 'start' | 'mid' | 'end'; label: string }> = [];
      if (vis.inlineSpans.length > 0) {
        for (let i = vis.inlineSpans.length - 1; i >= 0; i--) {
          const sp = vis.inlineSpans[i]!;
          inlineItems[i] = { kind: sp.kind, label: sp.label };
          nextBody = `${nextBody.slice(0, sp.start)}\n\n${SJC_INLINE_MARK}${i}END\n\n${nextBody.slice(sp.end)}`;
        }
      }
      if (vis.headerLabel) {
        nextBody = `${SJC_HEADER_MARK}\n\n${nextBody.replace(/^\s+/, '')}`;
      }
      pendingSjcClock = { headerLabel: vis.headerLabel, inlineItems };
      return nextBody;
    };

    if (!fold) return injectVisibleSjc(working);
    const tags = thinkTags();
    const s = splitThink(working, tags);
    if (!s) return partialThinkOpen(working, tags) ? '' : injectVisibleSjc(working);
    pending = { think: s.think, closed: s.closed };
    const decoratedRest = s.closed ? injectVisibleSjc(s.rest.replace(/^\s+/, '')) : s.rest.replace(/^\s+/, '');
    return `${s.lead}${MARK}\n\n${decoratedRest}`;
  }, { stage: mf.stage.AFTER_REGEX });
  mf.addHook((html: string, f: Any) => {
    const p = pending;
    const cSums = pendingClassicSummaries;
    const sjc = pendingSjcClock;
    pending = null;
    pendingClassicSummaries = null;
    pendingSjcClock = null;
    const id = Number(f.messageId);
    let out = html;
    if (p && out.includes(MARK)) {
      const message = ctx().chat?.[id];
      if (message) clock.observe(message, p.closed, generating(id), performance.now());
      out = out.replace(new RegExp(`<p>\\s*${MARK}\\s*</p>|${MARK}`), () => foldHtml(p.think, p.closed, id));
    }
    if (sjc) {
      if (sjc.headerLabel && out.includes(SJC_HEADER_MARK)) {
        out = out.replace(new RegExp(`<p>\\s*${SJC_HEADER_MARK}\\s*</p>|${SJC_HEADER_MARK}`), () =>
          sjcClockDividerHtml(sjc.headerLabel, 'start'),
        );
      }
      if (sjc.inlineItems.length > 0 && out.includes(SJC_INLINE_MARK)) {
        out = out.replace(
          new RegExp(`<p>\\s*${SJC_INLINE_MARK}(\\d+)END\\s*</p>|${SJC_INLINE_MARK}(\\d+)END`, 'g'),
          (_m, g1, g2) => {
            const idx = Number(g1 ?? g2);
            const item = sjc.inlineItems[idx];
            return item ? sjcClockDividerHtml(item.label, item.kind) : _m;
          },
        );
      }
    }
    if (cSums && cSums.length > 0 && out.includes(CLASSIC_SUM_MARK)) {
      out = out.replace(
        new RegExp(`<p>\\s*${CLASSIC_SUM_MARK}(\\d+)END\\s*</p>|${CLASSIC_SUM_MARK}(\\d+)END`, 'g'),
        (_m, g1, g2) => {
          const idx = Number(g1 ?? g2);
          const text = cSums[idx];
          return typeof text === 'string' ? classicSummaryFoldHtml(text, id, idx) : _m;
        },
      );
    }
    return out;
  }, { stage: mf.stage.AFTER_MARKDOWN });

  // 酒馆会给消息里的 class 加上 custom- 前缀（见 CSS）
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement | null;
    if (!t?.closest?.('details, .custom-stn-think-stop')) return;
    if (t?.closest('.custom-stn-think-set')) { e.preventDefault(); openThinkSettings(); return; }
    if (t?.closest('.custom-stn-think-go')) { e.preventDefault(); void ctx().executeSlashCommandsWithOptions?.('/continue'); return; }
    const classicSum = t?.closest(':is(.stn-classic-summary, .custom-stn-classic-summary) > summary');
    if (classicSum) {
      const box = classicSum.parentElement as HTMLDetailsElement;
      const id = Number(box.dataset.stnMesid);
      const idx = Number(box.dataset.stnSumidx ?? 0);
      if (id >= 0) {
        const key = `${id}:${idx}`;
        if (box.open) openedClassic.delete(key);
        else openedClassic.add(key);
      }
      return;
    }
    const sum = t?.closest('.custom-stn-think > summary');
    if (!sum) return;
    const box = sum.parentElement as HTMLDetailsElement;
    const id = Number(box.dataset.stnMesid);
    // click 在展开 / 收起之前触发
    if (id >= 0) { if (box.open) opened.delete(id); else opened.add(id); }
  });

  // 生成停了（点停止、出错）：酒馆不一定重画最后一条，「思考中…」会一直留着。停了以后重画一次。
  const redrawLast = () => setTimeout(() => {
    if (!chatOption('thinkFold')) return;
    const live = ctx();
    const id = (live.chat?.length ?? 0) - 1;
    const m = live.chat?.[id];
    if (!m || m.is_user || m.is_system || !settings().thinkFold) return;
    const s = splitThink(String(m.extra?.display_text ?? m.mes ?? ''), thinkTags());
    if (s && !s.closed) live.updateMessageBlock?.(id, m);
  }, 300);
  for (const k of ['GENERATION_STARTED', 'CHAT_CHANGED']) {
    const ev = c.eventTypes?.[k];
    if (ev) {
      c.eventSource?.on(ev, () => {
        clock.reset();
        if (k === 'CHAT_CHANGED') {
          opened.clear();
          openedClassic.clear();
        }
      });
    }
  }
  for (const k of ['GENERATION_STOPPED', 'GENERATION_ENDED', 'MESSAGE_RECEIVED']) {
    const ev = c.eventTypes?.[k];
    if (!ev) continue;
    c.eventSource?.on(ev, (value: unknown) => {
      const live = ctx();
      const id = k === 'MESSAGE_RECEIVED' ? Number(value) : (live.chat?.length ?? 0) - 1;
      if (id >= 0 && clock.finish(live.chat?.[id], performance.now())) {
        if (k !== 'MESSAGE_RECEIVED') live.saveChatDebounced?.();
        document.getElementById('chat')?.dispatchEvent(new CustomEvent('stn-thought-timing', { detail: id }));
      }
      if (k !== 'MESSAGE_RECEIVED') redrawLast();
    });
  }
  // On a transition only redraw mounted, affected messages, at most once.
  let mounted = false;
  shellActive.subscribe(on => {
    if (!on && !mounted) return;
    mounted = on;
    clock.reset();
    const live = ctx();
    const cfg = normalizeStarMemConfig(settings().starMem);
    const classic = on && cfg.recordEngine === 'classic-summary' && cfg.classicFoldInChat && isStarMemActiveNow();
    const tags = chatOption('thinkFold', on) ? thinkTags() : null;
    for (const floor of document.querySelectorAll('#chat > .mes[mesid]')) {
      const id = Number(floor.getAttribute('mesid'));
      const m = live.chat?.[id];
      if (!m || m.is_user || m.is_system || floor.querySelector('.edit_textarea')) continue;
      if (on) {
        const text = String(m.extra?.display_text ?? m.mes ?? '');
        if (!(tags && splitThink(text, tags)) && !(cfg.storyClockShowInChat && parseSjcTimeMarkers(text)) &&
            !(classic && extractClassicSummaryBlocks(text, cfg.classicSummaryTag).length)) continue;
      } else if (!floor.querySelector('.custom-stn-think,.stn-think,.custom-stn-classic-summary,.stn-classic-summary,.custom-stn-sjc-clock-inner,.stn-sjc-clock-inner')) continue;
      live.updateMessageBlock?.(id, m);
    }
  });
}
