/** 本卡里的次级入口。复用编辑器，不启动第二套星航台、不改全局导航栈。 */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { matchSearch } from '../../core/text';
import { useVisibleTheme } from './useVisibleTheme';
import type { StTheme } from '../../look/look';
import { syncThemeCatalogue } from '../../look/themeCatalog';
import { builtInLooks, stThemes, themesLoading, useBuiltInLook, useStTheme } from '../../look/look';
import { cardThemeOf, globalLookLabel, lookLabel, STN_LOOK } from '../../look/cardLook';
import { currentCharacter } from '../../st/st';
import { personaIds, personaName, personaThumb, personaTitle } from '../../st/personas';
import { archiveVersion, setCardTheme, type CardInfo } from '../../tools/cards/cards';
import { cardGroup, currentGroups, presetGroup, thInstalled } from '../../tools/scripts/th';
import { illustStudioTab, voiceStudioTab } from '../views';
import { ApiModelsPage } from './ApiModelsPage';
import { ApiSearch } from './ApiV5Parts';
import { AvatarRotationWorkspace } from './AvatarRotationPage';
import { BackgroundGalleryPanel } from './BackgroundGalleryPanel';
import { CardLocalNav, CardPickerField, type CardLocalView, type LocalNavigation } from './CardLocalNav';
import { CardLocalWorkbench, localPresetName } from './CardLocalWorkbench';
import { PersonaNew } from './GlobalToolbox';
import { IllustGlobalPage } from './IllustGlobalPage';
import { PluginsPage } from './PluginsPage';
import { RegexHubSection, SubRegexManagerModal } from './RegexHubSection';
import { NodeRows, ScriptsMainCard } from './ScriptsPage';
import { VoiceStudioPage } from './VoiceStudioPage';
import './cardLocalViews.css';

export function CardLocalPicker({ field, onBack, children }: { field: string; onBack: () => void; children: ComponentChildren }) {
  return <CardPickerField.Provider value={{ field, onBack }}>{children}</CardPickerField.Provider>;
}

function LocalScripts({ info }: { info?: CardInfo }) {
  const [scope, setScope] = useState<'character' | 'preset' | 'global'>(info ? 'character' : 'global');
  if (!thInstalled()) return <p class="stn-muted">脚本需要酒馆助手。请先安装并启用它。</p>;
  const preset = localPresetName(info);
  const group = scope === 'character' ? info && cardGroup(info.avatar)
    : scope === 'preset' ? preset && presetGroup(preset) : currentGroups('global')[0];
  return <div class="stn-page">
    <div data-stn-part="segments" class="stm-cl-script-scopes" role="tablist" aria-label="脚本范围">
      {([['character', '角色卡'], ['preset', '预设'], ['global', '全局']] as const).map(([key, label]) =>
        <button type="button" key={key} role="tab" class={scope === key ? 'active' : ''} aria-selected={scope === key}
          disabled={key === 'character' && !info || key === 'preset' && !preset} onClick={() => setScope(key)}>{label}</button>)}
    </div>
    {!group ? <p class="stn-muted">没有找到对应的脚本列表。</p>
      : !group.editable ? <><p class="stn-muted">正在查看「{group.label}」。进入这张卡的聊天后才能修改脚本。</p><NodeRows g={group} /></>
      : <ScriptsMainCard key={scope + group.key} g={group} />}
  </div>;
}

function LocalThemeColors({ row }: { row: StTheme }) {
  const { ref, doc } = useVisibleTheme(row);
  const colors = [doc?.blur_tint_color, doc?.chat_tint_color, doc?.main_text_color, doc?.quote_text_color];
  return <>
    <small>{doc?.custom_css ? '含自定义样式' : '酒馆主题'}</small>
    <span ref={ref} aria-hidden="true" style={{minHeight:12}}>{colors.map(color => color && <i style={{ backgroundColor: color }} />)}</span>
  </>;
}

