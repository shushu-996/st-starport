import { describe, expect, it } from 'vitest';
import { WRITER_ASSISTANT_NAME } from '../name';
import { createBlankCardDraft } from './cardModel';
import {
  buildPromptWindowFromThread,
  cleanDiscussReplyForBubble,
  compactXingZaiThreadIfNeeded,
  computeBeginnerGuideState,
  createEmptyXingZaiThread,
  extractXingZaiOptions,
  formatStreamingXingZaiBubble,
  normalizeXingZaiMascotId,
  normalizeXingZaiThread,
  removeMessageFromThread,
  resolveXingZaiIntent,
  truncateThreadFromMessage,
  type XingZaiMessage,
} from './conversation';
import {
  buildUnifiedXingZaiMessages,
  parseUnifiedXingZaiReply,
} from './promptBuilder';

describe('星仔对话式写卡：双模式引导、跨板块多提案解析、流式气泡清洗与长记忆折叠', () => {
  it('保留发言倾向信号识别并支持手动覆盖', () => {
    expect(
      resolveXingZaiIntent({
        mode: 'auto',
        userText: '我想做一张表面温和、以前当过战地医生的旧书店老板角色卡',
        hasCurrentText: false,
      }),
    ).toBe('discuss');

    expect(
      resolveXingZaiIntent({
        mode: 'auto',
        userText: '选第二套切口，按刚才聊的细节帮我出稿',
        hasCurrentText: false,
      }),
    ).toBe('deliver');

    expect(
      resolveXingZaiIntent({
        mode: 'discuss',
        userText: '直接帮我起草初稿',
        hasCurrentText: false,
      }),
    ).toBe('discuss');
  });

  it('新手四步成卡进度根据草稿真实内容自动推进', () => {
    const draft = createBlankCardDraft('未命名角色');
    expect(computeBeginnerGuideState(draft).currentStepId).toBe('concept');
    expect(computeBeginnerGuideState(draft).completedCount).toBe(0);

    draft.meta.name = '沈渡';
    draft.meta.tags = ['现代伦敦', '修表匠'];
    expect(computeBeginnerGuideState(draft).currentStepId).toBe('persona');
    expect(computeBeginnerGuideState(draft).completedCount).toBe(1);

    draft.character.description =
      '沈渡是伦敦东郊一家夜班钟表铺的主理人，依靠修复古董机械怀表维持生计，处事克制但对认定的熟人极度护短。';
    expect(computeBeginnerGuideState(draft).currentStepId).toBe('world');
    expect(computeBeginnerGuideState(draft).completedCount).toBe(2);

    draft.rules[0].enabled = true;
    draft.rules[0].content = '行文冷峻克制，情绪藏在手部修表动作与停顿里。';
    expect(computeBeginnerGuideState(draft).currentStepId).toBe('opening');
    expect(computeBeginnerGuideState(draft).completedCount).toBe(3);

    draft.greetings.firstMes =
      '凌晨一点的东郊雨声敲在钟表铺玻璃橱窗上，沈渡摘下右眼的寸镜，抬头看向推门而入的{{user}}。';
    expect(computeBeginnerGuideState(draft).completedCount).toBe(4);
  });

  it('同一轮回复支持自然对话 + 跨板块多张提案卡 + 可点选快捷回复胶囊', () => {
    const draft = createBlankCardDraft('未命名角色');
    const rawReply = `<think>先构思东郊修表匠人设与两条世界书及首幕开场</think>
这个夜班修表匠的反差很扎实！我先把角色名、核心人设、两条配套世界书和雨夜推门的主开场白一并整理成提案卡给你确认，哪块想调直接跟我说：

<xz_field name="name">沈渡</xz_field>

<xz_field name="tags">现代伦敦, 修表匠, 冷淡护短</xz_field>

<xz_field name="description">
沈渡在伦敦东郊经营一家夜间营业的古董钟表修复铺，平日与{{user}}保持分寸感，但在外人刁难{{user}}时会不动声色挡在前面。
</xz_field>

<xz_field name="worldbook_entry">
{"comment":"东郊夜班钟表铺","mode":"keyword","keys":["钟表铺","修表","怀表"],"position":"before_char","content":"位于东郊砖巷拐角的老铺，工作台抽屉底层锁着旧怀表零件。"}
</xz_field>

<xz_field name="worldbook_entry">
{"comment":"伦敦暗巷规矩","mode":"always","keys":[],"position":"before_char","content":"东郊夜间借宿与典当皆守口如瓶，不问来客真名。"}
</xz_field>

<xz_field name="first_mes">
雨点砸在钟表铺铜铃门廊外，沈渡捏着镊子没抬头，只把台灯往柜台外侧拨亮了半寸，看清进门的是{{user}}。
</xz_field>

<xz_options>
- 全部采纳，再帮我加一条晴天午后的备选开场白
- 把开场白里他的第一反应改得更冷淡戒备一点
- 给他的过去补一条关于手腕旧伤的绿灯世界书
</xz_options>`;

    const res = parseUnifiedXingZaiReply(rawReply, { draft });
    expect(res.ok).toBe(true);
    expect(res.prose).toContain('这个夜班修表匠的反差很扎实');
    expect(res.prose).not.toContain('<xz_field');
    expect(res.prose).not.toContain('<xz_options');

    expect(res.proposals).toHaveLength(6);
    expect(res.proposals.map((p) => p.targetKey)).toEqual([
      'name',
      'tags',
      'description',
      'worldbook_entry:new',
      'worldbook_entry:new',
      'first_mes',
    ]);
    expect(res.proposals[3].targetLabel).toBe('绿灯世界书 · 东郊夜班钟表铺');
    expect(res.proposals[4].targetLabel).toBe('常驻世界书 · 伦敦暗巷规矩');
    expect(res.options).toEqual([
      '全部采纳，再帮我加一条晴天午后的备选开场白',
      '把开场白里他的第一反应改得更冷淡戒备一点',
      '给他的过去补一条关于手腕旧伤的绿灯世界书',
    ]);
  });

  it('流式接收过程中实时隐藏未闭合思考链与协议标签，并提取正在起草的板块名', () => {
    const thinkingChunk = '<think>正在盘算切口与人设';
    expect(formatStreamingXingZaiBubble(thinkingChunk)).toEqual({
      thinkingOnly: true,
      visibleProse: '',
      draftingLabels: [],
    });

    const draftingChunk =
      '<think>想好了</think>好，我们按第二个切口来，我先把人设和开场白搭出来：\n<xz_field name="description">沈渡是修表匠</xz_field>\n<xz_field name="first_mes">雨夜推门而入，半截还未吐完';
    const state = formatStreamingXingZaiBubble(draftingChunk);
    expect(state.thinkingOnly).toBe(false);
    expect(state.visibleProse).toBe('好，我们按第二个切口来，我先把人设和开场白搭出来：');
    expect(state.draftingLabels).toEqual(['角色描述', '主开场白']);

    expect(extractXingZaiOptions('<xz_options>方案一 | 方案二 | 你帮我挑</xz_options>')).toEqual([
      '方案一',
      '方案二',
      '你帮我挑',
    ]);
    expect(cleanDiscussReplyForBubble('自然回应\n<xz_field name="name">沈渡</xz_field>')).toBe('自然回应');
  });

  it('长对话超出阈值后自动提炼早期轮次为记忆摘要并保留提案状态，新老会话兼容读写', () => {
    let thread = createEmptyXingZaiThread('draft_demo');
    const makeMsg = (idx: number, role: 'user' | 'assistant', text: string): XingZaiMessage => ({
      id: `m_${idx}`,
      role,
      content: text,
      createdAt: new Date(1700000000000 + idx * 1000).toISOString(),
      module: 'character',
      targetField: 'all',
      targetFieldLabel: '全卡共创',
      intent: 'discuss',
    });

    for (let i = 1; i <= 12; i++) {
      thread = {
        ...thread,
        messages: [
          ...thread.messages,
          makeMsg(i, i % 2 === 1 ? 'user' : 'assistant', `第 ${i} 轮共创内容：敲定生计细节与手腕旧伤设定。`),
        ],
      };
    }

    const compacted = compactXingZaiThreadIfNeeded(thread);
    expect(compacted.coveredUntilId).toBe('m_6');
    expect(compacted.compressedMemory).toContain('第 1 轮共创内容');
    expect(compacted.compressedMemory).not.toContain('第 7 轮共创内容');

    const win = buildPromptWindowFromThread(compacted);
    expect(win.historyMessages).toHaveLength(6);

    const draft = createBlankCardDraft('沈渡');
    const beginnerPrompt = buildUnifiedXingZaiMessages({
      draft,
      coachMode: 'beginner',
      userMessage: '先带我定一下第一幕镜头',
      compressedMemory: compacted.compressedMemory,
      historyMessages: win.historyMessages,
    });
    expect(beginnerPrompt[0].content).toContain(WRITER_ASSISTANT_NAME);
    expect(beginnerPrompt[0].content).toContain('新手四步带飞模式');
    expect(beginnerPrompt[0].content).not.toContain('副驾驶');

    const veteranPrompt = buildUnifiedXingZaiMessages({
      draft,
      coachMode: 'veteran',
      userMessage: '把人设和主开场白一起出了',
      forceDeliver: true,
    });
    expect(veteranPrompt[0].content).toContain('熟手自由共创模式');
    expect(veteranPrompt[1].content).toContain('<delivery_directive>');

    const restored = normalizeXingZaiThread(JSON.parse(JSON.stringify(compacted)), 'draft_demo');
    expect(restored.messages).toHaveLength(12);
  });

  it('支持参考文档与立绘一次识图备忘注入、大文本次轮省流折叠，以及气泡重刷截断与单条安全删除', () => {
    const draft = createBlankCardDraft('沈渡');
    const turnMsgs = buildUnifiedXingZaiMessages({
      draft,
      coachMode: 'veteran',
      userMessage: '参考这张立绘和背景文档写人设',
      currentAttachments: [
        {
          meta: {
            id: 'att_img_1',
            name: 'shen_du.png',
            kind: 'image',
            mimeType: 'image/png',
            size: 240_000,
            blobKey: 'xz_att_blob_v1:att_img_1',
            imageSummary: '黑发微卷青年，右眼戴黄铜修表寸镜，深灰羊毛马甲袖口有细微机油磨损痕迹。',
          },
        },
        {
          meta: {
            id: 'att_doc_1',
            name: 'east_london_lore.md',
            kind: 'text',
            mimeType: 'text/markdown',
            size: 52_000,
            textContent: '东郊钟表行会规矩开头摘要……',
            totalChars: 32_000,
            turnOnly: true,
          },
          fullTextForCurrentTurn: '东郊钟表行会完整三万字设定正文【当轮全量可见】',
        },
      ],
    });

    expect(turnMsgs[0].content).toContain('严格区分「作者已定事实」与「星仔提议设想」');
    expect(turnMsgs[0].content).toContain('主动停问机制');
    expect(turnMsgs[1].content).toContain('<user_reference_materials>');
    expect(turnMsgs[1].content).toContain('右眼戴黄铜修表寸镜');
    expect(turnMsgs[1].content).toContain('东郊钟表行会完整三万字设定正文【当轮全量可见】');

    // 次轮进入历史窗口后：立绘只带轻量中文视觉记录，turnOnly 大文档自动折叠省流
    let thread = createEmptyXingZaiThread(draft.draftId);
    thread = {
      ...thread,
      coveredUntilId: 'u1',
      messages: [
        {
          id: 'u1',
          role: 'user',
          content: '第一轮',
          createdAt: new Date().toISOString(),
          module: 'character',
          targetField: 'all',
          targetFieldLabel: '全卡共创',
          intent: 'discuss',
        },
        {
          id: 'u2',
          role: 'user',
          content: '参考资料',
          createdAt: new Date().toISOString(),
          module: 'character',
          targetField: 'all',
          targetFieldLabel: '全卡共创',
          intent: 'discuss',
          attachments: [
            {
              id: 'att_img_1',
              name: 'shen_du.png',
              kind: 'image',
              mimeType: 'image/png',
              size: 240_000,
              blobKey: 'xz_att_blob_v1:att_img_1',
              imageSummary: '右眼戴黄铜修表寸镜',
            },
            {
              id: 'att_doc_1',
              name: 'east_london_lore.md',
              kind: 'text',
              mimeType: 'text/markdown',
              size: 52_000,
              textContent: '东郊钟表行会规矩开头摘要',
              totalChars: 32_000,
              turnOnly: true,
            },
          ],
        },
        {
          id: 'a2',
          role: 'assistant',
          content: '旧回复准备重刷',
          createdAt: new Date().toISOString(),
          module: 'character',
          targetField: 'all',
          targetFieldLabel: '全卡共创',
          intent: 'discuss',
        },
      ],
    };

    const win = buildPromptWindowFromThread(thread);
    expect(win.historyMessages[0].content).toContain('右眼戴黄铜修表寸镜');
    expect(win.historyMessages[0].content).toContain('已读取大文本资料「east_london_lore.md」');
    expect(win.historyMessages[0].content).not.toContain('【当轮全量可见】');

    // 重刷截断 a2 保留 u1/u2
    const truncated = truncateThreadFromMessage(thread, 'a2');
    expect(truncated.nextThread.messages.map((m) => m.id)).toEqual(['u1', 'u2']);
    expect(truncated.removedMessages.map((m) => m.id)).toEqual(['a2']);

    // 删除恰好位于 coveredUntilId 的 u1 时，分界指针安全清零不悬空
    const afterDel = removeMessageFromThread(truncated.nextThread, 'u1');
    expect(afterDel.nextThread.coveredUntilId).toBe('');
    expect(afterDel.nextThread.messages.map((m) => m.id)).toEqual(['u2']);
  });

  it('星仔小鱿鱼双造型标识归一化默认回退到墨水瓶款并兼容执笔款', () => {
    expect(normalizeXingZaiMascotId(undefined)).toBe('squid-inkbottle');
    expect(normalizeXingZaiMascotId('unknown')).toBe('squid-inkbottle');
    expect(normalizeXingZaiMascotId('squid-inkbottle')).toBe('squid-inkbottle');
    expect(normalizeXingZaiMascotId('squid-star')).toBe('squid-star');
  });
});
