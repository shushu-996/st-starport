/// <reference types="vite/client" />
import source from './pocketRuntime.js?raw';
import { createBlankWorldEntry, projectDraftToCardJson, type XingZhuanDraft } from './cardModel';
import { cardScripts } from './cardScripts';
import { pocketMarker, pocketProtocol, readPocket, type PocketConfig } from './pocket';

type Obj = Record<string, unknown>;

function script(config: PocketConfig, messages?: string[]) {
  const data = JSON.stringify([config, messages]);
  return source + '\nmountPocket(...JSON.parse(' + JSON.stringify(data).replaceAll('<','\\u003c')
    .replaceAll('{','\\u007b').replaceAll('$','\\u0024').replaceAll('\x60','\\u0060') + '));';
}

export function pocketPreview(config: PocketConfig, messages: string[]) {
  return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'unsafe-inline\';script-src \'unsafe-inline\';base-uri \'none\'"><body><script>' +
    script(config, messages) + '</script></body>';
}

/** 只在作者导出时组装，常规写回不触碰酒馆内的脚本。 */
export function projectPocketCard(draft: XingZhuanDraft, options?: Parameters<typeof projectDraftToCardJson>[1]) {
  const config = readPocket(draft.pocket);
  if (!config) return projectDraftToCardJson(draft, options);
  const entries = draft.worldbook.entries.filter(e => !(e.raw?.extensions as Obj)?.[pocketMarker]);
  if (config.enabled) {
    const uid = entries.reduce((max,e) => Math.max(max,e.uid),-1)+1;
    entries.push({...createBlankWorldEntry(uid), comment:'星撰 · 随身交互', enabled:true,
      mode:'always', content:pocketProtocol(config), raw:{extensions:{[pocketMarker]:true}}});
  }
  const json = projectDraftToCardJson({...draft, worldbook:{...draft.worldbook, entries}}, options);
  const data = (json.data ?? json) as Obj;
  if (!config.enabled && !(data.extensions as Obj)?.[pocketMarker]) return json;
  const ext = (data.extensions ??= {}) as Obj;
  const scripts = cardScripts(ext);
  const index = scripts.findIndex(item => item[pocketMarker] === true);
  if (!config.enabled) {
    if (index >= 0) scripts.splice(index,1);
    delete ext[pocketMarker];
    return json;
  }
  ext[pocketMarker] = config;
  const content = script(config);
  if (index >= 0) scripts[index].content = content;
  else scripts.push({type:'script',name:'星撰 · 随身交互',id:crypto.randomUUID(),enabled:true,
    content, [pocketMarker]:true, info:'悬浮球与随身界面，操作仅填入输入框',button:{enabled:false,buttons:[]},data:{}});
  return json;
}
