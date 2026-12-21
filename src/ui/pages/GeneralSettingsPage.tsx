import { chatOption, chatOptionRevision, chooseChatOption } from '../../tools/chatFeatures';
import { FloatingQrSettings } from '../../tools/floatingQr';
import { PerformanceTools } from './PerformanceTools';
import { hostWindow, virtualChat } from '../../tools/hostPerf';
/**
 * 星航台 › 常规设置：
 * 收纳酒馆日常高频的对话发送、楼层显示、响应文本清理与星港入口接管开关。
 * 低频的自动续写与格式清理默认折叠，保持页面简洁直观、无冗余按钮。
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { DEFAULT_THINK_TAGS, parseThinkTags, prefixTag } from '../../core/think';
import { shellOn, shellActivation, setShellEnabled } from '../../shell/Shell';
import { nativeDrawersOn, setNativeDrawersEnabled } from '../../shell/nativeMode';
import { compass, setCompassEnabled } from '../../shell/compassSettings';
import { ctx, scheduleReloadChatSafe, saveSettings, settings, toast, type Any } from '../../st/st';
import { openComposer } from '../../tools/composer';
import { chatVisionOn, setChatVisionEnabled } from '../../tools/chatVision';
import { lockLatestOnDeleteOn, setLockLatestOnDeleteEnabled } from '../../tools/deleteScrollGuard';
import { getParaEditTrigger, setParaEditTrigger, type ParaEditTrigger } from '../../tools/paraEdit';
import {
  perfEngineOn, perfFloorWindowOn, perfLoadLimitOn, perfStreamLimitOn, perfFirstStyleOn,
  setPerfEngineEnabled, setPerfFloorWindowEnabled, setPerfLoadLimitEnabled,
  setPerfStreamLimitEnabled, setPerfFirstStyleEnabled,
} from '../../tools/perfEngine';
import { nativePerfOn, setNativePerfEnabled } from '../../tools/perfMode';
import { refreshThinkFold, thinkFoldSupported, thinkTags } from '../../tools/thinkFold';
import { CheckRow, NavRow, SegmentChoices, TextField } from '../common';
import { meetsTarget, thinkingDefaults, thinkingModes, type ThinkingOptions } from '../../core/geminiThinking';
import { readUsage } from '../../core/usage';
import { openNativeFormatting } from '../../shell/drawers';
import { Section } from './parts';

export function syncPowerUserBool(
  domId: string,
  puKey: string,
  value: boolean,
  opts?: { eventName?: 'input' | 'change'; bodyNegClass?: string },
): void {
  const c = ctx();
  if (c.powerUserSettings) c.powerUserSettings[puKey] = value;
  const ev = opts?.eventName ?? 'input';
  const $ = window.jQuery;
  if ($ && $(`#${domId}`).length) {
    $(`#${domId}`).prop('checked', value).trigger(ev);
  } else {
    const el = document.getElementById(domId) as HTMLInputElement | null;
    if (el) {
      el.checked = value;
      el.dispatchEvent(new Event(ev, { bubbles: true }));
    }
    if (opts?.bodyNegClass) {
      document.body.classList.toggle(opts.bodyNegClass, !value);
    }
    c.saveSettingsDebounced?.();
  }
}

export function GeneralSettingsPage({
  focusBlock,
  onFocusHandled,
}: {
  focusBlock?: 'formatting' | null;
  onFocusHandled?: () => void;
}) {
  const formatDetailsRef = useRef<HTMLDetailsElement>(null);
  const [formatOpen, setFormatOpen] = useState(false);

  const readPuSnapshot = () => {
    const pu: Any = ctx().powerUserSettings ?? {};
    const ac: Any = pu.auto_continue ?? {};
    return {
      sendOnEnter: Number((document.getElementById('send_on_enter') as HTMLSelectElement | null)?.value ?? pu.send_on_enter ?? 0),
      autoScroll: Boolean((document.getElementById('auto_scroll_chat_to_bottom') as HTMLInputElement | null)?.checked ?? pu.auto_scroll_chat_to_bottom ?? true),
      confirmDelete: Boolean((document.getElementById('confirm_message_delete') as HTMLInputElement | null)?.checked ?? pu.confirm_message_delete ?? true),
      autoSaveEdits: Boolean((document.getElementById('auto_save_msg_edits') as HTMLInputElement | null)?.checked ?? pu.auto_save_msg_edits ?? false),
      autoFixMd: Boolean((document.getElementById('auto_fix_generated_markdown') as HTMLInputElement | null)?.checked ?? pu.auto_fix_generated_markdown ?? true),
      trimSpaces: Boolean((document.getElementById('trim_spaces') as HTMLInputElement | null)?.checked ?? pu.trim_spaces ?? true),
      collapseNewlines: Boolean((document.getElementById('collapse-newlines-checkbox') as HTMLInputElement | null)?.checked ?? pu.collapse_newlines ?? false),
      acEnabled: Boolean((document.getElementById('auto_continue_enabled') as HTMLInputElement | null)?.checked ?? ac.enabled ?? false),
      acAllowChat: Boolean((document.getElementById('auto_continue_allow_chat_completions') as HTMLInputElement | null)?.checked ?? ac.allow_chat_completions ?? false),
      acTargetLen: Number((document.getElementById('auto_continue_target_length') as HTMLInputElement | null)?.value ?? ac.target_length ?? 400) || 400,
    };
  };

  const [pu, setPu] = useState(readPuSnapshot);
  const [nativeUsage, setNativeUsage] = useState(() => settings().recordNativeUsage === true);
  const [thinking, setThinking] = useState(() => settings().geminiThinking ?? thinkingDefaults);
  const [compare, setCompare] = useState(false);
  const comparisons = new Map<string,{count:number;met:number;targets:number;tokens:number;reported:number;ms:number;timed:number}>();
  if (compare && thinking.mode !== 'off') {
    for (const message of ctx().chat) {
      const u = readUsage(message.extra), g = u?.gemini;
      if (!g || u.stopped || g.parameter==='未调整') continue;
      const key = [u.model, thinkingModes[g.mode], {normal:'标准',strong:'加强',check:'仅统计'}[g.protect]].filter(Boolean).join(' · ');
      const row = comparisons.get(key) ?? {count:0,met:0,targets:0,tokens:0,reported:0,ms:0,timed:0};
      row.count++;
      if (g.min || g.max) { row.targets++; if (meetsTarget(g)) row.met++; }
      if (u.reasoning!=null) { row.reported++; row.tokens+=u.reasoning; }
      if (g.firstTextMs!=null) { row.timed++; row.ms+=g.firstTextMs; }
      comparisons.set(key,row);
    }
  }
  const changeThinking = (patch: Partial<ThinkingOptions>) => {
    const next = {...thinking,...patch};
    settings().geminiThinking = next;
    setThinking(next);
    saveSettings();
  };
  void chatOptionRevision.value;
  const autoWorld = chatOption('autoImportWorld', shellOn.value);
  const [switchToast, setSwitchToast] = useState(() => Boolean(settings().toastOnCardSwitch));
  const [paraMode, setParaMode] = useState<ParaEditTrigger>(() => getParaEditTrigger());
  const thinkOn = chatOption('thinkFold', shellOn.value);
  const [editingTags, setEditingTags] = useState(false);
  const [tagsDraft, setTagsDraft] = useState(() => (settings().thinkTags ?? DEFAULT_THINK_TAGS).join(', '));

  useEffect(() => {
    if (focusBlock !== 'formatting') return;
    setFormatOpen(true);
    onFocusHandled?.();
    setTimeout(() => {
      formatDetailsRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, 100);
  }, [focusBlock]);

  const handleSendOnEnter = (val: number) => {
    const c = ctx();
    if (c.powerUserSettings) c.powerUserSettings.send_on_enter = val;
    const $ = window.jQuery;
    if ($ && $('#send_on_enter').length) {
      $('#send_on_enter').val(String(val)).trigger('change');
    } else {
      const sel = document.getElementById('send_on_enter') as HTMLSelectElement | null;
      if (sel) {
        sel.value = String(val);
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      c.saveSettingsDebounced?.();
    }
    setPu((prev) => ({ ...prev, sendOnEnter: val }));
  };

  const handleThinkFold = (on: boolean) => {
    chooseChatOption('thinkFold', on);
    if (!on) setEditingTags(false);
    refreshThinkFold();
    scheduleReloadChatSafe(450);
  };

  const applyThinkTags = (nextList: string[] | undefined) => {
    const before = thinkTags().join('\0');
    if (!nextList || nextList.join() === DEFAULT_THINK_TAGS.join()) {
      delete settings().thinkTags;
    } else {
      settings().thinkTags = nextList;
    }
    saveSettings();
    const resolved = settings().thinkTags ?? DEFAULT_THINK_TAGS;
    setTagsDraft(resolved.join(', '));
    setEditingTags(false);
    if (thinkTags().join('\0') !== before) {
      refreshThinkFold();
      scheduleReloadChatSafe(450);
    }
    toast('success', '已更新思考折叠标签');
  };

  const handleAutoContinueBool = (domId: string, field: 'enabled' | 'allow_chat_completions', val: boolean) => {
    const c = ctx();
    if (c.powerUserSettings) {
      c.powerUserSettings.auto_continue ??= { enabled: false, allow_chat_completions: false, target_length: 400 };
      c.powerUserSettings.auto_continue[field] = val;
    }
    const $ = window.jQuery;
    if ($ && $(`#${domId}`).length) {
      $(`#${domId}`).prop('checked', val).trigger('change');
    } else {
      c.saveSettingsDebounced?.();
    }
    setPu((prev) => ({ ...prev, [field === 'enabled' ? 'acEnabled' : 'acAllowChat']: val }));
  };

  const handleAutoContinueLen = (raw: number) => {
    const val = Math.max(50, Math.min(16000, Math.round(Number(raw) || 400)));
    const c = ctx();
    if (c.powerUserSettings) {
      c.powerUserSettings.auto_continue ??= { enabled: false, allow_chat_completions: false, target_length: 400 };
      c.powerUserSettings.auto_continue.target_length = val;
    }
    const $ = window.jQuery;
    if ($ && $('#auto_continue_target_length').length) {
      $('#auto_continue_target_length').val(String(val)).trigger('input');
    } else {
      c.saveSettingsDebounced?.();
    }
    setPu((prev) => ({ ...prev, acTargetLen: val }));
  };

  const activeTags = settings().thinkTags ?? DEFAULT_THINK_TAGS;
  const reasoningPrefix = prefixTag(String(ctx().powerUserSettings?.reasoning?.prefix ?? ''));

  return (
    <div class="stn-page">
      <div class="stn-page-cols">
        <div class="stn-page-group">
          <Section bookmark title="快捷入口设置" hint="管理星港布局、输入栏和酒馆原生入口">
            {document.getElementById('astra-xingzai-panel') && (
              <NavRow title="Astra 设置中心" sub="模型连接、后台任务和星仔授权"
                onClick={() => window.dispatchEvent(new Event('astra:open-settings'))} />
            )}
            <CheckRow
              label="三栏界面"
              detail={<>关闭后还原酒馆顶栏、输入栏和楼层布局。可从魔法棒继续打开星港工具。{shellActivation.value && <><br/>本页最近开启三栏的来源 · {shellActivation.value}</>}</>}
              checked={shellOn.value}
              onChange={on => setShellEnabled(on, '星港常规设置')}
            />
            <label class="stn-field">
              <span class="stn-field-label">快捷入口打开方式</span>
              <select
                class="text_pole stn-select"
                value={nativeDrawersOn.value ? 'native' : 'starport'}
                onChange={(e) => setNativeDrawersEnabled((e.currentTarget as HTMLSelectElement).value === 'native')}
              >
                <option value="starport">星航台页面（默认）</option>
                <option value="native">酒馆原版面板</option>
              </select>
            </label>
            <CheckRow
              label="悬浮罗盘"
              detail="打字时仍可展开，随键盘调整位置。拖到左右边缘会吸附，点「编辑」可增减和排序。"
              checked={compass.value.enabled}
              onChange={setCompassEnabled}
            />
            <FloatingQrSettings />
            <NavRow title="输入与快捷回复" sub="设置输入框旁的固定按钮、发图片、常用符号与快捷回复" onClick={() => openComposer('设置')} />
            <NavRow
              title="高级格式化设置"
              sub="打开酒馆原生面板，管理上下文模板、指令模板和系统提示词"
              external
              onClick={openNativeFormatting}
            />
          </Section>

          <Section title="角色切换与自动应用" hint="管理打开角色卡时的世界书导入与专属配置提示">
            <CheckRow
              label="自动导入角色卡内置世界书"
              detail="切换角色时自动导入并绑定卡内世界书（不会覆盖已有的同名世界书）"
              checked={autoWorld}
              onChange={(v) => {
                chooseChatOption('autoImportWorld', v);
              }}
            />
            <CheckRow
              label="应用角色专属配置时显示提示"
              detail="切换角色并自动换上本卡预设、模型或美化时，在角落弹出简短提示"
              checked={switchToast}
              onChange={(v) => {
                settings().toastOnCardSwitch = v;
                saveSettings();
                setSwitchToast(v);
              }}
            />
          </Section>

          <Section title="性能防卡与阅读保护" hint="三栏开启时按下列选项运行。原版界面可单独停用。">
            <CheckRow
              label="在原版酒馆界面中也启用性能优化"
              detail="关闭三栏后继续运行已勾选的性能项目和删楼保护，不启用三栏布局或界面增强。"
              checked={nativePerfOn.value}
              onChange={setNativePerfEnabled}
            />
            <CheckRow
              label="长聊天性能优化"
              detail={hostWindow() ? '楼层加载数量和流式帧率由宿主管理。' : '管理长聊天渲染和省电选项，不覆盖酒馆保存的设置。'}
              checked={perfEngineOn.value}
              onChange={setPerfEngineEnabled}
            />
            {perfEngineOn.value && !hostWindow() && <>
              <CheckRow
                label="限制首次加载楼层数"
                detail="下次打开聊天时，手机最多显示 28 楼，电脑最多 64 楼。原生设置更低时沿用原值，设为全部时也按上限加载。上滑仍可查看历史。"
                checked={perfLoadLimitOn.value}
                onChange={setPerfLoadLimitEnabled}
              />
              <CheckRow
                label="手机流式显示限帧"
                detail="下次流式生成时每秒最多刷新 15 次，原生帧率更低时沿用原值。只影响文字显示。"
                checked={perfStreamLimitOn.value}
                onChange={setPerfStreamLimitEnabled}
              />
            </>}
            {perfEngineOn.value && !virtualChat() && <CheckRow
              label="长对话按需渲染屏外楼层"
              detail="最近 8 楼保持活跃，较早的楼层在滚动靠近时渲染。"
              checked={perfFloorWindowOn.value}
              onChange={setPerfFloorWindowEnabled}
            />}
            {perfEngineOn.value && <CheckRow
              label="首楼美化守护"
              detail="长聊天未加载开场白时保留首楼样式。"
              checked={perfFirstStyleOn.value}
              onChange={setPerfFirstStyleEnabled}
            />}
            {perfEngineOn.value && <PerformanceTools />}
            {virtualChat() ? <p>虚拟聊天已接管历史卡片布局和滚动定位。</p> : <CheckRow
              label="删楼防跳回顶部（锁定最新楼层）"
              detail="删除单条或多条消息后自动稳在最新楼层底部，修复移动端 WebView 删楼意外跳回第 1 楼"
              checked={lockLatestOnDeleteOn.value}
              onChange={setLockLatestOnDeleteEnabled}
            />}
          </Section>
        </div>

        <div class="stn-page-group">
          <Section title="Gemini 思考调节" hint="仅主聊天 · Neon、Carbon、Hydrogen、Helium 或指定别名">
            <label class="stn-field">
              <span class="stn-field-label">调节方式</span>
              <select class="text_pole stn-select" value={thinking.mode} onChange={e=>changeThinking({mode:e.currentTarget.value as ThinkingOptions['mode']})}>
                {Object.entries(thinkingModes).map(([k,v])=><option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            {thinking.mode!=='off' && <>
              <small class="stn-field-hint">{({
                params:'只请求低档位，不追加文字或请求用量。',
                low:'请求低档位，可同时提醒模型保留预设栏目。',
                soft:'请求低档位，并提示模型精简内部规划。',
                direct:'请求低档位，直接从预设的首个可见栏目开始。',
                prompt:'保留接口档位，仅提示模型精简内部规划。',
                preset:'保留接口档位，按下方设置检查或保护可见栏目。',
              })[thinking.mode]} 档位能否生效取决于宿主和中转。请勿与同类插件同时开启。</small>
              {!['prompt','preset'].includes(thinking.mode) && <>
                <span class="stn-field-label">自定义接口参数</span>
                <SegmentChoices label="自定义接口参数" value={thinking.transport} options={[['standard','通用'],['google','Google']]} onSelect={transport=>changeThinking({transport})}/>
              </>}
              {['soft','prompt'].includes(thinking.mode) && <label class="stn-field">
                <span class="stn-field-label">思考软目标（Token，0 不指定）</span>
                <input type="number" min="0" class="text_pole stn-input" value={thinking.budget} onChange={e=>changeThinking({budget:Math.max(0,Math.floor(Number(e.currentTarget.value)))})}/>
              </label>}
              {thinking.mode!=='params' && <>
                <span class="stn-field-label">预设篇幅保护</span>
                <SegmentChoices label="预设篇幅保护" value={thinking.protect} options={[['check','仅统计'],['normal','标准'],['strong','加强']]} onSelect={protect=>changeThinking({protect})}/>
              </>}
              <TextField label="正文标签" value={thinking.tag} placeholder="留空自动识别，如 story-record" onInput={tag=>changeThinking({tag})}/>
              <label class="stn-field">
                <span class="stn-field-label">目标字数（0 跟随预设）</span>
                <input class="text_pole stn-input" type="number" min="0" value={thinking.words} onChange={e=>changeThinking({words:Math.max(0,Math.floor(Number(e.currentTarget.value)))})}/>
              </label>
              <TextField label="额外模型别名" value={thinking.alias} placeholder="选填，完整匹配中转模型名" onInput={alias=>changeThinking({alias})}/>
              {thinking.mode!=='params' && <CheckRow label="请求流式用量" detail="仅自定义兼容接口，不支持时请关掉。" checked={thinking.usage} onChange={usage=>changeThinking({usage})}/>}
              <small class="stn-field-hint">用量记录开启时，可在「信息流 → 这一轮 → 回复」查看请求档位、正文首字时间和篇幅结果。</small>
              <details onToggle={e=>setCompare(e.currentTarget.open)}>
                <summary>本聊天方案对比</summary>
                {!comparisons.size && <p class="stn-sec-note">暂无已完成的调节记录。原版界面需要开启用量记录。</p>}
                {[...comparisons].map(([label,row])=><p class="stn-sec-note" key={label} style={{overflowWrap:'anywhere'}}>
                  <b>{label} · {row.count} 轮</b><br/>
                  篇幅达标 {row.targets ? row.met+'/'+row.targets : '—'} · 平均首字 {row.timed ? (row.ms/row.timed/1000).toFixed(1)+' 秒' : '—'} · 平均思考 {row.reported ? Math.round(row.tokens/row.reported)+' Token':'—'}
                </p>)}
              </details>
            </>}
          </Section>
        </div>
        <div class="stn-page-group">
          <Section title="对话与输入习惯" hint="直接同步酒馆输入行为与星港正文交互">
            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">回车键 (Enter) 发送消息</span>
                <small class="stn-field-hint">手机端推荐选「自动」以免打字换行误发</small>
              </span>
              <select
                class="text_pole stn-select"
                value={String(pu.sendOnEnter)}
                onChange={(e) => handleSendOnEnter(Number((e.currentTarget as HTMLSelectElement).value))}
              >
                <option value="0">自动（电脑回车发送 / 手机回车换行）</option>
                <option value="1">始终按回车发送（Shift+Enter 换行）</option>
                <option value="-1">关闭回车发送（点按钮或 Ctrl+Enter 发送）</option>
              </select>
            </label>

            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">正文局部精修 / AI 重写</span>
                <small class="stn-field-hint">无需整楼重刷，直接选中段落微调或让 AI 重写</small>
              </span>
              <select
                class="text_pole stn-select"
                value={paraMode}
                onChange={(e) => {
                  const next = (e.currentTarget as HTMLSelectElement).value as ParaEditTrigger;
                  setParaEditTrigger(next);
                  setParaMode(next);
                }}
              >
                <option value="select">先选中文字再双击或点胶囊（默认防误触）</option>
                <option value="dblclick">直接双击正文段落</option>
                <option value="triple">直接三击正文段落</option>
                <option value="off">关闭</option>
              </select>
            </label>

            <CheckRow
              label="原版界面也记录用量和提示词分析"
              detail="关闭三栏后仍按轮次分析提示词，将用量写入聊天记录，并在本机保存分析结果。"
              checked={nativeUsage}
              onChange={v => {
                settings().recordNativeUsage = v;
                setNativeUsage(v);
                saveSettings();
              }}
            />
            {thinkFoldSupported() && (
              <>
                <CheckRow
                  label="收起回复开头的思考过程"
                  detail="折叠思考过程，历史轮次不再重复发给 AI（不改写存档原文）"
                  checked={thinkOn}
                  onChange={handleThinkFold}
                />
                {thinkOn && (
                  <div class="stm-slim-action-row" style={{ marginTop: '2px' }}>
                    <span class="stm-slim-label">
                      <i class="fa-solid fa-code" aria-hidden="true" /> 识别标签：{activeTags.join('、')}
                      {reasoningPrefix && !activeTags.includes(reasoningPrefix) && (
                        <small>（含 &lt;{reasoningPrefix}&gt;）</small>
                      )}
                    </span>
                    <button
                      type="button"
                      class="stm-ghost-pill"
                      onClick={() => {
                        setTagsDraft(activeTags.join(', '));
                        setEditingTags(!editingTags);
                      }}
                    >
                      {editingTags ? '收起' : '修改标签'}
                    </button>
                  </div>
                )}
                {thinkOn && editingTags && (
                  <div data-stn-part="subsection" class="stm-studio-editor-box" style={{ marginTop: '6px' }}>
                    <label class="stn-field">
                      <span class="stn-field-label">思考标签名（逗号分隔，仅匹配回复开头）</span>
                      <input
                        type="text"
                        class="text_pole"
                        value={tagsDraft}
                        onInput={(e) => setTagsDraft((e.currentTarget as HTMLInputElement).value)}
                      />
                    </label>
                    <div class="stm-greet-foot">
                      <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => applyThinkTags(undefined)}>恢复默认</button>
                      <button data-stn-intent="save"
                        type="button"
                        class="stn-btn stn-btn-small stn-btn-primary"
                        onClick={() => {
                          const parsed = parseThinkTags(tagsDraft);
                          applyThinkTags(parsed.length ? parsed : undefined);
                        }}
                      >
                        保存
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            <CheckRow
              label="发图与表情包自动压图防 413 及识图守护"
              detail="粘贴截图或选图时自动瘦身防反代 413 报错、显示缩略图预览，并在内联识图关闭时提示"
              checked={chatVisionOn.value}
              onChange={setChatVisionEnabled}
            />

            <CheckRow
              label="生成回复时自动滚到底部"
              detail="流式输出新字时自动跟随滚动（手动上滑阅读旧楼层时酒馆会自动暂停跟随）"
              checked={pu.autoScroll}
              onChange={(v) => {
                syncPowerUserBool('auto_scroll_chat_to_bottom', 'auto_scroll_chat_to_bottom', v);
                setPu((prev) => ({ ...prev, autoScroll: v }));
              }}
            />
            <CheckRow
              label="删除消息前弹出确认提示"
              detail="防止手滑误点直接删掉重要剧情楼层"
              checked={pu.confirmDelete}
              onChange={(v) => {
                syncPowerUserBool('confirm_message_delete', 'confirm_message_delete', v);
                setPu((prev) => ({ ...prev, confirmDelete: v }));
              }}
            />
            <CheckRow
              label="离开编辑框时自动保存消息修改"
              detail="开启后改完楼层文字点空白处即自动保存，无需每次手动点勾"
              checked={pu.autoSaveEdits}
              onChange={(v) => {
                syncPowerUserBool('auto_save_msg_edits', 'auto_save_msg_edits', v);
                setPu((prev) => ({ ...prev, autoSaveEdits: v }));
              }}
            />
            <CheckRow
              label="自动修复未闭合的 Markdown 格式"
              detail="自动补齐生成文本里漏掉的引号或星号闭合，减少斜体/高亮串行"
              checked={pu.autoFixMd}
              onChange={(v) => {
                syncPowerUserBool('auto_fix_generated_markdown', 'auto_fix_generated_markdown', v);
                setPu((prev) => ({ ...prev, autoFixMd: v }));
              }}
            />

            <details
              ref={formatDetailsRef}
              class="stm-fold"
              open={formatOpen}
              onToggle={(e) => setFormatOpen((e.currentTarget as HTMLDetailsElement).open)}
              style={{ marginTop: '6px' }}
            >
              <summary>
                <span class="stm-fold-lead">
                  <i class="fa-solid fa-chevron-right stm-fold-chev" /> 响应格式清理与自动续写
                </span>
                <span class="stm-fold-meta">{pu.acEnabled ? `自动续写已开 (${pu.acTargetLen})` : '空格与空行清理'}</span>
              </summary>
              <div class="stm-fold-body">
                <CheckRow
                  label="自动清理回复首尾多余空格"
                  detail="发送与接收时自动去掉开头和结尾多余空白字符"
                  checked={pu.trimSpaces}
                  onChange={(v) => {
                    syncPowerUserBool('trim_spaces', 'trim_spaces', v);
                    setPu((prev) => ({ ...prev, trimSpaces: v }));
                  }}
                />
                <CheckRow
                  label="合并连续多余空行"
                  detail="将回复中连续多行空行压缩为单行标准段落间距"
                  checked={pu.collapseNewlines}
                  onChange={(v) => {
                    syncPowerUserBool('collapse-newlines-checkbox', 'collapse_newlines', v);
                    setPu((prev) => ({ ...prev, collapseNewlines: v }));
                  }}
                />
                <CheckRow
                  label="启用自动续写 (Auto-Continue)"
                  detail="当单次回复字数未达到目标长度时，自动向模型请求接着往下写"
                  checked={pu.acEnabled}
                  onChange={(v) => handleAutoContinueBool('auto_continue_enabled', 'enabled', v)}
                />
                {pu.acEnabled && (
                  <>
                    <CheckRow
                      label="对聊天补全 (Chat Completion) 启用自动续写"
                      detail="使用 Claude / Gemini / OpenAI 等聊天补全渠道时需一并勾上此项才生效"
                      checked={pu.acAllowChat}
                      onChange={(v) => handleAutoContinueBool('auto_continue_allow_chat_completions', 'allow_chat_completions', v)}
                    />
                    <label class="stn-field">
                      <span class="stn-field-label">自动续写目标长度（字符 / Tokens 阈值）</span>
                      <input
                        type="number"
                        class="text_pole"
                        min={50}
                        max={16000}
                        step={50}
                        value={pu.acTargetLen}
                        onChange={(e) => handleAutoContinueLen(Number((e.currentTarget as HTMLInputElement).value))}
                      />
                    </label>
                  </>
                )}
              </div>
            </details>
          </Section>
        </div>
      </div>
    </div>
  );
}
