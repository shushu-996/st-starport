/**
 * 角色档案：一张卡用的全部东西，每一项写现在用的是什么、谁在用（全局 / 本卡专用 / …），点了在原地改。
 * 顺序：卡面 → 需要注意 → 世界书 → 预设和模型 → 人设 → 正则 → 脚本 → 插件 → 美化 → 改回全局。
 * 规则见 dev/角色档案重做-spec.md；本卡专用的读写在 tools/env/setup.ts。
 */
import { LOOK_NAME } from '../copy';
import { useContext, useEffect, useRef, useState } from 'preact/hooks';
import { APP_NAME, confirmBox, confirmText, ctx, currentCharacter, loaded, toast } from '../../st/st';
import { panelOpen } from '../Panel';
import { bgFiles, chatUploads, currentChatBg, CUSTOM_BG, AVATAR_BG, loadBgFiles, lockedFile, setChatBg, uploadChatBg } from '../../look/chatBg';
import { apiLabel, archiveTarget, archiveVersion, cardInfo, checkWorld, ensureFullCharacter, findChar, formatWorldBookCountText, getWorldBookCounts, importCardWorld, invalidateWorldBookCounts, presetApi, setCardTheme, thumbnailUrl, updateCardBook, worldNames, type CardInfo } from '../../tools/cards/cards';
import { decodeWardrobeSnapKey } from '../../core/ecosystem';
import { globalValue, liveValue, overriddenKeys, profileOf, regexName, revertCard, setCardItem } from '../../tools/env/setup';
import {
  currentAcuPlotPresetName,
  hasAcuDatabaseAvailable,
  openAcuVisualizer,
  readAcuPlotPresetNames,
  readAcuTemplatePresetNames,
  readApiSwitcherStations,
  wardrobeMetaOf,
} from '../../tools/ecosystem';
import { stylePresetsForBackend } from '../../core/illust';
import { allIllustProfiles, allStylePresets, currentLiveIllustTarget, getIllustConfig, illustTargetLabel, illustTick } from '../../tools/illust/engine';
import { auditionTtsVoice, currentLiveTtsVoiceId, setDeviceCardVoice, ttsTick, ttsVoiceLabel } from '../../tools/tts/engine';
import { devicePrefs } from '../../tools/tts/device';
import { exactVoice } from '../../core/ttsBrowserVoice';
import { useVoiceCatalog } from './useSystemVoices';
import { openStarVoice } from '../views';
import { modelsApply, modelLabel, sameModel, type ModelChoice } from '../../tools/model';
import type { BookDiff } from '../../core/cards';
import { cardIssues, LEVEL_ICON, statusTick } from '../../shell/EnvStatus';
import { Empty } from '../common';
import { countScripts, currentGroups, thInstalled, thTick, cardGroup } from '../../tools/scripts/th';
import { AllowRow, NodeRows } from './ScriptsPage';
import { EditButton } from './GlobalPage';
import { openStarPortRegex, showSeg } from './scope';
import { CompanionTakeoverBanner } from '../EmbeddedWorkbenches';
import { switchUserAvatarSafely } from '../../st/personas';
import { CardActionsMenu, withCardOpen, bindPersona, boundPersonas, CardHeader, CardInlineEditor, DiffList, ExtSection, personaTick, SourceSection, unbindPersona } from './parts';
import { cardWorldCount, FoldSection, UseRow, MenuAct, MenuFoot, MenuOpt, PanelBtn, PickRow, Pill, PersonaSetupSection, PresetModelSection, RegexSetupSection, WorldSetupSection, type Opt } from './setupParts';
import { currentStTheme, loadThemes, lookOn, LOOKS, stThemes, themesLoading } from '../../look/look';
import { appliedCardTheme, cardLookTick, cardThemeOf, globalLookLabel, isBuiltInLookTag, lookLabel, STN_LOOK } from '../../look/cardLook';
import { stripBuiltInLookTag } from '../../core/legacyCompat';
import { charFoldersTick, foldersOfCard } from '../../tools/cards/charFolders';
import { greetingsTick } from '../../tools/studio/greetings';
import { avatarRotation, avatarRotationTick } from '../../st/avatarRotation';
import { AvatarRotationWorkspace } from './AvatarRotationPage';
import { backCurrent, openCardLocal, openCurrent, type CurrentPage } from '../current/navigation';
import { CurrentLine } from '../current/Line';
import { CardDirectorConnection } from './CardDirectorConnection';
import { CardLocalContent } from './CardLocalViews';
import { CardLocalNav, CardPickerField } from './CardLocalNav';
import { openCharFolderPicker, GLOBAL_TAB_LABELS, openDetail, openGlobal, openStarPortWorldbook, openView, shellActive } from '../views';
import { extStatus, installedExtensions, requiredExtensions } from '../../tools/cards/cards';

// ------------------------------------------------------------ 卡面 ---

