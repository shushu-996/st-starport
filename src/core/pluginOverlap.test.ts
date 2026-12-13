import { describe, expect, it } from 'vitest';
import {
  extractReadmeSummary,
  normalizeRepoFingerprint,
  scanOverlappingPlugins,
} from './pluginOverlap';

describe('pluginOverlap adaptive 3-layer evidence scanner', () => {
  it('extracts clean first summary lines from README while skipping badges, warnings, and bugfix-only manifest strings', () => {
    const sampleReadme = `
# Persona Weaver (用户设定编织者)

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[中文] | [English](#english)

> [!WARNING]
> 请勿泄露密钥

SillyTavern 扩展插件。AI 辅助生成用户设定，支持历史记录、自动保存，并能自动生成世界书条目进行绑定。

## 安装方法
1. 打开扩展面板
`;
    expect(extractReadmeSummary(sampleReadme, '修复bug：1.claude无法使用')).toBe(
      'SillyTavern 扩展插件。AI 辅助生成用户设定，支持历史记录、自动保存，并能自动生成世界书条目进行绑定。',
    );
    expect(extractReadmeSummary('', '修复bug：1.claude无法使用')).toBe('');
    expect(normalizeRepoFingerprint('https://github.com/Wellilam/st-persona-wardrobe.git')).toBe(
      'github.com/wellilam/st-persona-wardrobe',
    );
  });

  it('catches renamed folders via repo fingerprint and never false-flags unknown AI creative plugins', () => {
    const friendList = [
      { id: 'st-starport', name: '星港', enabled: true },
      {
        id: 'friend-renamed-wardrobe',
        name: '衣柜改名版',
        enabled: true,
        manifest: { homePage: 'https://github.com/Wellilam/st-persona-wardrobe' },
      },
      {
        id: 'unknown-discord-persona-ai-writer',
        name: 'Discord Persona Writer',
        enabled: true,
        manifest: { homePage: 'https://github.com/random-author/persona-ai-writer' },
        jsSnippet: 'async function run() { await generateQuietPrompt("write persona"); await saveWorldInfo(); }',
      },
    ];

    const res = scanOverlappingPlugins(friendList, { selfId: 'third-party/st-starport' });
    expect(res.map((r) => r.id)).toEqual(['friend-renamed-wardrobe']);
    expect(res[0].tier).toBe('built-in');
    expect(res[0].evidence).toContain('仓库指纹核验');
  });

  it('recognizes standalone st-persona-weaver / Persona Weaver as built-in under Wardrobe AI Weaver', () => {
    const res = scanOverlappingPlugins(
      [
        { id: 'st-starmap-tools', name: '星港', enabled: true },
        {
          id: 'st-persona-weaver',
          name: 'Persona Weaver (用户设定编织者)',
          enabled: true,
          manifest: { homePage: 'https://github.com/sssilvia27/st-persona-weaver' },
        },
      ],
      { selfId: 'st-starmap-tools' },
    );
    expect(res).toHaveLength(1);
    expect(res[0].tier).toBe('built-in');
    expect(res[0].starportEntry).toContain('人设衣柜 › AI 编织');
  });

  it('catches duplicate installs (original + CN/modded fork) for completely unknown plugins', () => {
    const friendList = [
      { id: 'st-starmap-tools', name: '星港', enabled: true },
      {
        id: 'cool-dice-roller',
        name: 'Cool Dice',
        enabled: true,
        manifest: { homePage: 'https://github.com/alice/st-cool-dice' },
      },
      {
        id: 'cool-dice-roller-cn',
        name: 'Cool Dice 汉化版',
        enabled: true,
        manifest: { homePage: 'https://github.com/alice/st-cool-dice.git' },
      },
    ];

    const res = scanOverlappingPlugins(friendList, { selfId: 'st-starmap-tools' });
    expect(res.map((r) => r.id).sort()).toEqual(['cool-dice-roller', 'cool-dice-roller-cn']);
    expect(res[0].evidence).toContain('github.com/alice/st-cool-dice');

    // 当朋友关掉或卸载其中一个，只留 1 个时，自动安静不再打扰
    const afterKeepOne = scanOverlappingPlugins(friendList.slice(0, 2), { selfId: 'st-starmap-tools' });
    expect(afterKeepOne).toHaveLength(0);
  });

  it('detects real CSS/JS footprints (#sheld layout hijack, unknown multi-model injectors, .mes_text q colorizer)', () => {
    const friendList = [
      { id: 'st-starmap-tools', name: '星港', enabled: true },
      {
        id: 'mystery-shell-theme-ext',
        name: '某未知全屏侧栏插件',
        enabled: true,
        cssSnippet: 'body #sheld { display: grid; grid-template-columns: 280px 1fr; width: 100vw; }',
      },
      {
        id: 'mystery-model-adder-a',
        name: '模型添加器A',
        enabled: true,
        jsSnippet: 'document.querySelector("#model_claude_select").append(document.createElement("option")); document.querySelector("#model_openai_select");',
      },
      {
        id: 'mystery-model-adder-b',
        name: '模型添加器B',
        enabled: true,
        jsSnippet: 'const a = "#model_claude_select"; const b = "#model_google_select"; el.innerHTML += "<option value=1>";',
      },
      {
        id: 'mystery-quote-tint',
        name: '某未知台词改色器',
        enabled: true,
        cssSnippet: '#chat .mes_text q { color: #ff88aa !important; }',
      },
    ];

    const res = scanOverlappingPlugins(friendList, { selfId: 'st-starmap-tools' });
    const byId = new Map(res.map((r) => [r.id, r]));

    expect(byId.get('mystery-shell-theme-ext')?.tier).toBe('conflict');
    expect(byId.get('mystery-shell-theme-ext')?.evidence).toContain('#sheld');

    expect(byId.get('mystery-model-adder-a')?.tier).toBe('conflict');
    expect(byId.get('mystery-model-adder-a')?.peerDuplicates).toEqual(['模型添加器B']);

    expect(byId.get('mystery-quote-tint')?.tier).toBe('replaceable');
    expect(byId.get('mystery-quote-tint')?.evidence).toContain('.mes_text q');
  });

  it('never misflags protected infrastructure & proxy companions (shujuku / ST-BaiBai-Image-Proxy)', () => {
    const res = scanOverlappingPlugins(
      [
        { id: 'st-starmap-tools', name: '星港', enabled: true },
        {
          id: 'ST-BaiBai-Image-Proxy',
          name: '生图转发桥接',
          enabled: true,
          manifest: { homePage: 'https://github.com/Minecraft-ZB/ST-BaiBai-Image-Proxy.git' },
        },
        {
          id: 'acu-star-database-iii',
          name: '数据库',
          enabled: true,
          manifest: { homePage: 'https://github.com/AlbusKen/shujuku' },
        },
      ],
      { selfId: 'st-starmap-tools' },
    );
    expect(res).toHaveLength(0);
  });
});
