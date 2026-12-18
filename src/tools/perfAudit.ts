import { ctx, stModule, type Any } from '../st/st';
import { paused } from './perfControls';

export function findMotion(doc: Document = document): { name: string; target: Element; animation: Animation | SVGSVGElement }[] {
  const rows = [];
  for (const animation of doc.getAnimations()) {
    const effect = animation.effect as KeyframeEffect;
    const target = effect?.target;
    if (!target || effect.getTiming().iterations !== Infinity || target.closest('.stm-perf') ||
        (animation.playState !== 'running' && !paused.has(animation))) continue;
    const floor = target.closest('.mes')?.getAttribute('mesid');
    const where = floor != null ? '第 ' + floor + ' 楼' : doc !== document ? '嵌入页面' :
      target.closest('#top-settings-holder') ? '顶栏' : '页面';
    rows.push({ animation, target, name: where + ' · ' + ((animation as CSSAnimation).animationName || target.localName) });
  }
  for (const svg of doc.querySelectorAll('svg')) {
    if (svg.querySelector('[repeatCount="indefinite"],[repeatDur="indefinite"]') &&
        (!svg.animationsPaused() || paused.has(svg)))
      rows.push({ animation: svg, target: svg, name: '矢量动画 · ' + (svg.id || svg.getAttribute('aria-label') || 'SVG') });
  }
  for (const frame of doc.querySelectorAll('iframe')) {
    if (frame.contentDocument) rows.push(...findMotion(frame.contentDocument));
  }
  return rows;
}

export function cleanupPlan(chat: Any[], preserveLatest: boolean) {
  const last = chat.findLastIndex(m => !m.is_user && !m.is_system);
  return chat.flatMap((message, i) => {
    const { swipes, swipe_id: id, swipe_info: info } = message;
    if (message.is_user || message.is_system || (preserveLatest && i === last) ||
      !Array.isArray(swipes) || swipes.length < 2 || !Number.isInteger(id) || id < 0 || id >= swipes.length ||
      (info && (!Array.isArray(info) || info.length !== swipes.length))) return [];
    return [{ i, message, swipes, id, info, count: swipes.length - 1 }];
  });
}

export function previewCleanup(preserve: boolean) {
  const c = ctx();
  const key = c.getCurrentChatId?.();
  if (!key) throw Error('请先打开一份聊天');
  const entity = [c.characterId, c.groupId];
  const plan = cleanupPlan(c.chat, preserve);
  const snapshot = JSON.stringify(c.chat);
  return {
    count: plan.reduce((n, p) => n + p.count, 0),
    floors: plan.length,
    async commit() {
      const host = await stModule('/script.js');
      const current = ctx();
      if (!host?.isGenerating || host.isGenerating() || document.querySelector('#chat .edit_textarea'))
        throw Error('未确认聊天空闲，请稍后再试');
      if (current.characterId !== entity[0] || current.groupId !== entity[1] ||
          current.getCurrentChatId() !== key || current.chat !== c.chat || JSON.stringify(current.chat) !== snapshot ||
          plan.some(p => current.chat[p.i] !== p.message)) throw Error('聊天已变化，请重新预览');
      const url = URL.createObjectURL(new Blob([snapshot], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'starport-swipes-' + Date.now() + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      const oldTaint = current.chatMetadata.tainted;
      current.chatMetadata.tainted = true;
      for (const p of plan) {
        p.message.swipes = [p.swipes[p.id]];
        if (p.info) p.message.swipe_info = [p.info[p.id]];
        p.message.swipe_id = 0;
      }
      try {
        if (await current.saveChat() === false) throw Error('宿主未确认保存');
      } catch (err) {
        current.chatMetadata.tainted = oldTaint;
        for (const p of plan) {
          p.message.swipes = p.swipes;
          if (p.info) p.message.swipe_info = p.info;
          p.message.swipe_id = p.id;
        }
        throw err;
      }
      if (ctx().getCurrentChatId() === key) current.swipe?.refresh(true);
    },
  };
}