function AttentionBox({ char }: { char: unknown }) {
  void statusTick.value;
  const [busy, setBusy] = useState(false);
  const issues = cardIssues(char);
  if (!issues.length) return null;
  return (
    <div class="stn-attn">
      <div class="stn-attn-title">{issues.length} 项需要注意</div>
      {issues.map(({ section, line }, i) => (
        <div key={i} class="stn-attn-line">
          <i class={`fa-solid ${LEVEL_ICON.warn}`} />
          <span class="stn-attn-text"><small>{section}</small> {line.text}{line.detail && <small class="stn-muted"> · {line.detail}</small>}</span>
          {line.edit && <EditButton title="编辑" onClick={line.edit} />}
          {line.action && (
            <button class="stn-btn stn-btn-small" disabled={busy} onClick={async () => {
              setBusy(true);
              try { await line.action!.run(); } finally { setBusy(false); statusTick.value++; archiveVersion.value++; }
            }}>{line.action.label}</button>
          )}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------- 世界书 ---

/** 卡自带的那本：没有方框（和这张卡聊天时一直用）；没导入、找不到、和卡里不一样时给按钮。 */
function CardBook({ info }: { info: CardInfo }) {
  const nav = useContext(CardLocalNav);
  const [diff, setDiff] = useState<BookDiff | null | 'loading'>('loading');
  const [busy, setBusy] = useState(false);
  const w = info.world;
  useEffect(() => {
    let alive = true;
    setDiff('loading');
    checkWorld(info).then((d) => { if (alive) setDiff(d); }).catch(() => { if (alive) setDiff(null); });
    return () => { alive = false; };
  }, [info.avatar, w.name, w.state, archiveVersion.value]);
  if (w.state === 'none') return null;
  const run = async (f: () => Promise<unknown>) => {
    setBusy(true);
    try { await f(); } finally {
      setBusy(false);
      invalidateWorldBookCounts(w.name || w.importName);
      archiveVersion.value++;
    }
  };
  const d = diff !== 'loading' ? diff : null;
  // 用词：「角色卡版本」= 卡里自带的世界书；「当前版本」= 世界书面板里那本现在的内容
  const book = w.state === 'ok' ? w.name : w.importName;
  const overwrite = async () => {
    const total = d ? d.card : w.embedded;
    const count = total !== null && total !== undefined ? `（${total} 条）` : '';
    const lose = d?.onlyWorld.length ? `当前版本里的 ${d.onlyWorld.length} 条将被移除。` : '';
    if (!await confirmBox('用角色卡版本覆盖当前世界书？', `世界书「${book}」将换成角色卡「${info.name}」的版本${count}。${lose}`, '当前版本将自动备份。', '确认覆盖')) return;
    await run(() => importCardWorld(info.avatar, { overwrite: true }));
  };
  const update = async () => {
    if (!await confirmBox('用当前世界书更新角色卡？', `角色卡「${info.name}」将绑定当前世界书版本${d ? `（${d.world} 条）` : ''}。`, '以后导出或分享角色卡时，将附带此版本，而非作者原版。原版本会自动备份。', '确认更新')) return;
    await run(() => updateCardBook(info.avatar));
  };
  const n = w.embedded !== null ? ` · ${w.embedded} 条` : '';
  const taken = worldNames().includes(w.importName);
  const differs = w.state === 'ok' && !!d && (d.onlyCard.length > 0 || d.onlyWorld.length > 0);
  const bookCounts = w.state === 'ok' ? getWorldBookCounts(w.name) : null;
  return (
    <>
      {w.state === 'ok' && <UseRow name={w.name} on sub={formatWorldBookCountText(bookCounts, w.embedded)} onEdit={() => nav ? nav.onOpen({ kind: 'world', name: w.name }) : openStarPortWorldbook(w.name, { asSheet: true })} />}
      {w.state === 'missing' && <UseRow name={w.name} on={false} sub="卡上绑了这本，但它已经不在了" />}
      {w.state === 'unbound' && <UseRow name={w.importName} on={false} sub={`卡里自带的还没导入${n}`} />}
      {(w.state === 'missing' || w.state === 'unbound') && w.embedded !== null && (
        <div class="stn-pick-hint">
          {taken
            ? <>已有一本同名世界书「{w.importName}」，所以没有自动导入。 <button class="stn-btn stn-btn-small" disabled={busy} onClick={overwrite}>用角色卡版本覆盖当前世界书</button></>
            : <button class="stn-btn stn-btn-small stn-btn-primary" disabled={busy} onClick={() => run(() => importCardWorld(info.avatar))}>{busy ? '正在导入…' : '导入'}</button>}
        </div>
      )}
      {differs && d && (
        <div class="stn-warn stn-book-diff">
          <div class="stn-book-diff-t"><i class="fa-solid fa-book-open" aria-hidden="true" /> 世界书版本不一致</div>
          <div>角色卡「{info.name}」自带的世界书与当前版本不同。</div>
          <div class="stn-book-diff-tbl">
            <small>世界书 · {w.name}</small>
            <div><span>角色卡版本</span><b>{d.card} 条</b></div>
            <div><span>当前版本</span><b>{d.world} 条</b></div>
            <small>其中 {d.same} 条相同</small>
          </div>
          <DiffList title="只在角色卡版本里" entries={d.onlyCard} />
          <DiffList title="只在当前版本里" entries={d.onlyWorld} />
          <div class="stn-book-diff-btns">
            <button class="stn-btn stn-btn-small" disabled={busy} onClick={overwrite}>用角色卡版本覆盖当前世界书</button>
            <button class="stn-btn stn-btn-small" disabled={busy} onClick={update}>用当前世界书更新角色卡</button>
          </div>
        </div>
      )}
    </>
  );
}

// ----------------------------------------------------------- 脚本 ---

function ScriptsSetupSection({ info }: { info: CardInfo }) {
  const nav = useContext(CardLocalNav);
  void thTick.value;
  if (!thInstalled()) {
    return info.scripts.total > 0 ? <FoldSection title="脚本" summary={`${info.scripts.total} 个 · 要先装酒馆助手`} tone="warn">
      <div class="stn-pick-hint">这张卡的脚本要用酒馆助手运行。 <a class="stn-btn stn-btn-small" href="https://github.com/N0VI028/JS-Slash-Runner" target="_blank" rel="noopener noreferrer">怎么装酒馆助手 ↗</a></div>
    </FoldSection> : null;
  }
  const g = cardGroup(info.avatar);
  const others = info.isCurrent ? currentGroups().filter((x) => x.kind !== 'character' && countScripts(x.nodes) > 0) : [];
  const own = g ? countScripts(g.nodes) : 0;
  const total = own + others.reduce((n, x) => n + countScripts(x.nodes), 0);
  const summary = !total ? '没有' : own && g && !g.allowed ? `${own} 个 · 没允许运行` : `${total} 个`;
  return (
    <FoldSection title="脚本" summary={summary} tone={!total ? 'dim' : own && g && !g.allowed ? 'warn' : undefined}
      action={info.isCurrent ? <PanelBtn label="脚本面板" onClick={() => { if (nav) return nav.onOpen({ kind: 'scripts' }); showSeg('scripts', 'cards'); openGlobal('scripts', { asSheet: true }); }} /> : undefined}>
      {total > 0 && <>
        {g && own > 0 && <>
          <AllowRow g={g} />
          {!g.editable && <small class="stn-muted">打开这张角色卡后，可开关单个脚本。</small>}
          <NodeRows g={g} />
        </>}
        {others.map((x) => (
          <div key={x.kind} class="stn-sub-list">
            <div class="stn-sub-head">{x.kind === 'global' ? <Pill kind="global" /> : <small>来自预设「{x.label}」</small>}{!x.allowed && <small>没允许运行</small>}
              <small>{x.kind === 'global' ? '改这里会影响所有卡。' : '改这里会影响用这个预设的所有卡。'}</small></div>
            <NodeRows g={x} />
          </div>
        ))}
      </>}
    </FoldSection>
  );
}

// ----------------------------------------------------------- 插件 ---

function PluginsSetupSection({ info }: { info: CardInfo }) {
  const nav = useContext(CardLocalNav);
  const installed = installedExtensions();
  const list = requiredExtensions(info).map((r) => extStatus(r.req, installed));
  const bad = list.filter((s) => s.status !== 'enabled');
  const missing = bad.filter((s) => s.status === 'missing').length;
  if (!list.length && !nav) return null;
  const summary = !list.length ? '没有' : missing ? `${missing} 个没装` : bad.length ? `${bad.length} 个没启用` : list.length === 1 ? `${list[0].match?.name ?? ''}已启用` : '都启用了';
  return (
    <FoldSection title="插件" summary={summary} tone={!list.length ? 'dim' : bad.length ? 'warn' : 'ok'} action={<PanelBtn label="插件面板" onClick={() => nav ? nav.onOpen({ kind: 'plugins' }) : openGlobal('plugins', { asSheet: true })} />}>
      <ExtSection info={info} bare />
    </FoldSection>
  );
}

function IllustSetupRow({ info }: { info: CardInfo }) {
  const nav = useContext(CardLocalNav);
  void illustTick.value;
  void archiveVersion.value;
  const [open, setOpen] = useState(false);
  const cfg = getIllustConfig();
  const p = profileOf(info.avatar);
  const own = p?.illustTarget;
  const defaultTab: 'gpt' | 'nai' =
    own?.startsWith('gpt:')
      ? 'gpt'
      : own?.startsWith('plan:')
        ? 'nai'
        : cfg.backend === 'openai'
          ? 'gpt'
          : 'nai';
  const [menuTab, setMenuTab] = useState<'gpt' | 'nai'>(defaultTab);
  useEffect(() => {
    if (open) setMenuTab(defaultTab);
  }, [open, defaultTab]);

  const globalRaw = String(globalValue('illustTarget') ?? currentLiveIllustTarget());
  const globalLabel = illustTargetLabel(globalRaw);
  const shown = own ? illustTargetLabel(own) : globalLabel;
  const savedProfiles = allIllustProfiles();
  const allStyles = allStylePresets();
  const gptStyles = stylePresetsForBackend(allStyles, 'openai', cfg.oaiModel, 'natural');
  const naiStyles = stylePresetsForBackend(allStyles, 'novelai');

  const pick = (val: string | null) => {
    setOpen(false);
    void setCardItem(info.avatar, info.name, 'illustTarget', val);
  };

  const customProfileOpts: Opt[] = savedProfiles
    .filter((pr) => (menuTab === 'gpt' ? pr.backend === 'openai' : pr.backend !== 'openai'))
    .map((pr) => ({
      key: `profile:${pr.id}`,
      title: `自建方案 · ${pr.name}`,
      sub: `${pr.backend === 'novelai' ? (pr.naiModel || 'NovelAI') : pr.backend === 'openai' ? (pr.oaiModel || 'GPT') : pr.backend}`,
      group: '星绘自建整套方案',
      selected: own === `profile:${pr.id}`,
      onPick: () => pick(`profile:${pr.id}`),
    }));

  const options: Opt[] = menuTab === 'gpt'
    ? [
        ...customProfileOpts,
        ...gptStyles.map((st) => ({
          key: `gpt:${st.id}`,
          title: st.name,
          sub: st.descZh || undefined,
          group: 'GPT / Image-2 自然语言画风',
          selected: own === `gpt:${st.id}` || own === `style:${st.id}`,
          onPick: () => pick(`gpt:${st.id}`),
        })),
      ]
    : [
        ...customProfileOpts,
        ...naiStyles.map((st) => ({
          key: `style:${st.id}`,
          title: st.name,
          sub: st.descZh || (st.source === 'baibai' ? '来自柏宝绘画师串库' : undefined),
          group: 'NovelAI 画师串预设',
          selected: own === `style:${st.id}`,
          onPick: () => pick(`style:${st.id}`),
        })),
      ];

  return (
    <PickRow
      k="生图画风"
      value={shown}
      pill={<Pill kind={own ? 'card' : 'global'} img={thumbnailUrl(info.avatar)} />}
      open={open}
      onToggle={() => setOpen(!open)}
      onClose={() => setOpen(false)}
      above={
        <div class="stn-menu-scope">
          <div class="stn-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={menuTab === 'gpt'} class={menuTab === 'gpt' ? 'active' : ''} onClick={() => setMenuTab('gpt')}>
              GPT / Image-2
            </button>
            <button type="button" role="tab" aria-selected={menuTab === 'nai'} class={menuTab === 'nai' ? 'active' : ''} onClick={() => setMenuTab('nai')}>
              NovelAI
            </button>
          </div>
          <small>{menuTab === 'gpt' ? '为本卡绑定 GPT / Image-2 生图与自然语言画风。' : '为本卡绑定 NovelAI 方案或画师串。'}</small>
        </div>
      }
      top={<MenuOpt title="跟随全局" sub={`当前全局：${globalLabel}`} selected={!own} onPick={() => pick(null)} />}
      head={`进「${info.name}」自动切换为`}
      options={options}
      bottom={<MenuFoot inside label="打开全局生图设置" onClick={() => { setOpen(false); if (nav) nav.onOpen({ kind: 'illust', tab: 'styles' }); else openGlobal('illust'); }} />}
    />
  );
}

// ------------------------------------------------------- 星声配音 ---

function VoiceSetupRow({ info }: { info: CardInfo }) {
  const nav = useContext(CardLocalNav);
  void ttsTick.value;
  void archiveVersion.value;
  const [open, setOpen] = useState(false);
  const { cfg, voices } = useVoiceCatalog(info.avatar);
  const system = cfg.provider === 'browser';
  const own = system ? devicePrefs(info.avatar).voiceId : profileOf(info.avatar)?.ttsVoice;
  const globalRaw = system ? cfg.defaultCharVoiceId : String(globalValue('ttsVoice') ?? currentLiveTtsVoiceId());
  const label = (id: string) => exactVoice(voices, id)?.name || (voices.length ? '音色不可用，请重新选择' : '暂无可选音色');
  const globalLabel = label(globalRaw);
  const shown = own ? label(own) : globalLabel;
  const pick = (val: string | null) => {
    setOpen(false);
    if (system) setDeviceCardVoice(info.avatar, val);
    else void setCardItem(info.avatar, info.name, 'ttsVoice', val);
  };
  const options: Opt[] = voices.map((v) => ({
    key: v.id,
    title: v.name,
    sub: v.descZh || v.voice,
    group: system ? '当前浏览器的系统声音' : v.source === 'custom' ? '我的音色收藏' : v.id.startsWith('sf-') ? '硅基流动 CosyVoice2' : 'OpenAI / 通用中转站',
    selected: own === v.id,
    onPick: () => pick(v.id),
  }));
  return (
    <PickRow
      k="角色配音"
      value={shown}
      pill={<Pill kind={own ? 'card' : 'global'} img={thumbnailUrl(info.avatar)} />}
      open={open}
      onToggle={() => setOpen(!open)}
      onClose={() => setOpen(false)}
      top={<MenuOpt title="跟随全局" sub={`当前全局：${globalLabel}`} selected={!own} onPick={() => pick(null)} />}
      head={`进「${info.name}」自动切换为`}
      options={options}
      bottom={<>
        {exactVoice(voices, own || globalRaw) && <MenuFoot inside label="试听当前音色" onClick={() => { setOpen(false); void auditionTtsVoice(own || globalRaw); }} />}
        <MenuFoot inside label="打开星声（群像分角色配音）" onClick={() => { setOpen(false); if (nav) nav.onOpen({ kind: 'voice', tab: 'cast' }); else openStarVoice('cast'); }} />
      </>}
    />
  );
}

// ------------------------------------------------ 龙血玄黄·数据库（表格模板 & 剧情推进预设） ---

function AcuSetupRows({ info }: { info: CardInfo }) {
  void archiveVersion.value;
  const [openKind, setOpenKind] = useState<'tpl' | 'plot' | null>(null);
  const p = profileOf(info.avatar);
  const acuOnline = hasAcuDatabaseAvailable();
  if (!acuOnline && !p?.acuTemplate && !p?.acuPlot) return null;

  const tplNames = acuOnline ? readAcuTemplatePresetNames() : [];
  const plotNames = acuOnline ? readAcuPlotPresetNames() : [];
  const globalPlot = acuOnline ? currentAcuPlotPresetName() : '';
  const ownTpl = p?.acuTemplate;
  const ownPlot = p?.acuPlot;

  const pickTpl = (val: string | null) => {
    setOpenKind(null);
    void setCardItem(info.avatar, info.name, 'acuTemplate', val);
  };
  const pickPlot = (val: string | null) => {
    setOpenKind(null);
    void setCardItem(info.avatar, info.name, 'acuPlot', val);
  };

  return (
    <>
      {(tplNames.length > 0 || ownTpl) && (
        <PickRow
          k="龙血模板"
          value={ownTpl || '跟随默认模板'}
          pill={<Pill kind={ownTpl ? 'card' : 'global'} img={thumbnailUrl(info.avatar)} />}
          open={openKind === 'tpl'}
          onToggle={() => setOpenKind(openKind === 'tpl' ? null : 'tpl')}
          onClose={() => setOpenKind(null)}
          top={<MenuOpt title="跟随全局模板" sub="不单独覆写本聊天的填表模板" selected={!ownTpl} onPick={() => pickTpl(null)} />}
          head={`进「${info.name}」自动向当前聊天注入模板`}
          options={tplNames.map((n) => ({
            key: n,
            title: n,
            selected: ownTpl === n,
            onPick: () => pickTpl(n),
          }))}
          bottom={acuOnline ? <MenuFoot inside label="在龙血中打开 ↗" onClick={() => { setOpenKind(null); openAcuVisualizer(); }} /> : undefined}
        />
      )}
      {(plotNames.length > 0 || ownPlot) && (
        <PickRow
          k="龙血推进"
          value={ownPlot || (globalPlot ? `全局：${globalPlot}` : '跟随全局推进')}
          pill={<Pill kind={ownPlot ? 'card' : 'global'} img={thumbnailUrl(info.avatar)} />}
          open={openKind === 'plot'}
          onToggle={() => setOpenKind(openKind === 'plot' ? null : 'plot')}
          onClose={() => setOpenKind(null)}
          top={<MenuOpt title="跟随全局剧情推进" sub={globalPlot ? `当前全局：${globalPlot}` : '不单独绑定剧情推进预设'} selected={!ownPlot} onPick={() => pickPlot(null)} />}
          head={`进「${info.name}」自动向当前聊天注入推进预设`}
          options={plotNames.map((n) => ({
            key: n,
            title: n,
            selected: ownPlot === n,
            onPick: () => pickPlot(n),
          }))}
          bottom={acuOnline ? <MenuFoot inside label="在龙血中打开 ↗" onClick={() => { setOpenKind(null); openAcuVisualizer(); }} /> : undefined}
        />
      )}
    </>
  );
}

// ----------------------------------------------------------- 美化 ---

function LookSetupRow({ info, primaryOnly }: { info: CardInfo; primaryOnly?: boolean }) {
  const nav = useContext(CardLocalNav);
  void cardLookTick.value;
  void archiveVersion.value;
  useEffect(() => { if (!stThemes.value.length && !themesLoading.value) void loadThemes(); }, []);
  const [open, setOpen] = useState(false);
  const names = stThemes.value.map((t) => t.name);
  const own = cardThemeOf(info.avatar);
  const global = globalLookLabel();
  const shown = info.isCurrent && appliedCardTheme.value ? lookLabel(appliedCardTheme.value) : own ? lookLabel(own) : global;
  const shownRaw = info.isCurrent && appliedCardTheme.value ? appliedCardTheme.value : own ?? (lookOn.value ? STN_LOOK : currentStTheme());
  const shownTheme = shownRaw && !isBuiltInLookTag(shownRaw) && names.includes(shownRaw) ? shownRaw : '';
  const pick = (v: string | null) => { setOpen(false); setCardTheme(info.avatar, info.name, v); };
  const goAll = () => { if (nav) return nav.onOpen({ kind: 'looks' }); openGlobal('looks'); if (own && names.includes(own)) openDetail({ kind: 'theme', name: own }, GLOBAL_TAB_LABELS.looks); };
  const gone = own && !isBuiltInLookTag(own) && names.length > 0 && !names.includes(own);
  const ownBuiltInId = own && isBuiltInLookTag(own) ? stripBuiltInLookTag(own) : '';
  const options: Opt[] = [
    ...LOOKS.map((l) => ({ key: `${STN_LOOK}${l.id}`, title: `${LOOK_NAME} · ${l.label}`, sub: l.desc, selected: ownBuiltInId === l.id, onPick: () => pick(`${STN_LOOK}${l.id}`) })),
    ...(gone ? [{ key: own!, title: own!, sub: '已经删掉了，现在用全局的', selected: true, onPick: () => setOpen(false) }] : []),
    ...names.map((n) => ({ key: n, title: n, selected: own === n, onPick: () => pick(n) })),
  ];
  return (
    <>
      <PickRow k="界面美化" value={shown} pill={<Pill kind={own ? 'card' : 'global'} img={thumbnailUrl(info.avatar)} />} open={open} onToggle={() => setOpen(!open)} onClose={() => setOpen(false)}
        top={<MenuOpt title="全局" sub={`和其他卡一样：${global}`} selected={!own} onPick={() => pick(null)} />}
        head={`${info.name}专用`} options={options}
        bottom={<>
          {shownTheme && <MenuFoot inside label={`「${shownTheme}」的详情`} onClick={() => { setOpen(false); if (nav) return nav.onOpen({ kind: 'theme', name: shownTheme }); openGlobal('looks'); openDetail({ kind: 'theme', name: shownTheme }, GLOBAL_TAB_LABELS.looks); }} />}
          <MenuFoot inside label="打开美化库" onClick={() => { setOpen(false); goAll(); }} />
        </>} />
      {!primaryOnly && info.isCurrent && ctx().getCurrentChatId?.() && <ChatBgRow />}
    </>
  );
}

/** 上传的图的文件名里带着时间（卡名_2026-11-28@14h05m12s）：写成「上传的图 11/28 14:05」 */
function uploadTitle(path: string): string {
  const m = path.match(/(\d{4})-(\d{1,2})-(\d{1,2})@(\d{1,2})h(\d{1,2})m/);
  return m ? `上传的图 ${Number(m[2])}/${Number(m[3])} ${m[4].padStart(2, '0')}:${m[5].padStart(2, '0')}` : '上传的图';
}

/**
 * 这个存档的背景（酒馆的「锁定到这个聊天」）：选一张只给这个存档用，「跟着全局背景」就解开。
 * 菜单里每张带缩略图，最上面能「上传图片…」（只给这个存档用）。下面一个「用卡图」按钮，一点就换上。
 */
function ChatBgRow() {
  const bg = currentChatBg();
  const locked = lockedFile();
  const files = bgFiles.value;
  const uploads = chatUploads();
  useEffect(() => { void loadBgFiles(); }, []);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const name = (f: string) => f.replace(/\.[^.]+$/, '');
  const isUpload = locked.startsWith('user/images/');
  const label = locked === AVATAR_BG ? '用卡图' : locked === CUSTOM_BG || isUpload ? '这个存档自己上传的图' : locked ? name(locked) : '跟着全局背景';
  const pick = async (v: string | null) => { setOpen(false); setBusy(true); try { await setChatBg(v); } finally { setBusy(false); } };
  const opt = (v: string, t: string, lead?: string): Opt => ({ key: v, title: t, lead, wideLead: true, selected: locked === v, onPick: () => { void pick(v); } });
  const avatar = String(currentCharacter()?.avatar ?? 'none');
  const hasAvatar = avatar !== 'none';
  const bgThumb = (f: string) => ctx().getThumbnailUrl?.('bg', f) ?? `backgrounds/${encodeURIComponent(f)}`;
  const options: Opt[] = [
    ...(hasAvatar ? [opt(AVATAR_BG, '用卡图', thumbnailUrl(avatar))] : []),
    ...uploads.map((p) => opt(p, uploadTitle(p), p)),
    ...(isUpload && !uploads.includes(locked) ? [opt(locked, '这个存档自己上传的图', locked)] : []),
    ...(locked === CUSTOM_BG ? [opt(CUSTOM_BG, '这个存档自己上传的图')] : []),
    ...(locked && locked !== CUSTOM_BG && locked !== AVATAR_BG && !isUpload && !files.includes(locked) ? [opt(locked, name(locked))] : []),
    ...files.map((f) => opt(f, name(f), bgThumb(f))),
  ];
  const upload = async (file: File | undefined) => {
    if (!file) return;
    setOpen(false);
    setBusy(true);
    try { await uploadChatBg(file); } catch (e) { toast('error', `没能上传背景。请再试一次。（${(e as Error).message}）`); } finally { setBusy(false); }
  };
  return (
    <div class="stn-bg-row">
      <PickRow k="背景" value={label} pill={<Pill kind={locked ? 'chat' : 'global'} />} thumb={bg.thumb || undefined} busy={busy} open={open} onToggle={() => setOpen(!open)} onClose={() => setOpen(false)}
        top={<>
          <MenuOpt title="跟着全局背景" selected={!locked} onPick={() => { void pick(null); }} />
          {/* 背景库可能有几十张，放最上面不用往下翻 */}
          <MenuAct icon="fa-upload" title="上传图片…" onPick={() => fileRef.current?.click()} />
        </>}
        head="只给这个存档用" options={options} />
      {hasAvatar && locked !== AVATAR_BG && (
        <div class="stn-bg-quick">
          <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={() => { void pick(AVATAR_BG); }}>
            <img src={thumbnailUrl(avatar)} alt="" />用卡图
          </button>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const i = e.currentTarget as HTMLInputElement; void upload(i.files?.[0]); i.value = ''; }} />
    </div>
  );
}

// ------------------------------------------------------- 改回全局 ---

/** 这张卡和全局不一样的项（给「改回全局」列出来）：[名字, 现在, 改回后]。 */
function differences(info: CardInfo): [string, string, string, string][] {
  const p = profileOf(info.avatar);
  const lines: [string, string, string, string][] = [];
  const stationLabel = (id: unknown) => readApiSwitcherStations().find((s) => s.id === String(id ?? ''))?.name || String(id || '默认连接');
  const snapLabel = (raw: unknown) => {
    const parsed = decodeWardrobeSnapKey(raw);
    if (!parsed) return '未指定';
    return wardrobeMetaOf(parsed.avatarId)?.presets.find((x) => x.id === parsed.presetId)?.name || '专属快照';
  };
  const show = (key: string, v: unknown) => {
    if (key === 'model') return v ? modelLabel(v as ModelChoice) : '—';
    if (key === 'apiStation') return v ? stationLabel(v) : '跟随默认连接';
    if (key === 'illustTarget') return illustTargetLabel(String(v ?? ''));
    if (key === 'ttsVoice') return ttsVoiceLabel(String(v ?? ''));
    if (key === 'wardrobeSnap') return v ? snapLabel(v) : '保持当前状态';
    if (key === 'acuTemplate') return v ? String(v) : '跟随默认模板';
    if (key === 'acuPlot') return v ? String(v) : '跟随全局推进';
    if (key.startsWith('w:') || key.startsWith('r:')) return v ? '启用' : '停用';
    return String(v ?? '—');
  };
  for (const k of overriddenKeys(p)) {
    if (k.startsWith('r:') && liveValue(k) === undefined) continue; // 正则已经删掉了
    if (k.startsWith('w:') && worldNames().length && !worldNames().includes(k.slice(2))) continue; // 世界书已经删掉了
    const name = k === 'preset' ? (p?.preset?.api !== presetApi() ? `预设（「${apiLabel(p?.preset?.api ?? '')}」的）` : '预设')
      : k === 'model' ? '模型'
      : k === 'apiStation' ? 'API 站点'
      : k === 'illustTarget' ? '生图画风方案'
      : k === 'ttsVoice' ? '角色配音'
      : k === 'wardrobeSnap' ? '人设衣柜快照'
      : k === 'acuTemplate' ? '龙血表格模板'
      : k === 'acuPlot' ? '龙血推进预设'
      : k.startsWith('w:') ? `世界书「${k.slice(2)}」` : `正则「${regexName(k.slice(2))}」`;
    const now = k === 'preset' ? p?.preset?.name
      : k === 'model' ? p?.model
      : k === 'apiStation' ? p?.apiStation
      : k === 'illustTarget' ? p?.illustTarget
      : k === 'ttsVoice' ? p?.ttsVoice
      : k === 'wardrobeSnap' ? p?.wardrobeSnap
      : k === 'acuTemplate' ? p?.acuTemplate
      : k === 'acuPlot' ? p?.acuPlot
      : k.startsWith('w:') ? p?.worlds?.[k.slice(2)] : p?.regex?.[k.slice(2)];
    // 全局是什么不一定知道（升级前留下来的就是这张卡的）：一样的也列出来，写「全局也是它」
    const g = globalValue(k);
    const same = k === 'model' ? sameModel(now as ModelChoice, g as ModelChoice) : now === g;
    lines.push([k, name, show(k, now), same ? '全局也是它' : `全局：${show(k, g)}`]);
  }
  if (p?.directorChoice) lines.push(['directorChoice', '配图导演', p.directorChoice === 'st-main' ? '酒馆主连接' : '本卡单独选', '跟随星绘全局设置']);
  const persona = boundPersonas(info.avatar);
  const def = String(ctx().powerUserSettings?.default_persona ?? '');
  const pname = (id: string) => (ctx().powerUserSettings?.personas ?? {})[id] || id;
  if (persona.length) lines.push(['persona', '人设', persona.map(pname).join('、'), `全局：${def ? pname(def) : '酒馆里还没设默认人设'}`]);
  const theme = cardThemeOf(info.avatar);
  if (theme) lines.push(['theme', '美化', lookLabel(theme), `全局：${globalLookLabel()}`]);
  return lines;
}

function RevertRow({ info }: { info: CardInfo }) {
  void archiveVersion.value;
  void personaTick.value;
  const [busy, setBusy] = useState(false);
  const lines = differences(info);
  if (!lines.length) return null;
  const go = async () => {
    const text = `${lines.map(([, n, a, b]) => `${n}：${a}（${b}）`).join('\n')}\n\n角色卡里的世界书、正则、脚本不变；这个存档的背景不变。`;
    if (!await confirmText('这张卡改用全局设置？', text, '改用全局')) return;
    setBusy(true);
    try {
      const persona = boundPersonas(info.avatar);
      const theme = cardThemeOf(info.avatar);
      const undo = await revertCard(info.avatar);
      for (const id of persona) unbindPersona(id, info.avatar);
      const def = String(ctx().powerUserSettings?.default_persona ?? '');
      if (info.isCurrent && !ctx().chatMetadata?.persona && persona.length && def && def !== loaded.personas?.user_avatar) await switchUserAvatarSafely(def);
      if (theme) setCardTheme(info.avatar, info.name, null);
      toast('success', `已清除专用设置：${lines.map(([, n]) => n).join('、')}。点这里撤销。`, APP_NAME, {
        timeOut: 9000,
        onclick: async () => {
          await undo();
          for (const id of persona) bindPersona(id, info.avatar);
          if (info.isCurrent && !ctx().chatMetadata?.persona && persona[0]) await switchUserAvatarSafely(persona[0]);
          if (theme) setCardTheme(info.avatar, info.name, theme);
          archiveVersion.value++;
        },
      });
    } finally { setBusy(false); archiveVersion.value++; personaTick.value++; }
  };
  return (
    <div class="stm-revert-bar">
      <div class="stm-revert-head">
        <span>本卡已单独覆盖 <b>{lines.length}</b> 项（{lines.map(([, n]) => n).join('、')}）</span>
        <button type="button" class="stm-ghost-pill" disabled={busy} onClick={go}>
          <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 恢复跟随全局
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------- 页面 ---

/** `avatar`: show this card (a detail inside 全局管理); otherwise the dock's current / picked card. */
export function CardPage({ avatar: forced, embedded, page }: { avatar?: string; embedded?: boolean; page?: CurrentPage } = {}) {
  void archiveVersion.value;
  void statusTick.value;
  const [drawer, setDrawer] = useState<{ avatar: string; kind: 'notes' | 'edit' } | null>(null);
  const cur = currentCharacter();
  const avatar = forced ?? archiveTarget.value ?? cur?.avatar;
  useEffect(() => {
    setDrawer(null);
    if (avatar) void ensureFullCharacter(avatar).catch((error) => console.warn('[StarMap] load character failed', error));
  }, [avatar]);
  const f = avatar ? findChar(avatar) : null;
  if (page?.id === 'local') return <CardLocalContent view={page.view} info={f ? cardInfo(f.char) : undefined} onOpen={openCardLocal} onBack={backCurrent} />;
  if (!f) {
    if (ctx().groupId) return <Empty>群聊暂不支持单卡控制台，打开单人角色后查看。</Empty>;
    return (
      <Empty>
        <p>先打开一张角色卡，这里会显示它的配套环境。</p>
        <div class="stn-empty-actions">
          <button type="button" class="stn-btn" onClick={() => {
            (document.querySelector('#option_close_chat') as HTMLElement | null)?.click();
            panelOpen.value = false;
          }}>去角色书架</button>
        </div>
      </Empty>
    );
  }
  const info = cardInfo(f.char);
  if (!embedded && !forced) return <CurrentCard key={info.avatar} info={info} page={page} />;
  const activeDrawer = drawer?.avatar === info.avatar ? drawer.kind : null;
  const toggleDrawer = (kind: 'notes' | 'edit') => {
    setDrawer(activeDrawer === kind ? null : { avatar: info.avatar, kind });
  };
  return (
    <div class="stn-page stm-card-inspector">
      <CompanionTakeoverBanner />

      {/* 顶部竖版书封英雄卡（2:3 画幅，告别旧版方形头像 + 折叠来源条） */}
      <section class="stm-card-hero" data-stn-part="card">
        <CardHeader key={info.avatar} info={info} embedded={embedded}
          notesOpen={activeDrawer === 'notes'} onToggleNotes={() => toggleDrawer('notes')}
          descOpen={activeDrawer === 'edit'} onToggleDesc={() => toggleDrawer('edit')}
          onAvatarRotation={() => openDetail({ kind: 'character-avatar-rotation', id: info.avatar, name: info.name },
            embedded ? info.name : '本卡配套', undefined, embedded || shellActive.value ? undefined : () => openView('card'))} />
        {activeDrawer === 'edit' && <CardInlineEditor key={info.avatar} info={info} onClose={() => setDrawer((value) => value?.avatar === info.avatar && value.kind === 'edit' ? null : value)} />}
        {activeDrawer === 'notes' && (
          <div class="stm-card-notes-drawer">
            <SourceSection info={info} bare />
          </div>
        )}
      </section>

      {info.isCurrent && <AttentionBox char={f.char} />}
      {!info.isCurrent && <p class="stn-muted stn-other-note">进这张卡时自动应用以下专属配套。</p>}

      {/* 第一组：核心对话配套（统一无框分组列表，无重复「全局」小药丸，点行即改） */}
      <div class="stm-insp-block">
        <div class="stm-insp-eyebrow" data-stn-part="group-title">核心配套</div>
        <div class="stm-insp-surface stm-insp-core" data-stn-part="group">
          <PresetModelSection info={info} bare />
          <PersonaSetupSection info={info} bare />
          <IllustSetupRow info={info} />
          <VoiceSetupRow info={info} />
          <AcuSetupRows info={info} />
          <LookSetupRow info={info} />
        </div>
      </div>

      {/* 第二组：世界书、正则与脚本规则（收纳进同一块面板，告别多层灰盒子堆叠） */}
      <div class="stm-insp-block">
        <div class="stm-insp-eyebrow" data-stn-part="group-title">世界书与规则</div>
        <div class="stm-insp-surface stm-insp-rules" data-stn-part="group">
          <WorldSetupSection info={info} openWorld={(name) => openStarPortWorldbook(name, { asSheet: true })} cardBook={<CardBook info={info} />} />
          <RegexSetupSection info={info} openScoped={() => {
            if (info.isCurrent) {
              openStarPortRegex('character');
            } else {
              showSeg('regex', 'cards');
              openGlobal('regex', { asSheet: true });
            }
          }} />
          <ScriptsSetupSection info={info} />
          <PluginsSetupSection info={info} />
        </div>
      </div>

      <RevertRow info={info} />
    </div>
  );
}

type LocalProps = { info: CardInfo; page?: CurrentPage };

function CurrentHero({ info }: LocalProps) {
  void charFoldersTick.value;
  void greetingsTick.value;
  const folders = foldersOfCard(info.avatar);
  const char = findChar(info.avatar)?.char;
  const alts = char?.data?.alternate_greetings ?? char?.alternate_greetings;
  const count = Array.isArray(char?.first_messages) && char.first_messages.length
    ? char.first_messages.length : 1 + (Array.isArray(alts) ? alts.length : 0);
  return (
    <section class="stm-current-box stm-current-hero">
      <div class="stm-current-intro">
        <button type="button" class="stm-current-cover" aria-label="查看或更换封面" onClick={() => openCurrent({ id: 'cover' })}>
          <img src={thumbnailUrl(info.avatar)} alt="" />
        </button>
        <div class="stm-current-meta">
          <div class="stm-current-name">
            <b title={info.name}>{info.name}</b>
            <button type="button" class="stm-current-icon" aria-label="角色卡管理" aria-haspopup="dialog" onClick={() => openCurrent({ id: 'manage' })}>
              <i class="fa-solid fa-ellipsis" aria-hidden="true" />
            </button>
          </div>
          <div class="stm-current-credit">
            {info.creator && <><span class="stm-current-author" title={info.creator}>by {info.creator}</span><span aria-hidden="true">·</span></>}
            <button type="button" onClick={() => openCharFolderPicker(info.avatar)}>
              <span title={folders[0] || '未分类'}>{folders[0] || '未分类'}</span>
              <i class="fa-solid fa-chevron-right" aria-hidden="true" />
            </button>
          </div>
          <button type="button" class="stm-current-tags" onClick={() => openCurrent({ id: 'remarks' })}>
            {info.tags.length ? info.tags.map((tag) => '# ' + tag).join('　') : '备注与来源'}
          </button>
        </div>
      </div>
      <div class="stm-current-acts">
        <button type="button" onClick={() => openCurrent({ id: 'edit' })}><i class="fa-solid fa-pen-to-square" aria-hidden="true" /> 编辑设定</button>
        {info.isCurrent ? (
          <button type="button" onClick={() => openCurrent({ id: 'greetings' })}>
            <i class="fa-regular fa-comment" aria-hidden="true" /> 开场白{!info.shallow && ' · ' + count}
          </button>
        ) : (
          <button type="button" onClick={() => void withCardOpen(info, () => { archiveTarget.value = null; })}>
            <i class="fa-regular fa-comment" aria-hidden="true" /> 去聊天
          </button>
        )}
      </div>
    </section>
  );
}

function CurrentOriginal({ info }: LocalProps) {
  const credit = [info.creator && 'by ' + info.creator, info.version].filter(Boolean).join(' · ');
  return <>
    <section class="stm-current-box stm-current-pad">
      {credit && <p class="stm-current-credit">{credit}</p>}
      <CardInlineEditor info={info} original onClose={backCurrent} />
    </section>
    <section class="stm-current-box">
      {info.isCurrent && <CurrentLine icon="comment" label="开场白" onClick={() => openCurrent({ id: 'greetings' })} />}
      <CurrentLine icon="book-open" label="世界书" value={cardWorldCount(info) + ' 本'} onClick={() => openCurrent({ id: 'worlds' })} />
      <CurrentLine icon="note-sticky" label="备注与来源" value={info.tags.join('、')} onClick={() => openCurrent({ id: 'remarks' })} />
    </section>
  </>;
}

function CurrentPick({ info, field }: LocalProps & { field: Extract<CurrentPage, { id: 'pick' }>['field'] }) {
  if (field === '对话模型' && !modelsApply()) return (
    <CurrentLine icon="plug" label="连接与模型" onClick={() => openCardLocal({ kind: 'models' })} />
  );
  return (
    <CardPickerField.Provider value={{ field, onBack: backCurrent }}>
      {field === '用户人设' && <PersonaSetupSection info={info} bare primaryOnly />}
      {(field === '对话预设' || field === '对话模型') && <PresetModelSection info={info} bare primaryOnly />}
      {field === '生图画风' && <IllustSetupRow info={info} />}
      {field === '角色配音' && <VoiceSetupRow info={info} />}
      {field === '界面美化' && <LookSetupRow info={info} primaryOnly />}
    </CardPickerField.Provider>
  );
}

function CurrentCard({ info, page }: LocalProps) {
  switch (page?.id) {
    case 'edit': return <div class="stm-current-box stm-current-edit"><CardInlineEditor info={info} onClose={backCurrent} /></div>;
    case 'remarks': return <div class="stm-current-box stm-current-pad">
      {info.tags.length > 0 && <p class="stm-current-all-tags">{info.tags.map((t) => '# ' + t).join('　')}</p>}
      <SourceSection info={info} bare />
    </div>;
    case 'original': return <CurrentOriginal info={info} />;
    case 'rotation': return <AvatarRotationWorkspace target={{ kind: 'character', id: info.avatar }}
      name={info.name} avatarUrl={'/characters/' + encodeURIComponent(info.avatar)} />;
    case 'manage': case 'cover': return <CardActionsMenu info={info} inline={page.id}
      onAvatarRotation={() => openCurrent({ id: 'rotation' })} />;
    case 'worlds': return <div class="stm-current-box stm-current-rules">
      <WorldSetupSection info={info} defaultOpen openWorld={(name) => openCardLocal({ kind: 'world', name })} cardBook={<CardBook info={info} />} />
    </div>;
    case 'rules': return <div class="stm-current-box stm-current-rules">
      <RegexSetupSection info={info} openScoped={() => openCardLocal({ kind: 'regex', scope: 'character' })} />
      <ScriptsSetupSection info={info} />
      <PluginsSetupSection info={info} />
      {!thInstalled() && <CurrentLine icon="code" label="脚本管理" onClick={() => openCardLocal({ kind: 'scripts' })} />}
    </div>;
    case 'conversation': return <div class="stm-current-box">
      <PresetModelSection info={info} bare />
      <CurrentLine icon="plug" label="连接与模型" onClick={() => openCardLocal({ kind: 'models' })} />
      <CurrentLine icon="sliders" label="预设与生成参数" onClick={() => openCardLocal({ kind: 'preset', tab: 'params' })} />
    </div>;
    case 'appearance': return <div class="stm-current-box">
      <LookSetupRow info={info} />
      <CurrentLine icon="images" label="背景画廊" onClick={() => openCardLocal({ kind: 'backgrounds' })} />
    </div>;
    case 'pick': return <CurrentPick info={info} field={page.field} />;
    default: return <CurrentBindings info={info} all={page?.id === 'all'} />;
  }
}

function CurrentBindings({ info, all }: LocalProps & { all: boolean }) {
  void avatarRotationTick.value;
  const enabled = avatarRotation({ kind: 'character', id: info.avatar }).enabled;
  const profile = all ? profileOf(info.avatar) : undefined;
  return (
    <div class="stm-current-home">
      {!all && <>
        <CompanionTakeoverBanner />
        <CurrentHero info={info} />
        {info.isCurrent ? <AttentionBox char={findChar(info.avatar)?.char} /> :
          <p class="stn-muted">打开这张卡聊天时才会应用专用设置。
            {currentCharacter() && <button type="button" class="stn-linkbtn" onClick={() => { archiveTarget.value = null; }}>回到当前卡</button>}
          </p>}
      </>}
      <div class="stm-current-section">
        <b>{all ? '对话' : '对话设置'}</b>
        {!all && <button type="button" onClick={() => openCurrent({ id: 'all' })}>全部设置 <i class="fa-solid fa-chevron-right" aria-hidden="true" /></button>}
      </div>
      <section class="stm-current-box">
        <PersonaSetupSection info={info} bare primaryOnly={!all} />
        <PresetModelSection info={info} bare primaryOnly={!all} />
        {!modelsApply() && <CurrentLine icon="cube" label="模型" value="连接与模型" onClick={() => openCardLocal({ kind: 'models' })} />}
        <CurrentLine icon="book-open" label="世界书" value={cardWorldCount(info) + ' 本'} onClick={() => openCurrent({ id: 'worlds' })} />
      </section>
      <div class="stm-current-section"><b>{all ? '外观与声音' : '本卡偏好'}</b></div>
      <section class="stm-current-box">
        <IllustSetupRow info={info} />
        <VoiceSetupRow info={info} />
        <LookSetupRow info={info} primaryOnly={!all} />
        {all && <div class="stm-current-director"><CardDirectorConnection avatar={info.avatar} onManage={() => openCardLocal({ kind: 'models' })} /></div>}
      </section>
      {all && (hasAcuDatabaseAvailable() || profile?.acuTemplate || profile?.acuPlot) && <>
        <div class="stm-current-section"><b>记录与推进</b></div>
        <section class="stm-current-box"><AcuSetupRows info={info} /></section>
      </>}
      <div class="stm-current-section"><b>{all ? '规则与扩展' : '工具与规则'}</b></div>
      <section class="stm-current-box">
        {all ? <>
          <CurrentLine icon="code" label="正则" onClick={() => openCardLocal({ kind: 'regex', scope: 'character' })} />
          <CurrentLine icon="layer-group" label="脚本" onClick={() => openCardLocal({ kind: 'scripts' })} />
          <CurrentLine icon="link" label="依赖插件" onClick={() => openCurrent({ id: 'rules' })} />
        </> : <>
          <CurrentLine icon="code" label="正则、脚本与依赖" onClick={() => openCurrent({ id: 'rules' })} />
          <CurrentLine icon="note-sticky" label="备注与来源" onClick={() => openCurrent({ id: 'remarks' })} />
          <CurrentLine icon="arrows-rotate" label="头像轮换" value={enabled ? '已开启' : '未开启'} onClick={() => openCurrent({ id: 'rotation' })} />
        </>}
      </section>
      <RevertRow info={info} />
    </div>
  );
}
