/**
 * 星撰 · 整卡静态体检器（纯逻辑层，每条规则均可独立单测）：
 * 1. 宏拼写错误（如 `{{user}`、`{user}}`、`{{ char }}`、`<user>` 混用）；
 * 2. 世界书空关键词绿灯条目、完全重复条目、空正文条目；
 * 3. 孤岛绿灯检测（绿灯条目的触发词在全卡常驻文本与开场白中一次都未出现）；
 * 4. Token 超预算提示（单字段或常驻总和超过可调阈值）；
 * 5. 开场白抢话启发式提醒（替玩家开口说话或强行决定玩家动作）；
 * 6. 本卡正则语法错误与空替换结果提醒。
 */

import { estimateTokens, looseNormalize } from '../text';
import {
  parseStRegexString,
  type XingZhuanDraft,
  type XingZhuanModuleId,
} from './cardModel';

export type CardLintSeverity = 'error' | 'warning';

export type CardLintRuleId =
  | 'macro-typo'
  | 'worldbook-empty-keys'
  | 'worldbook-empty-content'
  | 'worldbook-duplicate'
  | 'island-greenlight'
  | 'token-budget-single'
  | 'token-budget-total'
  | 'greeting-agency'
  | 'regex-syntax'
  | 'regex-empty-replace';

export interface CardLintIssue {
  id: string;
  rule: CardLintRuleId;
  severity: CardLintSeverity;
  module: XingZhuanModuleId;
  /** 供界面点击后精确定位到对应字段名、世界书条目 ID、开场白下标或正则 ID */
  targetField?: string;
  targetItemId?: string;
  title: string;
  detail: string;
}

export interface CardLintOptions {
  /** 单个字段或单条常驻世界书的 Token 提醒阈值（默认 2500） */
  singleFieldWarnTokens?: number;
  /** 全卡常驻提示词（人物常驻字段 + 常驻蓝灯世界书 + 已开启创作规则）合计阈值（默认 6000） */
  permanentTotalWarnTokens?: number;
}

/**
 * 扫描一段文本中的宏拼写错误（返回命中的错误片段列表）。
 */
export function findMacroTypos(text: string): string[] {
  if (!text) return [];
  const hits = new Set<string>();

  // 1. 少打左括号或右括号：如 `{{user}`、`{user}}`、`{{char}`、`{char}}`
  for (const m of text.matchAll(/(?<!\{)\{\{(?:user|char)\}(?!\})/gi)) {
    hits.add(m[0]);
  }
  for (const m of text.matchAll(/(?<!\{)\{(?:user|char)\}\}(?!\})/gi)) {
    hits.add(m[0]);
  }

  // 2. 花括号内部带多余空格：如 `{{ user }}`、`{{ char }}`（部分宿主或正则替换不识别带空格宏）
  for (const m of text.matchAll(/\{\{(?:\s+(?:user|char)\s*|\s*(?:user|char)\s+)\}\}/gi)) {
    hits.add(m[0]);
  }

  // 3. 旧式 `<user>` / `<char>` 尖括号宏混用（非 XML 属性闭合块，即没有对应 `</user>` 时）
  if (/<user>/i.test(text) && !/<\/user>/i.test(text)) {
    hits.add('<user>');
  }
  if (/<char>/i.test(text) && !/<\/char>/i.test(text)) {
    hits.add('<char>');
  }

  // 4. 常见英文拼写手滑：`{{usr}}`、`{{uerr}}`、`{{cahr}}`、`{{character}}`
  for (const m of text.matchAll(/\{\{(?:usr|uesr|uerr|chara|cahr|character)\}\}/gi)) {
    hits.add(m[0]);
  }

  return [...hits];
}

