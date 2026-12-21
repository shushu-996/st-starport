import { chatOption } from '../chatFeatures';
/**
 * 换卡时换上这张卡的本卡专用（规则见 dev/角色档案重做-spec.md 和 setup.ts）。
 *
 * 要换的（按优先级）：
 * 1. 这张卡的本卡专用：预设、模型、全局世界书 / 全局正则在这张卡停用或启用（只给这张卡用的书是附加世界书，酒馆自己加载）；
 * 2. 没设专用的项只做确定该做的事：
 *    - 预设专用模型（预设文件里存的，见 setup.ts modelFor）；
 *    - 其他卡绑定的全局书只提示，不自动关闭。
 * 换之前记下原值（baseline），离卡时换回去。插件（酒馆不能在运行中开关）提示一键启用并刷新。
 */
import { timedNotice } from '../../st/timedNotice';
import { afterSwitches, pendingSwitch } from './switchQueue';
export { afterSwitches };
import { signal } from '@preact/signals';
import { presetScriptLine } from '../scripts/notice';
import { ctx, currentCharacter, loaded, settings, type Any } from '../../st/st';
import { cardInfo, currentPresetName, extStatus, importCardWorld, installedExtensions, presetApi, presetNames, requiredExtensions } from '../cards/cards';
import { refreshEnv } from './env';
import { currentModel, modelLabel, modelsApply, sameModel, type ModelChoice } from '../model';
import { applyLive, bookOwners, globalRegex, globalWorlds, leaveCard, modelFor, ownBooks, liveValue, overriddenKeys, profileOf, recordBaseline, settleBaseline } from './setup';
import { decodeWardrobeSnapKey } from '../../core/ecosystem';
import { unnamedRegex } from '../../core/setup';
import { currentApiStationId, readApiSwitcherStations, wardrobeMetaOf } from '../ecosystem';
import { currentLiveIllustTarget, illustTargetLabel } from '../illust/engine';
import { currentLiveTtsVoiceId, ttsVoiceLabel } from '../tts/engine';

export interface PluginNeed { id: string; name: string; status: 'disabled' | 'missing' }

export interface ApplyPlan {
  avatar: string;
  cardName: string;
  apiStation?: string;
  preset?: string;
  /** Model to end up on (card's, else its preset's); checked again after the preset switch. */
  model?: ModelChoice;
  illustTarget?: string;
  ttsVoice?: string;
  wardrobeSnap?: string;
  worldsOn: string[];
  worldsOff: string[];
  regexOn: { id: string; name: string }[];
  regexOff: { id: string; name: string }[];
  plugins: PluginNeed[];
}

/**
 * 换卡时正在换成的预设名（换完是 null）。酒馆要等这一步做完才显示聊天，手机上要一秒多，
 * 导航条下沿显示一条进度条，让人知道没卡住。
 */
export const applyingPreset = signal<string | null>(null);
/**
 * 换卡时正在给哪张卡换配置（导入世界书、换预设 / 世界书 / 正则），换完是 null。
 * 导航条下沿的进度条看这个：超过 4 秒酒馆先显示聊天（见 index.tsx），这时进度条还在，说明后台还在换。
 */
export const applyingCard = signal<string | null>(null);

