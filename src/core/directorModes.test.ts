import { describe, expect, it } from 'vitest';
import {
  applySwipeIllustrationsToMessage,
  BUILTIN_DIRECTOR_MODE_IDS,
  BUILTIN_STYLE_PRESETS,
  buildComicRandomDirectorNote,
  buildDirectorPrompt,
  buildDirectorSampleScene,
  buildGazeDirectorNote,
  collectAllMessageIllustrations,
  COMIC_GEOMETRIES,
  COMIC_TECHNIQUES,
  COMIC_WEIGHT_DIRECTIONS,
  createCustomDirectorMode,
  createCustomDirectorThinking,
  DEFAULT_NAI_THINKING_COT,
  detectRecentComicGeometryIds,
  detectRecentGazeFlavorIds,
  directorPresetsDefaults,
  directorThinkingSupplement,
  ensureComicPanelPositiveAnchor,
  GAZE_CAMERA_FLAVORS,
  listDirectorModeOptions,
  listDirectorThinkingOptions,
  mergeChatGalleryIllustrations,
  mergeDirectorPresetsImport,
  normalizeDirectorPresets,
  normalizeLegacyBuiltinModeId,
  parseDirectorPlans,
  parseDirectorPresetsBackup,
  pruneDeletedImageKeysFromChatArchive,
  removeIllustrationFromChatGalleryArchive,
  removeIllustrationFromMessageEverywhere,
  resolveDirectorModeSpec,
  resolveDirectorThinkingForMode,
  resolveGenerationSize,
  resolveIllustConfig,
  resolveSwipeIllustrations,
  sanitizeAutoExtractedRosterEntryForStory,
  sanitizeDirectorPlanForStoryContext,
  hasInnateHornedRosterEntry,
  hasInnateHornedTrait,
  hasStoryRedEarsEvidence,
  serializeDirectorPresetsBackup,
  stripConflictingNegativeTags,
  STYLE_MODE_INJECTORS,
  syncMessageIllustOnSwipeOrRegen,
  toNaiCharCaptionPrompt,
  upsertChatGalleryArchive,
  validateAndAssemblePrompts,
  type MessageIllustration,
} from './illust';
import { buildRosterAutoExtractPrompt, extractDirectorFloorSnapshots, normalizeRosterEntry } from './charRoster';

describe('directorModes & bound CoT library', () => {
  it('supports 5 builtin modes and losslessly migrates BaiBai R3 momo aliases', () => {
    expect(BUILTIN_DIRECTOR_MODE_IDS).toEqual(['default', 'comic', 'gaze_duo', 'gaze_c', 'gaze_u']);
    expect(normalizeLegacyBuiltinModeId('momo')).toBe('gaze_duo');
    expect(normalizeLegacyBuiltinModeId('momo_c')).toBe('gaze_c');
    expect(normalizeLegacyBuiltinModeId('momo_u')).toBe('gaze_u');

    const migrated = normalizeDirectorPresets({
      activeModeId: 'momo_c',
      builtinOverrides: { momo_c: 'custom gaze_c injector' },
      builtinThinkingOverrides: { momo_u: 'custom gaze_u thinking' },
      customModes: [{ id: 'dm_1', name: '古风长卷', spec: 'ink scroll framing' }],
      customModeThinkingBindings: { dm_1: 'momo_u' },
    });

    expect(migrated.activeModeId).toBe('gaze_c');
    expect(migrated.builtinOverrides.gaze_c).toBe('custom gaze_c injector');
    expect(migrated.builtinThinkingOverrides.gaze_u).toBe('custom gaze_u thinking');
    expect(migrated.customModeThinkingBindings.dm_1).toBe('gaze_u');
    expect(resolveDirectorModeSpec(migrated, 'gaze_c')).toContain('custom gaze_c injector');
    expect(resolveDirectorModeSpec(migrated, 'gaze_c')).toContain('[NovelAI V4.5 / V5 分区提示词规范]');
    expect(resolveDirectorThinkingForMode(migrated, DEFAULT_NAI_THINKING_COT, 'dm_1')).toBe('custom gaze_u thinking');
  });

  it('supports custom director modes bound to independent custom CoT thinkings and JSON backup round-trip', () => {
    const dp = directorPresetsDefaults();
    const cm = createCustomDirectorMode('电影悬疑分镜', '1. Noir shadow framing and Venetian blind light.');
    const ct = createCustomDirectorThinking('悬疑核对链', '<thinking>Check shadow contrast and silhouette.</thinking>');
    const configured = normalizeDirectorPresets({
      ...dp,
      activeModeId: cm.id,
      customModes: [cm],
      customThinkings: [ct],
      customModeThinkingBindings: { [cm.id]: ct.id },
    });

    expect(listDirectorModeOptions(configured)).toHaveLength(6);
    expect(listDirectorThinkingOptions(configured)).toHaveLength(6);
    expect(resolveDirectorThinkingForMode(configured, DEFAULT_NAI_THINKING_COT, cm.id)).toBe(ct.text);

    const json = serializeDirectorPresetsBackup(configured);
    const parsed = parseDirectorPresetsBackup(json);
    const merged = mergeDirectorPresetsImport(directorPresetsDefaults(), parsed, 'merge');
    expect(merged.added).toBe(2);
    expect(merged.next.customModes[0].name).toBe('电影悬疑分镜');
    const importedModeId = merged.next.customModes[0].id;
    expect(resolveDirectorThinkingForMode(merged.next, DEFAULT_NAI_THINKING_COT, importedModeId)).toBe(ct.text);
  });

  it('migrates legacy single-box naiSpecPrompt / naiThinkingPrompt into default override slots', () => {
    const cfg = resolveIllustConfig({
      naiSpecPrompt: '[NovelAI Custom Spec]',
      naiThinkingPrompt: 'Custom Legacy CoT',
    });
    expect(cfg.directorPresets?.builtinOverrides.default).toBe('[NovelAI Custom Spec]');
    expect(cfg.directorPresets?.builtinThinkingOverrides.default).toBe('Custom Legacy CoT');
  });
});

