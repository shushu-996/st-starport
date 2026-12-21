import { describe, expect, it } from 'vitest';
import {
  applySwipeIllustrationsToMessage,
  BUILTIN_STYLE_PRESETS,
  buildDirectorPrompt,
  buildFallbackMinimalImagesBody,
  buildNaiEndpointUrl,
  buildOpenAiImageEditsEndpointUrl,
  buildOpenAiImageEndpointUrl,
  buildOpenAiImagesRequestBody,
  buildOpenAiModelsEndpointUrl,
  buildStylePresetsJsonExport,
  createLiveAutoIllustSession,
  defaultIllustConfig,
  expandNlTemplateSections,
  extractBaiBaiMigrationData,
  extractFirstImageFromZip,
  extractGeneratedImageFromApiPayload,
  extractStoryBodyForDirector,
  findBestParagraphIndex,
  findDuplicatePersonaAnchorKeys,
  findLatestConversationalFloorIndex,
  injectComfyWorkflowPlaceholders,
  isAiStoryChatMessage,
  isStoryChatMessage,
  matchStylePreset,
  normalizeImageCountRange,
  normalizeLocalUserImageKey,
  normalizeOpenAiBaseUrl,
  parseAppearanceExtractResponse,
  parseDirectorPlans,
  parseDirectorResponse,
  parseLocalUserImageRef,
  parseStylePresetsJsonImport,
  pruneDeletedImageKeysFromMessage,
  resolveAutoIllustTargetFloor,
  resolveGenerationSize,
  resolveIllustConfig,
  resolveOpenAiImageSize,
  resolveOpenAiProtocol,
  resolveScopedUserAnchor,
  resolveSwipeIllustrations,
  splitCleanTags,
  stylePresetsForBackend,
  summarizeFloorPreviewText,
  syncPlanSlotsFromPresentCharacters,
  syncPresentCharactersFromLegacySlot,
  validateAndAssemblePrompts,
  type DirectorScenePlan,
  type MessageIllustration,
} from './illust';

async function deflateRawWeb(data: Uint8Array): Promise<Uint8Array> {
  const cs = new CompressionStream('deflate-raw');
  const w = cs.writable.getWriter();
  void w.write(data as unknown as BufferSource);
  void w.close();
  return new Uint8Array(await new Response(cs.readable).arrayBuffer());
}

async function makeMockZip(fileName: string, content: Uint8Array, method: 0 | 8, streamingDescriptor = false): Promise<Uint8Array> {
  const enc = new TextEncoder();
  const nameBytes = enc.encode(fileName);
  const body = method === 8 ? await deflateRawWeb(content) : content;

  const localHeader = new Uint8Array(30 + nameBytes.length);
  const lv = new DataView(localHeader.buffer);
  lv.setUint32(0, 0x04034b50, true);
  lv.setUint16(4, 20, true);
  lv.setUint16(6, streamingDescriptor ? 0x0008 : 0, true);
  lv.setUint16(8, method, true);
  lv.setUint32(18, streamingDescriptor ? 0 : body.byteLength, true);
  lv.setUint32(22, streamingDescriptor ? 0 : content.byteLength, true);
  lv.setUint16(26, nameBytes.length, true);
  localHeader.set(nameBytes, 30);

  const cdOffset = localHeader.byteLength + body.byteLength;
  const cd = new Uint8Array(46 + nameBytes.length);
  const cv = new DataView(cd.buffer);
  cv.setUint32(0, 0x02014b50, true);
  cv.setUint16(10, method, true);
  cv.setUint32(20, body.byteLength, true);
  cv.setUint32(24, content.byteLength, true);
  cv.setUint16(28, nameBytes.length, true);
  cv.setUint32(42, 0, true);
  cd.set(nameBytes, 46);

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, 1, true);
  ev.setUint16(10, 1, true);
  ev.setUint32(12, cd.byteLength, true);
  ev.setUint32(16, cdOffset, true);

  const total = new Uint8Array(localHeader.byteLength + body.byteLength + cd.byteLength + eocd.byteLength);
  total.set(localHeader, 0);
  total.set(body, localHeader.byteLength);
  total.set(cd, cdOffset);
  total.set(eocd, cdOffset + cd.byteLength);
  return total;
}

describe('splitCleanTags', () => {
  it('normalizes CJK commas, trims quotes, and deduplicates case-insensitively', () => {
    expect(splitCleanTags('1girl， "Silver Hair", silver hair、 purple eyes\nnone')).toEqual([
      '1girl',
      'Silver Hair',
      'purple eyes',
    ]);
  });
});

describe('parseDirectorResponse', () => {
  it('strips <think> blocks and fenced markdown before parsing JSON', () => {
    const raw = `<think>先分析哪句最有画面感……</think>\n\`\`\`json\n{
      "cast": "both",
      "anchorText": "他撑着黑伞停在积水的站台边",
      "captionZh": "雨夜站台重逢",
      "charDynamicTags": "holding umbrella, looking down, gentle smile",
      "userDynamicTags": "wet hair, surprised",
      "interactionTags": "facing each other, cowboy shot",
      "sceneTags": "rain, night, train station, neon reflection"
    }\n\`\`\``;
    const plan = parseDirectorResponse(raw);
    expect(plan.cast).toBe('both');
    expect(plan.anchorText).toBe('他撑着黑伞停在积水的站台边');
    expect(plan.captionZh).toBe('雨夜站台重逢');
  });
});

describe('validateAndAssemblePrompts', () => {
  const basePlan: DirectorScenePlan = {
    cast: 'both',
    anchorText: '指尖碰到一起',
    captionZh: '灯下对视',
    charDynamicTags: 'solo, smiling, leaning forward, <lora:test:0.8>',
    userDynamicTags: 'solo, blushing',
    interactionTags: 'holding hands, upper body',
    sceneTags: 'warm lighting, library',
  };

  it('strips conflicting solo tags in two-person scenes and builds NAI v4 character partitions', () => {
    const res = validateAndAssemblePrompts({
      plan: basePlan,
      charAnchor: {
        name: '伊兹卡特',
        subjectTag: '1boy',
        tags: 'silver hair, golden eyes, solo',
        negativeTags: 'glasses',
        updatedAt: '2026-12-02T00:00:00Z',
      },
      userAnchor: {
        name: '贺西楼',
        subjectTag: '1girl',
        tags: 'black hair, long hair, red eyes',
        negativeTags: 'short hair',
        updatedAt: '2026-12-02T00:00:00Z',
      },
      style: BUILTIN_STYLE_PRESETS[0],
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
    });

    expect(res.basePrompt).toContain('1girl, 1boy');
    expect(res.basePrompt).not.toContain('solo');
    expect(res.basePrompt).not.toContain('<lora:');
    expect(res.warnings.length).toBeGreaterThan(0);
    expect(res.characterPrompts).toHaveLength(2);
    expect(res.characterPrompts[0].prompt).toContain('1boy, silver hair, golden eyes, smiling');
    expect(res.characterPrompts[1].prompt).toContain('1girl, black hair, long hair, red eyes, blushing');
    expect(res.characterPrompts[0].negativePrompt).toBe('glasses');
    expect(res.characterPrompts[1].negativePrompt).toBe('short hair');
  });

  it('enforces solo tag for single-character scenes', () => {
    const single = validateAndAssemblePrompts({
      plan: { ...basePlan, cast: 'char', interactionTags: '2girls, looking at viewer' },
      charAnchor: { name: '霁蓝', subjectTag: '1girl', tags: 'blue hair', updatedAt: '2026-12-02T00:00:00Z' },
      backend: 'sdwebui',
    });
    expect(single.fullPrompt).toContain('1girl, solo, blue hair');
    expect(single.fullPrompt).not.toContain('2girls');
  });
});

describe('findBestParagraphIndex', () => {
  const paras = [
    '夜风吹过长廊，檐角的铜铃轻轻晃动了一声。',
    '他撑着黑伞停在积水的站台边，垂眸看向刚跑出检票口的你。',
    '“怎么没带伞就跑出来了？”他把伞往你头顶偏了大半。',
  ];

  it('matches exact substring ignoring punctuation differences', () => {
    expect(findBestParagraphIndex(paras, '撑着黑伞，停在积水的站台边')).toBe(1);
  });

  it('matches slightly paraphrased anchor via 2-gram overlap and returns -1 for unrelated text', () => {
    expect(findBestParagraphIndex(paras, '怎么没带伞就跑出来，他把伞往你头顶偏')).toBe(2);
    expect(findBestParagraphIndex(paras, '飞船跃迁进入陌生的星系轨道')).toBe(-1);
  });
});