export function planFor(char: Any, options = { checkStrayBooks: true, checkPlugins: true }): ApplyPlan {
  const avatar: string = char.avatar;
  const profile = profileOf(avatar);
  const api = presetApi();
  const cur = currentPresetName();

  const plan: ApplyPlan = { avatar, cardName: char.name, worldsOn: [], worldsOff: [], regexOn: [], regexOff: [], plugins: [] };

  // --- API 快切站点
  if (profile?.apiStation && profile.apiStation !== currentApiStationId() && readApiSwitcherStations().some((s) => s.id === profile.apiStation)) {
    plan.apiStation = profile.apiStation;
  }

  // --- 本卡专属生图画风/方案
  if (profile?.illustTarget && profile.illustTarget !== currentLiveIllustTarget()) {
    plan.illustTarget = profile.illustTarget;
  }

  // --- 本卡专属星声配音音色
  if (profile?.ttsVoice && profile.ttsVoice !== currentLiveTtsVoiceId()) {
    plan.ttsVoice = profile.ttsVoice;
  }

  // --- 本卡专属人设衣柜状态快照
  if (profile?.wardrobeSnap && profile.wardrobeSnap !== liveValue('wardrobeSnap')) {
    plan.wardrobeSnap = profile.wardrobeSnap;
  }

  // --- preset
  if (profile?.preset && profile.preset.api === api && profile.preset.name !== cur && presetNames().includes(profile.preset.name)) {
    plan.preset = profile.preset.name;
  }
  const targetPreset = plan.preset ?? cur;

  // --- model: 角色卡专用模型 > 预设专用模型；都没有不换（用全局模型）
  const wantModel = modelFor(avatar, targetPreset);
  if (wantModel && modelsApply()) plan.model = wantModel;

  // --- global lorebooks: 本卡专用的照它；其余只关掉别的卡的书
  const set = profile?.worlds ?? {};
  const now = options.checkStrayBooks || profile?.worlds ? globalWorlds() : [];
  const existing = profile?.worlds ? new Set<string>(loaded.worldInfo?.world_names ?? []) : undefined;
  for (const [w, on] of Object.entries(set)) {
    if (on && !now.includes(w) && existing?.has(w)) plan.worldsOn.push(w);
    if (!on && now.includes(w)) plan.worldsOff.push(w);
  }
  // Flag unrelated books for review only. Automatic switches should never
  // turn off a global book just because a different card happens to use it.
  if (options.checkStrayBooks && now.some(w => !(w in set))) {
    const mine = ownBooks(avatar);
    const check = now.filter(w => !(w in set) && !mine.has(w));
    const others = bookOwners(avatar, check);
    for (const w of check) if (others.has(w)) plan.worldsOff.push(w);
  }

  // --- global regex: 本卡专用的照它
  for (const r of profile?.regex ? globalRegex() : []) {
    const id = String(r.id);
    const want: boolean | undefined = profile?.regex?.[id];
    if (want === undefined) continue;
    const on = !r.disabled;
    if (want && !on) plan.regexOn.push({ id, name: unnamedRegex(r.scriptName) });
    if (!want && on) plan.regexOff.push({ id, name: unnamedRegex(r.scriptName) });
  }

  // --- plugins (reported; enabling needs a page reload)
  if (options.checkPlugins) plan.plugins = pluginNeeds(char);
  return plan;
}

// The navigation badge already has the card's facts. Checking its plugins
// must not also plan a model, persona, API, regex or lorebook switch.
export function pluginNeeds(char: Any, info?: ReturnType<typeof cardInfo>): PluginNeed[] {
  const ext = char.data?.extensions;
  if (!char.shallow && !ext?.tavern_helper && !ext?.TavernHelper_scripts &&
      !settings().cards?.[char.avatar]?.extensions?.length) return [];
  const installed = installedExtensions();
  const plugins: PluginNeed[] = [];
  for (const r of requiredExtensions(info ?? cardInfo(char), installed)) {
    const st = extStatus(r.req, installed);
    if (st.status === 'disabled' && st.match) plugins.push({ id: st.match.id, name: st.match.name, status: 'disabled' });
    if (st.status === 'missing') plugins.push({ id: '', name: r.req.name, status: 'missing' });
  }
  return plugins;
}

export function planHasChanges(p: ApplyPlan): boolean {
  return !!p.apiStation || !!p.preset || (!!p.model && !sameModel(p.model, currentModel())) || !!p.illustTarget || !!p.ttsVoice || !!p.wardrobeSnap || p.worldsOn.length > 0 || p.worldsOff.length > 0 || p.regexOn.length > 0 || p.regexOff.length > 0;
}

/** 计划里要换的项（setup.ts 的键）。 */
function targetsOf(plan: ApplyPlan, withModel: boolean): Record<string, unknown> {
  const t: Record<string, unknown> = {};
  if (plan.apiStation) t.apiStation = plan.apiStation;
  if (plan.preset) t.preset = plan.preset;
  if (withModel && plan.model && !sameModel(plan.model, currentModel())) t.model = plan.model;
  if (plan.illustTarget) t.illustTarget = plan.illustTarget;
  if (plan.ttsVoice) t.ttsVoice = plan.ttsVoice;
  if (plan.wardrobeSnap) t.wardrobeSnap = plan.wardrobeSnap;
  for (const w of plan.worldsOn) t[`w:${w}`] = true;
  for (const w of plan.worldsOff) t[`w:${w}`] = false;
  for (const r of plan.regexOn) t[`r:${r.id}`] = true;
  for (const r of plan.regexOff) t[`r:${r.id}`] = false;
  return t;
}