function LocalThemes({ info, selected, onOpen }: { info?: CardInfo; selected?: string; onOpen: LocalNavigation['onOpen'] }) {
  void archiveVersion.value;
  const [q, setQ] = useState('');
  useEffect(() => { void syncThemeCatalogue(); }, []);
  const own = info && cardThemeOf(info.avatar);
  const items = [
    ...builtInLooks().map(l => ({ name: STN_LOOK + l.id, desc: l.desc, colors: [l.preview.canvas, l.preview.panel, l.preview.text, l.preview.sub] })),
    ...stThemes.value.map(row => ({ name: row.name, row })),
  ];
  const list = items.filter(item => selected ? selected === item.name : matchSearch(q, lookLabel(item.name)));
  const apply = (name: string) => {
    if (info) { setCardTheme(info.avatar, info.name, name); return; }
    if (name.startsWith(STN_LOOK)) void useBuiltInLook(name.slice(STN_LOOK.length));
    else void useStTheme(name);
  };
  return <div class="stn-page">
    <p class="stn-muted">{info ? '只为「' + info.name + '」选择主题。' : '这里修改全局主题。'}全局：{globalLookLabel()}</p>
    {info && own && <button type="button" class="stn-btn stn-btn-small" onClick={() => setCardTheme(info.avatar, info.name, null)}>跟随全局</button>}
    {!selected && <ApiSearch value={q} onChange={setQ} placeholder="搜索主题" />}
    {!list.length && <p class="stn-muted">{themesLoading.value ? '正在读取主题…' : '没有找到主题。'}</p>}
    {list.map(item => <div class="stm-cl-theme" key={item.name}>
      <div><strong>{lookLabel(item.name)}</strong>{'row' in item ? <LocalThemeColors row={item.row} /> : <>
        <small>{item.desc}</small>
        <span aria-hidden="true">{item.colors.map(color => color && <i style={{ backgroundColor: color }} />)}</span>
      </>}</div>
      {selected ? <button type="button" class="stn-btn stn-btn-small" disabled={own === selected}
        onClick={() => apply(item.name)}>{info ? (own === selected ? '本卡已用' : '本卡使用') : '全局使用'}</button>
        : <button type="button" class="stn-btn stn-btn-small" onClick={() => onOpen({ kind: 'theme', name: item.name })}>{own === item.name ? '本卡已用' : '详情'}</button>}
    </div>)}
  </div>;
}

type Props = LocalNavigation & { view: CardLocalView; info?: CardInfo };

function LocalPage({ view, info, onOpen, onBack }: Props) {
  const other = info && (!info.isCurrent || currentCharacter()?.avatar !== info.avatar);
  useLayoutEffect(() => {
    if (other) return;
    if (view.kind === 'illust' && view.tab) illustStudioTab.value = view.tab;
    if (view.kind === 'voice' && view.tab) voiceStudioTab.value = view.tab;
  }, [view, other]);
  switch (view.kind) {
    case 'preset': case 'world': case 'personas': return <CardLocalWorkbench view={view} info={info} />;
    case 'persona-new': return <PersonaNew forCard={view.forCard} forChat={view.forChat} onCancel={onBack}
      onCreated={id => { onBack(); onOpen({ kind: 'personas', id }); }} />;
    case 'persona-avatar-rotation': return personaIds().includes(view.id)
      ? <AvatarRotationWorkspace target={{ kind: 'persona', id: view.id }} name={personaName(view.id)} title={personaTitle(view.id)} avatarUrl={personaThumb(view.id)} />
      : <p class="stn-muted">这个人设已经不在衣柜里了。</p>;
    case 'models': return <ApiModelsPage />;
    case 'scripts': return <LocalScripts info={info} />;
    case 'plugins': return <PluginsPage />;
    case 'regex': {
      const scope = view.scope ?? (info ? 'character' : 'global');
      if (other && scope === 'character') return <SubRegexManagerModal kind="card" targetKey={info.avatar} label={info.name} onClose={onBack} />;
      if (other && scope === 'preset') {
        const preset = localPresetName(info);
        return preset ? <SubRegexManagerModal kind="preset" targetKey={preset} label={preset} onClose={onBack} />
          : <p class="stn-muted">这张卡还没有指定预设。</p>;
      }
      if (scope === 'character' && !info) return <p class="stn-muted">请先选择一张角色卡。</p>;
      return <RegexHubSection initialScope={scope} initialId={view.id} globalOnly={Boolean(other)} />;
    }
    case 'looks': case 'theme': return <LocalThemes selected={view.kind === 'theme' ? view.name : undefined} info={info} onOpen={onOpen} />;
    case 'backgrounds': case 'illust': case 'voice':
      if (other) return <p class="stn-muted">请先进入「{info.name}」的聊天，以免改到正在聊的角色。</p>;
      if (view.kind === 'backgrounds') return <BackgroundGalleryPanel />;
      return view.kind === 'voice' ? <VoiceStudioPage compact /> : <IllustGlobalPage />;
  }
}

export function CardLocalContent(props: Props) {
  const { view, info, onOpen, onBack } = props;
  // 工作台和衣柜有自己的编辑目标；刷新角色档案时，不能卸载仍在编辑的草稿。
  const target = ['preset', 'world', 'personas', 'persona-new'].includes(view.kind) ? null : info?.avatar;
  return <CardLocalNav.Provider value={{ onOpen, onBack }}>
    <div class="stm-card-local" data-local-view={view.kind}>
      <LocalPage key={JSON.stringify([target, view])} {...props} />
    </div>
  </CardLocalNav.Provider>;
}
