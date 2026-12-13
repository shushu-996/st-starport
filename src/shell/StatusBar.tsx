/**
 * 聊天里的状态栏（像 Mac 菜单栏右上角）：现在用的预设、模型、世界书、人设，一眼看到。
 * 每一项只露一点点字——够看出「不是空的」「是不是那个」就行，完整的在鼠标悬停的提示里。
 * 和这张卡专用的（或它专用预设的预设专用模型）不一样时，前面亮一个琥珀色小点；点一下打开酒馆对应的面板。
 */
import { ctx, currentCharacter, loaded, settings } from '../st/st';
import { currentPresetName, cardInfo } from '../tools/cards/cards';
import { currentBookScopes } from '../tools/flow/capture';
import { activeConnection, currentModel, modelLabel, modelsApply, sameModel } from '../tools/model';
import { presetModel } from '../tools/env/setup';
import { sourcesTick } from '../tools/sources';
import { working } from '../st/busy';
import { isStarPortTileActive, resolveStarPortRouteForDrawer, type RoutableDrawerKey } from '../core/topbarRoute';
import { activeLooksSubMode, closeSheet, globalTab, openGlobal, sheetOpen, sheetStandaloneIllust, sheetStandaloneMemory, sheetStandaloneVoice } from '../ui/views';
import { openDrawer, openDrawers, type DrawerKey } from './drawers';
import { nativeDrawersOn } from './nativeMode';
import { planForView, statusTick } from './EnvStatus';
import { apiOnline, chatTick, personaTick } from './Shell';
import { personaThumb } from '../st/personas';
import { togglePersonaPopover } from '../ui/PersonaQuickPopover';
import { ChatAvatar } from './ChatAvatar';

interface ItemProps {
  kind: string;
  icon?: string;
  personaAvatar?: string;
  text: string;
  title: string;
  warn?: string;
  badge?: string;
  drawer: DrawerKey;
  /** 正在换：图标换成转圈 */
  busy?: boolean;
  /** 点了不开酒馆面板、做别的（人设：打开轻量快切浮层） */
  onOpen?: (el: HTMLElement) => void;
}

function Item({ kind, icon, personaAvatar, text, title, warn, badge, drawer, busy, onOpen }: ItemProps) {
  const useNative = nativeDrawersOn.value;
  const hubOpen = sheetOpen.value && !sheetStandaloneIllust.value && !sheetStandaloneVoice.value && !sheetStandaloneMemory.value;
  const active = onOpen
    ? false
    : useNative
      ? openDrawers.value.includes(drawer)
      : isStarPortTileActive(drawer as RoutableDrawerKey, {
          hubOpen,
          globalTab: globalTab.value,
          looksSubMode: activeLooksSubMode.value,
        });
  return (
    <button
      type="button"
      class={`stn-stat stn-stat-${kind} ${warn ? 'warn' : ''} ${active ? 'active' : ''}`}
      title={warn ? `${title}\n${warn}` : title}
      aria-busy={busy || undefined}
      onClick={(e) => {
        if (onOpen) {
          onOpen(e.currentTarget as HTMLElement);
          return;
        }
        if (useNative) {
          openDrawer(drawer);
          return;
        }
        if (active) {
          closeSheet();
          return;
        }
        const route = resolveStarPortRouteForDrawer(drawer as RoutableDrawerKey);
        openGlobal(route.tab, { asSheet: true });
      }}
    >
      {busy ? <span class="stn-spin stn-stat-spin" role="status" aria-label="正在换" />
        : personaAvatar ? <ChatAvatar className="stn-stat-img" target={{ kind: 'persona', id: personaAvatar }} fallback={personaThumb(personaAvatar)} />
        : <i class={`fa-solid ${icon} fa-fw`} />}
      <span class="stn-stat-text">{text}</span>
      {badge && <i class={`fa-solid ${badge} stn-stat-badge`} />}
      {warn && <span class="stn-stat-dot" />}
    </button>
  );
}

const PERSONA_SOURCE: Record<string, { icon: string; label: string }> = {
  chat: { icon: 'fa-lock', label: '锁定在这个聊天' },
  character: { icon: 'fa-link', label: '绑定了这张卡' },
  group: { icon: 'fa-link', label: '绑定了这个群聊' },
  default: { icon: 'fa-star', label: '默认人设' },
};

/**
 * 顶栏（电脑状态栏、手机右上角人设头像）点人设：
 * 直接在头像下方弹出轻量「人设快切浮层」（分组/快照秒切 + 一键进衣柜），不再跳右侧角色档案页。
 */
export function openPersonaPicker(anchor?: HTMLElement | null): void {
  togglePersonaPopover(anchor ?? null);
}

