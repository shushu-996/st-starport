// 参考 https://github.com/puppyyoho/Puppy-ThinkLess 的分档与预设保护思路。
// 只处理本次提交给酒馆的参数。永远不改连接、预设、聊天原文或最大输出长度。
import { parseDocument, visit } from 'yaml';

export const thinkingModes = {
  off: '关闭', params: '仅调参数', low: '轻度调低', soft: '加强调低',
  direct: '直接创作', prompt: '只用提示词', preset: '只保护预设',
};
export interface ThinkingOptions {
  mode: keyof typeof thinkingModes;
  transport: 'standard' | 'google';
  protect: 'check' | 'normal' | 'strong';
  budget: number;
  words: number;
  tag: string;
  alias: string;
  usage: boolean;
}
export const thinkingDefaults: ThinkingOptions = {
  mode:'off', transport:'standard', protect:'normal', budget:0, words:0, tag:'', alias:'', usage:false,
};
type Fields = Record<string, any>;
export interface ThinkingPlan {
  mode: ThinkingOptions['mode'];
  protect: ThinkingOptions['protect'];
  parameter: string;
  tag: string;
  min: number;
  max: number;
  reminder: boolean;
  budget?: number;
  warning?: string;
}
export interface ThinkingResult extends ThinkingPlan {
  length: number;
  complete: boolean;
  headersMs?: number;
  firstTextMs?: number;
}

const tagName = /^[\p{L}][\p{L}\p{N}_.:-]*$/u;
const hidden = /^(?:think(?:ing)?|reasoning|analysis|cot|思考|思维链)$/i;
const numberPattern = /([零〇一二两三四五六七八九十百千万\d]+)(?:\s*(?:字)?\s*(?:到|至|[-~～—–])\s*([零〇一二两三四五六七八九十百千万\d]+))?\s*(?:个?汉字|字(?:符)?)/;

function countValue(text: string): number {
  const units: Record<string,number> = {十:10,百:100,千:1000,万:10000};
  let total = 0, section = 0, n = 0;
  for (const c of text) {
    if (c==='万') { total += (section + n || 1) * units[c]; section = n = 0; }
    else if (units[c]) { section += (n || 1) * units[c]; n = 0; }
    else n = n * 10 + (/\d/.test(c) ? Number(c) : '零一二三四五六七八九'.indexOf(c.replace('两','二').replace('〇','零')));
  }
  return total + section + n;
}

function presetTarget(text: string, cfg: ThinkingOptions) {
  const requested = cfg.tag.trim().replace(/^<([^<>]+)>$/, '$1');
  const manual = tagName.test(requested) && !hidden.test(requested) ? requested : '';
  let tag = manual, min = 0, max = 0;
  // 只认明确带篇幅的可见栏目，避免把任意 XML 包装层当正文。
  for (const line of text.split(/(?<=[。；;])|\n\s*\n/)) {
    const match = numberPattern.exec(line);
    if (!match) continue;
    const near = line.slice(0,match.index);
    const tags = [...near.matchAll(/<([\p{L}][\p{L}\p{N}_.:-]*)>/gu)];
    const name = tags.at(-1)?.[1] ?? '';
    if (hidden.test(name) || (manual && name && name !== manual)) continue;
    if (!name && !/正文|篇幅|字数|回复|故事|全文|length|story/i.test(near)) continue;
    tag = manual || name;
    min = countValue(match[1]);
    max = match[2] ? countValue(match[2]) : 0;
    if (!max && /(?:最多|不超过|至多|少于|上限)\s*$/.test(near)) { max = min; min = 0; }
    if (min && max && min > max) { min = max = 0; break; }
    if (tag) break;
  }
  const goal = cfg.words > 0 ? Math.max(min,Math.min(cfg.words,max || Infinity)) : min;
  return {tag, min:goal, max};
}