describe('injectComfyWorkflowPlaceholders', () => {
  it('injects numeric seed/dimensions and escapes string prompts safely', () => {
    const wf = JSON.stringify({
      sampler: { seed: '%seed%', size: ['%width%', '%height%'] },
      clip: { text: 'quality, %prompt%', neg: '%negative%' },
    });
    const out = injectComfyWorkflowPlaceholders(wf, {
      prompt: '1girl, "moonlight"',
      negative: 'lowres',
      seed: 424242,
      width: 832,
      height: 1216,
    }) as Record<string, Record<string, unknown>>;
    expect(out.sampler.seed).toBe(424242);
    expect(out.sampler.size).toEqual([832, 1216]);
    expect(out.clip.text).toBe('quality, 1girl, "moonlight"');
  });
});

describe('extractFirstImageFromZip & parseAppearanceExtractResponse', () => {
  it('unpacks both stored (method 0) and deflate-raw streaming (method 8 + bit 3) ZIP archives', async () => {
    const fakePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4, 5, 6, 7, 8]);
    const zipStored = await makeMockZip('image_0.png', fakePng, 0, false);
    const out0 = await extractFirstImageFromZip(zipStored);
    expect([...out0.bytes]).toEqual([...fakePng]);
    expect(out0.mime).toBe('image/png');

    const zipDeflated = await makeMockZip('image_0.png', fakePng, 8, true);
    const out8 = await extractFirstImageFromZip(zipDeflated);
    expect([...out8.bytes]).toEqual([...fakePng]);
  });

  it('parses extracted appearance JSON cleanly', () => {
    const r = parseAppearanceExtractResponse('```json\n{"subjectTag":"male","tags":"black hair, tall","outfitTags":"long coat"}\n```');
    expect(r).toEqual({ subjectTag: '1boy', tags: 'black hair, tall', outfitTags: 'long coat' });
  });
});

describe('BaiBai Image (柏宝绘) automatic migration & NAI v5 compatibility', () => {
  it('extracts artist presets, NAI v5 relay plans, shared sub-API channels, and global character tags', () => {
    const bundle = extractBaiBaiMigrationData({
      baibaiImage: {
        defaultBackend: 'nai',
        autoTag: { enabled: true },
        assignments: { tagGen: 'ch_flash' },
        nai: {
          activePlanId: 'plan_v5',
          artistPresets: [
            {
              id: 'art_water',
              name: '清透水彩画师串',
              prompt: '0.9::artist:ask_(askzy)::, 0.6::artist:rella::',
              quality: '',
              negative: '',
              previewPath: 'user/images/柏宝绘_画师串/art_water.png',
            },
          ],
          endpoints: [
            { id: 'nep_official', name: '官方站', url: 'https://image.novelai.net', key: '', concurrency: 1 },
            { id: 'ep_relay', name: '星尘公益站', url: 'https://nai-relay.example.com/ai/', key: 'pst-demo-key', concurrency: 2 },
          ],
          plans: [
            {
              id: 'plan_v5',
              name: '主力 V5 竖图',
              endpointId: 'ep_relay',
              model: 'nai-diffusion-5-full',
              artistId: 'art_water',
              sampler: 'k_euler_ancestral',
              steps: 26,
              scale: 5,
              cfgRescale: 0.2,
              noiseSchedule: 'karras',
              varietyBoost: false,
              seed: 0,
              portraitSize: '832×1216',
              landscapeSize: '1216×832',
              orientationLock: 'portrait',
            },
          ],
        },
      },
      sharedChannels: {
        schemaVersion: 1,
        revision: 3,
        channels: [
          {
            id: 'ch_flash',
            name: 'Gemini Flash 副渠道',
            url: 'https://api.example.com/v1',
            key: 'sk-sub-key',
            model: 'gemini-2.5-flash',
          },
        ],
      },
      globalCharTags: {
        schemaVersion: 1,
        revision: 2,
        entries: [
          {
            name: '阿黛尔',
            fields: {
              fandom: '',
              sex: '1girl',
              hair: 'short silver hair',
              eyes: 'blue eyes',
              skin: 'pale skin',
              body: 'slender',
              extra: 'hair ribbon',
              outfit: 'navy school uniform',
            },
            raw: '',
            nl: '',
          },
        ],
      },
    });

    expect(bundle.found).toBe(true);
    expect(bundle.summary.artistCount).toBe(1);
    expect(bundle.illustPatch.backend).toBe('novelai');
    expect(bundle.illustPatch.naiMode).toBe('direct');
    expect(bundle.illustPatch.naiApiUrl).toBe('https://nai-relay.example.com/ai');
    expect(bundle.illustPatch.naiApiKey).toBe('pst-demo-key');
    expect(bundle.illustPatch.naiModel).toBe('nai-diffusion-5-full');
    expect(bundle.illustPatch.activeStyleId).toBe('bb_art_water');
    expect(bundle.illustPatch.autoGenerate).toBe(true);
    expect(bundle.illustPatch.directorSource).toBe('custom');
    expect(bundle.illustPatch.directorApiUrl).toBe('https://api.example.com/v1');
    expect(bundle.illustPatch.directorModel).toBe('gemini-2.5-flash');
    expect(bundle.charCandidates).toEqual([
      {
        name: '阿黛尔',
        subjectTag: '1girl',
        tags: 'short silver hair, blue eyes, pale skin, slender, hair ribbon',
        outfitTags: 'navy school uniform',
      },
    ]);

    // Verify empty quality/negative in BaiBai preset falls back to official NAI V5 defaults and builds char partitions
    const importedStyle = bundle.stylePresets.find((s) => s.id === 'bb_art_water')!;
    const assembled = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '望向窗外',
        captionZh: '窗边凝视',
        charDynamicTags: 'looking out window',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'sunlight, classroom',
      },
      charAnchor: {
        name: '阿黛尔',
        subjectTag: '1girl',
        tags: 'short silver hair, blue eyes',
        updatedAt: '2026-12-03T00:00:00Z',
      },
      style: importedStyle,
      backend: 'novelai',
      naiModel: 'nai-diffusion-5-full',
      naiUseCharPrompts: true,
    });
    expect(assembled.basePrompt).toContain('0.9::artist:ask_(askzy)::');
    expect(assembled.basePrompt).toContain('very aesthetic, masterpiece, no text');
    expect(assembled.negativePrompt).toContain('artistic error');
    expect(assembled.characterPrompts).toHaveLength(1);
  });

  it('normalizes official and relay NovelAI endpoint URLs cleanly', () => {
    expect(buildNaiEndpointUrl('https://image.novelai.net')).toBe('https://image.novelai.net/ai/generate-image');
    expect(buildNaiEndpointUrl('https://nai-relay.example.com/ai/')).toBe('https://nai-relay.example.com/ai/generate-image');
    expect(buildNaiEndpointUrl('https://nai-relay.example.com/ai/generate-image')).toBe('https://nai-relay.example.com/ai/generate-image');
  });

  it('resolves auto portrait/landscape dimensions, filters artist presets, and appends NL sentence for NAI v5', () => {
    const sizeCfg = {
      orientationMode: 'auto' as const,
      portraitWidth: 832,
      portraitHeight: 1216,
      landscapeWidth: 1216,
      landscapeHeight: 832,
      width: 832,
      height: 1216,
    };
    expect(resolveGenerationSize(sizeCfg, { cast: 'char', orientation: 'portrait' })).toEqual({ width: 832, height: 1216, orientation: 'portrait' });
    expect(resolveGenerationSize(sizeCfg, { cast: 'both' })).toEqual({ width: 1216, height: 832, orientation: 'landscape' });

    expect(matchStylePreset({ name: '琉璃水彩', prefixTags: 'artist:ask_(askzy)' }, 'ASK')).toBe(true);
    expect(matchStylePreset({ name: '琉璃水彩', prefixTags: '', suffixTags: 'painterly, volumetric light' }, 'painterly')).toBe(true);
    expect(matchStylePreset({ name: '琉璃水彩', prefixTags: 'artist:ask_(askzy)' }, '厚涂')).toBe(false);

    const dirPrompt = buildDirectorPrompt({
      messageText: '她换上睡衣站在窗边。',
      liveMemoryContext: '- 角色(艾琳)实时状态：当前穿着: 丝质睡衣',
      wantNaturalLanguage: true,
      charName: '艾琳',
      userName: '你',
    });
    expect(dirPrompt.user).toContain('丝质睡衣');
    expect(dirPrompt.system).toContain('nlSummary');

    const parsed = parseDirectorResponse('{"cast":"char","orientation":"portrait","anchorText":"她换上睡衣站在窗边","captionZh":"窗边夜色","charDynamicTags":"silk pajamas","userDynamicTags":"","interactionTags":"upper body","sceneTags":"window, night","nlSummary":"A girl in silk pajamas gazes out the window at night."}');
    expect(parsed.orientation).toBe('portrait');
    expect(parsed.nlSummary).toBe('A girl in silk pajamas gazes out the window at night.');

    const assembled = validateAndAssemblePrompts({
      plan: parsed,
      backend: 'novelai',
      naiModel: 'nai-diffusion-5-full',
      naiNaturalLanguage: true,
    });
    expect(assembled.basePrompt).toContain('. A girl in silk pajamas gazes out the window at night.');
  });

  it('passes the previous illustration continuity as a separate director context', () => {
    const prompt = buildDirectorPrompt({
      messageText: '她把杯子递给他。',
      charName: '沈砚',
      userName: '林晚',
      recentContinuity: {
        interactionTags: 'holding hands',
        characters: [{
          characterName: '林晚',
          pose: 'standing, leaning forward',
          relativePosition: 'left of 沈砚, facing him',
          temporaryAction: 'passing a cup',
          frameTags: 'smile, reaching hand',
          naturalLanguage: 'She leans forward from the left and offers him a cup.',
          center: { x: 0.3, y: 0.6 },
        }],
      },
    });
    expect(prompt.user).toContain('<上一张插图连续性参考>');
    expect(prompt.user).toContain('姿态：standing, leaning forward');
    expect(prompt.user).toContain('相对位置：left of 沈砚, facing him');
    expect(prompt.user).toContain('临时动作：passing a cup');
    expect(prompt.user).toContain('画面中心：(0.3, 0.6)');
    expect(prompt.user).toContain('holding hands');
  });

  it('strips preset watermarks, <thinking>, broken </!--> comments, XML status bars, <sidestory>, and <small> options so inline anchors hit mid-story paragraphs', () => {
    const realisticPresetMes = [
      '<!-- e183:blk --></!--><!-- rev-4a --></!-->',
      '[_4a_f8dc0f]: # (syn-fb17:9g0m3B17hH)',
      '<水印>' + '∂u/∂t = α∂²u/∂x² '.repeat(80) + '</水印>',
      '<disclaimerX>' + 'This work is a piece of literary fiction. '.repeat(40) + '</disclaimerX>',
      '<thinking>' + '1. 字数要求与盲区校准分析……洛澄曜调侃陆病号先去吃火锅吧……'.repeat(70) + '</thinking>',
      '🕔 2149-11-06 星期一 10:40→12:15',
      '📍 越野车内→私房火锅馆',
      '<丢失文稿修复>',
      '“陆病号”三个字轻飘飘地落进耳朵里，尾音还带着点刚被亲过的微哑。',
      '',
      '陆鸣野搭在方向盘上的手指猛地收紧，指节泛出一点青白。他偏过头，正好撞进洛澄曜那双似笑非笑的冰蓝色眼睛里。副驾驶上的人骨头跟没长好似的，懒洋洋地陷在真皮座椅里，视线明目张胆地停在他还没褪去热意的耳根上。<!--注意， 此处我不应该使用直接情绪词--></!--注意，>',
      '',
      '此时铜锅里的牛油底料正随着升温慢慢融化，浓烈霸道的牛油辛香混着花椒的麻味直往人鼻子里钻。',
      '</丢失文稿修复>',
      '<头像>https://files.catbox.moe/up08bf.jpg</头像>',
      '<衣着>白色修身纯棉短袖T恤</衣着>',
      '<心声>回公寓看我怎么收拾他。</心声>',
      '```html\n<sidestory><details><summary>小剧场</summary>群聊内容</details></sidestory>\n```',
      '<small>请选择下一步行动：\n1️⃣ 递冰粉\n2️⃣ 逗他</small>',
    ].join('\n');

    // 前置噪声超过 3500 字时，清洗后仍完整保留全部正文自然段，且不含思考/水印/状态栏/选项
    expect(realisticPresetMes.indexOf('陆鸣野搭在方向盘上')).toBeGreaterThan(3200);
    const cleaned = extractStoryBodyForDirector(realisticPresetMes);
    expect(cleaned).not.toContain('∂u/∂t');
    expect(cleaned).not.toContain('literary fiction');
    expect(cleaned).not.toContain('盲区校准分析');
    expect(cleaned).not.toContain('回公寓看我怎么收拾他');
    expect(cleaned).not.toContain('请选择下一步行动');
    expect(cleaned).toContain('陆鸣野搭在方向盘上的手指猛地收紧');
    expect(cleaned).toContain('此时铜锅里的牛油底料正随着升温慢慢融化');

    // 送给导演的提示词里包含真实正文，不再被 3200 字前置思考截空
    const dp = buildDirectorPrompt({
      messageText: realisticPresetMes,
      recentContext: '洛澄曜：懒洋洋地靠进副驾驶椅背里，偏头看他发红的耳根：“先去吃火锅吧，陆病号，吃饱了才有力气发病。”',
      charName: '陆鸣野',
      userName: '洛澄曜',
    });
    expect(dp.user).toContain('陆鸣野搭在方向盘上的手指猛地收紧');

    // 即使旧存档或小模型误把上一楼的“懒洋洋地靠进副驾驶椅背里，偏头看他发红的耳根”当成 anchorText，
    // 段落定位依然能精准吸回本楼第 2 段车内描写，而不会掉到第 3 段火锅或文末！
    const paras = [
      '“陆病号”三个字轻飘飘地落进耳朵里，尾音还带着点刚被亲过的微哑。',
      '陆鸣野搭在方向盘上的手指猛地收紧，指节泛出一点青白。他偏过头，正好撞进洛澄曜那双似笑非笑的冰蓝色眼睛里。副驾驶上的人骨头跟没长好似的，懒洋洋地陷在真皮座椅里，视线明目张胆地停在他还没褪去热意的耳根上。',
      '此时铜锅里的牛油底料正随着升温慢慢融化，浓烈霸道的牛油辛香混着花椒的麻味直往人鼻子里钻。',
    ];
    expect(
      findBestParagraphIndex(paras, '懒洋洋地靠进副驾驶椅背里，偏头看他发红的耳根：“先去吃火锅吧，陆病号，吃饱了才有力气发病。”'),
    ).toBe(1);

    // parseDirectorResponse 若收到跑偏的上一楼句子，也会自动修复为本楼真实存在的车内段落原文
    const repaired = parseDirectorResponse(
      JSON.stringify({
        cast: 'both',
        orientation: 'landscape',
        anchorText: '懒洋洋地靠进副驾驶椅背里，偏头看他发红的耳根：“先去吃火锅吧，陆病号，吃饱了才有力气发病。”',
        captionZh: '车内调侃陆病号',
        charDynamicTags: 'driving',
        userDynamicTags: 'smiling',
        interactionTags: 'car interior',
        sceneTags: 'daylight',
      }),
      realisticPresetMes,
    );
    expect(findBestParagraphIndex(paras, repaired.anchorText)).toBe(1);
  });
});