describe('comic & gaze director invariants and cross-floor anti-repeat', () => {
  it('enforces comic storyboard redlines and cross-floor geometry deduplication', () => {
    const comicSpec = STYLE_MODE_INJECTORS.comic;
    expect(comicSpec).toContain('严禁写 `1.15::comic`');
    expect(comicSpec).toContain('`split screen`');
    expect(comicSpec).toContain('`white border`');
    expect(comicSpec).toContain('`panel layout`');
    expect(comicSpec).toContain('`speech bubble`');
    expect(comicSpec).toContain('独立 Q 版分格永远保底');
    expect(COMIC_TECHNIQUES).toHaveLength(7);
    expect(COMIC_GEOMETRIES).toHaveLength(6);
    expect(COMIC_WEIGHT_DIRECTIONS).toHaveLength(6);

    const prevFloorCorpus = ['masterpiece, comic, multiple panels, diagonal split, dynamic angle, 1girl'];
    expect(detectRecentComicGeometryIds(prevFloorCorpus)).toEqual(['diagonal_slash']);

    // Run deterministic draws and verify diagonal_slash is excluded when used on the previous floor
    let seed = 1;
    const rng = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };
    const note = buildComicRandomDirectorNote(prevFloorCorpus, rng);
    expect(note).toContain('跨楼层版式避重：上一楼刚用过【锐角斜切多格叙事】');
    expect(note).not.toContain('推荐 Tag：`comic, multiple panels, diagonal split, dynamic angle`');
  });

  it('enforces gaze mode redlines, layered POV anti-inversion, and cross-floor camera deduplication', () => {
    for (const mode of ['gaze_duo', 'gaze_c', 'gaze_u'] as const) {
      const spec = STYLE_MODE_INJECTORS[mode];
      expect(spec).toContain('严禁 `wide shot`');
      expect(spec).toContain('`from side`');
      expect(spec).toContain('严禁写裸 `pov` 或 `pov crotch`');
      expect(spec).toContain('head out of frame');
    }
    expect(GAZE_CAMERA_FLAVORS).toHaveLength(5);

    const prevCorpus = ['1girl, solo, from above, depth of field, blurry background, bokeh'];
    expect(detectRecentGazeFlavorIds(prevCorpus)).toEqual(['pov_high_angle']);

    const note = buildGazeDirectorNote({
      variant: 'gaze_c',
      charName: '沈清秋',
      userName: '林晚',
      recentPromptCorpus: prevCorpus,
      rng: () => 0.25,
    });
    expect(note).toContain('唯一正脸中心 100% 锁死「沈清秋」');
    expect(note).toContain('为「林晚」建立无脸局部特征隔离块');
    expect(note).toContain('上一楼刚用过【高位俯视压迫 / 抬眼对视】');
    expect(note).not.toContain('① 高位俯视压迫 / 抬眼对视');
  });

  it('keeps system prompt cache-stable while injecting per-turn director shuffle note into user prompt', () => {
    const dp = normalizeDirectorPresets({ ...directorPresetsDefaults(), activeModeId: 'comic' });
    const turnA = buildDirectorPrompt({
      messageText: '她气鼓鼓地别过脸去，耳尖却红透了。',
      charName: '苏凛',
      userName: '你',
      backend: 'novelai',
      directorPresets: dp,
      rng: () => 0.1,
    });
    const turnB = buildDirectorPrompt({
      messageText: '下一秒她又偷偷瞥了你一眼。',
      charName: '苏凛',
      userName: '你',
      backend: 'novelai',
      directorPresets: dp,
      recentPromptCorpus: ['comic, multiple panels, diagonal split, dynamic angle'],
      rng: () => 0.8,
    });
    expect(turnA.system).toBe(turnB.system);
    expect(turnA.system).toContain('当前导演分镜模式：漫画分镜');
    expect(turnA.system).toContain('当前导演模式思维链补充｜漫画分镜');
    expect(turnA.user).toContain('<本轮导演动态分镜抽签');
    expect(turnB.user).toContain('跨楼层版式避重');
  });
});

