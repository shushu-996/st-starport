import { describe, expect, it } from 'vitest';
import {
  applyVaultChannelToMvuSettings,
  buildSyncedDisplayData,
  classifyMvuLoaderScript,
  deleteDeepVarPreservingShape,
  deleteMvuApiProfile,
  detectVarValueKind,
  normalizeMvuBaseUrl,
  normalizeMvuSettings,
  parseTypedVarInput,
  saveCurrentMvuCustomProfile,
  selectMvuApiProfile,
  setDeepVarPreservingShape,
  toMvuStoredApiUrl,
} from './mvu';

describe('mvu core helpers', () => {
  it('normalizes MVU base URLs and safely formats Gemini official compat URL', () => {
    expect(normalizeMvuBaseUrl('')).toBe('');
    expect(normalizeMvuBaseUrl('https://api.example.com')).toBe('https://api.example.com/v1');
    expect(normalizeMvuBaseUrl('https://api.example.com/v1/')).toBe('https://api.example.com/v1');
    expect(normalizeMvuBaseUrl('https://ark.cn-beijing.volces.com/api/v3')).toBe('https://ark.cn-beijing.volces.com/api/v3');
    expect(normalizeMvuBaseUrl('https://api.example.com/v1/chat/completions')).toBe('https://api.example.com/v1');
    expect(normalizeMvuBaseUrl('https://api.example.com/v1/models')).toBe('https://api.example.com/v1');
    expect(normalizeMvuBaseUrl('https://generativelanguage.googleapis.com/v1beta/openai')).toBe(
      'https://generativelanguage.googleapis.com/v1beta/openai',
    );
    expect(toMvuStoredApiUrl('', 'makersuite')).toBe(
      'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    );
    expect(toMvuStoredApiUrl('', 'deepseek')).toBe('https://api.deepseek.com/v1');
  });

  it('normalizes legacy MVU settings while preserving unknown pi OAuth and internal fields', () => {
    const raw = {
      internal: { 已提醒自动清理旧变量功能: true },
      更新方式: '额外模型解析',
      自动触发额外模型解析: false,
      更新到聊天变量: true,
      快照保留间隔: 30,
      额外模型解析配置: {
        发送预设: true,
        使用函数调用: true,
        密钥: 'sk-old-123',
        模型来源: '自定义',
        pi: {
          provider: 'openai-codex',
          credentials: { 'openai-codex': { refresh: 'tok_abc' } },
          apiKeys: { openrouter: 'sk-or-1' },
        },
        api方案列表: [
          {
            名称: 'CodexOAuth',
            backend: 'pi',
            api地址: '',
            密钥: '',
            模型名称: '',
            pi: { provider: 'openai-codex', modelId: 'gpt-5' },
          },
        ],
        当前api方案: '不存在的旧方案',
      },
    };

    const s = normalizeMvuSettings(raw);
    expect(s.internal).toEqual({ 已提醒自动清理旧变量功能: true });
    expect(s.更新方式).toBe('额外模型解析');
    expect(s.额外模型解析配置.破限方案).toBe('使用当前预设');
    expect(s.额外模型解析配置.应答格式).toBe('工具调用');
    expect(s.额外模型解析配置.启用自动请求).toBe(false);
    expect(s.额外模型解析配置.密钥).toBe('sk-old-123');
    expect(s.额外模型解析配置.customApiKey).toBe('sk-old-123');
    expect(s.额外模型解析配置.当前api方案).toBe('CodexOAuth');
    expect((s.额外模型解析配置.pi as Record<string, unknown>)?.provider).toBe('openai-codex');
    expect(s.兼容性.更新到聊天变量).toBe(true);
    expect(s.自动清理变量.快照保留间隔).toBe(30);
    expect('发送预设' in s.额外模型解析配置).toBe(false);
  });

  it('applies StarPort API vault channel to MVU settings and keeps 密钥 + customApiKey synced', () => {
    const base = normalizeMvuSettings({
      额外模型解析配置: {
        pi: { credentials: { keepMe: true } },
        api方案列表: [
          {
            名称: 'PiAuth',
            backend: 'pi',
            api地址: '',
            密钥: '',
            模型名称: '',
            pi: { provider: 'github-copilot' },
          },
        ],
      },
    });

    const applied = applyVaultChannelToMvuSettings(base, {
      name: 'Gemini 快筛副API',
      url: 'https://proxy.example.com',
      apiKey: 'sk-vault-999',
      model: 'gemini-2.5-flash',
    });

    expect(applied.更新方式).toBe('额外模型解析');
    expect(applied.额外模型解析配置.模型来源).toBe('自定义');
    expect(applied.额外模型解析配置.api地址).toBe('https://proxy.example.com/v1');
    expect(applied.额外模型解析配置.密钥).toBe('sk-vault-999');
    expect(applied.额外模型解析配置.customApiKey).toBe('sk-vault-999');
    expect(applied.额外模型解析配置.模型名称).toBe('gemini-2.5-flash');
    expect(applied.额外模型解析配置.当前api方案).toBe('Gemini 快筛副API');
    expect(applied.额外模型解析配置.api方案列表).toHaveLength(2);
    expect((applied.额外模型解析配置.pi as Record<string, unknown>)?.credentials).toEqual({ keepMe: true });

    // Switching back to Pi profile keeps pi credentials and updates source
    const switchedPi = selectMvuApiProfile(applied, 'PiAuth');
    expect(switchedPi.额外模型解析配置.模型来源).toBe('更多');
    expect(switchedPi.额外模型解析配置.customApiKey).toBe('sk-vault-999');

    // Saving custom profile and deleting works cleanly
    const backCustom = selectMvuApiProfile(switchedPi, 'Gemini 快筛副API');
    expect(backCustom.额外模型解析配置.模型来源).toBe('自定义');
    expect(backCustom.额外模型解析配置.密钥).toBe('sk-vault-999');

    const savedAs = saveCurrentMvuCustomProfile(backCustom, '备用Flash');
    expect(savedAs.额外模型解析配置.当前api方案).toBe('备用Flash');
    expect(savedAs.额外模型解析配置.api方案列表.map((p) => p.名称)).toEqual([
      'PiAuth',
      'Gemini 快筛副API',
      '备用Flash',
    ]);

    const afterDel = deleteMvuApiProfile(savedAs, '备用Flash');
    expect(afterDel.额外模型解析配置.当前api方案).toBe('PiAuth');
    expect(afterDel.额外模型解析配置.api方案列表).toHaveLength(2);
  });

  it('sets and deletes deep variables while preserving VWD [value, description] tuples, dot-keys, and $meta', () => {
    const original: Record<string, unknown> = {
      $meta: { extensible: true },
      主角: {
        $meta: { strict: true },
        金币: [120, '当前持有金币，不可为负'],
        状态: '正常',
        背包: [['铁剑', '面包'], '随身物品列表'],
      },
      关系: {
        '神乐.光': {
          好感度: [45, '0-100 之间'],
        },
      },
    };

    const step1 = setDeepVarPreservingShape(original, '主角.金币', 250);
    expect((step1.主角 as Record<string, unknown>).金币).toEqual([250, '当前持有金币，不可为负']);
    expect((step1.$meta as Record<string, unknown>).extensible).toBe(true);
    // Immutability check
    expect((original.主角 as Record<string, unknown>).金币).toEqual([120, '当前持有金币，不可为负']);

    const step2 = setDeepVarPreservingShape(step1, '关系.神乐.光.好感度', 80);
    expect(((step2.关系 as Record<string, unknown>)['神乐.光'] as Record<string, unknown>).好感度).toEqual([
      80,
      '0-100 之间',
    ]);

    const step3 = setDeepVarPreservingShape(step2, '主角.背包', ['铁剑', '秘药']);
    expect((step3.主角 as Record<string, unknown>).背包).toEqual([['铁剑', '秘药'], '随身物品列表']);

    const step4 = setDeepVarPreservingShape(step3, '新分组.天气', '暴雨');
    expect((step4.新分组 as Record<string, unknown>).天气).toBe('暴雨');

    const delRes = deleteDeepVarPreservingShape(step4, '关系.神乐.光.好感度');
    expect(delRes.deleted).toBe(true);
    expect('好感度' in ((delRes.tree.关系 as Record<string, unknown>)['神乐.光'] as Record<string, unknown>)).toBe(false);
  });

  it('syncs display_data matching either tuple-preserved or unwrapped display_data style', () => {
    const stat = {
      $meta: { extensible: false },
      好感: [60, '好感说明'],
      角色: [{ 体力: [90, '体力值'] }, '角色组'],
    };
    // Default (like MVU button.ts): clones stat_data
    expect(buildSyncedDisplayData(stat)).toEqual(stat);

    // Unwrapped previous display_data: strips VWD descriptions and $meta
    const prevUnwrapped = { 好感: 40, 角色: { 体力: 100 } };
    expect(buildSyncedDisplayData(stat, prevUnwrapped)).toEqual({
      好感: 60,
      角色: { 体力: 90 },
    });
  });

  it('parses typed variable input accurately', () => {
    expect(detectVarValueKind(42)).toBe('number');
    expect(detectVarValueKind(false)).toBe('boolean');
    expect(detectVarValueKind('晴天')).toBe('string');
    expect(detectVarValueKind(['a'])).toBe('json');

    expect(parseTypedVarInput(' -15.5 ', 'number')).toBe(-15.5);
    expect(parseTypedVarInput('１２０', 'number')).toBe(120);
    expect(() => parseTypedVarInput('abc', 'number')).toThrow(/不是合法的数字/);

    expect(parseTypedVarInput('true', 'boolean')).toBe(true);
    expect(parseTypedVarInput('false', 'boolean')).toBe(false);
    expect(parseTypedVarInput('["剑", 2]', 'json')).toEqual(['剑', 2]);
    expect(() => parseTypedVarInput('{bad}', 'json')).toThrow(/JSON 格式有误/);
  });

  it('classifies MVU loader scripts vs regular status-bar scripts', () => {
    expect(
      classifyMvuLoaderScript(
        'MVU变量框架（国内源）',
        "import 'https://testingcf.jsdelivr.net/gh/MagicalAstrogy/MagVarUpdate@beta/dist/bundle.js';",
      ),
    ).toEqual({
      isLoader: true,
      variant: 'bundle',
      regionHint: 'cn',
    });

    expect(
      classifyMvuLoaderScript(
        'MVU Loader Global',
        "import 'https://cdn.jsdelivr.net/gh/MagicalAstrogy/MagVarUpdate/dist/bundle.js';",
      ),
    ).toEqual({
      isLoader: true,
      variant: 'bundle',
      regionHint: 'global',
    });

    // Regular UI statusbar script that merely listens to Mvu.events should NOT be flagged as an MVU loader
    expect(
      classifyMvuLoaderScript(
        '角色状态栏UI',
        'eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, () => renderPanel());',
      ),
    ).toBeNull();
  });
});