const PLAYER_AGENCY_PATTERNS: ReadonlyArray<{ re: RegExp; hint: string }> = [
  {
    re: /\{\{user\}\}[^。！？\n“”"'「」]{0,12}(?:开口|出声)?(?:说道?|回答道?|反问道?|质问道?|喊道|答应道|点头道|笑道|低语道)[：:，,\s]*[“"「']/i,
    hint: '直接替 {{user}} 写出了台词',
  },
  {
    re: /[“"「][^“”"'\n「」]{2,80}[”"」]\s*\{\{user\}\}[^。！？\n]{0,8}(?:说道?|道|回答|心想)/i,
    hint: '直接替 {{user}} 写出了对话或心理活动',
  },
  {
    re: /(?:^|[。！？\n])\s*(?:你|\{\{user\}\})(?:毫不犹豫地|立刻决定|走上前去一把|伸手抱住|转身离开并说|在心里暗暗发誓)/i,
    hint: '替玩家决定了重大动作或心理判断',
  },
  {
    re: /(?:^|[。！？，\n])\s*你[^。！？，\n“”"']{0,8}(?:开口|轻声|冷冷地?)?(?:说道|回答道|质问道|反问道)[：:，,\s]*[“"「]/i,
    hint: '用第二人称替玩家写出了台词',
  },
];

export function detectGreetingPlayerAgency(text: string): string | null {
  if (!text) return null;
  for (const p of PLAYER_AGENCY_PATTERNS) {
    const m = text.match(p.re);
    if (m) {
      const snippet = m[0].replace(/\s+/g, ' ').trim().slice(0, 36);
      return `${p.hint}（片段：「${snippet}」）`;
    }
  }
  return null;
}

export function runCardLint(draft: XingZhuanDraft, opts: CardLintOptions = {}): CardLintIssue[] {
  const singleWarn = Math.max(200, opts.singleFieldWarnTokens ?? 2500);
  const totalWarn = Math.max(500, opts.permanentTotalWarnTokens ?? 6000);
  const issues: CardLintIssue[] = [];
  let seq = 0;
  const nextId = () => `lint_${++seq}`;

  const checkMacros = (
    text: string,
    module: XingZhuanModuleId,
    label: string,
    targetField?: string,
    targetItemId?: string,
  ) => {
    const typos = findMacroTypos(text);
    if (!typos.length) return;
    issues.push({
      id: nextId(),
      rule: 'macro-typo',
      severity: 'error',
      module,
      targetField,
      targetItemId,
      title: `${label}存在宏拼写异常`,
      detail: `检测到不规范宏写法：${typos.join('、')}。标准写法应为紧贴双花括号的 {{user}} 或 {{char}}。`,
    });
  };

  // 1. 人物字段宏检查 + 单字段 Token 统计
  const charFieldMeta: ReadonlyArray<{
    key: keyof XingZhuanDraft['character'];
    label: string;
  }> = [
    { key: 'description', label: '角色描述 (description)' },
    { key: 'personality', label: '性格摘要 (personality)' },
    { key: 'scenario', label: '场景背景 (scenario)' },
    { key: 'mes_example', label: '对话示例 (mes_example)' },
    { key: 'system_prompt', label: '系统提示词 (system_prompt)' },
    { key: 'post_history_instructions', label: '历史后指令 (PHI)' },
  ];

  let permanentTokens = 0;
  for (const f of charFieldMeta) {
    const val = draft.character[f.key];
    checkMacros(val, 'character', f.label, f.key);
    const tok = estimateTokens(val);
    if (f.key !== 'mes_example') {
      permanentTokens += tok;
    }
    if (tok > singleWarn) {
      issues.push({
        id: nextId(),
        rule: 'token-budget-single',
        severity: 'warning',
        module: 'character',
        targetField: f.key,
        title: `${f.label}篇幅偏大（约 ${tok} Token）`,
        detail: `已超过单字段提醒线（${singleWarn} Token）。若包含只用于特定场景的背景资料，可考虑拆分为本卡世界书的绿灯关键词条目按需触发。`,
      });
    }
  }

  // 2. 创作规则宏检查与常驻 Token 计入
  for (const r of draft.rules) {
    if (!r.enabled || !r.content.trim()) continue;
    checkMacros(r.content, 'rules', `创作规则「${r.label}」`, undefined, r.id);
    const tok = estimateTokens(r.content);
    permanentTokens += tok;
  }

  // 3. 开场白宏检查 + 抢话检测
  const allGreetings = [
    { text: draft.greetings.firstMes, label: '主开场白', itemId: 'greeting_0' },
    ...draft.greetings.alternateGreetings.map((g, i) => ({
      text: g,
      label: `备选开场白 #${i + 1}`,
      itemId: `greeting_${i + 1}`,
    })),
  ];

  for (const g of allGreetings) {
    checkMacros(g.text, 'greetings', g.label, undefined, g.itemId);
    const agencyHit = detectGreetingPlayerAgency(g.text);
    if (agencyHit) {
      issues.push({
        id: nextId(),
        rule: 'greeting-agency',
        severity: 'warning',
        module: 'greetings',
        targetItemId: g.itemId,
        title: `${g.label}疑似替玩家抢话或代做决定`,
        detail: `${agencyHit}。开场白末尾建议停在角色发球或环境悬念处，把回应权留给玩家。`,
      });
    }
  }

  // 4. 世界书：空关键词、空内容、重复条目、常驻单条超长、以及「孤岛绿灯」检测
  const seenContentMap = new Map<string, string>();
  const permanentSearchCorpus = [
    draft.meta.name,
    draft.character.description,
    draft.character.personality,
    draft.character.scenario,
    draft.character.system_prompt,
    draft.character.post_history_instructions,
    draft.greetings.firstMes,
    ...draft.greetings.alternateGreetings,
    ...draft.rules.filter((r) => r.enabled).map((r) => r.content),
    ...draft.worldbook.entries.filter((e) => e.enabled && e.mode === 'always').map((e) => e.content),
  ]
    .join('\n')
    .toLowerCase();

  for (const entry of draft.worldbook.entries) {
    const entryLabel = entry.comment.trim() ? `世界书条目「${entry.comment.trim()}」` : `世界书条目 #${entry.uid}`;
    checkMacros(entry.content, 'worldbook', entryLabel, undefined, entry.id);

    if (!entry.content.trim()) {
      issues.push({
        id: nextId(),
        rule: 'worldbook-empty-content',
        severity: 'warning',
        module: 'worldbook',
        targetItemId: entry.id,
        title: `${entryLabel}正文为空`,
        detail: '空正文条目不会向模型提供任何有效信息，建议补充内容或删除。',
      });
    } else {
      const fingerprint = looseNormalize(entry.content);
      if (fingerprint.length >= 12) {
        const prevTitle = seenContentMap.get(fingerprint);
        if (prevTitle) {
          issues.push({
            id: nextId(),
            rule: 'worldbook-duplicate',
            severity: 'warning',
            module: 'worldbook',
            targetItemId: entry.id,
            title: `${entryLabel}与「${prevTitle}」内容重复`,
            detail: '两条世界书正文实质相同，同时激活会双倍占用上下文并干扰权重。',
          });
        } else {
          seenContentMap.set(fingerprint, entry.comment.trim() || `#${entry.uid}`);
        }
      }
    }

    if (!entry.enabled) continue;

    if (entry.mode === 'always') {
      const tok = estimateTokens(entry.content);
      permanentTokens += tok;
      if (tok > singleWarn) {
        issues.push({
          id: nextId(),
          rule: 'token-budget-single',
          severity: 'warning',
          module: 'worldbook',
          targetItemId: entry.id,
          title: `常驻蓝灯${entryLabel}篇幅偏大（约 ${tok} Token）`,
          detail: `每轮对话都会固定发送这 ${tok} Token。若非全局必需设定，建议改为关键词绿灯按需唤醒。`,
        });
      }
    } else {
      // 绿灯关键词条目
      const cleanKeys = entry.keys.map((k) => k.trim()).filter(Boolean);
      if (cleanKeys.length === 0) {
        issues.push({
          id: nextId(),
          rule: 'worldbook-empty-keys',
          severity: 'error',
          module: 'worldbook',
          targetItemId: entry.id,
          title: `绿灯${entryLabel}未填写主关键词`,
          detail: '绿灯（关键词触发）条目没有填写任何主关键词时，在普通对话中永远无法被激活。',
        });
      } else {
        const anyHitInPermanent = cleanKeys.some((kw) => permanentSearchCorpus.includes(kw.toLowerCase()));
        if (!anyHitInPermanent) {
          // 再看是否有其他已启用绿灯条目的正文提到过它（提示桥接或完全孤岛）
          const hitInOtherGreen = draft.worldbook.entries.some(
            (other) =>
              other.id !== entry.id &&
              other.enabled &&
              other.mode === 'keyword' &&
              cleanKeys.some((kw) => other.content.toLowerCase().includes(kw.toLowerCase())),
          );
          if (!hitInOtherGreen) {
            issues.push({
              id: nextId(),
              rule: 'island-greenlight',
              severity: 'warning',
              module: 'worldbook',
              targetItemId: entry.id,
              title: `${entryLabel}是「孤岛绿灯」，可能永远触发不了`,
              detail: `触发词（${cleanKeys.slice(0, 5).join('、')}）在人物设定、常驻蓝灯条目和全部开场白里一次都没出现过，除非玩家自己盲猜打出该词，否则对话很难自然引出它。建议在常驻设定或开场白里埋下关联线索，或补充常用同义触发词。`,
            });
          }
        }
      }
    }
  }

  // 5. 常驻部分合计 Token 预算检查
  if (permanentTokens > totalWarn) {
    issues.push({
      id: nextId(),
      rule: 'token-budget-total',
      severity: 'warning',
      module: 'character',
      title: `常驻设定合计约 ${permanentTokens} Token（超过阈值 ${totalWarn}）`,
      detail: '每轮对话固定携带的常驻设定越多，留给长聊天历史与记忆的窗口就越窄。建议将支线地点、次要配角和阶段设定转为关键词绿灯条目。',
    });
  }

  // 6. 本卡正则语法与空替换检查
  for (const rx of draft.regexScripts) {
    const label = `本卡正则「${rx.scriptName || rx.id}」`;
    const parsed = parseStRegexString(rx.findRegex);
    if (!parsed.regex) {
      if (!rx.disabled || rx.findRegex.trim()) {
        issues.push({
          id: nextId(),
          rule: 'regex-syntax',
          severity: 'error',
          module: 'regex',
          targetItemId: rx.id,
          title: `${label}表达式无法编译`,
          detail: parsed.error || '正则表达式语法不合法，运行时会报错或直接跳过。',
        });
      }
      continue;
    }

    if (!rx.disabled && rx.replaceString === '') {
      issues.push({
        id: nextId(),
        rule: 'regex-empty-replace',
        severity: 'warning',
        module: 'regex',
        targetItemId: rx.id,
        title: `${label}替换结果为空`,
        detail: '替换文本留空意味着把命中的原文直接删除（若本意就是隐藏思维链或状态标签可忽略此提醒）。',
      });
    }
  }

  // 错误排在前，提醒排在后
  return issues.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'error' ? -1 : 1;
    return 0;
  });
}