describe('negative prompt conflict stripping & faceless observer trait isolation', () => {
  const heavyNeg =
    'lowres, bad anatomy, bad hands, worst quality, dithering, halftone, screentone, multiple views, comic, manga, 4koma, split screen, chibi, super deformed, sd, watermark';

  it('strips comic-suppressing negative tags in comic mode while preserving anatomy & quality guards', () => {
    const out = stripConflictingNegativeTags(heavyNeg, {
      directorModeId: 'comic',
      positiveCorpus: 'comic, multiple panels, asymmetrical layout, 1girl, smile',
    });
    expect(out).not.toMatch(/\b(?:multiple views|comic|manga|4koma|split screen|screentone|halftone|dithering)\b/i);
    expect(out).toContain('lowres');
    expect(out).toContain('bad anatomy');
    expect(out).toContain('bad hands');
    expect(out).toContain('chibi');
  });

  it('strips chibi/sd negative tags on demand when positive contains chibi, and strips only multiple views for CG zoom inset', () => {
    const withChibi = stripConflictingNegativeTags(heavyNeg, {
      directorModeId: 'comic',
      positiveCorpus: 'comic, multiple panels, chibi, 1girl',
    });
    expect(withChibi).not.toMatch(/\b(?:chibi|super deformed|sd|multiple views)\b/i);

    const zoomInset = stripConflictingNegativeTags(heavyNeg, {
      directorModeId: 'gaze_c',
      positiveCorpus: '1girl, close-up, multiple views, zoom layer, depth of field, bokeh',
    });
    expect(zoomInset).not.toMatch(/\bmultiple views\b/i);
    expect(zoomInset).toContain('comic');
    expect(zoomInset).toContain('manga');

    const untouched = stripConflictingNegativeTags(heavyNeg, {
      directorModeId: 'default',
      positiveCorpus: '1girl, solo, upper body, window light',
    });
    expect(untouched).toBe(heavyNeg);
  });

  it('gently prepends comic, multiple views in comic mode only when comic anchor was omitted', () => {
    expect(ensureComicPanelPositiveAnchor('comic, multiple panels, diagonal split')).toBe(
      'comic, multiple panels, diagonal split',
    );
    expect(ensureComicPanelPositiveAnchor('medium shot, close-up')).toBe('comic, multiple views, medium shot, close-up');
  });

  it('isolates faceless head-out-of-frame observer in validateAndAssemblePrompts without leaking locked eyes/hair/shoes', () => {
    const charEntry = normalizeRosterEntry({
      name: '沈执',
      sex: '1boy',
      hair: 'black short hair',
      eyes: 'golden eyes, slit pupils',
      skin: 'pale skin',
      body: 'tall, broad shoulders',
      extra: 'scar on collarbone',
      outfit: 'black dress shirt, dark slacks, leather shoes',
      refImage: '/user/images/shen.png',
    })!;
    const userEntry = normalizeRosterEntry({
      name: '小满',
      sex: '1girl',
      hair: 'long chestnut hair, hair ribbon',
      eyes: 'amber eyes, eyeglasses',
      skin: 'fair skin',
      body: 'slender',
      extra: 'silver ring, wrist tattoo',
      outfit: 'pleated skirt, white blouse, loafers',
      refImage: '/user/images/user.png',
    })!;

    const assembled = validateAndAssemblePrompts({
      directorModeId: 'gaze_c',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
      naiUcPreset: 'heavy',
      roster: [charEntry, userEntry],
      charName: '沈执',
      userName: '小满',
      plan: {
        cast: 'both',
        orientation: 'portrait',
        anchorText: '她伸手扣住他的衬衫领口。',
        captionZh: '扣住领口',
        charDynamicTags: '',
        userDynamicTags: '',
        interactionTags: 'upper body, from above, female pov, pov hands, multiple views, zoom layer, depth of field, bokeh',
        sceneTags: 'indoor lighting',
        presentCharacters: [
          {
            name: '沈执',
            dynamicTags: 'furrowed brows, half-closed eyes, sharp gaze, looking at viewer, open shirt, target#grabbing',
          },
          {
            name: '小满',
            dynamicTags: 'girl, faceless female, head out of frame, slender hands, white cuff, source#grabbing',
          },
        ],
      },
    });

    expect(assembled.characterPrompts).toHaveLength(2);
    // Focus subject keeps full face + eyes + hair
    expect(assembled.characterPrompts[0].prompt).toContain('golden eyes');
    expect(assembled.characterPrompts[0].prompt).toContain('short hair');
    // Faceless observer keeps body/skin/tattoo/ring + dynamic cuff, but NEVER leaks eyes/glasses/hair/ribbon/loafers!
    const observerPrompt = assembled.characterPrompts[1].prompt;
    expect(observerPrompt).toContain('faceless female');
    expect(observerPrompt).toContain('head out of frame');
    expect(observerPrompt).toContain('silver ring');
    expect(observerPrompt).toContain('wrist tattoo');
    expect(observerPrompt).not.toContain('amber eyes');
    expect(observerPrompt).not.toContain('eyeglasses');
    expect(observerPrompt).not.toContain('chestnut hair');
    expect(observerPrompt).not.toContain('hair ribbon');
    expect(observerPrompt).not.toContain('loafers');
    // Faceless observer portrait refImage is also omitted so multimodal models don't draw their face
    expect(assembled.refImages).toEqual([{ name: '沈执', imageUrl: '/user/images/shen.png' }]);
    // CG zoom inset automatically stripped multiple views from NAI official UC
    expect(assembled.negativePrompt).not.toMatch(/\bmultiple views\b/i);
  });

  it('prevents all 8 prompt pollutions: red-ears gating, sample isomorphism, per-char nl, old-outfit stacking, faceless user leak, default nsfw negative, gaze portrait default, and subset outfit truncation', () => {
    // 1. Zero pink-elephant priming (aligned 100% with upstream baibai-git/ST-BaiBai-Image):
    //    NO 'red ears', 'demon', 'horns', '恶魔', '头角', '角冠', '兽耳', or '脸红' anywhere in LLM director / roster prompts!
    expect(GAZE_CAMERA_FLAVORS.every((f) => !f.guide.includes('泛红耳根') && !f.guide.includes('red ears'))).toBe(true);
    expect(COMIC_TECHNIQUES.every((t) => !t.desc.includes('泛红耳尖') && !t.desc.includes('red ears'))).toBe(true);
    const pinkElephantPromptRe = /\bred\s+ears\b|\bhorns?\b|\bdemons?\b|恶魔|头角|角冠|兽耳|脸红/i;
    for (const m of ['default', 'comic', 'gaze_duo', 'gaze_c', 'gaze_u'] as const) {
      expect(STYLE_MODE_INJECTORS[m]).not.toMatch(pinkElephantPromptRe);
      expect(directorThinkingSupplement(m)).not.toMatch(pinkElephantPromptRe);
      const built = buildDirectorPrompt({
        messageText: '夜雨敲窗，沈执坐在桌边翻书。',
        charName: '沈执',
        userName: '小满',
        backend: 'novelai',
        directorModeId: m,
      });
      expect(built.system).not.toMatch(pinkElephantPromptRe);
      expect(built.user).not.toMatch(pinkElephantPromptRe);
    }
    for (const m of ['gaze_duo', 'gaze_c', 'gaze_u'] as const) {
      const note = buildGazeDirectorNote({ variant: m, charName: '沈执', userName: '小满' });
      expect(note).not.toMatch(pinkElephantPromptRe);
    }
    const rosterExtract = buildRosterAutoExtractPrompt({ cardName: '沈执', cardDesc: '清冷男主' });
    expect(rosterExtract.system).not.toMatch(pinkElephantPromptRe);

    // 2. Mode-isomorphic JSON samples: zero nl keys when nlOn=false; calm solo + POV touch dual samples in gaze_c
    const gazeSampleTagOnly = JSON.stringify(
      buildDirectorSampleScene({ modeId: 'gaze_c', charName: '沈执', userName: '小满', nlOn: false, multiMode: true }),
    );
    expect(gazeSampleTagOnly).not.toContain('"nl"');
    expect(gazeSampleTagOnly).not.toContain('"nlSummary"');
    expect(gazeSampleTagOnly).not.toContain('red ears');
    expect(gazeSampleTagOnly).toContain('male focus, female pov, pov hands, female out of frame');

    const gazeSampleWithNl = buildDirectorSampleScene({
      modeId: 'gaze_c',
      charName: '沈执',
      userName: '小满',
      nlOn: true,
      multiMode: false,
    }) as { nlSummary?: string; presentCharacters?: Array<{ nl?: string }> };
    expect(gazeSampleWithNl.nlSummary).toBeTruthy();
    expect(gazeSampleWithNl.presentCharacters?.[0]?.nl).toBeTruthy();

    // 3. Per-character nl assembly + old default outfit suppression + head/ear/horn faceless filtering + un-rostered User non-pollution
    const demonChar = normalizeRosterEntry({
      name: '沈执',
      sex: '1boy',
      hair: 'short black hair',
      eyes: 'golden eyes',
      extra: 'scar on chest',
      outfit: 'tailored black suit, white dress shirt, leather shoes',
    })!;
    const hornedObserver = normalizeRosterEntry({
      name: '阿璃',
      sex: '1girl',
      hair: 'long silver hair',
      eyes: 'red eyes',
      extra: 'fox ears, demon horns, halo, black mask, silver bracelet',
      outfit: 'gothic dress, high heels',
    })!;

    const assembledRobe = validateAndAssemblePrompts({
      directorModeId: 'gaze_c',
      backend: 'novelai',
      naiModel: 'nai-diffusion-5-full',
      naiUseCharPrompts: true,
      naiNaturalLanguage: true,
      roster: [demonChar, hornedObserver],
      charName: '沈执',
      userName: '阿璃',
      plan: {
        cast: 'both',
        anchorText: '他敞着浴袍靠在床头。',
        captionZh: '灯下审视',
        charDynamicTags: 'open bathrobe, bare chest, sharp gaze, serious, looking at viewer',
        userDynamicTags: 'long silver hair, red eyes, blushing, gothic dress',
        interactionTags: 'upper body, from above, male focus, female pov, pov hands, female out of frame, depth of field',
        sceneTags: 'dim bedroom, warm lamp',
        nlSummary: 'A close high-angle first-person shot in warm bedside lamp shadow.',
        presentCharacters: [
          {
            name: '沈执',
            dynamicTags: 'open bathrobe, bare chest, sharp gaze, serious, looking at viewer',
            nl: 'Centered in the frame, he leans back in an open bathrobe with a calm sharp gaze.',
          },
          {
            name: '阿璃',
            dynamicTags: 'girl, faceless female, head out of frame, slender hand, reaching out',
            nl: 'A slender hand with a silver bracelet enters from the lower edge, head out of frame.',
          },
        ],
      },
    });

    // Old suit/shoes suppressed when character is wearing open bathrobe!
    expect(assembledRobe.characterPrompts[0].prompt).toContain('open bathrobe');
    expect(assembledRobe.characterPrompts[0].prompt).not.toContain('tailored black suit');
    expect(assembledRobe.characterPrompts[0].prompt).not.toContain('leather shoes');
    // Per-character nl preserved and formatted into char_caption
    expect(
      toNaiCharCaptionPrompt(assembledRobe.characterPrompts[0].prompt, assembledRobe.characterPrompts[0].nl),
    ).toContain('. Centered in the frame, he leans back in an open bathrobe');
    // Horned faceless observer keeps silver bracelet, strips fox ears / horns / halo / mask / eyes / dress
    const obsP = assembledRobe.characterPrompts[1].prompt;
    expect(obsP).toContain('silver bracelet');
    expect(obsP).not.toMatch(/\b(?:fox ears|horns|halo|mask|red eyes|gothic dress|high heels)\b/i);

    // Un-rostered User faceless observer is NOT polluted by plan.userDynamicTags
    const unrosteredObs = validateAndAssemblePrompts({
      directorModeId: 'gaze_c',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
      roster: [demonChar],
      charName: '沈执',
      userName: '未锁主控',
      plan: {
        cast: 'both',
        anchorText: '指尖挑起他的下巴。',
        captionZh: '挑起下巴',
        charDynamicTags: 'shirtless, narrowed eyes, looking at viewer',
        userDynamicTags: 'long brown hair, brown eyes, blush, white dress',
        interactionTags: 'close-up, male focus, female pov, pov hands, female out of frame',
        sceneTags: 'night, indoor',
        presentCharacters: [
          { name: '沈执', dynamicTags: 'shirtless, narrowed eyes, looking at viewer' },
          { name: '未锁主控', dynamicTags: 'girl, faceless female, head out of frame, fair skin, slender hands' },
        ],
      },
    });
    expect(unrosteredObs.characterPrompts[1].prompt).toContain('faceless female');
    expect(unrosteredObs.characterPrompts[1].prompt).not.toMatch(/\b(?:brown eyes|long brown hair|blush|white dress)\b/i);

    // 4. Default builtin style has no hardcoded nsfw negative or global expressive eyes; explicit NSFW strips negative nsfw
    expect(BUILTIN_STYLE_PRESETS[0].negativeTags).not.toMatch(/\bnsfw\b/i);
    expect(BUILTIN_STYLE_PRESETS[0].suffixTags).not.toMatch(/\bexpressive eyes\b/i);
    expect(
      stripConflictingNegativeTags('nsfw, rating:general, lowres, bad hands', {
        positiveCorpus: '1boy, 1girl, nude, nipples, sex',
      }),
    ).toBe('lowres, bad hands');

    // 5. Gaze mode defaults unspecified cast="both" orientation to portrait instead of horizontal two-shot landscape
    const parsedGaze = parseDirectorPlans(
      JSON.stringify({
        cast: 'both',
        anchorText: '指尖扣住他的手腕',
        captionZh: '扣腕',
        presentCharacters: [
          { name: '沈执', dynamicTags: 'black shirt, sharp gaze, looking at viewer' },
          { name: '未锁主控', dynamicTags: 'girl, faceless female, head out of frame, pov hands' },
        ],
        interactionTags: 'upper body, male focus, female pov, pov hands',
        sceneTags: 'indoors',
      }),
      '指尖扣住他的手腕。',
      { defaultModeId: 'gaze_c' },
    )[0];
    expect(parsedGaze.orientation).toBe('portrait');
    expect(
      resolveGenerationSize(
        {
          orientationMode: 'auto',
          portraitWidth: 832,
          portraitHeight: 1216,
          landscapeWidth: 1216,
          landscapeHeight: 832,
          width: 832,
          height: 1216,
        },
        { cast: 'both', directorModeId: 'gaze_c' },
      ).orientation,
    ).toBe('portrait');

    // 6. Upper-body close-up subset crop or temporary towel does NOT amputate character's lower-body outfit in timeline
    const snaps = extractDirectorFloorSnapshots(
      {},
      [
        {
          captionZh: '半身特写',
          presentCharacters: [{ name: '沈执', dynamicTags: 'tailored black suit, white dress shirt, serious' }],
        },
        {
          captionZh: '擦发',
          presentCharacters: [{ name: '沈执', dynamicTags: 'towel, wet hair' }],
        },
      ],
      [demonChar],
      8,
    );
    expect(snaps).toHaveLength(0);

    // 7. Demon-horn guard: human cast sanitizes fake 'horny' / 'devilish grin' & injects negative 'horns, demon horns', while real horned fantasy chars keep horns
    const humanRes = validateAndAssemblePrompts({
      backend: 'novelai',
      naiModel: 'nai-diffusion-5-full',
      naiUseCharPrompts: true,
      naiNaturalLanguage: true,
      roster: [demonChar], // demonChar has only 'scar on chest', zero horns!
      charName: '沈执',
      userName: '未锁主控',
      plan: {
        cast: 'char',
        anchorText: '他露出小恶魔般的坏笑。',
        captionZh: '坏笑',
        charDynamicTags: 'black shirt, horny, devilish grin, demon horns, looking at viewer',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'night',
        nlSummary: 'He leans close like a demon with a devilish grin.',
        presentCharacters: [
          {
            name: '沈执',
            dynamicTags: 'black shirt, horny, devilish grin, demon horns, looking at viewer',
            nl: 'He looks horny with an impish smile.',
          },
        ],
      },
    });
    expect(humanRes.characterPrompts[0].prompt).toContain('aroused');
    expect(humanRes.characterPrompts[0].prompt).toContain('smirk');
    expect(humanRes.characterPrompts[0].prompt).not.toMatch(/\b(?:horny|devilish|demon|horns)\b/i);
    expect(humanRes.characterPrompts[0].nl).toContain('aroused');
    expect(humanRes.characterPrompts[0].nl).not.toMatch(/\b(?:horny|impish)\b/i);
    expect(humanRes.basePrompt).not.toMatch(/\blike a demon\b/i);
    // Aligned with upstream BaiBai-Image: T5 negativePrompt & char_captions negative remain pure official UC (zero injected 'horns, demon horns')
    expect(humanRes.negativePrompt).not.toContain('horns');
    expect(humanRes.characterPrompts[0].negativePrompt).toBe('');

    const realHornedChar = normalizeRosterEntry({
      name: '魅魔莉莉丝',
      sex: '1girl',
      hair: 'long pink hair',
      eyes: 'purple eyes',
      extra: 'curved demon horns, heart tail',
      outfit: 'black dress',
    })!;
    const fantasyRes = validateAndAssemblePrompts({
      backend: 'novelai',
      naiModel: 'nai-diffusion-5-full',
      naiUseCharPrompts: true,
      roster: [realHornedChar],
      charName: '魅魔莉莉丝',
      userName: '主控',
      plan: {
        cast: 'char',
        anchorText: '她歪了歪头顶的魔角。',
        captionZh: '歪头',
        charDynamicTags: 'black dress, seductive smile, looking at viewer',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'castle',
      },
    });
    expect(fantasyRes.characterPrompts[0].prompt).toContain('curved demon horns');
    expect(fantasyRes.negativePrompt).not.toContain('demon horns');

    // 7b. False-positive immunity: Chinese/English metaphors, clothing ('牛角扣大衣', '羊角辫', 'dragon robe', 'horn-rimmed glasses') and titles ('demon slayer', 'devil hunter') NEVER disable anti-horn protection!
    expect(
      hasInnateHornedTrait('性格像小恶魔一样，穿牛角扣大衣，扎着羊角辫，演独角戏，面对恶魔般的男人'),
    ).toBe(false);
    expect(
      hasInnateHornedTrait('horn-rimmed glasses, black dragon robe, dragon embroidery, dragon tattoo, demon slayer, devil hunter'),
    ).toBe(false);
    expect(hasInnateHornedTrait('curved black horns')).toBe(true);
    expect(hasInnateHornedTrait('头生龙角')).toBe(true);

    const emperorHuman = normalizeRosterEntry({
      name: '暴君萧凛',
      sex: '1boy',
      fandom: 'tanjiro (demon slayer)',
      hair: 'long black hair, hair intakes',
      eyes: 'red eyes, slit pupils',
      extra: 'horn-rimmed glasses, fangs',
      outfit: 'black dragon robe, dragon embroidery',
      nlLock: 'A ruthless emperor cold like a demon with a dragon tattoo on his back and horn-rimmed glasses.',
    })!;
    expect(hasInnateHornedRosterEntry(emperorHuman)).toBe(false);

    const duoWithMetaphorPersona = validateAndAssemblePrompts({
      backend: 'novelai',
      naiModel: 'nai-diffusion-5-full',
      naiUseCharPrompts: true,
      naiNaturalLanguage: true,
      roster: [emperorHuman],
      charName: '暴君萧凛',
      userName: '小满',
      userPersonaDesc: '古灵精怪的小恶魔少女，喜欢穿牛角扣大衣，扎着羊角辫。',
      userSexHint: '古灵精怪的小恶魔少女，喜欢穿牛角扣大衣，扎着羊角辫。',
      storyText: '他像恶魔般俯下身，灼热的呼吸拂过你的耳廓，你脸颊微红。',
      plan: {
        cast: 'both',
        anchorText: '他像恶魔般俯下身，灼热的呼吸拂过你的耳廓，你脸颊微红。',
        captionZh: '俯身低语',
        charDynamicTags: 'black dragon robe, horn-rimmed glasses, black horns, hair horns, red ears, ear blush, smirk, looking down',
        userDynamicTags: 'girl, blush, red ears, looking up',
        interactionTags: 'upper body, demonic aura, demon',
        sceneTags: 'palace, candlelight',
        nlSummary: 'He leans down like a demon in candlelight.',
        presentCharacters: [
          {
            name: '暴君萧凛',
            form: 'kemonomimi',
            dynamicTags: 'black dragon robe, horn-rimmed glasses, black horns, hair horns, red ears, ear blush, smirk, looking down',
            nl: 'He leans down with red ears and parted lips.',
          },
          {
            name: '小满',
            dynamicTags: 'girl, blush, red ears, looking up',
            nl: 'She looks up with flushed cheeks and red ears.',
          },
        ],
      },
    });
    // Positive horn/red-ear silent post-filter stays 100% active despite '小恶魔', '牛角扣', '羊角辫', 'dragon robe', 'horn-rimmed glasses', 'demon slayer', while T5 negativePrompt stays pure official UC!
    expect(duoWithMetaphorPersona.negativePrompt).not.toContain('horns');
    expect(duoWithMetaphorPersona.characterPrompts[0].negativePrompt).toBe('');
    expect(duoWithMetaphorPersona.characterPrompts[0].prompt).toContain('horn-rimmed glasses');
    expect(duoWithMetaphorPersona.characterPrompts[0].prompt).toContain('black dragon robe');
    expect(duoWithMetaphorPersona.characterPrompts[0].prompt).not.toMatch(/\b(?:black horns|hair horns|red ears|ear blush)\b/i);
    expect(duoWithMetaphorPersona.characterPrompts[0].nl).toBe('He leans down with parted lips.');
    // User keeps legitimate cheek 'blush' from '脸颊微红', while ungrounded 'red ears' is stripped!
    expect(duoWithMetaphorPersona.characterPrompts[1].prompt).toContain('blush');
    expect(duoWithMetaphorPersona.characterPrompts[1].prompt).not.toMatch(/\bred ears\b/i);
    expect(duoWithMetaphorPersona.characterPrompts[1].nl).toBe('She looks up with flushed cheeks.');
    expect(duoWithMetaphorPersona.basePrompt).not.toMatch(/\b(?:demonic|demon)\b/i);

    // 7c. Mixed horned + human scene: horned character keeps horns (global negative omits horns), while human partner gets regional anti-horn negative!
    const mixedSceneRes = validateAndAssemblePrompts({
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
      roster: [realHornedChar],
      charName: '魅魔莉莉丝',
      userName: '普通人类主控',
      plan: {
        cast: 'both',
        anchorText: '莉莉丝凑近了你。',
        captionZh: '靠近',
        charDynamicTags: 'black dress, smile, looking at viewer',
        userDynamicTags: 'boy, white shirt, demon horns, surprised, looking at another',
        interactionTags: 'upper body',
        sceneTags: 'indoors',
        presentCharacters: [
          { name: '魅魔莉莉丝', dynamicTags: 'black dress, smile, looking at viewer' },
          { name: '普通人类主控', dynamicTags: 'boy, white shirt, demon horns, surprised, looking at another' },
        ],
      },
    });
    expect(mixedSceneRes.characterPrompts[0].prompt).toContain('curved demon horns');
    expect(mixedSceneRes.negativePrompt).not.toContain('demon horns');
    expect(mixedSceneRes.characterPrompts[0].negativePrompt).toBe('');
    expect(mixedSceneRes.characterPrompts[1].prompt).not.toContain('horns');
    expect(mixedSceneRes.characterPrompts[1].negativePrompt).toBe('');

    // 7d. Genuine red-ears story evidence ('耳根泛起薄红' / '耳尖发烫') preserves 'red ears', and auto-extracted newCharacters sanitizes metaphor horns!
    expect(hasStoryRedEarsEvidence('灼热的呼吸拂过耳廓，她脸颊微红。')).toBe(false);
    expect(hasStoryRedEarsEvidence('被盯得久了，他冷白的耳根竟悄悄泛起一层薄红。')).toBe(true);
    expect(hasStoryRedEarsEvidence('他耳尖滚烫，别开了视线。')).toBe(true);

    const groundedRedEarsPlan = sanitizeDirectorPlanForStoryContext(
      {
        cast: 'char',
        anchorText: '他冷白的耳根竟悄悄泛起一层薄红。',
        captionZh: '耳根泛红',
        charDynamicTags: 'white shirt, serious, red ears, looking away',
        userDynamicTags: '',
        interactionTags: 'close-up',
        sceneTags: 'window light',
      },
      { storyText: '被盯得久了，他冷白的耳根竟悄悄泛起一层薄红。' },
    );
    expect(groundedRedEarsPlan.charDynamicTags).toContain('red ears');

    const pollutedNewChar = normalizeRosterEntry({
      name: '陆沉',
      sex: '1boy',
      hair: 'short black hair',
      eyes: 'dark eyes',
      extra: 'mole under eye, demon horns, devilish grin',
      nlLock: 'A handsome man who smiles like a demon, with black horns.',
    })!;
    const cleanedNewChar = sanitizeAutoExtractedRosterEntryForStory(
      pollutedNewChar,
      '陆沉穿一件黑色牛角扣大衣，像小恶魔一样低笑了一声。',
    );
    expect(cleanedNewChar.fields.extra).toContain('mole under eye');
    expect(cleanedNewChar.fields.extra).not.toMatch(/\bhorns?\b/i);
    expect(cleanedNewChar.nlLock).not.toMatch(/\bhorns?\b|\blike a demon\b/i);

    // 8. Multi-view photobooth / sticker-sheet bonus cards strip conflicting 'multiple views' negative tag without injecting 'comic'
    expect(
      stripConflictingNegativeTags(heavyNeg, {
        directorModeId: 'default',
        positiveCorpus: '1girl, photobooth, 4-shot contact strip, multiple views',
      }),
    ).not.toMatch(/\bmultiple views\b/i);
  });

  it('keeps all 5 builtin specs, CoTs, dynamic notes, and JSON samples era-neutral while preserving StarPort CoT features', () => {
    const dp = directorPresetsDefaults();
    const modernPolluters = /\b(?:wristwatch|city lights|turtleneck sweater|desk lamp|bedside lamp|loosened tie|unzipped pants|pocket watch|school blazer|manicured nails)\b|腕表|美甲|手套\/绷带/;

    expect(DEFAULT_NAI_THINKING_COT).toContain('【第一层｜五步全局事实台账（A～E）】');
    expect(DEFAULT_NAI_THINKING_COT).toContain('时代视觉体系与情绪温度');
    expect(DEFAULT_NAI_THINKING_COT).toContain('【第三层｜落笔前红线快检】');
    expect(DEFAULT_NAI_THINKING_COT).not.toMatch(modernPolluters);

    for (const mode of BUILTIN_DIRECTOR_MODE_IDS) {
      const fullSpec = resolveDirectorModeSpec(dp, mode);
      const fullThinking = resolveDirectorThinkingForMode(dp, DEFAULT_NAI_THINKING_COT, mode);
      const sampleJson = JSON.stringify(
        buildDirectorSampleScene({ modeId: mode, charName: '谢怜', userName: '主控', nlOn: true, multiMode: true }),
      );
      expect(fullSpec).toContain('时代与视觉体系自洽');
      expect(fullSpec).not.toMatch(modernPolluters);
      expect(fullThinking).not.toMatch(modernPolluters);
      expect(sampleJson).not.toMatch(modernPolluters);
    }

    for (const gaze of ['gaze_duo', 'gaze_c', 'gaze_u'] as const) {
      const note = buildGazeDirectorNote({ variant: gaze, charName: '谢怜', userName: '主控' });
      expect(note).not.toMatch(modernPolluters);
    }
  });

  it('retains previous floor illustrations in chat gallery across swipe, in-place regenerate, chat.pop regenerate, and redraw versions until explicitly deleted', () => {
    const makeIllust = (id: string, url: string, captionZh: string, versions?: MessageIllustration['versions']): MessageIllustration => ({
      id,
      createdAt: '2026-12-10T00:00:00.000Z',
      imageUrl: url,
      backend: 'novelai',
      model: 'nai-diffusion-5-full',
      seed: 42,
      width: 832,
      height: 1216,
      plan: {
        cast: 'char',
        orientation: 'portrait',
        anchorText: '旧楼檐角风铃轻响，白衣青年回眸。',
        captionZh,
        charDynamicTags: 'white robe, looking back',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'ancient courtyard, moonlight',
      },
      assembled: {
        basePrompt: '1boy, solo, upper body, ancient courtyard, moonlight',
        fullPrompt: '1boy, solo, white robe, looking back, upper body, ancient courtyard, moonlight',
        negativePrompt: 'lowres',
        characterPrompts: [],
        warnings: [],
      },
      ...(versions ? { versions, activeVersionIndex: versions.length - 1 } : {}),
    });

    const v0 = makeIllust('ill_1', '/user/images/谢怜/old_v0.png', '旧版初稿');
    const v1 = makeIllust('ill_1', '/user/images/谢怜/old_v1.png', '重绘新版', [
      {
        createdAt: v0.createdAt,
        imageUrl: v0.imageUrl,
        backend: v0.backend,
        model: v0.model,
        seed: 11,
        width: 832,
        height: 1216,
        plan: v0.plan,
        assembled: v0.assembled,
      },
      {
        createdAt: '2026-12-10T00:01:00.000Z',
        imageUrl: '/user/images/谢怜/old_v1.png',
        backend: v0.backend,
        model: v0.model,
        seed: 22,
        width: 832,
        height: 1216,
        plan: v0.plan,
        assembled: v0.assembled,
      },
    ]);

    const msg: Record<string, unknown> = {
      mes: '旧楼檐角风铃轻响，白衣青年回眸。',
      swipe_id: 0,
      swipe_info: [{ extra: {} }],
      extra: {},
    };
    applySwipeIllustrationsToMessage(msg, [v1]);
    let archive = upsertChatGalleryArchive([], 3, [v1]);
    expect(archive.map((x) => x.item.imageUrl)).toEqual([
      '/user/images/谢怜/old_v1.png',
      '/user/images/谢怜/old_v0.png',
    ]);

    // 1) 右滑新 Roll (swipe_id = 1)：新正文内嵌为空（防残影），但画廊依然能读到第 0 版与重绘旧稿！
    msg.swipe_id = 1;
    msg.mes = '竹林夜雨渐歇，篝火微明。';
    (msg.swipe_info as Array<Record<string, unknown>>)[1] = { extra: {} };
    syncMessageIllustOnSwipeOrRegen(msg, { previousSwipeId: 0, pendingGeneration: true });
    expect(resolveSwipeIllustrations(msg)).toEqual([]);
    expect(collectAllMessageIllustrations(msg).map((x) => x.item.imageUrl)).toEqual([
      '/user/images/谢怜/old_v1.png',
      '/user/images/谢怜/old_v0.png',
    ]);

    // 2) 原地「重新生成」(isRegenerate = true)：新正文内嵌为空，但消息历史槽位仍保留之前两张图！
    msg.swipe_id = 0;
    syncMessageIllustOnSwipeOrRegen(msg, { isRegenerate: true, pendingGeneration: true });
    msg.mes = '完全重写后的新楼层正文，与旧锚点毫无关系。';
    expect(resolveSwipeIllustrations(msg)).toEqual([]);
    expect(collectAllMessageIllustrations(msg).map((x) => x.item.imageUrl)).toEqual([
      '/user/images/谢怜/old_v1.png',
      '/user/images/谢怜/old_v0.png',
    ]);

    // 3) 酒馆标准 Regenerate 直接 pop 掉旧消息并替换为全新消息对象 + 生成了新楼新图：新旧 3 张图在当前对话画廊全部保留！
    const brandNewFloorMsg: Record<string, unknown> = {
      mes: '新生成的第 3 楼正文：长街花灯初上。',
      swipe_id: 0,
      swipe_info: [{ extra: {} }],
      extra: {},
    };
    const newImg = makeIllust('ill_new', '/user/images/谢怜/new_lantern.png', '长街花灯');
    applySwipeIllustrationsToMessage(brandNewFloorMsg, [newImg]);
    archive = upsertChatGalleryArchive(archive, 3, [newImg]);

    const mergedGallery = mergeChatGalleryIllustrations([null, null, null, brandNewFloorMsg], archive);
    expect(mergedGallery.map((g) => ({ floor: g.floor, url: g.item.imageUrl, isHistory: g.isHistory }))).toEqual([
      { floor: 3, url: '/user/images/谢怜/old_v1.png', isHistory: true },
      { floor: 3, url: '/user/images/谢怜/old_v0.png', isHistory: true },
      { floor: 3, url: '/user/images/谢怜/new_lantern.png', isHistory: false },
    ]);

    // 4) 玩家在画廊主动删除旧图 old_v1.png（以及 404 清理 old_v0.png）：从消息与归档账本同步彻底移除
    removeIllustrationFromMessageEverywhere(msg, { imageUrl: '/user/images/谢怜/old_v1.png' });
    const archAfterDel = removeIllustrationFromChatGalleryArchive(archive, { imageUrl: '/user/images/谢怜/old_v1.png' });
    const archAfter404 = pruneDeletedImageKeysFromChatArchive(
      archAfterDel.next,
      new Set(['user/images/谢怜/old_v0.png']),
    );
    const finalGallery = mergeChatGalleryIllustrations([null, null, null, brandNewFloorMsg], archAfter404.next);
    expect(finalGallery.map((g) => g.item.imageUrl)).toEqual(['/user/images/谢怜/new_lantern.png']);
  });
});

it('普通分镜忽略模型擅自指定的凝视模式和默认竖图', () => {
  const [plan] = parseDirectorPlans(JSON.stringify({ cast: 'both', sceneTags: 'indoors', directorModeId: 'gaze_c' }), '', { defaultModeId: 'default' });
  expect(plan.directorModeId).toBe('default');
  expect(plan.orientation).toBe('landscape');
});