/** The persona in use and why it was picked (same order ST uses: chat lock > card/group > default). */
export function personaStatus(): { name: string; avatar: string; source: string } {
  const c = ctx();
  const avatar = String(loaded.personas?.user_avatar ?? '');
  const pu = c.powerUserSettings ?? {};
  const name = String(c.name1 ?? pu.personas?.[avatar] ?? '');
  let source = '';
  if (avatar && c.chatMetadata?.persona === avatar) source = 'chat';
  else {
    const char = currentCharacter();
    const target = c.groupId ? { type: 'group', id: c.groupId } : char ? { type: 'character', id: char.avatar } : null;
    const conns: { type: string; id: string }[] = pu.persona_descriptions?.[avatar]?.connections ?? [];
    const lukerDedicated: { avatar?: string }[] = char?.data?.extensions?.luker?.dedicated_personas ?? [];
    const inLuker = Array.isArray(lukerDedicated) && lukerDedicated.some((e) => String(e?.avatar ?? '').trim() === avatar);
    if (inLuker && char) source = 'character';
    else if (target && conns.some((x) => x.type === target.type && x.id === target.id)) source = target.type;
    else if (avatar && pu.default_persona === avatar) source = 'default';
  }
  return { name, avatar, source };
}

export function StatusBar() {
  void chatTick.value;
  void personaTick.value;
  void statusTick.value;
  void sourcesTick.value;
  void openDrawers.value; // a change made in ST's panel shows up when the panel closes
  const c = ctx();
  const char = currentCharacter();
  if (!char && !c.groupId) return null;
  const info = char ? cardInfo(char) : null;
  const s = settings();

  // 预设
  const preset = currentPresetName();
  const recPreset = info?.preset?.name;
  const presetWarn = recPreset && recPreset !== preset ? `这张卡专用「${recPreset}」` : undefined;

  // 模型
  const model = modelsApply() ? currentModel() : null;
  const cardModel = char ? s.profiles[char.avatar]?.model : undefined;
  const wantModel = cardModel ?? (char && recPreset ? presetModel(recPreset) ?? undefined : undefined);
  const conn = activeConnection();
  const modelWarn = !apiOnline.value ? 'API 没连上' : wantModel && !sameModel(wantModel, model) ? `${cardModel ? '这张卡专用' : '预设专用'} ${modelLabel(wantModel)}` : undefined;
  const shortModel = conn.model ? conn.model.split('/').pop()! : '没选模型';

  // 世界书
  const w = worldStatus();

  // 人设
  const p = personaStatus();
  const src = PERSONA_SOURCE[p.source];

  return (
    <div class="stn-statusbar" aria-label="现在用的预设、模型、世界书和人设">
      <Item kind="preset" drawer="preset" icon="fa-sliders" text={preset || '无'} title={`预设：${preset || '（没有）'}`} warn={presetWarn} busy={working.value.has('preset')} />
      <Item kind="model" drawer="api" icon="fa-plug" text={shortModel} title={`API：${conn.api}\n模型：${conn.model || '（没选）'}`} warn={modelWarn} busy={working.value.has('model')} />
      <Item kind="world" drawer="worldinfo" icon="fa-book-atlas" text={w.count ? String(w.count) : '无'} title={w.title} warn={w.warn} />
      {p.avatar && (
        <Item
          kind="persona" drawer="persona"
          onOpen={openPersonaPicker}
          personaAvatar={p.avatar}
          text={p.name || '人设'}
          badge={src?.icon}
          title={`人设：${p.name}\n${src ? src.label : '手动选的，没有绑定'}`}
        />
      )}
    </div>
  );
}

/** How many books are loaded, which, and whether a stray one is on. */
export function worldStatus(): { count: number; title: string; warn?: string } {
  void chatTick.value;
  void statusTick.value;
  const char = currentCharacter();
  const scopes = currentBookScopes();
  const books = [...new Set([...scopes.character, ...scopes.chat, ...scopes.persona, ...scopes.global])];
  const stray = char ? planForView(char).worldsOff : [];
  const worldWarn = stray.length ? `全局开着别的卡的世界书：${stray.join('、')}` : undefined;
  const worldTitle = books.length
    ? ['这张卡', '这个聊天', '用户人设', '全局'].map((label, i) => {
      const list = [...[scopes.character, scopes.chat, scopes.persona, scopes.global][i]];
      return list.length ? `${label}：${list.join('、')}` : '';
    }).filter(Boolean).join('\n')
    : '现在没有加载世界书';

  return { count: books.length, title: `世界书（${books.length} 本）\n${worldTitle}`, warn: worldWarn };
}
