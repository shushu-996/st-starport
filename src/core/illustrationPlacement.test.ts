import { expect, it } from 'vitest';
import {
  applySwipeIllustrationsToMessage, findIllustrationParagraph, illustrationHint,
  resolveSwipeIllustrations, type MessageIllustration,
} from './illust';

const anchor = '她在窗前拆开了来自北方的红色信封';
const before = '他把茶壶搁在桌上。';
const after = '院外的风铃响起来。';
const rewritten = '姑娘倚着玻璃撕开朱砂色的家书。';
const picture = { id: 'pic', imageUrl: 'a.png', plan: { anchorText: anchor, captionZh: '窗前红色信封' } } as MessageIllustration;

it.each([
  ['新增段落', ['夜幕降临', before, anchor, after], 2],
  ['前文重复', ['梦里，' + anchor, before, anchor, after], 2],
  ['原句移到前文，原位置整段改写', [anchor, before, rewritten, after], 2],
  ['完全重复', [anchor, before, anchor, after], 2],
  ['删除原段', [before, after], -1],
  ['仅两个双字词相同', ['她在舞台中央看见一条红色裙子。'], -1],
  ['前后文保留，整段重写', [before, rewritten, after], 1],
] as const)('%s', (_, lines, expected) => {
  const msg = { mes: [before, anchor, after].join('\n') };
  applySwipeIllustrationsToMessage(msg, [picture]);
  msg.mes = lines.join('\n');
  const list = resolveSwipeIllustrations(msg);
  expect(list.length).toBe(expected < 0 ? 0 : 1);
  if (list.length) expect(findIllustrationParagraph([...lines], list[0])).toBe(expected);
});

it('仅剩一侧上下文时保留原槽，其他图保存后仍能人工定位', () => {
  const msg = { mes: [before, anchor].join('\n'), swipe_id: 0 };
  applySwipeIllustrationsToMessage(msg, [picture]);
  const lines = [before, rewritten];
  msg.mes = lines.join('\n');
  expect(resolveSwipeIllustrations(msg)).toEqual([]);
  applySwipeIllustrationsToMessage(msg, [{ ...picture, id: 'other', plan: { ...picture.plan, anchorText: before } }]);
  const slots = resolveSwipeIllustrations(msg, [], true);
  expect(slots.map(x => x.id)).toEqual(['other', 'pic']);
  slots[1].placementHint = illustrationHint(lines, 1);
  applySwipeIllustrationsToMessage(msg, slots);
  expect(findIllustrationParagraph(lines, resolveSwipeIllustrations(msg)[1])).toBe(1);
  msg.swipe_id = 1;
  expect(resolveSwipeIllustrations(msg, [], true)).toEqual([]);
});

it('热读后原地调整锚点、相邻段落、Swipe 或正文均立即重新判定', () => {
  const msg = { mes: [before, anchor, after].join('\n'), swipe_id: 0 };
  applySwipeIllustrationsToMessage(msg, [{ ...picture, plan: { ...picture.plan } }]);
  const pic = resolveSwipeIllustrations(msg)[0];
  expect(pic.placementHint).toBeDefined();
  expect(resolveSwipeIllustrations(msg)[0]).toBe(pic);
  const hint = pic.placementHint!;
  const prev = hint.before;
  hint.text = '完全不同的文本';
  hint.before = '';
  expect(resolveSwipeIllustrations(msg)).toHaveLength(1);
  pic.plan.anchorText = '荒漠里只有孤独的骆驼';
  expect(resolveSwipeIllustrations(msg)).toHaveLength(0);
  expect(resolveSwipeIllustrations(msg, [], true)).toEqual([pic]);
  hint.before = prev;
  expect(resolveSwipeIllustrations(msg)).toHaveLength(1);
  msg.mes = '车站的人群渐渐散去。';
  expect(resolveSwipeIllustrations(msg)).toHaveLength(0);
  msg.mes = [before, anchor, after].join('\n');
  expect(resolveSwipeIllustrations(msg)).toHaveLength(1);
  msg.swipe_id = 1;
  expect(resolveSwipeIllustrations(msg)).toHaveLength(0);
});