describe('GPT / Image-2 image generation protocol & prompt assembly', () => {
  it('preserves full /api/v1/images/generations URL without double-appending and resolves /models cleanly', () => {
    expect(
      buildOpenAiImageEndpointUrl('https://img.pipiwangcom.com/api/v1/images/generations', 'images'),
    ).toBe('https://img.pipiwangcom.com/api/v1/images/generations');
    expect(
      buildOpenAiImageEndpointUrl('https://img.pipiwangcom.com', 'images'),
    ).toBe('https://img.pipiwangcom.com/api/v1/images/generations');
    expect(
      buildOpenAiImageEndpointUrl('https://api.openai.com/v1', 'images'),
    ).toBe('https://api.openai.com/v1/images/generations');
    expect(
      buildOpenAiModelsEndpointUrl('https://img.pipiwangcom.com/api/v1/images/generations'),
    ).toBe('https://img.pipiwangcom.com/api/v1/models');
    expect(normalizeOpenAiBaseUrl('https://ark.cn-beijing.volces.com/api/coding/v3')).toBe(
      'https://ark.cn-beijing.volces.com/api/coding/v3',
    );
    expect(normalizeOpenAiBaseUrl('https://eaichat.ctyun.cn/ai/platform/v2/cp')).toBe(
      'https://eaichat.ctyun.cn/ai/platform/v2/cp',
    );
    expect(normalizeOpenAiBaseUrl('https://api.deepseek.com')).toBe('https://api.deepseek.com/v1');
    expect(
      buildOpenAiModelsEndpointUrl('https://ark.cn-beijing.volces.com/api/v3'),
    ).toBe('https://ark.cn-beijing.volces.com/api/v3/models');
    expect(resolveOpenAiProtocol('https://relay.example.com/v1', 'gpt-4o-image', 'auto')).toBe('chat');
    expect(resolveOpenAiProtocol('https://img.pipiwangcom.com/api/v1/images/generations', 'image-2', 'auto')).toBe('images');
  });

  it('normalizes local /user/images/ paths and prunes deleted gallery files across swipes and versions', () => {
    const k1 = normalizeLocalUserImageKey('/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_01.png?t=99');
    const k2 = normalizeLocalUserImageKey('user/images/测试角色/illust_01.png');
    expect(k1).toBe('user/images/测试角色/illust_01.png');
    expect(k2).toBe(k1);
    expect(normalizeLocalUserImageKey('data:image/png;base64,AAAA')).toBeNull();
    expect(
      normalizeLocalUserImageKey('https://other.example/user/images/测试角色/illust_01.png', 'https://st.example'),
    ).toBeNull();
    expect(parseLocalUserImageRef('user/images/测试角色/illust_01.png')).toEqual({
      key: 'user/images/测试角色/illust_01.png',
      folder: '测试角色',
      fileName: 'illust_01.png',
      src: '/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_01.png',
    });

    const msg: Record<string, unknown> = {
      mes: '第一段剧情。',
      swipe_id: 0,
      extra: {
        starmap_illust_swipe: 0,
        starmap_illust: [
          { id: 'img_1', imageUrl: '/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_01.png' },
          {
            id: 'img_2',
            imageUrl: '/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_02_v2.png',
            activeVersionIndex: 1,
            versions: [
              {
                imageUrl: '/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_02_v1.png',
                model: 'nai',
                width: 832,
                height: 1216,
                seed: 1,
                assembledPrompt: 'v1',
                createdAt: '2026-12-06T00:00:00Z',
              },
              {
                imageUrl: '/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_02_v2.png',
                model: 'nai',
                width: 832,
                height: 1216,
                seed: 2,
                assembledPrompt: 'v2',
                createdAt: '2026-12-06T00:01:00Z',
              },
            ],
          },
        ],
      },
      swipe_info: [
        {
          extra: {
            starmap_illust: [
              { id: 'img_1', imageUrl: '/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_01.png' },
              {
                id: 'img_2',
                imageUrl: '/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_02_v2.png',
                activeVersionIndex: 1,
                versions: [
                  {
                    imageUrl: '/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_02_v1.png',
                    model: 'nai',
                    width: 832,
                    height: 1216,
                    seed: 1,
                    assembledPrompt: 'v1',
                    createdAt: '2026-12-06T00:00:00Z',
                  },
                  {
                    imageUrl: '/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_02_v2.png',
                    model: 'nai',
                    width: 832,
                    height: 1216,
                    seed: 2,
                    assembledPrompt: 'v2',
                    createdAt: '2026-12-06T00:01:00Z',
                  },
                ],
              },
            ],
          },
        },
      ],
    };

    const deleted = new Set([
      'user/images/测试角色/illust_01.png',
      'user/images/测试角色/illust_02_v2.png',
    ]);
    const count = pruneDeletedImageKeysFromMessage(msg, deleted);
    expect(count).toBe(2);
    const remaining = (msg.extra as { starmap_illust: Array<{ id: string; imageUrl: string }> }).starmap_illust;
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe('img_2');
    expect(remaining[0].imageUrl).toBe('/user/images/%E6%B5%8B%E8%AF%95%E8%A7%92%E8%89%B2/illust_02_v1.png');
  });

  it('omits Grok-only resolution on non-Grok models to prevent HTTP 422 and builds minimal fallback body on schema rejection', () => {
    // 默认配置下不带附加画质或分辨率字段，最大化中转站兼容性
    const def = defaultIllustConfig();
    expect(def.oaiQuality).toBe('none');
    expect(def.oaiResolution).toBe('');

    const defaultBody = buildOpenAiImagesRequestBody({
      model: 'image-2',
      prompt: 'A quiet library',
      size: '1024x1024',
      quality: def.oaiQuality,
      resolution: def.oaiResolution,
    });
    expect(defaultBody).toEqual({
      model: 'image-2',
      prompt: 'A quiet library',
      n: 1,
      size: '1024x1024',
      response_format: 'url',
    });

    // 即使旧存档带有 resolution: '1k'，非 Grok 模型也绝不发送 resolution（防止非 Grok 接口返回 422）
    const img2Body = buildOpenAiImagesRequestBody({
      model: 'image-2',
      prompt: 'A blue ceramic cube on a white tabletop',
      size: '1024x1024',
      quality: '1k',
      resolution: '1k',
      responseFormat: 'auto',
      seed: 123456,
    });
    expect(img2Body).toEqual({
      model: 'image-2',
      prompt: 'A blue ceramic cube on a white tabletop',
      n: 1,
      size: '1024x1024',
      quality: '1k',
      response_format: 'url',
    });
    expect('resolution' in img2Body).toBe(false);

    // Grok 模型正常携带 resolution 且不混传 quality: '1k'
    const grokBody = buildOpenAiImagesRequestBody({
      model: 'grok-2-image',
      prompt: 'Starry desert highway',
      size: '1024x1024',
      quality: '2k',
      responseFormat: 'auto',
    });
    expect(grokBody).toEqual({
      model: 'grok-2-image',
      prompt: 'Starry desert highway',
      n: 1,
      size: '1024x1024',
      response_format: 'url',
      resolution: '2k',
    });

    const gpt1Body = buildOpenAiImagesRequestBody({
      model: 'gpt-image-1',
      prompt: 'Rainy neon station',
      size: '1024x1536',
      quality: '2k',
      resolution: '2k',
      responseFormat: 'auto',
      seed: 999,
    });
    expect(gpt1Body).toEqual({
      model: 'gpt-image-1',
      prompt: 'Rainy neon station',
      n: 1,
      size: '1024x1536',
      quality: 'high',
    });
    expect('response_format' in gpt1Body).toBe(false);
    expect('resolution' in gpt1Body).toBe(false);
    expect('seed' in gpt1Body).toBe(false);

    // HTTP 422 / 400 参数白名单报错时自动剥离可选字段回退最简四字段，余额/风控报错不重试
    expect(
      buildFallbackMinimalImagesBody(img2Body, 422, '{"detail":"resolution is only supported for Grok"}'),
    ).toEqual({
      model: 'image-2',
      prompt: 'A blue ceramic cube on a white tabletop',
      n: 1,
      size: '1024x1024',
    });
    expect(
      buildFallbackMinimalImagesBody(img2Body, 400, '{"error":"safety system rejected prompt"}'),
    ).toBeNull();
    expect(
      buildFallbackMinimalImagesBody({ model: 'image-2', prompt: 'x', n: 1, size: '1024x1024' }, 422, 'invalid'),
    ).toBeNull();
  });

  it('assembles clean natural-language illustration prompts for image-2 without Danbooru meta noise', () => {
    const res = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        orientation: 'portrait',
        anchorText: '他在雨夜撑开黑伞',
        captionZh: '雨夜站台撑伞',
        charDynamicTags: '1boy, solo, holding black umbrella, looking at viewer',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'rainy train platform, warm streetlamp reflection',
        nlSummary: 'Under the warm glow of a rainy station lamp, Shen Yichuan holds a black umbrella and looks calmly toward the viewer.',
      },
      charAnchor: {
        name: '沈逸川',
        subjectTag: '1boy',
        tags: '1boy, solo, silver-blonde hair, sharp grey eyes, absurdres, masterpiece',
        outfitTags: 'black t-shirt, silver necklace',
        updatedAt: '2026-12-04T00:00:00Z',
      },
      style: BUILTIN_STYLE_PRESETS[0],
      backend: 'openai',
      oaiModel: 'image-2',
      oaiPromptMode: 'auto',
      charName: '沈逸川',
    });

    expect(res.fullPrompt).toContain('Shen Yichuan');
    expect(res.fullPrompt).toContain('silver-blonde hair');
    expect(res.fullPrompt).toContain('black t-shirt');
    expect(res.fullPrompt).not.toContain('1boy');
    expect(res.fullPrompt).not.toContain('absurdres');

    // Resolves /images/edits endpoint cleanly & routes nano-banana / gemini-flash-exp to multimodal chat
    expect(buildOpenAiImageEditsEndpointUrl('https://img.pipiwangcom.com/api/v1/images/generations')).toBe(
      'https://img.pipiwangcom.com/api/v1/images/edits',
    );
    expect(buildOpenAiImageEditsEndpointUrl('https://relay.example.com/api/v3')).toBe(
      'https://relay.example.com/api/v3/images/edits',
    );
    expect(resolveOpenAiProtocol('https://relay.example.com/v1', 'nano-banana', 'auto')).toBe('chat');
    expect(resolveOpenAiProtocol('https://relay.example.com/v1', 'gemini-2.0-flash-exp', 'auto')).toBe('chat');

    // Binds Reference Portrait #1/#2 1-to-1 to characters and suppresses default outfit when dynamic attire overrides it
    const withRefPrompt = validateAndAssemblePrompts({
      backend: 'openai',
      oaiModel: 'image-2',
      oaiPromptMode: 'auto',
      charName: '沈逸川',
      userName: '林晚',
      roster: [
        {
          id: 'rc_shen',
          name: '沈逸川',
          aliases: [],
          fields: {
            fandom: '',
            sex: '1boy',
            hair: 'short silver-blonde hair',
            eyes: 'emerald eyes',
            skin: 'fair skin',
            body: 'tall athletic',
            extra: 'mole under left eye',
            outfit: 'tailored black business suit, necktie',
          },
          rawTags: '',
          nlLock: '',
          refImage: '/characters/shen.png',
          source: 'manual',
          enabled: true,
          updatedAt: '2026-12-09T00:00:00Z',
        },
        {
          id: 'rc_wan',
          name: '林晚',
          aliases: [],
          fields: {
            fandom: '',
            sex: '1girl',
            hair: 'long black hair',
            eyes: 'amber eyes',
            skin: 'fair skin',
            body: 'slender',
            extra: '',
            outfit: 'white blouse',
          },
          rawTags: '',
          nlLock: '',
          refImage: '/user/images/wan.png',
          source: 'manual',
          enabled: true,
          updatedAt: '2026-12-09T00:00:00Z',
        },
      ],
      plan: {
        cast: 'both',
        anchorText: '烟火下并肩',
        captionZh: '夏夜烟火',
        charDynamicTags: 'navy yukata, gentle smile',
        userDynamicTags: 'floral yukata, looking up',
        interactionTags: 'standing side by side',
        sceneTags: 'summer festival fireworks',
        nlSummary: 'Under blooming summer fireworks, the two stand side by side.',
        presentCharacters: [
          { name: '沈逸川', dynamicTags: 'navy yukata, gentle smile' },
          { name: '林晚', dynamicTags: 'floral yukata, looking up' },
        ],
      },
    });
    expect(withRefPrompt.refImages).toHaveLength(2);
    expect(withRefPrompt.fullPrompt).toContain('[Bound to Reference Portrait #1:');
    expect(withRefPrompt.fullPrompt).toContain('[Bound to Reference Portrait #2:');
    expect(withRefPrompt.fullPrompt).toContain('navy yukata');
    expect(withRefPrompt.fullPrompt).not.toContain('tailored black business suit');

    expect(
      resolveOpenAiImageSize(
        {
          oaiSizeMode: 'square',
          orientationMode: 'auto',
          portraitWidth: 832,
          portraitHeight: 1216,
          landscapeWidth: 1216,
          landscapeHeight: 832,
          width: 832,
          height: 1216,
        },
        { orientation: 'portrait', cast: 'char' },
      ),
    ).toEqual({ width: 1024, height: 1024, size: '1024x1024' });
  });

  it('extracts image URLs and Base64 from /images/generations, /chat/completions Markdown, and SSE streams', () => {
    expect(
      extractGeneratedImageFromApiPayload({ data: [{ url: 'https://img.pipiwangcom.com/out/abc.png' }] }),
    ).toEqual({ url: 'https://img.pipiwangcom.com/out/abc.png' });

    expect(
      extractGeneratedImageFromApiPayload({ data: [{ b64_json: 'iVBORw0KGgoAAAANSUhEUg==' }] }),
    ).toEqual({ base64: 'iVBORw0KGgoAAAANSUhEUg==', mime: 'image/png' });

    const sseText = [
      'data: {"choices":[{"delta":{"content":"Here is your image: ![result]("}}]}',
      'data: {"choices":[{"delta":{"content":"https://cdn.example.com/gen/pic.webp)"}}]}',
      'data: [DONE]',
    ].join('\n');
    expect(extractGeneratedImageFromApiPayload(sseText)).toEqual({
      url: 'https://cdn.example.com/gen/pic.webp',
    });
  });

  it('filters out NAI artist strings in GPT mode and strips artist:/weight syntax if referenced', () => {
    const mockBaibaiArtist = {
      id: 'bb_art_1',
      name: '清透画师串',
      prefixTags: '0.9::artist:ask_(askzy)::, {artist:rella}, masterpiece',
      suffixTags: '',
      negativeTags: 'lowres',
      source: 'baibai' as const,
      updatedAt: '2026-12-04T00:00:00Z',
    };
    const all = [...BUILTIN_STYLE_PRESETS, mockBaibaiArtist];
    const gptVisible = stylePresetsForBackend(all, 'openai', 'image-2', 'auto');
    expect(gptVisible.some((s) => s.id === 'bb_art_1')).toBe(false);
    expect(gptVisible.some((s) => s.id === 'nai-v4-lightnovel')).toBe(false);
    expect(gptVisible.some((s) => s.id === 'nai-atmospheric-painterly')).toBe(false);
    expect(gptVisible.some((s) => s.id === 'flux-modern-anime')).toBe(false);
    expect(gptVisible[0].id).toBe('gpt-cinematic-illust');

    const naiVisible = stylePresetsForBackend(all, 'novelai');
    expect(naiVisible.some((s) => s.id === 'bb_art_1')).toBe(true);
    expect(naiVisible.some((s) => s.id === 'gpt-cinematic-illust')).toBe(false);

    const assembledWithStaleNai = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        orientation: 'portrait',
        anchorText: '窗边回眸',
        captionZh: '窗边回眸',
        charDynamicTags: 'looking back, gentle smile',
        userDynamicTags: '',
        interactionTags: '',
        sceneTags: 'sunlit window',
        nlSummary: 'She turns back by the sunlit window with a gentle smile.',
      },
      style: mockBaibaiArtist,
      backend: 'openai',
      oaiModel: 'image-2',
      oaiPromptMode: 'auto',
    });
    expect(assembledWithStaleNai.fullPrompt).not.toContain('askzy');
    expect(assembledWithStaleNai.fullPrompt).not.toContain('artist:');
  });

  it('supports BaiBai-style unlimited minImages~maxImages multi-scene planning and selection-anchored underline illustration', () => {
    expect(normalizeImageCountRange(0, 3)).toEqual({ minImages: 0, maxImages: 3 });
    expect(normalizeImageCountRange(4, 2)).toEqual({ minImages: 2, maxImages: 2 });
    expect(normalizeImageCountRange(6, 12)).toEqual({ minImages: 6, maxImages: 12 });
    expect(normalizeImageCountRange(-2, 36)).toEqual({ minImages: 0, maxImages: 36 });

    const story = [
      '夜雨敲打着老旧站台的铁皮顶棚，沈逸川撑开黑伞，将半边肩膀留在了雨幕里。',
      '半小时后推开公寓暖黄色的玄关门，他摘下湿漉漉的手套，替桌上的白瓷杯添满了热茶。',
    ].join('\n\n');

    const multiPrompt = buildDirectorPrompt({
      messageText: story,
      charName: '沈逸川',
      userName: '你',
      minImages: 0,
      maxImages: 3,
    });
    expect(multiPrompt.system).toContain('最少 0 张 ～ 最多 3 张');
    expect(multiPrompt.system).toContain('{"scenes": []}');

    // minImages=0 时允许平淡过渡楼层返回空数组
    expect(parseDirectorPlans('{"scenes": []}', story, { minImages: 0, maxImages: 3 })).toEqual([]);

    // 多画面按各自段落精准定位
    const multiPlans = parseDirectorPlans(
      JSON.stringify({
        scenes: [
          {
            cast: 'char',
            orientation: 'portrait',
            anchorText: '沈逸川撑开黑伞，将半边肩膀留在了雨幕里',
            captionZh: '雨夜站台撑伞',
            charDynamicTags: 'holding black umbrella, wet shoulder',
            userDynamicTags: '',
            interactionTags: 'upper body',
            sceneTags: 'rainy station, night',
          },
          {
            cast: 'char',
            orientation: 'landscape',
            anchorText: '替桌上的白瓷杯添满了热茶',
            captionZh: '玄关归家添茶',
            charDynamicTags: 'pouring hot tea, indoors',
            userDynamicTags: '',
            interactionTags: 'medium shot',
            sceneTags: 'warm apartment entryway, teacup',
          },
        ],
      }),
      story,
      { minImages: 0, maxImages: 3 },
    );
    expect(multiPlans).toHaveLength(2);
    expect(multiPlans[0].captionZh).toBe('雨夜站台撑伞');
    expect(multiPlans[1].captionZh).toBe('玄关归家添茶');
    const paras = story.split('\n\n');
    expect(findBestParagraphIndex(paras, multiPlans[0].anchorText)).toBe(0);
    expect(findBestParagraphIndex(paras, multiPlans[1].anchorText)).toBe(1);

    // 划线生图（focusPassage + focusAnchor）：严格围绕框选句生成并锁定在所选段落下方
    const focusPrompt = buildDirectorPrompt({
      messageText: story,
      charName: '沈逸川',
      userName: '你',
      minImages: 0,
      maxImages: 4,
      focusPassage: '他摘下湿漉漉的手套，替桌上的白瓷杯添满了热茶。',
    });
    expect(focusPrompt.user).toContain('<玩家划线指定生图片段');
    const focusPlans = parseDirectorPlans(
      JSON.stringify({
        cast: 'char',
        orientation: 'portrait',
        anchorText: '随便什么句子',
        captionZh: '划线添茶特写',
        charDynamicTags: 'taking off gloves, pouring tea',
        userDynamicTags: '',
        interactionTags: 'close-up',
        sceneTags: 'warm room',
      }),
      story,
      { focusAnchor: paras[1] },
    );
    expect(focusPlans).toHaveLength(1);
    expect(findBestParagraphIndex(paras, focusPlans[0].anchorText)).toBe(1);
  });

  it('resolves chat-bound User appearance with same-card inheritance and deduplicates same-name cloned persona anchors', () => {
    const cardDefault = {
      name: '小禾',
      subjectTag: '1girl',
      tags: 'long white hair, light blue eyes',
      outfitTags: '',
      updatedAt: '2026-12-04T10:00:00Z',
    };
    const legacyPersona = {
      name: '小禾',
      subjectTag: '1girl',
      tags: 'black hair, brown eyes',
      outfitTags: '',
      updatedAt: '2026-12-03T10:00:00Z',
    };

    // 1. 当前聊天已保存独立外貌时，严格采用当前聊天（中途换衣柜头像不丢，且不串其他同名卡）
    const fromChat = resolveScopedUserAnchor({
      hasActiveChat: true,
      chatSlot: { name: '小禾', subjectTag: '1girl', tags: 'silver hair, golden eyes', updatedAt: '2026-12-04T12:00:00Z' },
      cardDefaultAnchor: cardDefault,
      legacyPersonaAnchor: legacyPersona,
    });
    expect(fromChat.source).toBe('chat');
    expect(fromChat.anchor?.tags).toBe('silver hair, golden eyes');

    // 2. 同一张角色卡下新开空白聊天时，自动沿用该卡上次记住的 User 外貌
    const inheritedCard = resolveScopedUserAnchor({
      hasActiveChat: true,
      chatSlot: undefined,
      cardDefaultAnchor: cardDefault,
      legacyPersonaAnchor: legacyPersona,
    });
    expect(inheritedCard.source).toBe('card');
    expect(inheritedCard.anchor?.tags).toBe('long white hair, light blue eyes');

    // 3. 在当前聊天主动清空后，保持为空，不被卡片默认或旧人设顶回
    const clearedInChat = resolveScopedUserAnchor({
      hasActiveChat: true,
      chatSlot: { cleared: true, updatedAt: '2026-12-04T13:00:00Z' },
      cardDefaultAnchor: cardDefault,
      legacyPersonaAnchor: legacyPersona,
    });
    expect(clearedInChat.source).toBe('none');
    expect(clearedInChat.anchor).toBeNull();

    // 4. 精准识别旧版同名批量克隆产生的重复记录并优先保留当前穿戴项
    const dupes = findDuplicatePersonaAnchorKeys(
      {
        'p1.png': { name: '小禾', subjectTag: '1girl', tags: 'very long white hair, light blue eyes', updatedAt: '2026-12-04T01:00:00Z' },
        'p2.png': { name: '小禾', subjectTag: '1girl', tags: 'very long white hair, light blue eyes', updatedAt: '2026-12-04T02:00:00Z' },
        'p3.png': { name: '小禾', subjectTag: '1girl', tags: 'very long white hair, light blue eyes', updatedAt: '2026-12-04T03:00:00Z' },
        'p_other.png': { name: '小禾', subjectTag: '1girl', tags: 'short black hair, green eyes', updatedAt: '2026-12-04T01:00:00Z' },
      },
      'p2.png',
    );
    expect(dupes.sort()).toEqual(['p1.png', 'p3.png']);
  });

  it('preserves updatedAt on illust config and persists per-illustration collapsed state across swipe storage', () => {
    const resolved = resolveIllustConfig({
      backend: 'novelai',
      naiModel: 'nai-diffusion-5-full',
      updatedAt: '2026-12-05T10:00:00.000Z',
    });
    expect(resolved.backend).toBe('novelai');
    expect(resolved.naiModel).toBe('nai-diffusion-5-full');
    expect(resolved.updatedAt).toBe('2026-12-05T10:00:00.000Z');

    const msg: Record<string, unknown> = {
      mes: '窗外雪花纷飞，她在灯下翻开旧信。',
      swipe_id: 0,
      swipe_info: [{ extra: {} }],
      extra: {},
    };
    const sample: MessageIllustration = {
      id: 'ill_hide_1',
      createdAt: '2026-12-05T10:00:00.000Z',
      imageUrl: 'user/images/test.png',
      backend: 'novelai',
      model: 'nai-diffusion-5-full',
      seed: 12345,
      width: 832,
      height: 1216,
      collapsed: true,
      plan: {
        cast: 'char',
        anchorText: '她在灯下翻开旧信',
        captionZh: '灯下读信',
        charDynamicTags: 'reading letter',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'warm lamp, snow outside',
      },
      assembled: {
        basePrompt: '1girl, reading letter',
        fullPrompt: 'masterpiece, 1girl, reading letter',
        negativePrompt: 'lowres',
        characterPrompts: [],
        warnings: [],
      },
    };
    applySwipeIllustrationsToMessage(msg, [sample]);
    const restored = resolveSwipeIllustrations(msg);
    expect(restored).toHaveLength(1);
    expect(restored[0].collapsed).toBe(true);
  });

  it('supports NAI quality toggle, UC presets, global extra positive/negative tags, custom director instructions, and style preset JSON import/export', () => {
    const dir = buildDirectorPrompt({
      messageText: '夜色下她站在古桥上回望。',
      charName: '苏月',
      userName: '你',
      directorCustomPrompt: '严禁出现现代服饰与电灯，偏爱近景眼神特写。',
    });
    expect(dir.system).toContain('严禁出现现代服饰与电灯');

    const pureArtistStyle = {
      id: 'custom_pure',
      name: '纯净画师串',
      prefixTags: 'artist:ask_(askzy)',
      suffixTags: '',
      negativeTags: 'custom_neg_tag',
      source: 'custom' as const,
      updatedAt: '2026-12-05T10:00:00Z',
    };
    const basePlan: DirectorScenePlan = {
      cast: 'char',
      anchorText: '她站在古桥上回望',
      captionZh: '古桥回望',
      charDynamicTags: 'looking back, hanfu',
      userDynamicTags: '',
      interactionTags: 'upper body',
      sceneTags: 'stone bridge, moonlight',
      nlSummary: 'She looks back on the moonlit stone bridge in traditional hanfu.',
    };

    const withQualityAndHumanUc = validateAndAssemblePrompts({
      plan: basePlan,
      style: pureArtistStyle,
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiQualityToggle: true,
      naiUcPreset: 'human_focus',
      extraPositiveTags: 'lantern, plum blossoms',
      extraNegativeTags: 'modern, wristwatch',
    });
    expect(withQualityAndHumanUc.basePrompt).toContain('very aesthetic');
    expect(withQualityAndHumanUc.basePrompt).toContain('plum blossoms');
    expect(withQualityAndHumanUc.negativePrompt).toContain('custom_neg_tag');
    expect(withQualityAndHumanUc.negativePrompt).toContain('fused fingers');
    expect(withQualityAndHumanUc.negativePrompt).toContain('wristwatch');

    const noQualityNoUc = validateAndAssemblePrompts({
      plan: basePlan,
      style: pureArtistStyle,
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiQualityToggle: false,
      naiUcPreset: 'none',
    });
    expect(noQualityNoUc.basePrompt).not.toContain('very aesthetic');
    expect(noQualityNoUc.negativePrompt).toBe('custom_neg_tag');

    const gptExtra = validateAndAssemblePrompts({
      plan: basePlan,
      style: BUILTIN_STYLE_PRESETS.find((s) => s.id === 'gpt-cinematic-illust'),
      backend: 'openai',
      oaiModel: 'image-2',
      extraPositiveTags: 'paper lantern',
      extraNegativeTags: 'modern skyscrapers',
    });
    expect(gptExtra.fullPrompt).toContain('Additional required elements: paper lantern.');
    expect(gptExtra.fullPrompt).toContain('Strictly avoid: modern skyscrapers.');

    const exportedJson = buildStylePresetsJsonExport([pureArtistStyle]);
    const importedStyles = parseStylePresetsJsonImport(exportedJson);
    expect(importedStyles).toHaveLength(1);
    expect(importedStyles[0].name).toBe('纯净画师串');
    expect(importedStyles[0].prefixTags).toBe('artist:ask_(askzy)');
  });

  it('supports BaiBai-style NAI Spec, NAI Thinking CoT, Director Jailbreak, {{#nl}} conditional macros, and BaiBai images[] output compatibility', () => {
    expect(expandNlTemplateSections('Head {{#nl}}WITH_NL{{/nl}}{{^nl}}TAG_ONLY{{/nl}} Tail', true)).toBe('Head WITH_NL Tail');
    expect(expandNlTemplateSections('Head {{#nl}}WITH_NL{{/nl}}{{^nl}}TAG_ONLY{{/nl}} Tail', false)).toBe('Head TAG_ONLY Tail');

    const dirDefaultNai = buildDirectorPrompt({
      messageText: '她在窗前低头浅笑。',
      charName: '小雪',
      userName: '你',
      backend: 'novelai',
      wantNaturalLanguage: false,
    });
    expect(dirDefaultNai.system).toContain('<creative_sandbox_protocol>');
    expect(dirDefaultNai.system).toContain('[NovelAI V4.5 / V5 分区提示词规范]');
    expect(dirDefaultNai.system).toContain('[NAI 三层输出前思维链协议]');
    expect(dirDefaultNai.system).toContain('当前为纯 Tag 模式');
    expect(dirDefaultNai.system).not.toContain('自然语言增强（nlSummary）');

    const dirDisabled = buildDirectorPrompt({
      messageText: '她在窗前低头浅笑。',
      charName: '小雪',
      userName: '你',
      backend: 'novelai',
      enableJailbreak: false,
      enableNaiSpec: false,
      enableNaiThinking: false,
    });
    expect(dirDisabled.system).not.toContain('<creative_sandbox_protocol>');
    expect(dirDisabled.system).not.toContain('[NovelAI V4.5 / V5 分区提示词规范]');
    expect(dirDisabled.system).not.toContain('[NAI 三层输出前思维链协议]');

    // 兼容直接粘贴柏宝绘规范后模型输出 <thinking>...</thinking> + {"images":[{"position":"P2","tag":...,"characters":[...],"size":"landscape"}]}
    const story = '第一段：清晨的阳光穿过走廊的玻璃窗洒在木地板上。\n\n第二段：天台夕阳下，小雪踩住三年级队长的手背冷冷俯视。';
    const bbiStyleOutput = [
      '<thinking>第一步：清点在场人物 小雪、三年级队长；选定 P2。</thinking>',
      JSON.stringify({
        images: [
          {
            position: 'P2',
            tag: '2girls, rooftop, sunset, medium shot, foot on hand',
            characters: [
              { name: '小雪', tag: 'girl, long black hair, blue eyes, white dress, serious, looking down, source#stepping on' },
              { name: '三年级队长', tag: 'girl, short brown hair, amber eyes, grey training uniform, surprised, looking up, target#stepped on' },
            ],
            size: 'landscape',
          },
        ],
      }),
    ].join('\n');
    const parsedPlans = parseDirectorPlans(bbiStyleOutput, story, { minImages: 1, maxImages: 2 });
    expect(parsedPlans).toHaveLength(1);
    expect(parsedPlans[0].cast).toBe('both');
    expect(parsedPlans[0].orientation).toBe('landscape');
    expect(parsedPlans[0].anchorText).toContain('天台夕阳下');
    expect(parsedPlans[0].presentCharacters).toHaveLength(2);
    expect(parsedPlans[0].presentCharacters?.[0].dynamicTags).toContain('source#stepping on');

    // 导演模型触发内容安全拒答时，明确提示审查拒答并透出模型原话
    expect(() => parseDirectorPlans('抱歉，我无法回答这个问题。', story)).toThrow(/审查拒答.*抱歉，我无法回答这个问题/);
    expect(() => parseDirectorPlans('这里是一段普通闲聊，没有大括号。', story)).toThrow(/模型回复：「这里是一段普通闲聊，没有大括号。」/);

    // 对齐柏宝绘多段独立 system 分层：第 0 条独立破限，角色卡/人设/世界书移出 user 层，末尾不再堵死 <thinking>
    const layered = buildDirectorPrompt({
      messageText: '她在窗前低头整理衣领。',
      charName: '艾琳',
      userName: '栗',
      cardDesc: '艾琳：银色长发，红瞳。',
      userPersonaDesc: '栗：黑色短发，金瞳。',
      worldInfoContext: '圣塞西尔学院：哥特式石砌建筑。',
    });
    expect(layered.messages[0]).toEqual({
      role: 'system',
      content: expect.stringContaining('<creative_sandbox_protocol>'),
    });
    expect(layered.messages.at(-1)?.role).toBe('user');
    expect(layered.user).not.toContain('银色长发');
    expect(layered.user).not.toContain('黑色短发');
    expect(layered.user).not.toContain('哥特式石砌建筑');
    expect(layered.user).toContain('请先以 <thinking> 开头');

    // 酒馆 /hide 隐藏的历史剧情楼层（is_system=true 但无 extra.type / isSmallSys）仍识别为可选剧情楼层，并彻底剥离预设数学水印
    expect(isStoryChatMessage({ mes: '隐藏的旧楼层剧情', is_user: false, is_system: true })).toBe(true);
    expect(isAiStoryChatMessage({ mes: '隐藏的旧楼层剧情', is_user: false, is_system: true })).toBe(true);
    expect(isStoryChatMessage({ mes: '玩家的隐藏楼层', is_user: true, is_system: true })).toBe(true);
    expect(isAiStoryChatMessage({ mes: '玩家的隐藏楼层', is_user: true, is_system: true })).toBe(false);
    expect(isStoryChatMessage({ mes: '系统通知', is_system: true, extra: { type: 'system' } })).toBe(false);
    expect(isStoryChatMessage({ mes: '小字系统提示', is_system: true, extra: { isSmallSys: true } })).toBe(false);

    const preview = summarizeFloorPreviewText(
      '[_4a_82a183]: # (c9)\n<水印>\n> ∂u/∂t = α∂²u/∂x²\n</水印>\n<thinking>推理中</thinking>\n风雪拍打着藏式木窗，炉火微明。',
      [],
      16,
    );
    expect(preview).toBe('风雪拍打着藏式木窗，炉火微明。');
    expect(preview).not.toContain('∂u/∂t');

    expect(resolveIllustConfig({ directorPresetMode: 'current-preset' }).directorPresetMode).toBe('current-preset');
    expect(resolveIllustConfig({ directorPresetMode: 'named-preset', directorPresetName: '破限预设A' }).directorPresetMode).toBe('named-preset');
    expect(resolveIllustConfig({}).directorPresetMode).toBe('independent');
  });

  it('supports multi-shot selection draft prompts and iterative Sub-API refinement instructions', () => {
    const existingDraft = {
      cast: 'char' as const,
      anchorText: '她在路灯下停住脚步，雪花落在长睫毛上。',
      captionZh: '路灯落雪特写',
      charDynamicTags: 'looking at viewer, snowflakes on eyelashes',
      userDynamicTags: '',
      interactionTags: 'close-up, depth of field',
      sceneTags: 'snowy night, streetlamp',
    };
    const refined = buildDirectorPrompt({
      messageText: '寒风吹过街角。\n\n她在路灯下停住脚步，雪花落在长睫毛上。',
      charName: '林雾',
      userName: '你',
      focusPassage: '她在路灯下停住脚步，雪花落在长睫毛上。',
      selectionCount: 2,
      selectionInstruction: '第一张给眼部微距特写，第二张拉远成风雪街角背影。',
      existingDraftPlans: [existingDraft],
    });

    expect(refined.system).toContain('输出恰好 2 个画面');
    expect(refined.system).toContain('拆解为不同的瞬间、景别或机位角度');
    expect(refined.user).toContain('<当前生图词草稿');
    expect(refined.user).toContain('<玩家本次画面调整与指定要求');
    expect(refined.user).toContain('第一张给眼部微距特写');
    expect(refined.user).toContain('snowflakes on eyelashes');
    expect(resolveIllustConfig({}).selectionPreviewMode).toBe(true);
    expect(resolveIllustConfig({ selectionPreviewMode: false }).selectionPreviewMode).toBe(false);
  });

  it('sends tweaked presentCharacters & synced legacy dynamic slots to NovelAI regardless of whether characters are in roster', () => {
    // 1) 未建档角色（如关闭自动生成人物后空角色库）：划线微调只改了 presentCharacters[0].dynamicTags 时，必须以微调后新词送往 NAI 分区，绝不回落旧 charDynamicTags
    const tweakedUnrosteredSolo = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '',
        captionZh: '微调测试',
        charDynamicTags: 'old_unwanted_jacket, frown',
        userDynamicTags: '',
        interactionTags: 'upper body, depth of field',
        sceneTags: 'cafe interior, warm lighting',
        presentCharacters: [
          { name: '苏叶', dynamicTags: 'white sundress, gentle smile, holding teacup' },
        ],
      },
      roster: [],
      charName: '苏叶',
      userName: '你',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
    });
    expect(tweakedUnrosteredSolo.characterPrompts).toHaveLength(1);
    expect(tweakedUnrosteredSolo.characterPrompts[0].prompt).toContain('white sundress');
    expect(tweakedUnrosteredSolo.characterPrompts[0].prompt).toContain('holding teacup');
    expect(tweakedUnrosteredSolo.characterPrompts[0].prompt).not.toContain('old_unwanted_jacket');
    expect(tweakedUnrosteredSolo.fullPrompt).toContain('white sundress');
    expect(tweakedUnrosteredSolo.fullPrompt).not.toContain('old_unwanted_jacket');

    // 2) 空角色库下的双人/多人 presentCharacters 微调：完整保留各自分区且不丢失微调词
    const tweakedUnrosteredDuo = validateAndAssemblePrompts({
      plan: {
        cast: 'both',
        anchorText: '',
        captionZh: '双人空库微调',
        charDynamicTags: 'stale_coat',
        userDynamicTags: 'stale_hoodie',
        interactionTags: 'medium shot, eye contact',
        sceneTags: 'rooftop, sunset',
        presentCharacters: [
          { name: '苏叶', dynamicTags: '1girl, navy cardigan, smiling' },
          { name: '你', dynamicTags: '1boy, crisp white shirt, holding umbrella' },
        ],
      },
      roster: [],
      charName: '苏叶',
      userName: '你',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
    });
    expect(tweakedUnrosteredDuo.characterPrompts).toHaveLength(2);
    expect(tweakedUnrosteredDuo.characterPrompts[0].prompt).toContain('navy cardigan');
    expect(tweakedUnrosteredDuo.characterPrompts[0].prompt).not.toContain('stale_coat');
    expect(tweakedUnrosteredDuo.characterPrompts[1].prompt).toContain('crisp white shirt');
    expect(tweakedUnrosteredDuo.characterPrompts[1].prompt).not.toContain('stale_hoodie');

    // 3) 插图卡微调重绘双向槽位同步：修改单槽或 presentCharacters 均同步联动并清除过期角色级 nl
    const syncedFromPresent = syncPlanSlotsFromPresentCharacters(
      { cast: 'both', charDynamicTags: 'old_a', userDynamicTags: 'old_b' },
      [
        { name: '苏叶', dynamicTags: 'new_char_dress' },
        { name: '你', dynamicTags: 'new_user_suit' },
      ],
      { charName: '苏叶', userName: '你' },
    );
    expect(syncedFromPresent.charDynamicTags).toBe('new_char_dress');
    expect(syncedFromPresent.userDynamicTags).toBe('new_user_suit');

    const syncedFromLegacy = syncPresentCharactersFromLegacySlot(
      [{ name: '苏叶', dynamicTags: 'old_a', nl: 'She wears an old black coat.' }],
      'char',
      'red kimono, smiling',
      { charName: '苏叶', userName: '你', cast: 'char' },
    );
    expect(syncedFromLegacy?.[0].dynamicTags).toBe('red kimono, smiling');
    expect(syncedFromLegacy?.[0].nl).toBeUndefined();
  });

  it('prevents auto-illustration from attaching to previous AI floor (#988) during #988 -> #989 -> #990 turn, while supporting swipe/regenerate/continue', () => {
    const scope = 'chat-990';
    // 构造 #0..#988 共 989 条消息，#988 为上一轮已完结的 AI 回复（中间混入 2 条小字系统提示）
    const chat: Array<Record<string, unknown>> = Array.from({ length: 989 }, (_, i) => {
      if (i === 10 || i === 20) {
        return { is_user: false, is_system: true, extra: { isSmallSys: true }, mes: '系统小提示' };
      }
      return i % 2 === 0
        ? { is_user: false, mes: `第 #${i} 楼 AI 剧情正文`, swipe_id: 0 }
        : { is_user: true, mes: `第 #${i} 楼 玩家发言` };
    });

    // 1) 玩家点发送瞬间：GENERATION_STARTED('normal') 先于 sendMessageAsUser 触发，此时尾楼仍是 #988 (char)
    const session = createLiveAutoIllustSession({
      chatScopeKey: scope,
      genType: 'normal',
      chat,
    });
    expect(session.minExpectedFloor).toBe(989);

    // 开局钩子或深度正则重绘 #988（触发 CHARACTER_MESSAGE_RENDERED(988) / MESSAGE_RECEIVED(988) / GENERATION_ENDED）：严禁误配到 #988！
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 988, source: 'rendered', session, currentChatScopeKey: scope })).toBeNull();
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 988, source: 'received', session, currentChatScopeKey: scope })).toBeNull();
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: undefined, source: 'ended', session, currentChatScopeKey: scope })).toBeNull();

    // 2) 玩家消息 #989 推入 chat[]，此时仍等待 #990 首字返回：最低目标楼层自动上推至 990，任何指向 #988 的事件一律拦截
    chat.push({ is_user: true, mes: '玩家在 #989 楼的新发言' });
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 988, source: 'received', session, currentChatScopeKey: scope })).toBeNull();
    expect(session.minExpectedFloor).toBe(990);

    // 3) #990 流式占位 '...' 刚创建但正文未落地：暂不触发，且绝不回退配给 #988
    chat.push({ is_user: false, mes: '...', swipe_id: 0 });
    expect(findLatestConversationalFloorIndex(chat)).toBe(990);
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 990, source: 'rendered', session, currentChatScopeKey: scope })).toBeNull();
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 988, source: 'received', session, currentChatScopeKey: scope })).toBeNull();

    // 4) #990 正文落地（后面即使跟了一条 smallSys 小字提示也不影响）：
    chat[990] = { is_user: false, mes: '第 #990 楼全新 AI 剧情正文', swipe_id: 0 };
    chat.push({ is_user: false, is_system: true, extra: { isSmallSys: true }, mes: '自动保存提示' });
    expect(findLatestConversationalFloorIndex(chat)).toBe(990);
    // 即使某宿主因 2 条系统消息向 MESSAGE_RECEIVED 传了偏小的可见序号 988，也自动对齐真实新尾楼 990，绝不配给 #988！
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 988, source: 'received', session, currentChatScopeKey: scope })).toBe(990);
    // 而对旧楼层的局部 DOM 重绘 CHARACTER_MESSAGE_RENDERED(988) 直接丢弃，只放行 CHARACTER_MESSAGE_RENDERED(990) 与 GENERATION_ENDED
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 988, source: 'rendered', session, currentChatScopeKey: scope })).toBeNull();
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 990, source: 'rendered', session, currentChatScopeKey: scope })).toBe(990);
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: chat.length, source: 'ended', session, currentChatScopeKey: scope })).toBe(990);

    // 移除尾部小字继续测试 swipe / regenerate / continue
    chat.pop();

    // 5) 右滑 Swipe #990：新回复未改写前不误触发旧文本，swipe_id 更新后精准命中 #990
    const swipeSession = createLiveAutoIllustSession({ chatScopeKey: scope, genType: 'swipe', chat });
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 990, source: 'rendered', session: swipeSession, currentChatScopeKey: scope })).toBeNull();
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 988, source: 'received', session: swipeSession, currentChatScopeKey: scope })).toBeNull();
    chat[990] = { ...chat[990]!, swipe_id: 1, mes: '第 #990 楼右滑后的新分支剧情' };
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 990, source: 'received', session: swipeSession, currentChatScopeKey: scope })).toBe(990);

    // 6) 重新生成 Regenerate #990（宿主在 GENERATION_STARTED 后才 pop #990 的情况）：未 pop 前绝不重配旧 #990，pop 期间绝不退配 #988，新 #990 落地后精准命中 990
    const regenSession = createLiveAutoIllustSession({ chatScopeKey: scope, genType: 'regenerate', chat });
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 990, source: 'rendered', session: regenSession, currentChatScopeKey: scope })).toBeNull();
    chat.pop(); // 此时末尾暂时回到 #989 (user)
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 988, source: 'received', session: regenSession, currentChatScopeKey: scope })).toBeNull();
    chat.push({ is_user: false, mes: '第 #990 楼重生成后的全新剧情', swipe_id: 0 });
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 990, source: 'ended', session: regenSession, currentChatScopeKey: scope })).toBe(990);

    // 7) 续写 Continue #990：未追加新文字前不触发，追加后命中 #990
    const contSession = createLiveAutoIllustSession({ chatScopeKey: scope, genType: 'continue', chat });
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 990, source: 'rendered', session: contSession, currentChatScopeKey: scope })).toBeNull();
    chat[990]!.mes = '第 #990 楼重生成后的全新剧情，并继续展开了月下庭院的后半段。';
    expect(resolveAutoIllustTargetFloor({ chat, rawMesId: 990, source: 'received', session: contSession, currentChatScopeKey: scope })).toBe(990);
  });
});