/**
 * 换上这张卡的设置。`deferModel` 时先把预设、世界书、正则换好就返回（换卡时酒馆在等这一步才显示聊天），
 * 模型放到后面再换：换模型要连 API、等模型列表，手机上要一两秒，而显示聊天用不到它。
 * 给本卡专用的项和这张卡换上的模型（卡专用或预设专用）记原值，离卡换回；别的卡的书、正则归属这些规则改的不记，改了就留着。
 */
export async function applyPlan(plan: ApplyPlan, opts: { deferModel?: boolean; onModel?: (changes: string[]) => void } = {}): Promise<string[]> {
  const changes: string[] = [];
  // 换卡要好几秒：中途玩家又点了别的卡，剩下的步骤就不做了，免得这张卡的预设、世界书落到那张卡上
  const moved = () => String(currentCharacter()?.avatar ?? '') !== plan.avatar;
  const profile = profileOf(plan.avatar);
  const own = overriddenKeys(profile).filter((k) => !(k === 'preset' && profile?.preset?.api !== presetApi()));
  const first = targetsOf(plan, !opts.deferModel);
  // 本卡专用的项都记原值，包括进卡时本来就一样的（这时在全局工具箱里改全局，这张卡才能接着用自己的）。
  // 模型只要这张卡要换（卡专用或预设专用的）也记：换预设时酒馆会顺带换模型，离卡要换回全局模型
  const mine = plan.model && !own.includes('model') ? [...own, 'model'] : own;
  recordBaseline(plan.avatar, Object.fromEntries(mine.map((k) => [k, k in first ? first[k] : liveValue(k)])));
  // 这张卡要换模型（本卡专用或预设推荐的，模型可能稍后才换）：换预设顺带换掉模型是预料之中，不弹「模型变了」
  const doneList = await applyLive(first, { inChatLoad: true, quiet: !!plan.model });
  settleBaseline(plan.avatar, mine, doneList);
  const done = new Set(doneList);
  if (done.has('apiStation')) {
    const stName = readApiSwitcherStations().find((s) => s.id === plan.apiStation)?.name ?? plan.apiStation;
    changes.push(`API 站点换成「${stName}」`);
  }
  if (done.has('preset')) {
    changes.push(`预设换成「${plan.preset}」`);
    const sl = presetScriptLine(plan.preset!);
    if (sl) changes.push(sl);
  }
  if (done.has('model')) changes.push(`模型换成 ${modelLabel(plan.model!)}`);
  if (done.has('illustTarget')) changes.push(`生图切换为「${illustTargetLabel(plan.illustTarget)}」`);
  if (done.has('ttsVoice')) changes.push(`配音切换为「${ttsVoiceLabel(plan.ttsVoice)}」`);
  if (done.has('wardrobeSnap')) {
    const parsed = decodeWardrobeSnapKey(plan.wardrobeSnap);
    const snapName = parsed ? wardrobeMetaOf(parsed.avatarId)?.presets.find((p) => p.id === parsed.presetId)?.name : '';
    changes.push(`人设快照换成「${snapName || '专属快照'}」`);
  }
  for (const w of plan.worldsOff) if (done.has(`w:${w}`)) changes.push(`关掉全局世界书「${w}」`);
  for (const w of plan.worldsOn) if (done.has(`w:${w}`)) changes.push(`打开全局世界书「${w}」`);
  for (const r of plan.regexOff) if (done.has(`r:${r.id}`)) changes.push(`关掉全局正则「${r.name}」`);
  for (const r of plan.regexOn) if (done.has(`r:${r.id}`)) changes.push(`打开全局正则「${r.name}」`);
  refreshEnv();
  if (opts.deferModel) {
    // 不等它：让酒馆先把聊天显示出来
    pendingSwitch.model = (async () => {
      let more: string[] = [];
      try {
        const m = plan.model;
        if (m && !moved() && !sameModel(m, currentModel())) {
          recordBaseline(plan.avatar, { model: m });
          const ok = (await applyLive({ model: m })).length > 0;
          settleBaseline(plan.avatar, ['model'], ok ? ['model'] : []);
          more = ok ? [`模型换成 ${modelLabel(m)}`] : [`没能换成模型 ${modelLabel(m)}（这个 API 可能还没填密钥）`];
        } else if (!moved() && (m || own.includes('model'))) recordBaseline(plan.avatar, { model: currentModel() });
      } catch (e) { console.error('[StarMap] model switch failed', e); }
      if (more.length && !moved()) refreshEnv();
      opts.onModel?.(more);
    })();
  }
  return changes;
}

