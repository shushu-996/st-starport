import { describe, expect, it } from 'vitest';
import {
  extractStealthChunksFromRgba,
  inferNaiModelFromMeta,
  parseAiAppearanceRefineResponse,
  parseAiImageChunks,
  parseAiStyleRefineResponse,
  readPngMetadataChunks,
  splitCharacterAppearanceTags,
  splitNaiPromptRoles,
  stripPngMetadataChunks,
  tokenizeNaiTags,
  wipeStealthFromRgbaInPlace,
} from './naiMeta';

async function compressBytes(input: Uint8Array, format: 'deflate' | 'gzip'): Promise<Uint8Array> {
  const cs = new CompressionStream(format);
  const writer = cs.writable.getWriter();
  const p = writer.write(input as unknown as BufferSource).then(() => writer.close());
  const out = new Uint8Array(await new Response(cs.readable).arrayBuffer());
  await p;
  return out;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(8 + data.length + 4);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  return out;
}

function buildSyntheticPng(chunks: Uint8Array[], width = 1216, height = 832): Uint8Array {
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = new Uint8Array(13);
  const iv = new DataView(ihdrData.buffer);
  iv.setUint32(0, width, false);
  iv.setUint32(4, height, false);
  ihdrData[8] = 8;
  ihdrData[9] = 6;
  const ihdr = makePngChunk('IHDR', ihdrData);
  const iend = makePngChunk('IEND', new Uint8Array(0));
  const total = sig.length + ihdr.length + chunks.reduce((s, c) => s + c.length, 0) + iend.length;
  const res = new Uint8Array(total);
  let pos = 0;
  for (const part of [sig, ihdr, ...chunks, iend]) {
    res.set(part, pos);
    pos += part.length;
  }
  return res;
}

function makeTextChunk(key: string, val: string): Uint8Array {
  const kb = new TextEncoder().encode(key);
  const vb = new TextEncoder().encode(val);
  const data = new Uint8Array(kb.length + 1 + vb.length);
  data.set(kb, 0);
  data[kb.length] = 0;
  data.set(vb, kb.length + 1);
  return makePngChunk('tEXt', data);
}

async function makeCompressedItxtChunk(key: string, val: string): Promise<Uint8Array> {
  const kb = new TextEncoder().encode(key);
  const comp = await compressBytes(new TextEncoder().encode(val), 'deflate');
  // key\0 + flag(1) + method(0) + lang\0 + trans\0 + compressed
  const data = new Uint8Array(kb.length + 1 + 2 + 1 + 1 + comp.length);
  data.set(kb, 0);
  let p = kb.length + 1;
  data[p++] = 1; // compressed
  data[p++] = 0; // deflate
  data[p++] = 0; // empty lang
  data[p++] = 0; // empty translated key
  data.set(comp, p);
  return makePngChunk('iTXt', data);
}

async function embedAlphaStealth(width: number, height: number, metaObj: Record<string, string>, compress = true): Promise<Uint8ClampedArray> {
  const rgba = new Uint8ClampedArray(width * height * 4);
  rgba.fill(255);
  const sig = new TextEncoder().encode(compress ? 'stealth_pngcomp' : 'stealth_pnginfo');
  const rawJson = new TextEncoder().encode(JSON.stringify(metaObj));
  const payload = compress ? await compressBytes(rawJson, 'gzip') : rawJson;
  const lenBuf = new Uint8Array(4);
  new DataView(lenBuf.buffer).setUint32(0, payload.length * 8, false);

  const stream = new Uint8Array(sig.length + 4 + payload.length);
  stream.set(sig, 0);
  stream.set(lenBuf, sig.length);
  stream.set(payload, sig.length + 4);

  let bitIdx = 0;
  const totalBits = stream.length * 8;
  for (let x = 0; x < width && bitIdx < totalBits; x++) {
    for (let y = 0; y < height && bitIdx < totalBits; y++) {
      const byte = stream[bitIdx >> 3];
      const bit = (byte >> (7 - (bitIdx & 7))) & 1;
      const alphaPos = (y * width + x) * 4 + 3;
      rgba[alphaPos] = (rgba[alphaPos] & 0xfe) | bit;
      bitIdx++;
    }
  }
  return rgba;
}