it.each([0.8, 2])('三人负面词独立，仅全员坐标有效时使用构图 x=%s', x => {
  const plan = parseDirectorResponse(JSON.stringify({ cast: 'both', sceneTags: 'library', presentCharacters: [
    { name: '阿遥', dynamicTags: 'smiling', negativeTags: 'hat', center: { x: 0.2, y: 0.5 } },
    { name: '小青', dynamicTags: 'reading', negativeTags: 'glasses', center: { x: 0.5, y: 0.3 } },
    { name: '林风', dynamicTags: 'standing', negativeTags: 'scarf', center: { x, y: 0.5 } },
  ] }));
  const result = validateAndAssemblePrompts({ plan, style: BUILTIN_STYLE_PRESETS[0], backend: 'novelai',
    naiModel: 'nai-diffusion-4-5-full', naiUseCharPrompts: true });
  expect(result.characterPrompts.map(c => c.negativePrompt)).toEqual(['hat', 'glasses', 'scarf']);
  expect(result.negativePrompt).not.toMatch(/\b(hat|glasses|scarf)\b/);
  expect(result.characterPrompts.map(c => [c.center.x, c.center.y])).toEqual(x <= 1
    ? [[0.2, 0.5], [0.5, 0.3], [0.8, 0.5]] : [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]]);
});
