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
import { shellOn, setShellEnabled } from '../../shell/Shell';
import { nativeDrawersOn, setNativeDrawersEnabled } from '../../shell/nativeMode';
import { compass, setCompassEnabled } from '../../shell/compassSettings';
import { ctx, scheduleReloadChatSafe, saveSettings, settings, toast, type Any } from '../../st/st';
import { openComposer } from '../../tools/composer';
import { chatVisionOn, setChatVisionEnabled } from '../../tools/chatVision';
import { lockLatestOnDeleteOn, setLockLatestOnDeleteEnabled } from '../../tools/deleteScrollGuard';
import { getParaEditTrigger, setParaEditTrigger, type ParaEditTrigger } from '../../tools/paraEdit';
import { perfEngineOn, perfFloorWindowOn, setPerfEngineEnabled, setPerfFloorWindowEnabled } from '../../tools/perfEngine';
import { refreshThinkFold, thinkFoldSupported, thinkTags } from '../../tools/thinkFold';
import { CheckRow, NavRow } from '../common';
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
  const [autoWorld, setAutoWorld] = useState(() => Boolean(settings().autoImportWorld));
  const [switchToast, setSwitchToast] = useState(() => Boolean(settings().toastOnCardSwitch));
  const [paraMode, setParaMode] = useState<ParaEditTrigger>(() => getParaEditTrigger());
  const [thinkOn, setThinkOn] = useState(() => Boolean(settings().thinkFold));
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
    settings().thinkFold = on;
    saveSettings();
    setThinkOn(on);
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
            <CheckRow
              label="三栏界面"
              detail="开启星港三栏布局，关闭后切回酒馆原版界面。"
              checked={shellOn.value}
              onChange={setShellEnabled}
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
              detail="默认关闭。拖到哪里就停在哪里，靠近左右边缘会吸附。点击展开，点底部「编辑」可增减和排序。"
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
              detail="若角色卡自带世界书尚未导入，进卡时自动导入并绑定（不会覆盖已有的同名世界书）"
              checked={autoWorld}
              onChange={(v) => {
                settings().autoImportWorld = v;
                saveSettings();
                setAutoWorld(v);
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

          <Section title="性能防卡与阅读保护" hint="长对话流式防卡防烫、早期楼层折叠与删楼防跳保护">
            <CheckRow
              label="百楼防卡防烫与首楼美化守护"
              detail={hostWindow() ? '楼层窗口和流式帧率由宿主管理，星港保留首楼样式。' : '长对话自动休眠屏外楼层，手机流式限帧，保留首楼样式。'}
              checked={perfEngineOn.value}
              onChange={setPerfEngineEnabled}
            />
            {perfEngineOn.value && !hostWindow() && (
              <CheckRow
                label="长对话自动折叠早期楼层"
                detail="手机保留最近 28 楼、电脑保留最近 64 楼；上滑点顶部横条或从「楼层剧情目录」跳楼时自动展开"
                checked={perfFloorWindowOn.value}
                onChange={setPerfFloorWindowEnabled}
              />
            )}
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

            {thinkFoldSupported() && (
              <>
                <CheckRow
                  label="收起回复开头的思考过程"
                  detail="自动把思维链折叠成可展开卡片，且历史轮次不再重复发给 AI（不改写存档原文）"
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
              detail="粘贴截图或选图时自动瘦身防反代 413 报错、显示缩略图预览，并在多模态模型下自动帮开内联识图"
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