function extraFields(value: string | undefined, exclude = false): Fields | undefined {
  if (!value?.trim()) return {};
  const doc = parseDocument(value);
  if (doc.errors.length || doc.warnings.length) return;
  // 不展开用户自定义 YAML 中的别名或循环引用。
  let alias = false;
  visit(doc, {Alias:()=>{ alias = true; return visit.BREAK; }});
  if (alias) return;
  const raw = doc.toJS();
  if (exclude && typeof raw === 'string') return {[raw]:true};
  if (Array.isArray(raw)) {
    if (exclude) return Object.fromEntries(raw.map(k=>[k,true]));
    if (!raw.every(record)) return;
    return Object.fromEntries(raw.flatMap(o=>Object.entries(o)));
  }
  return record(raw) ? raw : undefined;
}
function record(v: unknown): v is Fields {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function customEffort(body: Fields, excluded: Fields, cfg: ThinkingOptions, effort: string, router: boolean) {
  const extra = body.extra_body ?? {}, google = extra.google ?? {};
  const key = router ? 'reasoning' : cfg.transport === 'google' ? 'extra_body' : 'reasoning_effort';
  if (Object.hasOwn(excluded,key)) return {applied:false, note:'已按排除项跳过'};
  if (!record(extra) || !record(google) || 'reasoning_effort' in body || 'thinking' in body ||
      'thinking_config' in body || 'thinkingConfig' in body || 'thinking_config' in google || 'thinkingConfig' in google ||
      ('reasoning' in body && !(router && record(body.reasoning) && Object.keys(body.reasoning).every(k=>k==='exclude')))) {
    return {applied:false, note:'保留已有思考配置'};
  }
  if (router) body.reasoning = {...body.reasoning,effort};
  else if (cfg.transport === 'google') {
    const config = {thinking_level:effort,...(cfg.mode==='params'?{}:{include_thoughts:false})};
    body.extra_body = {...extra,google:{...google,thinking_config:config}};
  } else body.reasoning_effort = effort;
  return {applied:true, note:(router ? 'OpenRouter' : cfg.transport === 'google' ? 'Google' : '通用')+' · '+effort};
}

export function tuneThinking(data: Fields, cfg: ThinkingOptions): ThinkingPlan | undefined {
  const source = data.chat_completion_source, model = String(data.model ?? '').trim().toLowerCase();
  if (cfg.mode==='off' || !model || !['openrouter','custom','openai','vertexai','makersuite'].includes(source) ||
      !['normal','swipe','regenerate','continue','group_chat'].includes(data.type || 'normal') ||
      data.json_schema || data.request_images || !Array.isArray(data.messages) || !data.messages.length) return;
  const family = /(?:^|[^a-z0-9])gemini[._ -]*(?:4[._ -]*)?(neon|carbon|helium|hydrogen)(?=$|[^a-z0-9])/.exec(model)?.[1];
  if (!family && model !== cfg.alias.trim().toLowerCase()) return;
  const plan: ThinkingPlan = {mode:cfg.mode,protect:cfg.mode==='params'?'check':cfg.protect,parameter:'沿用原档位',tag:'',min:0,max:0,reminder:false};
  const skip = (reason:string) => ({...plan,parameter:'未调整',warning:reason});
  if (data.puppy_openai || data.puppy_neon) return skip('已有其他思考插件接管');
  const effort = family==='helium' ? 'minimal' : 'low';
  const adjust = cfg.mode!=='prompt' && cfg.mode!=='preset';
  if (source==='custom') {
    const body = extraFields(data.custom_include_body), excluded = extraFields(data.custom_exclude_body,true);
    if (!body || !excluded) return skip('无法解析自定义请求体，已保留原请求');
    if (('model' in body && body.model !== data.model) || 'messages' in body) return skip('附加参数替换了模型或消息');
    const router = /^https:\/\/openrouter\.ai\/api\/v1\/*$/i.test(data.custom_url ?? '');
    const usage = cfg.mode!=='params' && cfg.usage && data.stream && !router &&
      !('stream_options' in excluded) && !('stream_options' in body && (!record(body.stream_options) || 'include_usage' in body.stream_options));
    const result = adjust ? customEffort(body,excluded,cfg,effort,router) : undefined;
    if (result) plan.parameter = result.note;
    if (usage) body.stream_options = {...body.stream_options, include_usage:true};
    if (result?.applied || usage) data.custom_include_body = JSON.stringify(body);
    if (result?.applied) {
      if (router || cfg.transport==='google') delete data.reasoning_effort;
      else data.reasoning_effort = effort;
    }
  } else if (adjust) {
    const nativeGoogle = source==='vertexai' || source==='makersuite';
    data.reasoning_effort = nativeGoogle && effort==='minimal' ? 'min' : effort;
    if (source!=='openrouter') data.stn_gemini_effort = effort;
    plan.parameter = source+' · '+effort;
  }
  const preset = data.messages.filter((m:Fields)=>m.role==='system'||m.role==='developer')
    .map((m:Fields)=>Array.isArray(m.content) ? m.content.map((p:Fields)=>p.text).join('\n') : m.content).join('\n');
  Object.assign(plan,presetTarget(preset,cfg));
  if (cfg.tag.trim() && plan.tag !== cfg.tag.trim().replace(/^<([^<>]+)>$/, '$1')) plan.warning = '标签无效，已按预设识别';
  if (/反复自检|逐轮复盘|多个方案|逐步推理|多轮自检|step by step|multiple plans/i.test(preset))
    plan.warning = '预设含多步规划或自检要求，可能增加等待时间';
  const hints: string[] = [];
  if (cfg.mode==='soft' || cfg.mode==='prompt') {
    plan.budget = cfg.budget;
    hints.push(cfg.budget ? '尽量将内部规划控制在 '+cfg.budget+' Token 内，把篇幅留给可见回复。' : '精简内部规划，避免重复推演，优先完成可见回复。');
  }
  if (cfg.mode==='direct') hints.push('从预设要求的第一个可见栏目直接开始创作，省略额外的开场说明。');
  if (cfg.mode!=='params' && cfg.protect!=='check') {
    const range = plan.min && plan.min===plan.max ? plan.min+' 字' : plan.min && plan.max ? plan.min+' 至 '+plan.max+' 字' : plan.min ? '至少 '+plan.min+' 字' : plan.max ? '不超过 '+plan.max+' 字' : '';
    hints.push('保留预设指定的可见栏目、顺序与格式。'+(range ? (plan.tag ? '<'+plan.tag+'>' : '正文')+range+'。' : ''));
    if (cfg.protect==='strong') hints.push('逐段充分展开，不要合并、省略栏目或用提纲代替正文。');
  }
  if (hints.length) {
    plan.reminder = true;
    data.messages = [{role:'system',content:hints.join('')},...data.messages];
  }
  return plan;
}

export function thinkingResult(plan: ThinkingPlan, reply: string): ThinkingResult {
  const text = reply.replace(/<(think|thinking|reasoning|analysis)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi,'');
  const tag = plan.tag.replaceAll('.','\\.');
  const sections = tag ? [...text.matchAll(new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)(</'+tag+'>|$)','gi'))] : [];
  const content = plan.tag ? sections.map(m=>m[1]).join('') : text;
  return {...plan,length:Array.from(content.replace(/<[^>]*>|\s/g,'')).length,
    complete: !plan.tag || (sections.length>0 && sections.every(m=>m[2]))};
}

export function meetsTarget(result: ThinkingResult): boolean {
  return result.complete && result.length >= result.min && (!result.max || result.length <= result.max);
}
