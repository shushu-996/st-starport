import { shellActive } from '../ui/views';
import { thoughtClock } from './paperMotion';
import { paperProfile } from './paperLayout';
import { pauseThoughts } from './storePolicy';
import { decorateFold, normalizeThought } from './thoughtDesign';
import { ctx, settings, saveSettings } from '../st/st';
import { completedThoughtTime } from './thoughtTiming';

const NATIVE = 'details.mes_reasoning_details';
const TAGGED = 'details.custom-stn-think';
const FOLD = `${NATIVE}, ${TAGGED}`;
const HEAD = ':is(.stn-thought-head, .custom-stn-thought-head)';

export function installThoughtLook(): void {
  const chat = document.getElementById('chat');
  if (!chat) return;
  const root = document.documentElement;
  const prefs=settings();
  // Migrate the old automatic choice once, so the same style survives a theme change and reload.
  let options=normalizeThought(prefs.thoughtOptions,prefs.thoughtDesign,prefs.lookId ?? 'dark');
  if (!prefs.thoughtOptions && (prefs.look || root.classList.contains('stn-look') || (prefs.thoughtDesign && prefs.thoughtDesign !== 'auto'))) {
    prefs.thoughtOptions=options;
    delete prefs.thoughtDesign;
    saveSettings();
  }
  const clock=thoughtClock();
  const nativeHeads = new Set<Element>();
  // The formatter replaces tagged details as tokens arrive. Retain the reader's
  // position only for this floor and this swipe, never across chat changes.
  const positions = new WeakMap<Element, { message: unknown; swipe: unknown; top: number }>();
  const onScroll = ({ target }: Event) => {
    if (!(target instanceof HTMLElement) || !target.matches('.custom-stn-think-body')) return;
    const floor = target.closest('.mes');
    if (!floor) return;
    const message = ctx().chat?.[Number(floor.getAttribute('mesid'))];
    if (message && target.scrollTop > 0)
      positions.set(floor, { message, swipe: message.swipe_id, top: target.scrollTop });
    else positions.delete(floor);
  };
  const restored = new WeakSet<Element>();
  const render = (fold: Element) => {
    if (!chat.contains(fold) || !fold.closest('.mes')) return;
    const tagged = fold.matches(TAGGED);
    if (tagged && fold.hasAttribute('open') && !restored.has(fold)) {
      restored.add(fold);
      const floor = fold.closest('.mes')!;
      const saved = positions.get(floor);
      if (saved) {
        const message = ctx().chat?.[Number(floor.getAttribute('mesid'))];
        if (saved.message === message && saved.swipe === message?.swipe_id) {
          const body = fold.querySelector<HTMLElement>(':scope > .custom-stn-think-body');
          if (body) body.scrollTop = saved.top;
        } else positions.delete(floor);
      }
    }
    const header = tagged
      ? fold.querySelector(':scope > summary')
      : fold.querySelector(':scope > summary .mes_reasoning_header');
    if (!header) return;
    let head = header.querySelector(`:scope > ${HEAD}`);
    if (!head && !tagged) {
      head = document.createElement('span');
      head.className='stn-thought-head';
      header.append(head);
      if (head) nativeHeads.add(head);
    }
    if (!(head instanceof HTMLElement) || !(fold instanceof HTMLElement)) return;
    const count=head.querySelector('.custom-stn-thought-count')?.textContent;
    if(count) head.dataset.count=count;
    let text = '';
    const thinking = tagged ? head?.getAttribute('data-stn-thought-state') === 'thinking' : fold.getAttribute('data-state') === 'thinking';
    if (!thinking) {
      const id = Number((tagged ? fold.getAttribute('data-stn-mesid') : null) ?? fold.closest('.mes')?.getAttribute('mesid') ?? -1);
      const c = ctx();
      const sp = c.streamingProcessor;
      const generating = !!sp && id >= 0 && Number(sp.messageId) === id && !sp.isFinished && !sp.isStopped;
      // Some host versions only expose the duration on the original title or in
      // saved message metadata, not on the details element.
      const host = tagged ? null : fold.getAttribute('data-duration') ?? header.querySelector('.mes_reasoning_header_title')?.getAttribute('data-duration');
      text = completedThoughtTime(tagged ? 'tagged' : 'native', host, id >= 0 ? c.chat?.[id]?.extra : undefined, generating);
    }
    const state=thinking?'thinking':tagged?head.dataset.stnThoughtState:fold.dataset.state;
    if(paperProfile.peek().clock){
      const id=fold.dataset.stnMesid??fold.closest('.mes')?.getAttribute('mesid')??'live';
      if(head.dataset.art!=='paper'){
        head.dataset.art='paper';
        head.classList.add('stm-fold-bar');
        head.innerHTML='<span class="stm-fold-text"></span><time><i class="chev"></i></time>';
        head.removeAttribute('aria-label');
      }
      if(fold.dataset.stmFold!=='paper')fold.dataset.stmFold='paper';
      // The host can replace the summary on every token. Start the new
      // layers at the same phase and never touch them on ordinary ticks.
      const summary=header.closest('summary');
      if (thinking && summary && !summary.querySelector(':scope > .stn-thought-art')) {
        const art=document.createElement('span');
        art.className='stn-thought-art';
        art.setAttribute('aria-hidden','true');
        art.style.setProperty('--stn-thought-delay',-(performance.now()%paperProfile.peek().cycle)+'ms');
        summary.append(art);
      } else if (!thinking) summary?.querySelector(':scope > .stn-thought-art')?.remove();
      fold.toggleAttribute('data-busy',thinking);
      clock.update((tagged?'tag:':'native:')+id,head.querySelector<HTMLElement>('.stm-fold-text')!,state||'',text);
      return;
    }
    decorateFold(fold,head,options,state||'',text,head.dataset.count);
  };
  const refresh = () => chat.querySelectorAll(FOLD).forEach(render);
  const watch = new MutationObserver((records) => {
    const dirty = new Set<Element>();
    for (const record of records) {
      if (record.type === 'attributes') {
        const target = record.target as Element;
        if (target.matches(FOLD)) dirty.add(target);
        else if(record.attributeName==='data-stn-thought-state'){const owner=target.closest(TAGGED);if(owner)dirty.add(owner)}
        else if (target.matches('.mes_reasoning_header_title')) {
          const fold = target.closest(NATIVE);
          if (fold) dirty.add(fold);
        }
      } else {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(FOLD)) dirty.add(node);
          else if (node.matches('.mes_reasoning_header, .mes_reasoning_header_block, '+HEAD)) {
            const owner=node.closest(FOLD);
            if(owner && !nativeHeads.has(node)) dirty.add(owner);
          }
          else if (node.matches('.mes, .mes_block, summary, .mes_text, .TH-streaming')) {
            node.querySelectorAll(FOLD).forEach((fold) => dirty.add(fold));
            if (node.matches('summary')) {
              const fold = node.closest(FOLD);
              if (fold) dirty.add(fold);
            }
          }
        }
      }
    }
    if (records.some(r=>r.removedNodes.length)) {
      for (const head of nativeHeads) if (!chat.contains(head)) nativeHeads.delete(head);
    }
    dirty.forEach(render);
  });
  chat.addEventListener('stn-thought-timing', (event) => {
    const id = (event as CustomEvent).detail;
    if (on && Number.isSafeInteger(id)) chat.querySelector(`.mes[mesid="${id}"]`)?.querySelectorAll(FOLD).forEach(render);
  });
  // The host may update saved reasoning metadata after drawing the message.
  const c = ctx();
  for (const kind of ['MESSAGE_RECEIVED', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED']) {
    const type = c.eventTypes?.[kind];
    if (type) c.eventSource?.on(type, (value: unknown) => {
      const id = Number(value);
      if (on && Number.isSafeInteger(id) && id >= 0) {
        chat.querySelector(`.mes[mesid="${id}"]`)?.querySelectorAll(FOLD).forEach(render);
      }
    });
  }
  let on = false;
  chat.addEventListener('click', (event) => {
    // The host ignores clicks on the summary itself (including its keyboard
    // activation). Route those through the same header the pointer uses.
    const target = event.target;
    if (!on || !(target instanceof Element) || target.closest('.mes_reasoning_header, .mes_reasoning_actions')) return;
    const summary = target.closest('.mes_reasoning_summary');
    const header = summary?.querySelector<HTMLElement>('.mes_reasoning_header:has(> .stn-thought-head)');
    if (!header || summary?.closest(NATIVE)?.getAttribute('data-has-content') !== 'true' || !header.getClientRects().length) return;
    event.preventDefault();
    header.click();
  });
  const sync = () => {
    const themed = paperProfile.peek().clock && shellActive.peek() && !pauseThoughts.peek();
    if(!themed){
      clock.clear();
      chat.querySelectorAll('summary > .stn-thought-art').forEach(el=>el.remove());
      chat.querySelectorAll<HTMLElement>('details[data-stm-fold=paper]').forEach(fold=>{
        fold.removeAttribute('data-busy');
        fold.removeAttribute('data-stm-fold');
        const head=fold.querySelector<HTMLElement>(HEAD+'[data-art=paper]');
        if(head){
          delete head.dataset.art;
          head.classList.remove('stm-fold-bar');
          head.replaceChildren();
        }
      });
    }
    const next = shellActive.peek() && !pauseThoughts.value && (paperProfile.peek().clock || root.classList.contains('stn-look') || !!settings().thoughtOptions);
    if (next === on) return; // Switching between built-in styles is CSS-only.
    on = next;
    if (on) {
      chat.addEventListener('scroll', onScroll, { capture: true, passive: true });
      refresh();
      watch.observe(chat, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-duration', 'data-state','data-stn-thought-state'] });
    } else {
      chat.removeEventListener('scroll', onScroll, true);
      watch.disconnect();
      nativeHeads.forEach((head) => head.remove());
      nativeHeads.clear();
      chat.querySelectorAll('[data-stm-fold]').forEach(el=>{el.removeAttribute('data-stm-fold');el.removeAttribute('data-busy')});
    }
  };
  chat.addEventListener('stm-thought-apply',()=>{
    options=normalizeThought(settings().thoughtOptions);
    sync(); if(on) refresh();
  });
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
  sync();
}