/** Enable extensions (ST needs a reload for them to load). */
export async function enablePluginsAndReload(ids: string[]): Promise<void> {
  const ext = loaded.extensions;
  if (!ext?.enableExtension || !ids.length) return;
  // ST names extensions "third-party/<folder>"; ids here are folder names.
  for (const id of ids) await ext.enableExtension(id.startsWith('third-party/') ? id : `third-party/${id}`, false);
  location.reload();
}

let lastAvatar: string | null = null;
let switchSeq = 0;
/** Called on chat change: leave the previous card (put back what we changed), then switch to this one. */
const cardChange = timedNotice();
const cardWarning = timedNotice();

export function autoApplyOnSwitch(openStatus: () => void, shell = () => false): Promise<void> {
  const c = ctx();
  const char = c.groupId ? null : c.characters?.[Number(c.characterId)];
  const avatar: string | null = char?.avatar ?? null;
  if (avatar && avatar === lastAvatar) return Promise.resolve();
  cardChange.close();
  cardWarning.close();
  lastAvatar = avatar;
  const my = ++switchSeq;
  return afterSwitches(async () => {
    // 刷新页面后回到同一张卡：原值还记着，不用换回去
    const b = settings().baseline;
    if (b && b.avatar !== avatar) await leaveCard({ inChatLoad: true });
    if (!char || my !== switchSeq) return;
    if (!shell() && !chatOption('autoImportWorld', false) && !profileOf(char.avatar) && !modelFor(char.avatar, currentPresetName())) return;
    applyingCard.value = char.name;
    // 先结束的那次不能把后来那张卡的进度条清掉
    try { await applyForCard(char, openStatus, shell); } finally { if (my === switchSeq) applyingCard.value = null; }
  });
}

async function applyForCard(char: Any, openStatus: () => void, shell: () => boolean): Promise<void> {
  // The card's own lorebook first (same rule as 角色档案: only creates, never overwrites).
  const imported: string[] = [];
  const w = chatOption('autoImportWorld', shell()) && (char.shallow || char.data?.character_book?.entries?.length)
    ? cardInfo(char).world : undefined;
  if (w?.embedded && (w.state === 'missing' || w.state === 'unbound')) {
    if ((await importCardWorld(char.avatar, { quiet: true })) === 'imported') imported.push(`从卡里导入并绑定了世界书「${w.importName}」`);
  }
  if (String(currentCharacter()?.avatar ?? '') !== char.avatar) return;
  const plan = planFor(char, { checkStrayBooks: false, checkPlugins: shell() });
  // 没什么要换的：本卡专用的项也要记下原值（这时在全局工具箱里改全局，这张卡才能接着用自己的）
  if (!planHasChanges(plan)) {
    const p = profileOf(char.avatar);
    const keys = overriddenKeys(p).filter((k) => !(k === 'preset' && p?.preset?.api !== presetApi()));
    // 用的是预设专用模型（本来就是它）：也记，这时在全局工具箱里换全局模型要等离卡再换
    if (plan.model && !keys.includes('model')) keys.push('model');
    recordBaseline(char.avatar, Object.fromEntries(keys.map((k) => [k, liveValue(k)])));
  }
  if (planHasChanges(plan) || imported.length) {
    const tell = (changes: string[]) => {
      if (String(currentCharacter()?.avatar ?? '') !== char.avatar) return;
      if (changes.length) cardChange.show('success', `进「${char.name}」时换了：${changes.join('；')}。点这里查看。`, '换卡', 3500, openStatus);
    };
    if (!planHasChanges(plan)) tell(imported);
    else {
      // 模型在聊天显示出来之后再换，两步都完成后一起提示（谁先完成都行）
      let first: string[] | null = null;
      let later: string[] | null = null;
      const both = () => { if (first && later) tell([...first, ...later]); };
      applyingPreset.value = plan.preset ?? null;
      try {
        first = [...imported, ...(await applyPlan(plan, { deferModel: true, onModel: (more) => { later = more; both(); } }))];
      } finally {
        applyingPreset.value = null;
      }
      both();
    }
  }
  const disabled = plan.plugins.filter((p) => p.status === 'disabled');
  const missing = plan.plugins.filter((p) => p.status === 'missing');
  if (disabled.length || missing.length) {
    const parts = [
      disabled.length && `未启用：${disabled.map((p) => p.name).join('、')}`,
      missing.length && `未安装：${missing.map((p) => p.name).join('、')}`,
    ].filter(Boolean);
    cardWarning.show('warning', `「${char.name}」需要的插件${parts.join('；')}。点这里处理。`, '换卡', 6500, openStatus);
  }
}
