import { canUseLukerImageKey } from '../studio/naiConnection';
import { ctx, type IllustConfig, type VibeItem } from '../../st/st';
import { NativeNaiUnavailable, naiOfficial, lukerCachedVibeOnly } from '../../core/naiTransport';
import { appliedVibeStrengths, clampInfoExtracted, isNaiV3Model, naiSupportsVibes, stripDataUrlPrefix, vibeModelKey, type NaiVibeData } from '../../core/vibe';
import { uint8ToBase64 } from '../../core/illust';
import { crc32Bytes, isPngBytes } from '../../core/xingzhuan/pngCardCodec';
import { sharedEntry } from '../studio/sharedApi';

export function lukerVibeMode(cfg:IllustConfig, cachedVibe=false) {
  return canUseLukerImageKey(cfg,cachedVibe)
    && naiSupportsVibes(cfg.naiModel)
    && (cfg.naiApiRef ? !!sharedEntry(cfg.naiApiRef,'nai')?.secretId : naiOfficial(cfg) || !!cfg.naiApiKey.trim());
}

// Luker keys its encoding cache by image bytes and model only. Give each
// extraction setting a distinct PNG comment, without changing any pixels.
async function keyedImage(raw:string, info:number) {
  let bytes = Uint8Array.from(atob(stripDataUrlPrefix(raw)), c=>c.charCodeAt(0));
  if (!isPngBytes(bytes)) {
    const image = await createImageBitmap(new Blob([bytes]));
    try {
      const canvas = document.createElement('canvas');
      canvas.width=image.width; canvas.height=image.height;
      canvas.getContext('2d')!.drawImage(image,0,0);
      bytes = Uint8Array.from(atob(canvas.toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0));
    } finally { image.close(); }
  }
  const payload = new TextEncoder().encode('tEXtStarportVibe\0'+info.toFixed(2));
  const size = payload.length+8;
  const out = new Uint8Array(bytes.length+size);
  const view = new DataView(out.buffer);
  // Insert after IHDR.
  out.set(bytes.subarray(0,33));
  view.setUint32(33,payload.length-4);
  out.set(payload,37);
  view.setUint32(37+payload.length,crc32Bytes([payload]));
  out.set(bytes.subarray(33),33+size);
  return uint8ToBase64(out);
}

export function canImportCachedVibes(cfg:IllustConfig, vibes:VibeItem[], data:ReadonlyMap<string,NaiVibeData>) {
  if (!lukerCachedVibeOnly() || !lukerVibeMode(cfg,true) || !/^nai-diffusion-4-5-(full|curated)$/.test(cfg.naiModel)
      || vibes.length<1 || vibes.length>4) return false;
  const key=vibeModelKey(cfg.naiModel);
  return vibes.every(v=>{
    const d=data.get(v.id);
    if (!d || clampInfoExtracted(v.infoExtracted,1)!==1) return false;
    const enc=d.encodingsByInfo?.[key+'@1.00'] ?? d.encodings[key];
    return !!enc?.encoding && (!d.image || enc.extractionUnknown || Math.abs(enc.infoExtracted-1)<0.005);
  });
}

export type VibeBundle = { vibes:VibeItem[]; dataById:ReadonlyMap<string,NaiVibeData>; native?:boolean; cachedOnly?:boolean };
export async function lukerStyles(bundle:VibeBundle, model:string, normalize:boolean, signal?:AbortSignal) {
  if (!naiSupportsVibes(model) || bundle.vibes.length>16) throw Error('当前模型不支持 Vibe 或参考图超过 16 张。');
  const applied = appliedVibeStrengths(bundle.vibes,normalize);
  const references = [];
  const key = vibeModelKey(model);
  for (const v of bundle.vibes) {
    signal?.throwIfAborted();
    const d = bundle.dataById.get(v.id);
    if (!d) throw Error('无法读取 Vibe，请重新导入参考图。');
    const informationExtracted = clampInfoExtracted(v.infoExtracted,1);
    const base = d.encodings[key];
    const enc = d.encodingsByInfo?.[key+'@'+informationExtracted.toFixed(2)] ??
      (base && (!d.image || base.extractionUnknown || Math.abs(base.infoExtracted-informationExtracted)<0.005) ? base : undefined);
    let source: {imagePath:string}|{image:string};
    if (!isNaiV3Model(model) && enc?.encoding) {
      // Omitting previews makes Luker generate a deterministic preview keyed
      // by the encoding itself, so different encodings never overwrite one another.
      const response = await fetch('/api/novelai/import-vibe',{
        method:'POST', headers:ctx().getRequestHeaders(), signal, redirect:'error',
        body:JSON.stringify({fileName:'starport.naiv4vibe',content:{model,encoding:enc.encoding}}),
      });
      if (response.status===404) throw new NativeNaiUnavailable('当前酒馆没有 Vibe 导入接口。');
      if (!response.ok) throw Error('Luker 导入已有 Vibe 编码失败，请检查酒馆版本。');
      const result = await response.json();
      if (!/^\/user\/images\/_style_references\/[\w-]+\.png$/.test(result.imagePath) || !result.models?.includes(model))
        throw Error('Luker 未确认 Vibe 编码，请检查模型。');
      source = {imagePath:result.imagePath};
    } else {
      if (bundle.cachedOnly) throw Error('当前 Luker 需要已编码的 Vibe，请更新开发版。');
      if (!d.image) throw Error('所选 Vibe 缺少当前模型编码和原图，请切换模型或补充原图。');
      source = {image:isNaiV3Model(model) ? stripDataUrlPrefix(d.image) : await keyedImage(d.image,informationExtracted)};
    }
    references.push({role:'style',...source,informationExtracted,strength:applied[references.length].effectiveStrength});
  }
  return {references,applied};
}
