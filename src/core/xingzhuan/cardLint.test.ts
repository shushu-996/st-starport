import { describe, expect, it } from 'vitest';
import {
  createBlankCardDraft,
  createBlankRegexRule,
  createBlankWorldEntry,
} from './cardModel';
import { runCardLint } from './cardLint';

describe('cardLint 整卡六大体检规则', () => {
  it('规则 1：检测残缺或带空格的宏拼写错误', () => {
    const draft = createBlankCardDraft('苏禾');
    draft.character.description = '她看着 {{user}，又看向 {{ char }} 和 <user>。';
    const issues = runCardLint(draft);
    const macroIssue = issues.find((i) => i.rule === 'macro-typo');
    expect(macroIssue).toBeDefined();
    expect(macroIssue?.severity).toBe('error');
    expect(macroIssue?.detail).toContain('{{user}');
    expect(macroIssue?.detail).toContain('{{ char }}');
    expect(macroIssue?.detail).toContain('<user>');
  });

  it('规则 2 & 3：检测空关键词绿灯、重复条目、空内容与「孤岛绿灯」', () => {
    const draft = createBlankCardDraft('苏禾');
    draft.character.description = '苏禾在南城医馆坐诊。';
    draft.greetings.firstMes = '南城医馆外下起了小雪。';

    const emptyKeysEntry = {
      ...createBlankWorldEntry(0),
      comment: '漏填词条目',
      content: '这是一段有效设定文本，长度足够。',
      mode: 'keyword' as const,
      keys: [],
    };
    const reachableGreen = {
      ...createBlankWorldEntry(1),
      comment: '南城医馆详情',
      content: '南城医馆后院种满了草药。',
      mode: 'keyword' as const,
      keys: ['南城医馆'],
    };
    const islandGreen = {
      ...createBlankWorldEntry(2),
      comment: '极北陨星渊秘辛',
      content: '千年之前坠落于极北冰原的陨铁。',
      mode: 'keyword' as const,
      keys: ['陨星渊', '玄冥古铁'],
    };
    const duplicateEntry = {
      ...createBlankWorldEntry(3),
      comment: '医馆重复备份',
      content: '南城医馆后院种满了草药。',
      mode: 'always' as const,
    };
    const emptyContentEntry = {
      ...createBlankWorldEntry(4),
      comment: '空壳条目',
      content: '   ',
      mode: 'always' as const,
    };

    draft.worldbook.entries = [
      emptyKeysEntry,
      reachableGreen,
      islandGreen,
      duplicateEntry,
      emptyContentEntry,
    ];

    const issues = runCardLint(draft);
    expect(issues.some((i) => i.rule === 'worldbook-empty-keys' && i.targetItemId === emptyKeysEntry.id)).toBe(true);
    expect(issues.some((i) => i.rule === 'island-greenlight' && i.targetItemId === islandGreen.id)).toBe(true);
    // 已在开场白/描述里出现过的「南城医馆」不应误报孤岛绿灯
    expect(issues.some((i) => i.rule === 'island-greenlight' && i.targetItemId === reachableGreen.id)).toBe(false);
    expect(issues.some((i) => i.rule === 'worldbook-duplicate' && i.targetItemId === duplicateEntry.id)).toBe(true);
    expect(issues.some((i) => i.rule === 'worldbook-empty-content' && i.targetItemId === emptyContentEntry.id)).toBe(true);
  });

  it('规则 4：单字段与常驻总和超过 Token 阈值时报警', () => {
    const draft = createBlankCardDraft('长设定角色');
    draft.character.description = '设定字句'.repeat(200); // ~800 tokens
    draft.character.scenario = '场景细节'.repeat(120); // ~480 tokens

    const issues = runCardLint(draft, {
      singleFieldWarnTokens: 600,
      permanentTotalWarnTokens: 1000,
    });
    expect(issues.some((i) => i.rule === 'token-budget-single' && i.targetField === 'description')).toBe(true);
    expect(issues.some((i) => i.rule === 'token-budget-total')).toBe(true);
  });

  it('规则 5：开场白替玩家说话或强行决定动作时给出启发式提醒', () => {
    const draft = createBlankCardDraft('谢临');
    draft.greetings.firstMes = '谢临递来一杯热茶。{{user}}微笑着说道：“多谢款待。”';

    const issues = runCardLint(draft);
    expect(issues.some((i) => i.rule === 'greeting-agency')).toBe(true);
  });

  it('规则 6：本卡正则语法错误与替换为空提醒', () => {
    const draft = createBlankCardDraft('正则测试');
    draft.regexScripts = [
      {
        ...createBlankRegexRule(),
        id: 'bad_rx',
        scriptName: '坏括号正则',
        findRegex: '/([unclosed/g',
        replaceString: 'ok',
      },
      {
        ...createBlankRegexRule(),
        id: 'empty_rep_rx',
        scriptName: '清理标签',
        findRegex: '/<cot>[\\s\\S]*?<\\/cot>/g',
        replaceString: '',
      },
    ];

    const issues = runCardLint(draft);
    expect(issues.some((i) => i.rule === 'regex-syntax' && i.targetItemId === 'bad_rx')).toBe(true);
    expect(issues.some((i) => i.rule === 'regex-empty-replace' && i.targetItemId === 'empty_rep_rx')).toBe(true);
  });
});