describe('naiMeta 核心解析与拆分', () => {
  it('保持 NAI 权重块 1.2::a, b:: 内部逗号不被切碎', () => {
    const tokens = tokenizeNaiTags('0.8::nnmbpx::, 1.15::artist:ask_(askzy), painterly::, 2boys, car interior, cinematic lighting');
    expect(tokens).toEqual([
      '0.8::nnmbpx::',
      '1.15::artist:ask_(askzy), painterly::',
      '2boys',
      'car interior',
      'cinematic lighting',
    ]);
  });

  it('仅在没有原生分区时按 Character 编号拆分', () => {
    const prompt = '2characters, sunset | Character 1: black hair, source#hug | Character 2: white hair, target#hug';
    const read = (characterPrompts: unknown[]) => parseAiImageChunks({ Software:'NovelAI', Comment:JSON.stringify({prompt,characterPrompts}) }, 'png-chunk');
    expect(read([])?.charPartitions.map(c=>c.prompt)).toEqual(['black hair, source#hug','white hair, target#hug']);
    expect(read([{prompt:'red hair'}])?.charPartitions.map(c=>c.prompt)).toEqual(['red hair']);
  });

  it('完整解析 PNG tEXt / 压缩 iTXt 中的 NovelAI V4.5 双人角色分区与采样参数', async () => {
    const commentJson = JSON.stringify({
      steps: 28,
      sampler: 'k_euler_ancestral',
      scale: 5.5,
      seed: 1274521240,
      width: 1216,
      height: 832,
      cfg_rescale: 0.15,
      noise_schedule: 'karras',
      skip_cfg_above_sigma: 58,
      v4_prompt: {
        caption: {
          base_caption: '0.8::nnmbpx::, artist:yalmyu, location, very aesthetic, masterpiece, no text, 2boys, car interior, daytime, sunlight',
          char_captions: [
            {
              char_caption: '1boy, black hair, short hair, red horns, white shirt, seatbelt, blushing, driving, holding steering wheel',
              centers: [{ x: 0.32, y: 0.5 }],
            },
            {
              char_caption: '1boy, silver hair, purple eyes, two-tone hoodie, smiling, looking at another',
              centers: [{ x: 0.68, y: 0.5 }],
            },
          ],
        },
        use_coords: true,
        use_order: true,
      },
      v4_negative_prompt: {
        caption: {
          base_caption: 'lowres, artistic error, worst quality, bad hands',
          char_captions: [
            { char_caption: 'glasses', centers: [{ x: 0.32, y: 0.5 }] },
            { char_caption: '', centers: [{ x: 0.68, y: 0.5 }] },
          ],
        },
      },
    });

    const png = buildSyntheticPng([
      makeTextChunk('Software', 'NovelAI'),
      makeTextChunk('Source', 'NovelAI Diffusion V4.5 4BDE2A90'),
      await makeCompressedItxtChunk('Comment', commentJson),
    ]);

    const { chunks, width, height } = await readPngMetadataChunks(png);
    const parsed = parseAiImageChunks(chunks, 'png-chunk', { width, height });

    expect(parsed).not.toBeNull();
    expect(parsed!.generator).toBe('novelai');
    expect(parsed!.inferredNaiModel).toBe('nai-diffusion-4-5-full');
    expect(parsed!.seed).toBe(1274521240);
    expect(parsed!.width).toBe(1216);
    expect(parsed!.height).toBe(832);
    expect(parsed!.varietyBoost).toBe(true);
    expect(parsed!.useCoords).toBe(true);
    expect(parsed!.charPartitions).toHaveLength(2);

    // 角色 1 静态外貌 vs 服饰 vs 动态动作自动分离
    expect(parsed!.charPartitions[0].subjectTag).toBe('1boy');
    expect(parsed!.charPartitions[0].appearanceTags).toContain('black hair');
    expect(parsed!.charPartitions[0].appearanceTags).toContain('red horns');
    expect(parsed!.charPartitions[0].outfitTags).toContain('white shirt');
    expect(parsed!.charPartitions[0].dynamicTags).toContain('driving');

    // 角色 2
    expect(parsed!.charPartitions[1].appearanceTags).toContain('silver hair');
    expect(parsed!.charPartitions[1].appearanceTags).toContain('purple eyes');
    expect(parsed!.charPartitions[1].outfitTags).toContain('two-tone hoodie');

    // 画风拆分：画师串进入第 1 格 prefixTags，质量词与阳光进入第 2 格 suffixTags，车内进入 contentTags
    expect(parsed!.styleSuggestion.prefixTags).toBe('0.8::nnmbpx::, artist:yalmyu');
    expect(parsed!.styleSuggestion.suffixTags).toContain('very aesthetic');
    expect(parsed!.styleSuggestion.suffixTags).toContain('masterpiece');
    expect(parsed!.styleSuggestion.suffixTags).toContain('sunlight');
    expect(parsed!.styleSuggestion.contentTags).toContain('car interior');
  });

  it('从被剥离文件头的透明通道隐写 (stealth_pngcomp) 中完整救回 NovelAI V5 元数据', async () => {
    const metaPayload = {
      Software: 'NovelAI',
      Source: 'NovelAI Diffusion V5 Full',
      Comment: JSON.stringify({
        params_version: 4,
        steps: 28,
        scale: 5,
        sampler: 'k_euler_ancestral',
        seed: 99887766,
        noise_schedule: 'karras',
        v4_prompt: {
          caption: {
            base_caption: 'artist:ciloranko, very aesthetic, masterpiece, no text, 1girl, solo, night, moonlight',
            char_captions: [
              { char_caption: '1girl, long hair, blonde hair, blue eyes, white dress, looking at viewer', centers: [{ x: 0.5, y: 0.5 }] },
            ],
          },
        },
        v4_negative_prompt: {
          caption: { base_caption: 'lowres, bad hands', char_captions: [] },
        },
      }),
    };

    const rgba = await embedAlphaStealth(64, 64, metaPayload, true);
    const stealth = await extractStealthChunksFromRgba(rgba, 64, 64);
    expect(stealth).not.toBeNull();
    expect(stealth!.mode).toBe('stealth-alpha');

    const parsed = parseAiImageChunks(stealth!.chunks, stealth!.mode, { width: 832, height: 1216 });
    expect(parsed).not.toBeNull();
    expect(parsed!.carrier).toBe('stealth-alpha');
    expect(parsed!.inferredNaiModel).toBe('nai-diffusion-5-full');
    expect(parsed!.primaryAppearance.subjectTag).toBe('1girl');
    expect(parsed!.primaryAppearance.tags).toContain('blonde hair');
    expect(parsed!.primaryAppearance.outfitTags).toContain('white dress');
  });

  it('普通无隐写纯白像素能在极短时间内安全返回 null', async () => {
    const plain = new Uint8ClampedArray(32 * 32 * 4).fill(255);
    const res = await extractStealthChunksFromRgba(plain, 32, 32);
    expect(res).toBeNull();
  });

  it('兼容 SD WebUI parameters 文本块并正确拆分画风与人物外貌', () => {
    const raw = [
      'masterpiece, best quality, artist:ask_(askzy), 1girl, solo, silver hair, red eyes, black blazer, red necktie, classroom, cinematic lighting',
      'Negative prompt: lowres, bad anatomy, worst quality',
      'Steps: 26, Sampler: Euler a, Schedule type: Karras, CFG scale: 6.5, Seed: 424242, Size: 832x1216, Model: animagineXL40',
    ].join('\n');

    const parsed = parseAiImageChunks({ parameters: raw }, 'png-chunk');
    expect(parsed).not.toBeNull();
    expect(parsed!.generator).toBe('sdwebui');
    expect(parsed!.steps).toBe(26);
    expect(parsed!.cfgScale).toBe(6.5);
    expect(parsed!.width).toBe(832);
    expect(parsed!.height).toBe(1216);
    expect(parsed!.styleSuggestion.prefixTags).toBe('artist:ask_(askzy)');
    expect(parsed!.styleSuggestion.suffixTags).toContain('masterpiece');
    expect(parsed!.styleSuggestion.suffixTags).toContain('cinematic lighting');
    expect(parsed!.primaryAppearance.tags).toContain('silver hair');
    expect(parsed!.primaryAppearance.outfitTags).toContain('black blazer');
  });

  it('正确识别不同版本模型与剥离 AI 精筛返回中的 <think> 思考块', () => {
    expect(inferNaiModelFromMeta('NovelAI Diffusion V5 Curated', null)).toBe('nai-diffusion-5-curated');
    expect(inferNaiModelFromMeta('NovelAI Diffusion V4.5 Curated', null)).toBe('nai-diffusion-4-5-curated');
    expect(inferNaiModelFromMeta('NovelAI Diffusion Anime V3', null)).toBe('nai-diffusion-3');

    const styleRes = parseAiStyleRefineResponse('<think>分析画师词</think>```json\n{"suggestedName":"清透水彩","prefixTags":"0.8::nnmbpx::, artist:yalmyu","suffixTags":"cinematic lighting"}\n```');
    expect(styleRes.suggestedName).toBe('清透水彩');
    expect(styleRes.prefixTags).toBe('0.8::nnmbpx::, artist:yalmyu');

    const appRes = parseAiAppearanceRefineResponse('<thinking>提取静态特征</thinking>{"subjectTag":"1boy","tags":"silver hair, purple eyes","outfitTags":"hoodie"}');
    expect(appRes.subjectTag).toBe('1boy');
    expect(appRes.tags).toBe('silver hair, purple eyes');
    expect(appRes.outfitTags).toBe('hoodie');
  });

  it('splitCharacterAppearanceTags 与 splitNaiPromptRoles 处理无分区 V3 串不丢词', () => {
    const s = splitNaiPromptRoles({
      basePrompt: '0.7::dayama::, artist:sh_(shinh), best quality, very aesthetic, 1girl, pink hair, twintails, serafuku, smiling, volumetric lighting',
      negativePrompt: 'lowres',
      hasCharPartitions: false,
    });
    expect(s.prefixTags).toBe('0.7::dayama::, artist:sh_(shinh)');
    expect(s.suffixTags).toContain('best quality');
    expect(s.suffixTags).toContain('very aesthetic');
    expect(s.suffixTags).toContain('volumetric lighting');
    const c = splitCharacterAppearanceTags(s.contentTags);
    expect(c.tags).toContain('pink hair');
    expect(c.tags).toContain('twintails');
    expect(c.outfitTags).toContain('serafuku');
    expect(c.dynamicTags).toContain('smiling');
  });

  it('stripPngMetadataChunks 与 wipeStealthFromRgbaInPlace 可彻底抹除文件头块及 Alpha/RGB 隐写水印', async () => {
    // 1. PNG 文件头文本块剥离校验
    const pngWithMeta = buildSyntheticPng([
      makeTextChunk('Software', 'NovelAI'),
      makeTextChunk('Description', 'artist:secret_artist, 1girl'),
      await makeCompressedItxtChunk('Comment', JSON.stringify({ prompt: 'artist:secret_artist, 1girl', seed: 42 })),
    ]);
    const beforePng = await readPngMetadataChunks(pngWithMeta);
    expect(Object.keys(beforePng.chunks).length).toBe(3);

    const cleanedPng = stripPngMetadataChunks(pngWithMeta);
    const afterPng = await readPngMetadataChunks(cleanedPng);
    expect(afterPng.chunks).toEqual({});
    expect(afterPng.width).toBe(1216);
    expect(afterPng.height).toBe(832);

    // 2. Alpha 透明通道隐写抹除校验
    const alphaRgba = await embedAlphaStealth(64, 64, {
      Software: 'NovelAI',
      Description: 'artist:secret_alpha, silver hair',
      Comment: JSON.stringify({ prompt: 'artist:secret_alpha, silver hair', seed: 777 }),
    });
    expect(await extractStealthChunksFromRgba(alphaRgba, 64, 64)).not.toBeNull();
    const alphaRes = wipeStealthFromRgbaInPlace(alphaRgba, 64, 64);
    expect(alphaRes.wipedAlpha).toBe(true);
    expect(await extractStealthChunksFromRgba(alphaRgba, 64, 64)).toBeNull();
    for (let i = 3; i < alphaRgba.length; i += 4) {
      expect(alphaRgba[i]).toBe(255);
    }

    // 3. RGB 最低位隐写抹除校验
    const rgbRgba = new Uint8ClampedArray(64 * 64 * 4);
    rgbRgba.fill(200);
    for (let i = 3; i < rgbRgba.length; i += 4) rgbRgba[i] = 255;
    const sig = new TextEncoder().encode('stealth_rgbcomp');
    const compPayload = await compressBytes(
      new TextEncoder().encode(JSON.stringify({ Description: 'artist:secret_rgb' })),
      'gzip',
    );
    const lenBuf = new Uint8Array(4);
    new DataView(lenBuf.buffer).setUint32(0, compPayload.length * 8, false);
    const rgbStream = new Uint8Array(sig.length + 4 + compPayload.length);
    rgbStream.set(sig, 0);
    rgbStream.set(lenBuf, sig.length);
    rgbStream.set(compPayload, sig.length + 4);
    let bitIdx = 0;
    for (let x = 0; x < 64 && bitIdx < rgbStream.length * 8; x++) {
      for (let y = 0; y < 64 && bitIdx < rgbStream.length * 8; y++) {
        for (let ch = 0; ch < 3 && bitIdx < rgbStream.length * 8; ch++) {
          const byte = rgbStream[bitIdx >> 3];
          const bit = (byte >> (7 - (bitIdx & 7))) & 1;
          const pos = (y * 64 + x) * 4 + ch;
          rgbRgba[pos] = (rgbRgba[pos] & 0xfe) | bit;
          bitIdx++;
        }
      }
    }
    expect((await extractStealthChunksFromRgba(rgbRgba, 64, 64))?.mode).toBe('stealth-rgb');
    const rgbRes = wipeStealthFromRgbaInPlace(rgbRgba, 64, 64);
    expect(rgbRes.wipedRgb).toBe(true);
    expect(await extractStealthChunksFromRgba(rgbRgba, 64, 64)).toBeNull();
  });
});
