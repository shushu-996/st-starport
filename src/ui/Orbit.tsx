import { OrbitWorld } from './OrbitWorld';
import { OrbitHosting } from './OrbitHosting';
import { useEffect, useState } from 'preact/hooks';
import { ctx } from '../st/st';
import { listSubApiChannelOptions } from '../tools/illust/engine';
import {
  addOrbitManualActor,
  advance,
  deleteOrbitEvent,
  getOrbitGlobalConfig,
  orbitBusy,
  orbitError,
  orbitKey,
  orbitNotice,
  orbitScene,
  orbitTick,
  previewOrbitSurfacingCues,
  readOrbit,
  removeOrbitManualActor,
  replyCount,
  resetCurrentChatOrbit,
  resolveEffectiveOrbitConfig,
  saveOrbit,
  setOrbitActorTier,
  stopOrbit,
  toggleOrbitActorPause,
  toggleOrbitGlobalPause,
  undoOrbit,
  updateOrbitActorOverrides,
  updateOrbitEvent,
  updateOrbitGlobalConfig,
} from '../tools/orbit';
import {
  ORBIT_ACTIVITY_LABELS,
  ORBIT_LIFECYCLE_LABELS,
  ORBIT_NATURE_LABELS,
  ORBIT_OUTCOME_LABELS,
  ORBIT_POSTURE_LABELS,
  ORBIT_SOURCE_LABELS,
  ORBIT_SURFACING_LABELS,
  ORBIT_TIER_LABELS,
  projectActorKnowledge,
  scrubSecretClue,
  selectOrbitSchedule,
  validOrbitStages,
  type Actor,
  type OrbitEpistemicNature,
  type OrbitFact,
  type OrbitGrant,
  type OrbitLifecycle,
  type OrbitSurfacingChannel,
  type OrbitTier,
} from '../core/orbit';
import { Empty, fmtTokens, Tag, Toggle } from './common';
import { MemoryModelPicker } from './pages/MemoryModelPicker';
import { SearchField } from './SearchField';
import { SheetDock } from './SheetDock';
import {
  requestedOrbitTimeline,
  openStarMemory,
  openStarOrbit,
  orbitStudioTab,
  requestedOrbitPerson,
  type OrbitStudioTab,
} from './views';
import './orbit.css';

/** 兼容所有既有调用入口（星港顶栏、星忆按钮、六格快捷栏、命令路由） */
export function openOrbit(person = ''): void {
  openStarOrbit(person);
}

type IconName = 'pulse' | 'users' | 'eye' | 'gear' | 'star' | 'lock' | 'chevron' | 'undo';

function OrbitIcon({ name, class: cls = '' }: { name: IconName; class?: string }) {
  if (name === 'star') {
    return (
      <svg class={`orb-svg ${cls}`} width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z" />
      </svg>
    );
  }
  return (
    <svg
      class={`orb-svg ${cls}`}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {name === 'pulse' && <path d="M3 12h4l2.5-6 5 12 2.5-6H21" />}
      {name === 'users' && (
        <>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
          <circle cx="17" cy="9" r="2.4" />
          <path d="M16 14.5c2.4.3 4.5 1.9 4.5 4.5" />
        </>
      )}
      {name === 'eye' && (
        <>
          <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
          <circle cx="12" cy="12" r="2.8" />
        </>
      )}
      {name === 'gear' && (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1Z" />
        </>
      )}
      {name === 'lock' && (
        <>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </>
      )}
      {name === 'chevron' && <path d="m9 6 6 6-6 6" />}
      {name === 'undo' && (
        <>
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </>
      )}
    </svg>
  );
}

function tierTone(tier?: OrbitTier): 'accent' | 'ok' | undefined {
  if (tier === 'core') return 'accent';
  if (tier === 'normal') return 'ok';
  return undefined;
}

function lifecycleTone(lc: OrbitLifecycle): 'warn' | 'accent' | 'ok' {
  if (lc === 'candidate') return 'warn';
  if (lc === 'confirmed') return 'ok';
  return 'accent';
}

function natureTone(nature: OrbitEpistemicNature): 'ok' | 'accent' | 'warn' | 'bad' | undefined {
  if (nature === 'fact') return 'ok';
  if (nature === 'cognition') return 'accent';
  if (nature === 'inference') return 'warn';
  if (nature === 'rumor') return 'bad';
  return undefined;
}

export function OrbitPage() {
  void orbitTick.value;
  const tab = orbitStudioTab.value;
  const key = orbitKey();
  const hasChat = Boolean(key && Array.isArray(ctx()?.chat) && ctx().chat.length > 0);

  const switchTab = (next: OrbitStudioTab) => {
    orbitStudioTab.value = next;
  };

  return (
    <div class="stn-page stm-orbit-workspace">
      <SheetDock class="stm-resource-tabs" role="tablist" aria-label="星轨工作台">
        {(
          [
            ['feed', '动态', 'pulse'],
            ['actors', '人物', 'users'],
            ['knowing', '事件', 'eye'],
            ['settings', '设置', 'gear'],
          ] as const
        ).map(([id, label, icon]) => (
          <button
            type="button"
            key={id}
            role="tab" aria-selected={tab === id}
            onClick={() => switchTab(id)}
          >
            <OrbitIcon name={icon} class="orb-tab-icon" />
            <span>{label}</span>
          </button>
        ))}
      </SheetDock>

      <div class="orb-root">
        {!hasChat && tab !== 'settings' ? (
          <div data-stn-part="card" class="orb-group orb-pad">
            <Empty>请先打开一段角色或群聊对话，星轨会自动识别离场人物与世界动态。</Empty>
            <div class="orb-inline-end">
              <button type="button" data-stn-action="text" class="orb-link-btn" onClick={() => switchTab('settings')}>
                先去配置独立副 API ›
              </button>
            </div>
          </div>
        ) : tab === 'feed' ? (
          <OrbitFeedSection onSwitchTab={switchTab} />
        ) : tab === 'actors' ? (
          <OrbitActorsSection key={key} onSwitchTab={switchTab} />
        ) : tab === 'knowing' ? (
          <OrbitKnowingSection key={key} />
        ) : (
          <OrbitSettingsSection key={key} hasChat={hasChat} />
        )}
      </div>
    </div>
  );
}

