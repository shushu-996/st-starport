import { ctx, settings } from '../st/st';
import { thoughtHeader } from './thoughtHeader';
import { completedThoughtTime } from './thoughtTiming';

const NATIVE = 'details.mes_reasoning_details';
const TAGGED = 'details.custom-stn-think';
const FOLD = `${NATIVE}, ${TAGGED}`;
const HEAD = ':is(.stn-thought-head, .custom-stn-thought-head)';

export function installThoughtLook(): void {
  const chat = document.getElementById('chat');
  if (!chat) return;
  const root = document.documentElement;
  root.dataset.stmThought = settings().thoughtDesign || 'auto';
  const nativeHeads = new Set<Element>();
  const render = (fold: Element) => {
    if (!chat.contains(fold) || !fold.closest('.mes')) return;
    const tagged = fold.matches(TAGGED);
    const header = tagged
      ? fold.querySelector(':scope > summary')
      : fold.querySelector(':scope > summary .mes_reasoning_header');
    if (!header) return;
    let head = header.querySelector(`:scope > ${HEAD}`);
    if (!head && !tagged) {
      header.insertAdjacentHTML('beforeend', thoughtHeader());
      head = header.lastElementChild;
      if (head) nativeHeads.add(head);
    }
    const time = head?.querySelector(':is(.stn-thought-time, .custom-stn-thought-time)');
    if (!time) return;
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
    if (time.textContent !== text) time.textContent = text;
  };
  const refresh = () => chat.querySelectorAll(FOLD).forEach(render);
  const watch = new MutationObserver((records) => {
    const dirty = new Set<Element>();
    for (const record of records) {
      if (record.type === 'attributes') {
        const target = record.target as Element;
        if (target.matches(FOLD)) dirty.add(target);
        else if (target.matches('.mes_reasoning_header_title')) {
          const fold = target.closest(NATIVE);
          if (fold) dirty.add(fold);
        }
      } else {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(FOLD)) dirty.add(node);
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
    for (const head of nativeHeads) if (!chat.contains(head)) nativeHeads.delete(head);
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
    const next = root.classList.contains('stn-look');
    if (next === on) return; // Switching between built-in styles is CSS-only.
    on = next;
    if (on) {
      refresh();
      watch.observe(chat, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-duration', 'data-state'] });
    } else {
      watch.disconnect();
      nativeHeads.forEach((head) => head.remove());
      nativeHeads.clear();
    }
  };
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
  sync();
}