function OrbitFeedSection({ onSwitchTab }: { onSwitchTab: (t: OrbitStudioTab) => void }) {
  const state = readOrbit();
  const scene = orbitScene(state);
  const eff = resolveEffectiveOrbitConfig(state);
  const busy = orbitBusy.value;
  const err = orbitError.value;
  const notice = orbitNotice.value;

  const [lifecycleFilter, setLifecycleFilter] = useState<'all' | OrbitLifecycle>('all');
  const [editingFactId, setEditingFactId] = useState<string>('');
  const [editWhere, setEditWhere] = useState('');
  const [editSummary, setEditSummary] = useState('');

  const channels = listSubApiChannelOptions().filter((c) => c.isSubApi && c.id !== 'auto-sub');
  const activeChannel = channels.find((c) => c.id === eff.channel);
  const channelReady = Boolean(activeChannel);

  const offscreen = scene.actors;
  const allRoster = scene.allRoster ?? offscreen;
  const schedule = selectOrbitSchedule(scene, {
    interval: eff.interval || 2,
    ensembleEnabled: eff.ensembleEnabled,
  });
  const previewCues = previewOrbitSurfacingCues(state);
  const remaining = eff.interval > 0 ? Math.max(0, eff.interval - replyCount(state)) : 0;

  const persistedFacts = (scene.facts ?? [])
    .filter((f) => f.origin !== 'starmem')
    .slice()
    .reverse();

  const filteredFacts =
    lifecycleFilter === 'all'
      ? persistedFacts
      : persistedFacts.filter((f) => f.lifecycle === lifecycleFilter);

  const counts = {
    all: persistedFacts.length,
    candidate: persistedFacts.filter((f) => f.lifecycle === 'candidate').length,
    occurred: persistedFacts.filter((f) => f.lifecycle === 'occurred').length,
    confirmed: persistedFacts.filter((f) => f.lifecycle === 'confirmed').length,
  };

  const handleToggleAuto = (on: boolean) => {
    const globalCfg = getOrbitGlobalConfig();
    if (on) {
      const localOnly = state.channel && !globalCfg.channel;
      if (!globalCfg.enabled || (!localOnly && !eff.interval)) {
        updateOrbitGlobalConfig({ enabled: true, interval: localOnly ? globalCfg.interval : globalCfg.interval || 2 });
      }
      if (state.paused || (localOnly && !eff.interval)) {
        saveOrbit({ ...state, paused: false, interval: localOnly ? state.interval || 2 : state.interval });
      }
    } else {
      toggleOrbitGlobalPause(true);
    }
  };

  const paceText = !channelReady
    ? '待绑定副 API'
    : !eff.enabled
    ? '本档已暂停'
    : eff.interval === 0
    ? '仅手动推进'
    : remaining > 0
    ? `再聊 ${remaining} 楼推进`
    : '下条回复后推进';

  return (
    <>
      <section data-stn-part="card" class="orb-group orb-status-card" aria-label="自动运行状态">
        <div class="orb-status-top">
          <div class="orb-status-meta">
            <div class="orb-status-switch">
              <Toggle
                checked={eff.enabled && channelReady && eff.interval > 0}
                onChange={handleToggleAuto}
                disabled={!channelReady}
                title={eff.enabled && eff.interval && channelReady ? '星轨自动推进已开启' : '点击恢复自动推进'}
              />
              <b>{busy ? '正在后台推演…' : eff.enabled && channelReady && eff.interval > 0 ? '星轨自动运行中' : '自动推进已暂停'}</b>
            </div>
            <small class="orb-num">
              {scene.time || '时间跟随正文'}
              {scene.stageLocation ? ` · ${scene.stageLocation}` : ''}
              {` · 离场 ${offscreen.length} 人 · ${paceText}`}
            </small>
          </div>

          <div class="orb-status-actions">
            {busy ? (
              <button data-stn-intent="stop" type="button" class="stn-btn stn-btn-small stn-btn-danger" onClick={stopOrbit}>
                停止
              </button>
            ) : (
              <button
                type="button"
                class="stn-btn stn-btn-small stn-btn-primary"
                disabled={!channelReady || !schedule}
                title={
                  !channelReady
                    ? '请先在设置页选择副 API'
                    : !schedule
                    ? '当前暂无可推进的离场人物'
                    : `立即推演：${schedule.primary.name}${schedule.partner ? ' · ' + schedule.partner.name : ''}`
                }
                onClick={() => void advance()}
              >
                <OrbitIcon name="star" />
                <span>推进一次</span>
              </button>
            )}
          </div>
        </div>

        {!channelReady && (
          <button type="button" class="orb-alert is-warn" onClick={() => onSwitchTab('settings')}>
            <span>尚未选择独立副 API（一次配置跨存档自动运行，不回退主 API）</span>
            <span class="orb-alert-act">去设置 ›</span>
          </button>
        )}

        {err && (
          <div class="orb-alert is-err" role="alert">
            <span>副 API 请求异常：{err}</span>
            <button type="button" data-stn-action="text" class="orb-link-btn" onClick={() => onSwitchTab('settings')}>
              查看记录 ›
            </button>
          </div>
        )}

        {!err && notice && (
          <div class="orb-alert is-info">
            <span>{notice}</span>
          </div>
        )}

        <div class="orb-status-foot">
          <button type="button" class="orb-foot-link orb-num" onClick={() => onSwitchTab('knowing')}>
            待回流线索 {previewCues.length} 条 ›
          </button>
          <div class="orb-foot-right">
            {persistedFacts.length > 0 && !busy && (
              <button type="button" class="orb-foot-link" onClick={() => undoOrbit()}>
                撤回上轮
              </button>
            )}
            <button type="button" class="orb-foot-link" onClick={() => { requestedOrbitTimeline.value = 'all'; openStarMemory('archive'); }}>
              星忆时间树 ›
            </button>
          </div>
        </div>
      </section>

      <div class="orb-sec-head">
        <b>正在发生的事件</b>
        {persistedFacts.length > 0 && (
          <div data-stn-part="segments" class="orb-seg" role="group" aria-label="按事件阶段筛选">
            {(
              [
                ['all', `全部 ${counts.all}`],
                ['candidate', `候选 ${counts.candidate}`],
                ['occurred', `已发生 ${counts.occurred}`],
                ['confirmed', `已确认 ${counts.confirmed}`],
              ] as const
            ).map(([id, label]) => (
              <button
                type="button"
                key={id}
                aria-pressed={lifecycleFilter === id}
                onClick={() => setLifecycleFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <section data-stn-part="card" class="orb-group" aria-label="世界动态列表">
        {filteredFacts.length === 0 ? (
          <div class="orb-empty-box">
            <b>{persistedFacts.length === 0 ? '尚无离场事件记录' : '该分类下暂无记录'}</b>
            <small>
              {offscreen.length > 0
                ? schedule
                  ? `已跟踪 ${offscreen.length} 位离场人物（下轮优先：${schedule.primary.name}${schedule.partner ? ` 与 ${schedule.partner.name}` : ''}）。`
                  : '离场人物当前均处于暂停状态，可在「人物」页恢复。'
                : allRoster.length > 0
                ? `已识别 ${allRoster.length} 位人物目前均在场，人物离开当前场景后会自动接手推演。`
                : '星轨会直接读取星忆及兼容总结插件（小白X / 柏宝书 / 龙血数据库 / 古法摘要）已整理的角色档案，也可在「人物」页手动添加离场角色。'}
            </small>
          </div>
        ) : (
          filteredFacts.slice(0, 24).map((fact) => {
            const isEditing = editingFactId === fact.id;
            const safeTrace = fact.isSecret ? scrubSecretClue(fact.visibleClue, fact.actors) : '';
            return (
              <article key={fact.id} class="orb-row orb-event-row">
                <div class="orb-event-head">
                  <span class="orb-meta orb-num">
                    #{fact.floor}
                    {fact.storyTime ? ` · ${fact.storyTime}` : ''}
                    {` · ${fact.where}`}
                  </span>
                  <div class="orb-badges">
                    <Tag tone={lifecycleTone(fact.lifecycle)}>{ORBIT_LIFECYCLE_LABELS[fact.lifecycle]}</Tag>
                    {fact.isSecret ? (
                      <span data-stn-part="badge" class="orb-mini-tag is-secret">
                        <OrbitIcon name="lock" /> 秘密
                      </span>
                    ) : fact.surfacingChannel !== 'none' ? (
                      <span data-stn-part="badge" class="orb-mini-tag">{ORBIT_SURFACING_LABELS[fact.surfacingChannel]}</span>
                    ) : null}
                  </div>
                </div>

                <div class="orb-event-body">
                  <div class="orb-actor-line">
                    <b>{fact.world ? (fact.world.news ? '异地消息' : '地区动态') : fact.actors.join(' · ')}</b>
                    <small>
                      {ORBIT_ACTIVITY_LABELS[fact.activity]} · {ORBIT_OUTCOME_LABELS[fact.outcome]}
                      {fact.interactionMode === 'in_person' && fact.actors.length > 1
                        ? ' · 同地交集'
                        : fact.interactionMode === 'remote'
                        ? ' · 异地传讯'
                        : fact.interactionMode === 'one_way'
                        ? ' · 单向暗中'
                        : ''}
                    </small>
                  </div>
                  <p class="orb-summary">{fact.summary}</p>
                  {fact.isSecret && (
                    <small data-stn-part="subsection" class="orb-trace">
                      {safeTrace ? `表面可观察痕迹：${safeTrace}` : '无外露痕迹（对正文与局外人完全隐藏）'}
                    </small>
                  )}
                </div>

                <div class="orb-event-foot">
                  <span class="orb-meta orb-num">
                    {
                      (scene.grants ?? []).filter((g) => g.factId === fact.id).length
                    }{' '}
                    人知情
                    {fact.triggerAfterFloor !== undefined && fact.lifecycle === 'candidate'
                      ? ` · 预计 #${fact.triggerAfterFloor} 楼后抵达`
                      : ''}
                  </span>
                  <button
                    type="button"
                    class="orb-link-btn"
                    hidden={fact.lifecycle === 'candidate' || fact.id.endsWith('_inf')}
                    onClick={() => { requestedOrbitTimeline.value = 'orbit:' + fact.id; openStarMemory('archive'); }}
                  >时间树</button>
                  <button type="button" data-stn-action="text" class="orb-link-btn" hidden={!!fact.world}
                    onClick={() => {
                      if (isEditing) {
                        setEditingFactId('');
                      } else {
                        setEditingFactId(fact.id);
                        setEditWhere(fact.where);
                        setEditSummary(fact.summary);
                      }
                    }}
                  >
                    {isEditing ? '收起' : '干预'}
                  </button>
                </div>

                {isEditing && (
                  <div data-stn-part="subsection" class="orb-drawer">
                    <div class="orb-field-grid">
                      <label class="orb-field">
                        <span>地点</span>
                        <input
                          type="text"
                          class="text_pole"
                          value={editWhere}
                          maxLength={80}
                          onInput={(e) => setEditWhere(e.currentTarget.value)}
                        />
                      </label>
                      <label class="orb-field">
                        <span>状态阶段</span>
                        <select
                          class="text_pole"
                          value={fact.lifecycle}
                          onChange={(e) =>
                            updateOrbitEvent(fact.id, { lifecycle: e.currentTarget.value as OrbitLifecycle })
                          }
                        >
                          <option value="candidate">推演候选（暂不回流）</option>
                          <option value="occurred">已发生事实（按场景回流）</option>
                          <option value="confirmed">正文已确认（停止注入）</option>
                        </select>
                      </label>
                    </div>
                    <label class="orb-field">
                      <span>事件内容</span>
                      <textarea
                        class="text_pole"
                        rows={2}
                        maxLength={320}
                        value={editSummary}
                        onInput={(e) => setEditSummary(e.currentTarget.value)}
                      />
                    </label>
                    <div class="orb-drawer-actions">
                      <label class="orb-inline-check">
                        <input data-stn-part="check"
                          type="checkbox"
                          class="stn-cb"
                          checked={fact.isSecret}
                          onChange={(e) => updateOrbitEvent(fact.id, { isSecret: e.currentTarget.checked })}
                        />
                        <span>设为秘密（不直接公开真相）</span>
                      </label>
                      <div data-stn-part="tools" class="orb-btn-row">
                        <button data-stn-intent="delete"
                          type="button"
                          class="stn-btn stn-btn-small"
                          onClick={() => {
                            deleteOrbitEvent(fact.id);
                            setEditingFactId('');
                          }}
                        >
                          删除此条
                        </button>
                        <button data-stn-intent="save"
                          type="button"
                          class="stn-btn stn-btn-small stn-btn-primary"
                          onClick={() => {
                            updateOrbitEvent(fact.id, { where: editWhere, summary: editSummary });
                            setEditingFactId('');
                          }}
                        >
                          保存修正
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>

      <div class="orb-sec-head">
        <b>人物近况</b>
        <button type="button" data-stn-action="text" class="orb-link-btn" onClick={() => onSwitchTab('actors')}>
          全部 {allRoster.length} 人 ›
        </button>
      </div>

      <section data-stn-part="card" class="orb-group" aria-label="离场人物近况">
        {offscreen.length === 0 ? (
          <div class="orb-empty-box">
            <small>
              {allRoster.length > 0
                ? `当前在场：${(scene.presentNames ?? []).join('、') || '主要角色'}。暂无人离场。`
                : '尚无已识别的离场角色。'}
            </small>
          </div>
        ) : (
          offscreen.slice(0, 6).map((actor) => {
            const latestFact = persistedFacts.find((f) => f.actors.includes(actor.name));
            return (
              <button
                type="button"
                key={actor.name}
                class="orb-row orb-person-row"
                onClick={() => {
                  requestedOrbitPerson.value = actor.name;
                  onSwitchTab('actors');
                }}
              >
                <div class="orb-person-main">
                  <div class="orb-person-title">
                    <Tag tone={tierTone(actor.tier)}>{ORBIT_TIER_LABELS[actor.tier ?? 'normal']}</Tag>
                    <b>{actor.name}</b>
                    <span class="orb-place">{actor.place}</span>
                    {actor.paused && <span data-stn-part="badge" class="orb-mini-tag">已暂停</span>}
                  </div>
                  <p class="orb-person-sub">
                    {latestFact
                      ? `${ORBIT_ACTIVITY_LABELS[latestFact.activity]}：${latestFact.summary}`
                      : actor.nextPlan || actor.goal}
                  </p>
                </div>
                <OrbitIcon name="chevron" class="orb-row-arrow" />
              </button>
            );
          })
        )}
      </section>
    </>
  );
}

function OrbitActorsSection({ onSwitchTab }: { onSwitchTab: (t: OrbitStudioTab) => void }) {
  const state = readOrbit();
  const scene = orbitScene(state);
  const eff = resolveEffectiveOrbitConfig(state);
  const busy = orbitBusy.value;

  const channels = listSubApiChannelOptions().filter((c) => c.isSubApi && c.id !== 'auto-sub');
  const channelReady = channels.some((c) => c.id === eff.channel);

  const allRoster = scene.allRoster ?? scene.actors;
  const [scope, setScope] = useState<'offscreen' | 'present' | OrbitTier | 'all'>('offscreen');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string>(requestedOrbitPerson.value || '');
  const [editingActor, setEditingActor] = useState<string>('');
  const [draftPlace, setDraftPlace] = useState('');
  const [draftGoal, setDraftGoal] = useState('');
  const [draftTask, setDraftTask] = useState('');
  const [title, ...stages] = draftTask.split('\n').map(line => line.trim()).filter(Boolean);
  const taskInvalid = Boolean(title && (title.length > 80 || !validOrbitStages(stages)));
  const [showAddDrawer, setShowAddDrawer] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPlace, setNewPlace] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [newTier, setNewTier] = useState<OrbitTier>('normal');

  useEffect(() => {
    const req = requestedOrbitPerson.value;
    if (!req) return;
    setExpanded(req);
    const hit = allRoster.find((a) => a.name === req);
    if (hit?.present) setScope('all');
    requestedOrbitPerson.value = '';
  }, [requestedOrbitPerson.value]);

  const filtered = allRoster.filter((a) => {
    if (scope === 'offscreen' && a.present) return false;
    if (scope === 'present' && !a.present) return false;
    if ((scope === 'core' || scope === 'normal' || scope === 'minor') && (a.tier ?? 'normal') !== scope) {
      return false;
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const hay = `${a.name} ${a.place} ${a.goal} ${a.identity ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const offscreenCount = allRoster.filter((a) => !a.present).length;
  const presentCount = allRoster.filter((a) => a.present).length;

  return (
    <>
      <div class="orb-filter-bar">
        <div data-stn-part="segments" class="orb-seg is-wrap" role="group" aria-label="人物筛选">
          {(
            [
              ['offscreen', `离场 ${offscreenCount}`],
              ['present', `在场 ${presentCount}`],
              ['core', '核心'],
              ['normal', '常驻'],
              ['minor', '边缘'],
              ['all', '全部'],
            ] as const
          ).map(([id, label]) => (
            <button type="button" key={id} aria-pressed={scope === id} onClick={() => setScope(id)}>
              {label}
            </button>
          ))}
        </div>
        {allRoster.length >= 5 && (
          <SearchField
            class="text_pole orb-search"
            value={query}
            placeholder="搜索姓名、地点或目标"
            onSearch={setQuery}
          />
        )}
      </div>

      <section data-stn-part="card" class="orb-group" aria-label="人物调度名册">
        {filtered.length === 0 ? (
          <div class="orb-empty-box">
            <small>当前筛选下暂无人物。星轨会自动从星忆档案与对话正文中提取已登场人物。</small>
          </div>
        ) : (
          filtered.map((actor: Actor) => {
            const isEdit = editingActor === actor.name;
            const task = actor.task;
            const done = task?.results.length ?? 0;
            const current = task?.stages[done];
            const taskChanged = isEdit && draftTask.trim() !== (task ? [task.title, ...task.stages].join('\n') : '');
            const isOpen = expanded === actor.name;
            const myRelations = (scene.relations ?? []).filter((r) => r.from === actor.name);
            return (
              <div key={actor.name} class={`orb-row orb-roster-item ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  class="orb-person-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? '' : actor.name)}
                >
                  <div class="orb-person-main">
                    <div class="orb-person-title">
                      <Tag tone={tierTone(actor.tier)}>{ORBIT_TIER_LABELS[actor.tier ?? 'normal']}</Tag>
                      <b>{actor.name}</b>
                      <span class="orb-place">{actor.present ? `在场 · ${actor.place}` : actor.place}</span>
                      {actor.paused && <span data-stn-part="badge" class="orb-mini-tag">已暂停</span>}
                      {!actor.present && (actor.waitFloors ?? 0) > 0 && <span data-stn-part="badge" class="orb-mini-tag">等待中</span>}
                    </div>
                    <p class="orb-person-sub">{current && task
                      ? (task.blockedBy ? '受阻' : (done + 1) + '/' + task.stages.length) + ' · ' + current
                      : actor.nextPlan ? `打算：${actor.nextPlan}` : actor.goal}</p>
                  </div>
                  <OrbitIcon name="chevron" class={`orb-row-arrow ${isOpen ? 'is-down' : ''}`} />
                </button>

                {isOpen && (
                  <div data-stn-part="subsection" class="orb-drawer">
                    <div class="orb-kv-list">
                      {actor.identity && (
                        <div>
                          <span>身份姿态</span>
                          <p>
                            {actor.identity} · {ORBIT_POSTURE_LABELS[actor.posture ?? 'active']}
                          </p>
                        </div>
                      )}
                      <div>
                        <span>目标与动机</span>
                        <p>{actor.goal}</p>
                      </div>
                      {task && (
                        <div>
                          <span>任务线<br />{!current ? '已完成' : task.blockedBy ? '受阻' : '进行中'}</span>
                          <div class="orb-task">
                            <b>{task.title} · {done}/{task.stages.length}</b>
                            {task.stages.map((stage, i) => {
                              const eventId = i === done ? task.blockedBy : task.results[i];
                              const event = eventId && scene.facts?.find(f => f.id === eventId);
                              return (
                                <div key={stage} aria-current={i === done ? 'step' : undefined}>
                                  {i < done ? '✓ ' : i === done ? '当前 · ' : '待办 · '}{stage}
                                  {event && <small>{i === done ? '受阻 · ' : ''}#{event.floor} · {event.summary}</small>}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {actor.unresolvedItems && actor.unresolvedItems.length > 0 && (
                        <div>
                          <span>未完成事项 · {actor.unresolvedItems.length}</span>
                          <div class="orb-task">{actor.unresolvedItems.map(item => <div key={item}>{item}</div>)}</div>
                        </div>
                      )}
                      {myRelations.length > 0 && (
                        <div>
                          <span>人物关系</span>
                          <p>{myRelations.map((r) => `对${r.to}：${r.attitude}`).join(' · ')}</p>
                        </div>
                      )}
                    </div>

                    <div class="orb-tier-row">
                      <span>调度分级</span>
                      <div data-stn-part="segments" class="orb-seg" role="group" aria-label={`${actor.name}调度分级`}>
                        <button
                          type="button"
                          aria-pressed={!actor.tierLocked}
                          onClick={() => setOrbitActorTier(actor.name, null)}
                        >
                          自动
                        </button>
                        {(['core', 'normal', 'minor'] as const).map((t) => (
                          <button
                            type="button"
                            key={t}
                            aria-pressed={Boolean(actor.tierLocked && actor.tier === t)}
                            onClick={() => setOrbitActorTier(actor.name, t)}
                          >
                            {ORBIT_TIER_LABELS[t]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div data-stn-part="tools" class="orb-btn-row is-spread">
                      <div data-stn-part="tools" class="orb-btn-row">
                        {!actor.present && (
                          <button
                            type="button"
                            class="stn-btn stn-btn-small"
                            disabled={busy}
                            onClick={() => toggleOrbitActorPause(actor.name)}
                          >
                            {actor.paused ? '恢复推进' : '暂停推进'}
                          </button>
                        )}
                        <button
                          type="button"
                          class="stn-btn stn-btn-small"
                          onClick={() => {
                            if (isEdit) {
                              setEditingActor('');
                            } else {
                              setEditingActor(actor.name);
                              setDraftPlace(actor.place);
                              setDraftGoal(actor.goal);
                              setDraftTask(task ? [task.title, ...task.stages].join('\n') : '');
                            }
                          }}
                        >
                          {isEdit ? '收起修正' : '修正资料'}
                        </button>
                        <button
                          type="button"
                          class="orb-link-btn"
                          onClick={() => {
                            requestedOrbitPerson.value = actor.name;
                            onSwitchTab('knowing');
                          }}
                        >
                          知情范围 ›
                        </button>
                      </div>

                      {!actor.present && (
                        <button
                          type="button"
                          class="stn-btn stn-btn-small stn-btn-primary"
                          disabled={busy || !channelReady}
                          onClick={() => void advance(actor.name)}
                        >
                          推演此人
                        </button>
                      )}
                    </div>

                    {isEdit && (
                      <div data-stn-part="subsection" class="orb-sub-form">
                        <label class="orb-field">
                          <span>所在地点</span>
                          <input
                            type="text"
                            class="text_pole"
                            value={draftPlace}
                            maxLength={80}
                            onInput={(e) => setDraftPlace(e.currentTarget.value)}
                          />
                        </label>
                        <label class="orb-field">
                          <span>当前目标 / 未完事项</span>
                          <textarea
                            class="text_pole"
                            rows={2}
                            maxLength={400}
                            value={draftGoal}
                            onInput={(e) => setDraftGoal(e.currentTarget.value)}
                          />
                        </label>
                        <label class="orb-field">
                          <span>任务线（选填）</span>
                          <textarea class="text_pole" rows={4} value={draftTask} aria-invalid={taskInvalid}
                            placeholder={'追查失踪货船\n查验出港记录\n走访船工\n核对货单'}
                            onInput={e => setDraftTask(e.currentTarget.value)} />
                          <small>首行写任务名，随后每行一个阶段，共 2–5 个不同阶段，每行最多 80 字。</small>
                          {taskInvalid && <small role="alert">请检查阶段数量、重复内容和字数。</small>}
                          {taskChanged && task && <small>{title ? '保存后将从第一阶段重新开始。' : '保存后将移除这条任务线。'}</small>}
                        </label>
                        <div data-stn-part="tools" class="orb-btn-row">
                          {actor.manual && (
                            <button data-stn-intent="remove"
                              type="button"
                              class="stn-btn stn-btn-small"
                              onClick={() => {
                                removeOrbitManualActor(actor.name);
                                setEditingActor('');
                              }}
                            >
                              移除手动人物
                            </button>
                          )}
                          <button data-stn-intent="save"
                            type="button"
                            class="stn-btn stn-btn-small stn-btn-primary"
                            disabled={busy || taskInvalid}
                            onClick={() => {
                              updateOrbitActorOverrides(actor.name, {
                                place: draftPlace, goal: draftGoal,
                                ...(taskChanged ? { task: title ? { title, stages, results: [] } : null } : {}),
                              });
                              setEditingActor('');
                            }}
                          >
                            保存
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      <section data-stn-part="card" class="orb-group">
        <button
          type="button"
          data-stn-part="fold-trigger" class="orb-row orb-disclosure-btn"
          aria-expanded={showAddDrawer}
          onClick={() => setShowAddDrawer(!showAddDrawer)}
        >
          <span>手动补充离场人物（仅在需额外干预时使用）</span>
          <OrbitIcon name="chevron" class={`orb-row-arrow ${showAddDrawer ? 'is-down' : ''}`} />
        </button>
        {showAddDrawer && (
          <div data-stn-part="subsection" class="orb-drawer">
            <div class="orb-field-grid">
              <label class="orb-field">
                <span>姓名</span>
                <input
                  type="text"
                  class="text_pole"
                  value={newName}
                  maxLength={40}
                  placeholder="如：沈砚"
                  onInput={(e) => setNewName(e.currentTarget.value)}
                />
              </label>
              <label class="orb-field">
                <span>所在地点</span>
                <input
                  type="text"
                  class="text_pole"
                  value={newPlace}
                  maxLength={80}
                  placeholder="如：临安漕帮码头"
                  onInput={(e) => setNewPlace(e.currentTarget.value)}
                />
              </label>
            </div>
            <label class="orb-field">
              <span>人物目标与现状</span>
              <textarea
                class="text_pole"
                rows={2}
                maxLength={400}
                value={newGoal}
                placeholder="简述其当前动机、待办事项或处境"
                onInput={(e) => setNewGoal(e.currentTarget.value)}
              />
            </label>
            <div data-stn-part="tools" class="orb-btn-row is-spread">
              <div data-stn-part="segments" class="orb-seg">
                {(['core', 'normal', 'minor'] as const).map((t) => (
                  <button type="button" key={t} aria-pressed={newTier === t} onClick={() => setNewTier(t)}>
                    {ORBIT_TIER_LABELS[t]}
                  </button>
                ))}
              </div>
              <button data-stn-intent="add"
                type="button"
                class="stn-btn stn-btn-small stn-btn-primary"
                disabled={busy || !newName.trim() || !newGoal.trim()}
                onClick={() => {
                  addOrbitManualActor({ name: newName, place: newPlace, goal: newGoal, tier: newTier });
                  setNewName('');
                  setNewPlace('');
                  setNewGoal('');
                  setShowAddDrawer(false);
                }}
              >
                加入跟踪
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function OrbitKnowingSection() {
  const state = readOrbit();
  const scene = orbitScene(state);
  const allRoster = scene.allRoster ?? scene.actors;
  const facts = (scene.facts ?? []).slice().reverse();
  const factsById = new Map((scene.facts ?? []).map((f) => [f.id, f]));
  const grants = scene.grants ?? [];
  const previewCues = previewOrbitSurfacingCues(state);

  const [viewMode, setViewMode] = useState<'by_person' | 'by_event'>('by_event');
  const [holder, setHolder] = useState<string>(
    requestedOrbitPerson.value || allRoster[0]?.name || '',
  );

  useEffect(() => {
    if (requestedOrbitPerson.value) {
      setHolder(requestedOrbitPerson.value);
      setViewMode('by_person');
      requestedOrbitPerson.value = '';
    } else if (!holder && allRoster[0]?.name) {
      setHolder(allRoster[0].name);
    }
  }, [requestedOrbitPerson.value, allRoster.length]);

  const activeHolder = allRoster.some((a) => a.name === holder) ? holder : allRoster[0]?.name || '';
  const activeActor = allRoster.find((a) => a.name === activeHolder);
  const projected = activeHolder
    ? projectActorKnowledge(scene, activeHolder, activeActor?.place)
    : { known: [], localTraces: [], visibleFactIds: new Set<string>() };

  const holderGrants: OrbitGrant[] = grants
    .filter((g) => g.holder === activeHolder && projected.visibleFactIds.has(g.factId))
    .slice()
    .reverse();

  return (
    <>
      <OrbitWorld scene={scene} />
      <div class="orb-sec-head">
        <b>即将回流正文的可观察线索</b>
        <small class="orb-num">{previewCues.length} / 3 条</small>
      </div>

      <section data-stn-part="card" class="orb-group" aria-label="自然回流预览">
        {previewCues.length === 0 ? (
          <div class="orb-empty-box">
            <small>
              当前场景（{scene.stageLocation || '地点未明'} · 在场 {(scene.presentNames ?? []).join('、') || '无'}）暂无吻合的可观察线索。后台日志与未暴露秘密严格隔离，不会塞入主模型上下文。
            </small>
          </div>
        ) : (
          previewCues.map((cue) => (
            <div key={cue.factId} class="orb-row orb-cue-row">
              <div class="orb-event-head">
                <Tag tone={cue.isSecretTrace ? 'warn' : cue.isDistorted ? 'bad' : 'accent'}>
                  {ORBIT_SURFACING_LABELS[cue.channel]}
                </Tag>
                <span class="orb-meta">
                  {cue.isSecretTrace ? '仅表面痕迹 · 隐藏真凶' : cue.isDistorted ? '失真传闻' : cue.where}
                </span>
              </div>
              <p class="orb-summary">{cue.text}</p>
            </div>
          ))
        )}
      </section>

      <div class="orb-sec-head">
        <b>事件与知情</b>
        <div data-stn-part="segments" class="orb-seg" role="group" aria-label="知情查看维度">
          <button
            type="button"
            aria-pressed={viewMode === 'by_person'}
            onClick={() => setViewMode('by_person')}
          >
            按人物视角
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'by_event'}
            onClick={() => setViewMode('by_event')}
          >
            按事件传播
          </button>
        </div>
      </div>

      {viewMode === 'by_person' ? (
        <>
          {allRoster.length > 0 && (
            <div data-stn-part="segments" class="orb-seg is-wrap" role="group" aria-label="选择人物视角">
              {allRoster.map((a) => (
                <button
                  type="button"
                  key={a.name}
                  aria-pressed={activeHolder === a.name}
                  onClick={() => setHolder(a.name)}
                >
                  {a.name}
                </button>
              ))}
            </div>
          )}

          <section data-stn-part="card" class="orb-group" aria-label="人物知情明细">
            {!activeHolder ? (
              <div class="orb-empty-box">
                <small>暂无可查看知情范围的人物。</small>
              </div>
            ) : holderGrants.length === 0 && projected.localTraces.length === 0 ? (
              <div class="orb-empty-box">
                <small>{activeHolder} 目前尚未获知任何后台事件（无法凭空得知玩家私密对话或他人暗中行动）。</small>
              </div>
            ) : (
              <>
                {projected.localTraces.map((trace, i) => (
                  <div key={`trace_${i}`} class="orb-row orb-grant-row">
                    <div class="orb-event-head">
                      <Tag tone="warn">表面痕迹</Tag>
                      <span class="orb-meta">{activeActor?.place} · 不知幕后之人</span>
                    </div>
                    <p class="orb-summary">{trace}</p>
                  </div>
                ))}
                {holderGrants.map((g) => {
                  const fact = factsById.get(g.factId);
                  if (!fact) return null;
                  const shown = (g.beliefText || fact.summary).trim();
                  const hasDistortion = Boolean(g.beliefText && g.beliefText.trim() !== fact.summary.trim());
                  return (
                    <article key={g.id} class="orb-row orb-grant-row">
                      <div class="orb-event-head">
                        <div class="orb-badges">
                          <Tag tone={natureTone(g.nature)}>{ORBIT_NATURE_LABELS[g.nature]}</Tag>
                          <span data-stn-part="badge" class="orb-mini-tag">{ORBIT_SOURCE_LABELS[g.sourceType]}</span>
                        </div>
                        <span class="orb-meta orb-num">
                          可信度 {Math.round(g.credibility * 100)}%
                          {g.hops > 0 ? ` · ${g.hops}跳` : ''}
                        </span>
                      </div>
                      <p class="orb-summary">{shown}</p>
                      {hasDistortion && (
                        <small data-stn-part="subsection" class="orb-trace">客观原貌（该角色并不知晓）：{fact.summary}</small>
                      )}
                      <small class="orb-meta">
                        路径：{g.path.join(' → ')} · #{g.floor} 楼
                      </small>
                    </article>
                  );
                })}
              </>
            )}
          </section>
        </>
      ) : (
        <section data-stn-part="card" class="orb-group" aria-label="事件传播路径">
          {facts.filter((f) => f.origin !== 'starmem').length === 0 ? (
            <div class="orb-empty-box">
              <small>尚无后台事件传播记录。</small>
            </div>
          ) : (
            facts
              .filter((f) => f.origin !== 'starmem')
              .slice(0, 25)
              .map((fact: OrbitFact) => {
                const factGrants = grants.filter((g) => g.factId === fact.id);
                return (
                  <article key={fact.id} class="orb-row orb-grant-row">
                    <div class="orb-event-head">
                      <span class="orb-meta orb-num">
                        #{fact.floor} · {fact.where}
                      </span>
                      <div class="orb-badges">
                        <Tag tone={lifecycleTone(fact.lifecycle)}>{ORBIT_LIFECYCLE_LABELS[fact.lifecycle]}</Tag>
                        {fact.isSecret && (
                          <span data-stn-part="badge" class="orb-mini-tag is-secret">
                            <OrbitIcon name="lock" /> 秘密
                          </span>
                        )}
                      </div>
                    </div>
                    <p class="orb-summary">{fact.summary}</p>
                    <div class="orb-holder-list">
                      {factGrants.map((g) => (
                        <span key={g.id} data-stn-part="badge" class="orb-holder-chip orb-num">
                          <b>{g.holder}</b> · {ORBIT_SOURCE_LABELS[g.sourceType]} · {ORBIT_NATURE_LABELS[g.nature]}（
                          {Math.round(g.credibility * 100)}%）
                        </span>
                      ))}
                    </div>
                    {!fact.world && <div class="orb-event-foot">
                      <span class="orb-meta">回流方式：{ORBIT_SURFACING_LABELS[fact.surfacingChannel]}</span>
                      <select
                        class="text_pole orb-compact-select"
                        aria-label="修改回流方式"
                        value={fact.surfacingChannel}
                        onChange={(e) =>
                          updateOrbitEvent(fact.id, {
                            surfacingChannel: e.currentTarget.value as OrbitSurfacingChannel,
                          })
                        }
                      >
                        {(['none', 'encounter', 'reunion', 'rumor', 'letter', 'environment'] as const).map((ch) => (
                          <option key={ch} value={ch}>
                            {ORBIT_SURFACING_LABELS[ch]}
                          </option>
                        ))}
                      </select>
                    </div>}
                  </article>
                );
              })
          )}
        </section>
      )}
    </>
  );
}

function OrbitSettingsSection({ hasChat }: { hasChat: boolean }) {
  const globalCfg = getOrbitGlobalConfig();
  const state = hasChat ? readOrbit() : null;
  const scene = state ? orbitScene(state) : null;
  const eff = state ? resolveEffectiveOrbitConfig(state) : globalCfg;
  const busy = orbitBusy.value;

  const [pickerOpen, setPickerOpen] = useState(!eff.channel);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualActor, setManualActor] = useState('');
  const [manualText, setManualText] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const channels = listSubApiChannelOptions().filter((c) => c.isSubApi && c.id !== 'auto-sub');
  const activeChannel = channels.find((c) => c.id === eff.channel);

  const handleChooseChannel = (channelId: string) => {
    updateOrbitGlobalConfig({ channel: channelId });
    if (state && state.channel) {
      saveOrbit({ ...state, channel: '' });
    }
    setPickerOpen(false);
  };

  const handleChooseInterval = (nextInterval: number) => {
    updateOrbitGlobalConfig({ interval: nextInterval });
    if (state && state.interval > 0) {
      saveOrbit({ ...state, interval: 0 });
    }
  };

  const offscreenActors = scene?.actors ?? [];
  const selectedManualActor = manualActor || offscreenActors[0]?.name || '';
  const logs = (state?.logs ?? []).slice().reverse();

  return (
    <>
      <div class="orb-sec-head">
        <b>独立副 API 连接</b>
        <small>一次配置跨存档生效 · 不回退主 API</small>
      </div>

      <section data-stn-part="card" class="orb-group" aria-label="副 API 连接设置">
        <button
          type="button"
          data-stn-part="fold-trigger" class="orb-row orb-disclosure-btn"
          aria-expanded={pickerOpen}
          onClick={() => setPickerOpen(!pickerOpen)}
        >
          <div class="orb-setting-text">
            <b>{activeChannel ? activeChannel.shortLabel || activeChannel.label : '请选择副 API 连接'}</b>
            <small>
              {activeChannel
                ? '仅发送离场角色本人资料、剧情时间与本人可见知情项，不发送聊天正文'
                : '复用星港 API 连接库与星绘副 API，严禁占用或回退到酒馆主聊天模型'}
            </small>
          </div>
          <OrbitIcon name="chevron" class={`orb-row-arrow ${pickerOpen ? 'is-down' : ''}`} />
        </button>

        {pickerOpen && (
          <div data-stn-part="subsection" class="orb-drawer stm-mem-root">
            <MemoryModelPicker options={channels} value={eff.channel} choose={handleChooseChannel} />
          </div>
        )}
      </section>

      {hasChat && !ctx().groupId && <OrbitHosting />}

      <div class="orb-sec-head">
        <b>自动运行与回流策略</b>
      </div>

      <section data-stn-part="card" class="orb-group" aria-label="自动调度策略">
        <div class="orb-row orb-setting-row">
          <div class="orb-setting-text">
            <b>后台自动推进</b>
            <small>网页开启时，按回复楼层与紧迫度推演离场人物。</small>
          </div>
          <Toggle
            checked={globalCfg.enabled}
            onChange={(on) => updateOrbitGlobalConfig({ enabled: on })}
          />
        </div>

        <div class="orb-row orb-setting-row is-stack-narrow">
          <div class="orb-setting-text">
            <b>推进步频</b>
            <small>核心人物优先，常驻轮转，边缘人物低频休眠</small>
          </div>
          <div data-stn-part="segments" class="orb-seg" role="group" aria-label="自动推进间隔">
            {(
              [
                [0, '手动'],
                [1, '1楼'],
                [2, '2楼'],
                [3, '3楼'],
                [5, '5楼'],
                [8, '8楼'],
              ] as const
            ).map(([n, label]) => (
              <button
                type="button"
                key={n}
                aria-pressed={eff.interval === n}
                onClick={() => handleChooseInterval(n)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div class="orb-row orb-setting-row">
          <div class="orb-setting-text">
            <b>离场多人物自主交集</b>
            <small>同地离场人物可偶遇协作或交锋，异地关系网仅允许远程传讯</small>
          </div>
          <Toggle
            checked={globalCfg.ensembleEnabled}
            onChange={(on) => updateOrbitGlobalConfig({ ensembleEnabled: on })}
          />
        </div>

        <div class="orb-row orb-setting-row">
          <div class="orb-setting-text">
            <b>可观察线索自然回流正文</b>
            <small>按当前地点、在场人物与私密/紧张度筛选 1~3 条线索，不塞后台全量日志</small>
          </div>
          <Toggle
            checked={globalCfg.surfacingEnabled}
            onChange={(on) => updateOrbitGlobalConfig({ surfacingEnabled: on })}
          />
        </div>

        {state && (
          <div class="orb-row orb-setting-row">
            <div class="orb-setting-text">
              <b>共享星忆与总结插件角色档案</b>
              <small>零额外调用直读星忆、小白X、柏宝书、龙血数据库等已整理的人物、地点、关系与伏笔，不反写污染原插件</small>
            </div>
            <Toggle
              checked={state.followMemory !== false}
              onChange={(on) => saveOrbit({ ...state, followMemory: on })}
            />
          </div>
        )}
      </section>

      <div class="orb-sec-head">
        <b>频率与预算限制</b>
        <small class="orb-num">
          今日 {globalCfg.usage.calls}
          {globalCfg.dailyCallLimit ? `/${globalCfg.dailyCallLimit}` : ''} 次 · {fmtTokens(globalCfg.usage.tokens)}
          {globalCfg.dailyTokenLimit ? `/${fmtTokens(globalCfg.dailyTokenLimit)}` : ''} Token
        </small>
      </div>

      <section data-stn-part="card" class="orb-group" aria-label="频率与预算守卫">
        <div class="orb-row orb-setting-row">
          <div class="orb-setting-text">
            <b>单轮最大请求次数</b>
            <small>选 3 次时，同地第三人也可回应公开行动</small>
          </div>
          <div data-stn-part="segments" class="orb-seg">
            {([1, 2, 3] as const).map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={globalCfg.perTurnCallLimit === n}
                onClick={() => updateOrbitGlobalConfig({ perTurnCallLimit: n })}
              >
                {n}次
              </button>
            ))}
          </div>
        </div>

        <div class="orb-row orb-setting-row">
          <div class="orb-setting-text">
            <b>最小冷却间隔</b>
            <small>两次自动推演之间的最短时间间隔</small>
          </div>
          <div data-stn-part="segments" class="orb-seg">
            {(
              [
                [0, '不限'],
                [10, '10秒'],
                [30, '30秒'],
                [60, '60秒'],
              ] as const
            ).map(([sec, label]) => (
              <button
                type="button"
                key={sec}
                aria-pressed={globalCfg.minCooldownSec === sec}
                onClick={() => updateOrbitGlobalConfig({ minCooldownSec: sec })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div class="orb-row orb-setting-row">
          <div class="orb-setting-text">
            <b>每日调用上限</b>
          </div>
          <select
            class="text_pole orb-compact-select orb-num"
            aria-label="每日调用上限"
            value={globalCfg.dailyCallLimit}
            onChange={(e) => updateOrbitGlobalConfig({ dailyCallLimit: Number(e.currentTarget.value) })}
          >
            <option value={60}>60 次 / 日</option>
            <option value={120}>120 次 / 日</option>
            <option value={300}>300 次 / 日</option>
            <option value={0}>不设上限</option>
          </select>
        </div>

        <div class="orb-row orb-setting-row">
          <div class="orb-setting-text">
            <b>每日 Token 预算</b>
          </div>
          <select
            class="text_pole orb-compact-select orb-num"
            aria-label="每日 Token 预算"
            value={globalCfg.dailyTokenLimit}
            onChange={(e) => updateOrbitGlobalConfig({ dailyTokenLimit: Number(e.currentTarget.value) })}
          >
            <option value={120000}>120k Token / 日</option>
            <option value={240000}>240k Token / 日</option>
            <option value={600000}>600k Token / 日</option>
            <option value={0}>不设上限</option>
          </select>
        </div>
      </section>

      {hasChat && state && (
        <>
          <div class="orb-sec-head">
            <b>手动干预与存档纠错</b>
          </div>

          <section data-stn-part="card" class="orb-group" aria-label="手动干预">
            <div class="orb-row orb-setting-row">
              <div class="orb-setting-text">
                <b>本存档剧情时间覆盖</b>
                <small>留空时自动跟随星忆舞台时间</small>
              </div>
              <input
                type="text"
                class="text_pole orb-compact-input"
                value={state.time}
                maxLength={40}
                placeholder="留空自动跟随"
                onChange={(e) => saveOrbit({ ...state, time: e.currentTarget.value.trim() })}
              />
            </div>

            <button
              type="button"
              data-stn-part="fold-trigger" class="orb-row orb-disclosure-btn"
              aria-expanded={manualOpen}
              onClick={() => setManualOpen(!manualOpen)}
            >
              <span>手动记入一条幕后动向</span>
              <OrbitIcon name="chevron" class={`orb-row-arrow ${manualOpen ? 'is-down' : ''}`} />
            </button>

            {manualOpen && (
              <div data-stn-part="subsection" class="orb-drawer">
                {offscreenActors.length === 0 ? (
                  <small>当前没有离场人物，请先在「人物」页补充或等角色离场。</small>
                ) : (
                  <>
                    <label class="orb-field">
                      <span>行动人物</span>
                      <select
                        class="text_pole"
                        value={selectedManualActor}
                        onChange={(e) => setManualActor(e.currentTarget.value)}
                      >
                        {offscreenActors.map((a) => (
                          <option key={a.name} value={a.name}>
                            {a.name}（{a.place}）
                          </option>
                        ))}
                      </select>
                    </label>
                    <label class="orb-field">
                      <span>行动与结果</span>
                      <textarea
                        class="text_pole"
                        rows={2}
                        maxLength={320}
                        placeholder="例如：暗中核对了码头昨夜的货单，发现第三页被人撕去。"
                        value={manualText}
                        onInput={(e) => setManualText(e.currentTarget.value)}
                      />
                    </label>
                    <div class="orb-inline-end">
                      <button
                        type="button"
                        class="stn-btn stn-btn-small stn-btn-primary"
                        disabled={busy || !manualText.trim() || !selectedManualActor}
                        onClick={() => {
                          void advance(selectedManualActor, manualText.trim());
                          setManualText('');
                          setManualOpen(false);
                        }}
                      >
                        写入幕后记录
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <div class="orb-row orb-setting-row">
              <div class="orb-setting-text">
                <b>撤回与重置</b>
                <small>支持撤回上一轮推演快照，或清空本聊天存档的星轨记录</small>
              </div>
              <div data-stn-part="tools" class="orb-btn-row">
                <button
                  type="button"
                  class="stn-btn stn-btn-small"
                  disabled={busy || (!state.moves.length && !(state.facts ?? []).length)}
                  onClick={() => undoOrbit()}
                >
                  <OrbitIcon name="undo" /> 撤回上轮
                </button>
                {!confirmReset ? (
                  <button data-stn-intent="delete"
                    type="button"
                    class="stn-btn stn-btn-small"
                    disabled={busy}
                    onClick={() => setConfirmReset(true)}
                  >
                    清空本档
                  </button>
                ) : (
                  <button data-stn-intent="delete"
                    type="button"
                    class="stn-btn stn-btn-small stn-btn-danger"
                    onClick={() => {
                      resetCurrentChatOrbit();
                      setConfirmReset(false);
                    }}
                  >
                    确认清空
                  </button>
                )}
              </div>
            </div>
          </section>

          <div class="orb-sec-head">
            <b>运行记录与诊断</b>
            <small class="orb-num">{logs.length} 条</small>
          </div>

          <section data-stn-part="card" class="orb-group" aria-label="运行日志">
            {logs.length === 0 ? (
              <div class="orb-empty-box">
                <small>本存档暂无运行记录。推演、回滚、预算拦截与请求报错都会记录于此。</small>
              </div>
            ) : (
              logs.slice(0, 20).map((log) => (
                <div
                  key={log.id}
                  class={`orb-row orb-log-row ${log.status === 'error' ? 'is-err' : log.status === 'budget_blocked' ? 'is-warn' : ''}`}
                >
                  <div class="orb-event-head">
                    <span class="orb-meta orb-num">
                      #{log.floor} · {new Date(log.at).toLocaleTimeString()} ·{' '}
                      {log.mode === 'ensemble'
                        ? '群像联动'
                        : log.mode === 'manual'
                        ? '手动干预'
                        : log.mode === 'rollback'
                        ? '删改回滚'
                        : log.mode === 'undo'
                        ? '快照撤回'
                        : log.mode === 'blocked'
                        ? '限额跳过'
                        : '自动推演'}
                    </span>
                    <span class="orb-meta orb-num">
                      {log.tokens > 0 ? `${log.tokens} tok · ` : ''}
                      {log.durationMs > 0 ? `${log.durationMs}ms` : ''}
                      {log.blockedSpreads ? ` · 拦截越权 ${log.blockedSpreads}` : ''}
                    </span>
                  </div>
                  <p class="orb-log-detail">{log.detail}</p>
                </div>
              ))
            )}
          </section>
        </>
      )}
    </>
  );
}

export default OrbitPage;
