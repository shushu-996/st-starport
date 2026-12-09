import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  normalizeMvuBaseUrl,
  toMvuStoredApiUrl,
  type MvuJailbreakStrategy,
  type MvuModelSource,
  type MvuRequestStrategy,
  type MvuResponseFormat,
  type MvuUpdateMethod,
} from '../core/mvu';
import { askText, confirmText, toast } from '../st/st';
import { presetNames } from '../tools/cards/cards';
import { apiLiveTick, apiVaultEntries, fetchModelsFromEndpoint } from '../tools/studio/apiVault';
import {
  applyChannelToMvuExtraApi,
  ensureSubApiChannelsReady,
  getMvuRuntimeStatus,
  listReusableSubApiChannels,
  mvuSettingsTick,
  readMvuSettings,
  removeMvuProfile,
  saveMvuProfile,
  switchMvuProfile,
  testMvuExtraApiConnection,
  updateMvuSettings,
} from '../tools/vars/mvuControl';
import { Section } from './pages/parts';

const RESPONSE_FORMAT_OPTIONS: Array<{ value: MvuResponseFormat; label: string }> = [
  { value: '聊天消息', label: '普通聊天消息（最稳通用）' },
  { value: '工具调用', label: '工具调用 (Tool Call 函数包裹)' },
  { value: '格式化输出', label: '结构化输出 (JSON Schema)' },
  { value: '格式化输出(v4兼容)', label: '结构化输出 (v4 兼容模式)' },
];

const JAILBREAK_OPTIONS: Array<{ value: MvuJailbreakStrategy; label: string }> = [
  { value: '使用内置破限', label: '使用 MVU 内置轻量破限（省 Token）' },
  { value: '使用当前预设', label: '复用当前酒馆对话预设破限' },
  { value: '使用其他预设', label: '指定另一套酒馆对话预设' },
];

const STRATEGY_OPTIONS: Array<{ value: MvuRequestStrategy; label: string }> = [
  { value: '依次请求，失败后重试', label: '顺序请求，失败自动重试' },
  { value: '先请求一次, 失败后再同时请求多次', label: '先试 1 次，失败后并发重试' },
  { value: '同时请求多次', label: '每次同时并发请求（取最快成功）' },
];

export function MvuApiConfigCard({
  compact = false,
  onClose,
}: {
  compact?: boolean;
  onClose?: () => void;
}) {
  void mvuSettingsTick.value;
  void apiLiveTick.value;
  void apiVaultEntries.value;

  const [showKey, setShowKey] = useState(false);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [fetchedModels, setFetchedModels] = useState<string[]>([]);
  const [modelSearch, setModelSearch] = useState('');
  const [testing, setTesting] = useState(false);
  const [testReport, setTestReport] = useState<{
    tone: 'ok' | 'warn' | 'err';
    text: string;
    preview?: string;
  } | null>(null);

  useEffect(() => {
    void ensureSubApiChannelsReady();
  }, []);

  const cfg = readMvuSettings();
  const ex = cfg.额外模型解析配置;
  const runtime = getMvuRuntimeStatus();
  const reusableChannels = listReusableSubApiChannels();
  const allPresets = useMemo(() => presetNames(), [apiLiveTick.value]);

  const filteredModels = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    if (!q) return fetchedModels;
    return fetchedModels.filter((m) => m.toLowerCase().includes(q));
  }, [fetchedModels, modelSearch]);

  const setMethod = (method: MvuUpdateMethod) => {
    updateMvuSettings((cur) => ({ ...cur, 更新方式: method }), { flushImmediate: true });
  };

  const setModelSource = (src: MvuModelSource) => {
    updateMvuSettings(
      (cur) => ({
        ...cur,
        额外模型解析配置: {
          ...cur.额外模型解析配置,
          模型来源: src,
        },
      }),
      { flushImmediate: true },
    );
  };

  const patchExtra = (patch: Partial<typeof ex>, flushImmediate = false) => {
    updateMvuSettings(
      (cur) => ({
        ...cur,
        额外模型解析配置: {
          ...cur.额外模型解析配置,
          ...patch,
        },
      }),
      { flushImmediate },
    );
  };

  const handlePullModels = async () => {
    setFetchingModels(true);
    try {
      const list = await fetchModelsFromEndpoint(ex.api地址, ex.密钥, 'custom');
      setFetchedModels(list);
      setModelSearch('');
      if (list.length > 0 && !ex.模型名称.trim()) {
        patchExtra({ 模型名称: list[0] }, true);
      }
      toast(
        list.length ? 'success' : 'info',
        list.length ? `已从副 API 拉取 ${list.length} 个可用模型` : '接口已连通，但未返回模型列表，可手动填写模型名',
      );
    } catch (err) {
      toast('warning', `拉取模型失败：${(err as Error)?.message ?? '请检查地址与密钥'}`);
    } finally {
      setFetchingModels(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestReport(null);
    try {
      const res = await testMvuExtraApiConnection();
      if (res.ok) {
        setTestReport({
          tone: 'ok',
          text: `连通成功 (${res.ms} ms) · 模型已正确按 <UpdateVariable> 格式返回`,
          preview: res.preview,
        });
        toast('success', `MVU 副 API 连通成功（耗时 ${res.ms} ms）`);
      } else {
        setTestReport({
          tone: 'warn',
          text: `接口已响应 (${res.ms} ms)，但未检测到 <UpdateVariable> 标签，建议将应答格式设为「普通聊天消息」或换指令遵从更好的模型`,
          preview: res.preview,
        });
      }
    } catch (err) {
      const msg = (err as Error)?.message ?? '未知错误';
      setTestReport({
        tone: 'err',
        text: `连接失败：${msg}`,
      });
      toast('warning', `MVU 副 API 测试失败：${msg}`);
    } finally {
      setTesting(false);
    }
  };

  const handleSaveAsProfile = async () => {
    const defaultName = ex.当前api方案 || ex.模型名称 || '副API方案';
    const name = await askText('另存为 MVU 副 API 方案', defaultName, '保存方案');
    if (!name) return;
    saveMvuProfile(name);
    toast('success', `已保存 MVU 副 API 方案「${name}」`);
  };

  const handleDeleteProfile = async () => {
    if (!ex.当前api方案) return;
    const ok = await confirmText(
      '删除 MVU 副 API 方案',
      `确定从 MVU 方案列表中移除「${ex.当前api方案}」吗？`,
      '删除方案',
    );
    if (!ok) return;
    const removed = ex.当前api方案;
    removeMvuProfile(removed);
    toast('info', `已移除方案「${removed}」`);
  };

  const normalizedPreview = normalizeMvuBaseUrl(ex.api地址);

  const body = (
    <div class={`stm-mvu-cfg ${compact ? 'is-compact' : ''}`}>
      {/* 顶部实时生效横幅 + 角色卡世界书覆盖提醒 */}
      <div class="stm-mvu-live-bar">
        <div class="stm-mvu-live-main">
          <span class={`stm-mvu-dot ${runtime.mvuLoaded ? 'on' : 'idle'}`} />
          <span>
            {runtime.mvuLoaded ? <b>MVU 运行中</b> : <span>MVU 待机（进含 MVU 卡自动唤醒）</span>}
            {' · '}
            {cfg.更新方式 === '额外模型解析' ? (
              <>
                副 API 解析
                {ex.模型来源 === '与插头相同'
                  ? '（复用主插头）'
                  : ex.模型来源 === '更多'
                    ? '（Pi OAuth 源）'
                    : ex.模型名称
                      ? <> · <code>{ex.模型名称}</code></>
                      : null}
              </>
            ) : (
              '随 AI 主回复输出'
            )}
            {runtime.isAnalyzing && <span class="stm-mvu-analyzing"> · 正在请求副 API…</span>}
          </span>
        </div>
        {compact && onClose && (
          <button type="button" class="stm-ghost-pill" onClick={onClose}>
            收起
          </button>
        )}
      </div>

      {runtime.cardOverride.active && (
        <div class="stm-mvu-alert info">
          <i class="fa-solid fa-book-bookmark" aria-hidden="true" />
          <span>
            当前角色卡的世界书指定了专属更新方式
            {runtime.cardOverride.effectiveMethod ? <>：<b>{runtime.cardOverride.effectiveMethod}</b></> : null}
            。下方修改会保存为你的全局默认设置，并在未锁定的角色卡中生效。
          </span>
        </div>
      )}

      {/* 更新方式二选一 */}
      <div class="stn-field">
        <span class="stn-field-label">变量更新方式</span>
        <div class="stm-mvu-mode-grid">
          <button
            type="button"
            class={`stm-mvu-mode-btn ${cfg.更新方式 === '随AI输出' ? 'active' : ''}`}
            onClick={() => setMethod('随AI输出')}
          >
            <b><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> 随 AI 主回复输出</b>
            <small>省一次请求，主模型写正文末尾顺带写变量</small>
          </button>
          <button
            type="button"
            class={`stm-mvu-mode-btn ${cfg.更新方式 === '额外模型解析' ? 'active' : ''}`}
            onClick={() => setMethod('额外模型解析')}
          >
            <b><i class="fa-solid fa-microchip" aria-hidden="true" /> 独立副 API 解析</b>
            <small>主模型专心写文，由高性价比副模型专门算变量</small>
          </button>
        </div>
      </div>

      {/* 从星港 API 保险箱 / 星绘副 API 一键导入 */}
      {reusableChannels.length > 0 && (
        <div class="stm-mvu-import-box">
          <div class="stm-mvu-import-head">
            <span>
              <i class="fa-solid fa-bolt" aria-hidden="true" /> 从星港已有渠道一键填入（免手抄地址与 Key）
            </span>
          </div>
          <div class="stm-folder-pills">
            {reusableChannels.slice(0, 8).map((ch) => {
              const isCurrentMatch =
                cfg.更新方式 === '额外模型解析' &&
                ex.模型来源 === '自定义' &&
                normalizeMvuBaseUrl(ex.api地址) === normalizeMvuBaseUrl(ch.url) &&
                (!ch.model || ex.模型名称 === ch.model);
              return (
                <button
                  key={ch.id}
                  type="button"
                  class={`stm-pill ${isCurrentMatch ? 'active' : ''}`}
                  title={`${ch.badge} · ${ch.url || '官方直连'} · ${ch.model || '未指定模型'}`}
                  onClick={() => {
                    applyChannelToMvuExtraApi(ch, { enableExtraMethod: true, saveToProfile: true });
                    setTestReport(null);
                    toast(
                      'success',
                      ch.apiKey
                        ? `已将「${ch.name}」设为 MVU 副 API 并同步保存方案`
                        : `已填入「${ch.name}」的地址与模型（该条目未存明文 Key，请确认下方密钥）`,
                    );
                  }}
                >
                  <small class="stm-mvu-pill-tag">{ch.badge}</small> {ch.name}
                </button>
              );
            })}
          </div>
          {reusableChannels.length > 8 && (
            <select
              class="text_pole stn-select"
              style={{ marginTop: '6px' }}
              value=""
              onChange={(e) => {
                const id = (e.currentTarget as HTMLSelectElement).value;
                const hit = reusableChannels.find((c) => c.id === id);
                if (!hit) return;
                applyChannelToMvuExtraApi(hit, { enableExtraMethod: true, saveToProfile: true });
                (e.currentTarget as HTMLSelectElement).value = '';
                toast('success', `已将「${hit.name}」设为 MVU 副 API`);
              }}
            >
              <option value="">— 从全部 {reusableChannels.length} 个已存渠道中选择填入 —</option>
              {reusableChannels.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  [{ch.badge}] {ch.name} ({ch.model || '无模型'})
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* 副 API 连接与方案详情（当选了「额外模型解析」时直接展开；选「随AI输出」时也可展开预配） */}
      <div class="stm-mvu-subpanel">
        <div class="stm-mvu-row-between">
          <span class="stn-field-label">副 API 模型来源</span>
          <div class="stn-vseg" role="tablist">
            <button
              type="button"
              class={ex.模型来源 === '自定义' ? 'active' : ''}
              onClick={() => setModelSource('自定义')}
            >
              独立副 API
            </button>
            <button
              type="button"
              class={ex.模型来源 === '与插头相同' ? 'active' : ''}
              onClick={() => setModelSource('与插头相同')}
            >
              与主插头相同
            </button>
            {ex.模型来源 === '更多' && (
              <button type="button" class="active" title="MVU 内置 Pi OAuth 服务商">
                更多 (Pi)
              </button>
            )}
          </div>
        </div>

        {/* MVU 原生 api方案列表 快切与管理 */}
        {(ex.api方案列表.length > 0 || ex.模型来源 === '自定义') && (
          <div class="stm-mvu-profile-bar">
            <select
              class="text_pole stn-select"
              value={ex.当前api方案 || ''}
              onChange={(e) => {
                const name = (e.currentTarget as HTMLSelectElement).value;
                switchMvuProfile(name);
                setTestReport(null);
                if (name) toast('success', `已切换 MVU 副 API 方案「${name}」`);
              }}
            >
              <option value="">
                {ex.api方案列表.length ? '— 选择已存 MVU 副 API 方案 —' : '— 暂无已存方案（点右侧保存） —'}
              </option>
              {ex.api方案列表.map((p) => (
                <option key={p.名称} value={p.名称}>
                  {p.名称 === ex.当前api方案 ? `✓ ${p.名称}` : p.名称}
                  {p.backend === 'pi' ? ' [Pi]' : p.模型名称 ? ` (${p.模型名称})` : ''}
                </option>
              ))}
            </select>
            {ex.模型来源 === '自定义' && (
              <>
                <button
                  type="button"
                  class="stm-ghost-pill"
                  title="把下方填写的地址、Key、模型与格式覆盖保存到当前方案"
                  onClick={() => {
                    if (!ex.当前api方案) {
                      void handleSaveAsProfile();
                      return;
                    }
                    saveMvuProfile(ex.当前api方案);
                    toast('success', `已更新方案「${ex.当前api方案}」`);
                  }}
                >
                  <i class="fa-solid fa-floppy-disk" aria-hidden="true" /> 保存
                </button>
                <button
                  type="button"
                  class="stm-ghost-pill"
                  title="将当前连接另存为一个新的 MVU 副 API 方案"
                  onClick={() => void handleSaveAsProfile()}
                >
                  <i class="fa-solid fa-plus" aria-hidden="true" /> 另存
                </button>
              </>
            )}
            {ex.当前api方案 && (
              <button
                type="button"
                class="stm-ghost-pill"
                title={`删除方案「${ex.当前api方案}」`}
                onClick={() => void handleDeleteProfile()}
              >
                <i class="fa-solid fa-trash-can" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {ex.模型来源 === '与插头相同' && (
          <small class="stn-muted">
            副解析将直接借用酒馆当前正在聊天的连接与模型，无需重复填写地址和密钥；若想用更便宜快速的 Flash / DeepSeek 专算变量，请切到「独立副 API」。
          </small>
        )}

        {ex.模型来源 === '更多' && (
          <div class="stm-mvu-alert info">
            <i class="fa-solid fa-circle-info" aria-hidden="true" />
            <span>
              当前正使用 MVU 内置的「更多 (Pi OAuth)」登录源，星港已为你完整保留全部 OAuth 凭据。如需改用通用 OpenAI 兼容反代地址，点上方「独立副 API」即可。
            </span>
          </div>
        )}

        {ex.模型来源 === '自定义' && (
          <div class="stm-mvu-form-grid">
            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">副 API 地址 (OpenAI 兼容 Base URL)</span>
                {normalizedPreview && (
                  <small class="stn-muted">有效端点：{normalizedPreview.replace(/^https?:\/\//, '').slice(0, 38)}</small>
                )}
              </span>
              <input
                type="url"
                class="text_pole"
                placeholder="如 https://api.deepseek.com/v1（漏写 /v1 会自动补齐）"
                value={ex.api地址}
                onInput={(e) => patchExtra({ api地址: (e.currentTarget as HTMLInputElement).value })}
                onBlur={(e) => {
                  const raw = (e.currentTarget as HTMLInputElement).value.trim();
                  if (!raw) return;
                  const fixed = toMvuStoredApiUrl(raw, 'custom');
                  if (fixed && fixed !== ex.api地址) {
                    patchExtra({ api地址: fixed }, true);
                  } else {
                    patchExtra({ api地址: raw }, true);
                  }
                }}
              />
            </label>

            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">API 密钥 (API Key)</span>
                <button
                  type="button"
                  class="stn-linkbtn"
                  onClick={() => setShowKey((v) => !v)}
                >
                  {showKey ? '隐藏密钥' : '显示密钥'}
                </button>
              </span>
              <input
                type={showKey ? 'text' : 'password'}
                class="text_pole"
                placeholder="sk-...（本地直存 mvu_settings，切源不丢失）"
                value={ex.密钥}
                onInput={(e) => {
                  const v = (e.currentTarget as HTMLInputElement).value;
                  patchExtra({ 密钥: v, customApiKey: v });
                }}
                onBlur={() => patchExtra({}, true)}
              />
            </label>

            <div class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">模型名称</span>
                <span class="stm-mvu-inline-btns">
                  <button
                    type="button"
                    class="stm-ghost-pill"
                    disabled={fetchingModels}
                    onClick={() => void handlePullModels()}
                  >
                    <i class={`fa-solid ${fetchingModels ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-down'}`} aria-hidden="true" />
                    {fetchingModels ? '拉取中…' : '拉取模型'}
                  </button>
                  <button
                    type="button"
                    class="stm-ghost-pill primary"
                    disabled={testing}
                    onClick={() => void handleTestConnection()}
                  >
                    <i class={`fa-solid ${testing ? 'fa-spinner fa-spin' : 'fa-plug-circle-check'}`} aria-hidden="true" />
                    {testing ? '测试中…' : '测试连通'}
                  </button>
                </span>
              </span>
              <input
                type="text"
                class="text_pole"
                placeholder="如 gemini-2.5-flash / deepseek-chat / claude-sonnet-4-5"
                value={ex.模型名称}
                onInput={(e) => patchExtra({ 模型名称: (e.currentTarget as HTMLInputElement).value })}
                onBlur={() => patchExtra({}, true)}
              />

              {fetchedModels.length > 0 && (
                <div class="stm-mvu-model-picker">
                  {fetchedModels.length > 10 && (
                    <input
                      type="search"
                      class="text_pole"
                      placeholder={`在拉取到的 ${fetchedModels.length} 个模型中搜索（如 flash / deepseek）…`}
                      value={modelSearch}
                      onInput={(e) => setModelSearch((e.currentTarget as HTMLInputElement).value)}
                    />
                  )}
                  <select
                    class="text_pole stn-select"
                    value={filteredModels.includes(ex.模型名称) ? ex.模型名称 : ''}
                    onChange={(e) => {
                      const picked = (e.currentTarget as HTMLSelectElement).value;
                      if (picked) {
                        patchExtra({ 模型名称: picked }, true);
                        toast('success', `已选择模型：${picked}`);
                      }
                    }}
                  >
                    <option value="">— 点击选择拉取到的模型 ({filteredModels.length}) —</option>
                    {filteredModels.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        )}

        {testReport && (
          <div class={`stm-mvu-alert ${testReport.tone}`}>
            <i
              class={`fa-solid ${
                testReport.tone === 'ok'
                  ? 'fa-circle-check'
                  : testReport.tone === 'warn'
                    ? 'fa-triangle-exclamation'
                    : 'fa-circle-xmark'
              }`}
              aria-hidden="true"
            />
            <div class="stm-mvu-test-detail">
              <span>{testReport.text}</span>
              {testReport.preview && <code>{testReport.preview}</code>}
            </div>
          </div>
        )}

        {/* 常用解析策略（应答格式 / 破限方案 / 重试策略） */}
        <div class="stm-greet-meta-grid" style={{ marginTop: '6px' }}>
          <label class="stn-field">
            <span class="stn-field-label">应答格式</span>
            <select
              class="text_pole stn-select"
              value={ex.应答格式}
              onChange={(e) => patchExtra({ 应答格式: (e.currentTarget as HTMLSelectElement).value as MvuResponseFormat }, true)}
            >
              {RESPONSE_FORMAT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>

          <label class="stn-field">
            <span class="stn-field-label">前置破限方案</span>
            <select
              class="text_pole stn-select"
              value={ex.破限方案}
              onChange={(e) => patchExtra({ 破限方案: (e.currentTarget as HTMLSelectElement).value as MvuJailbreakStrategy }, true)}
            >
              {JAILBREAK_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
        </div>

        {ex.破限方案 === '使用其他预设' && (
          <label class="stn-field">
            <span class="stn-field-label">选择破限所用的酒馆对话预设</span>
            <select
              class="text_pole stn-select"
              value={ex.其他预设名称}
              onChange={(e) => patchExtra({ 其他预设名称: (e.currentTarget as HTMLSelectElement).value }, true)}
            >
              <option value="">— 请选择一套对话预设 —</option>
              {allPresets.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
        )}

        <div class="stm-mvu-checks">
          <label class="stm-mvu-check">
            <input
              type="checkbox"
              checked={ex.启用自动请求}
              onChange={(e) => patchExtra({ 启用自动请求: (e.currentTarget as HTMLInputElement).checked }, true)}
            />
            <span>收到 AI 回复后自动触发副 API 解析</span>
          </label>
          <label class="stm-mvu-check">
            <input
              type="checkbox"
              checked={ex.关闭thinking}
              onChange={(e) => patchExtra({ 关闭thinking: (e.currentTarget as HTMLInputElement).checked }, true)}
            />
            <span>关闭模型思考 (省耗时与推理费)</span>
          </label>
          <label class="stm-mvu-check">
            <input
              type="checkbox"
              checked={ex.兼容假流式}
              onChange={(e) => patchExtra({ 兼容假流式: (e.currentTarget as HTMLInputElement).checked }, true)}
            />
            <span>兼容假流式反代（防公益站超时断流）</span>
          </label>
        </div>

        {/* 折叠进阶参数：重试次数、上下文楼层数、温度、自动清理旧变量 */}
        <details class="stm-fold">
          <summary>
            <span class="stm-fold-lead">
              <i class="fa-solid fa-chevron-right stm-fold-chev" /> 进阶参数（重试次数 · 上下文楼层 · 旧楼层自动瘦身）
            </span>
            <span class="stm-fold-meta">
              读最近 {ex.max_chat_history} 楼 · 最多试 {ex.请求次数} 次
            </span>
          </summary>
          <div class="stm-fold-body">
            <div class="stm-greet-meta-grid">
              <label class="stn-field">
                <span class="stn-field-label">失败重试策略</span>
                <select
                  class="text_pole stn-select"
                  value={ex.请求方式}
                  onChange={(e) => patchExtra({ 请求方式: (e.currentTarget as HTMLSelectElement).value as MvuRequestStrategy }, true)}
                >
                  {STRATEGY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>

              <label class="stn-field">
                <span class="stn-field-label">最大请求次数 (1~10)</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  class="text_pole"
                  value={ex.请求次数}
                  onChange={(e) => {
                    const n = Math.max(1, Math.min(10, Number((e.currentTarget as HTMLInputElement).value) || 3));
                    patchExtra({ 请求次数: n }, true);
                  }}
                />
              </label>
            </div>

            <div class="stm-greet-meta-grid">
              <label class="stn-field">
                <span class="stn-field-label">发送最近聊天楼层数 (2~100)</span>
                <input
                  type="number"
                  min={2}
                  max={100}
                  class="text_pole"
                  value={ex.max_chat_history}
                  onChange={(e) => {
                    const n = Math.max(2, Math.min(100, Number((e.currentTarget as HTMLInputElement).value) || 2));
                    patchExtra({ max_chat_history: n }, true);
                  }}
                />
              </label>

              <label class="stn-field">
                <span class="stn-field-label">最大回复 Token</span>
                <input
                  type="number"
                  min={256}
                  max={65536}
                  step={256}
                  class="text_pole"
                  value={ex.最大回复token数}
                  onChange={(e) => {
                    const n = Math.max(0, Number((e.currentTarget as HTMLInputElement).value) || 4096);
                    patchExtra({ 最大回复token数: n }, true);
                  }}
                />
              </label>
            </div>

            <div class="stm-greet-meta-grid">
              <label class="stn-field">
                <span class="stn-field-label">采样温度 (0~2)</span>
                <input
                  type="number"
                  min={0}
                  max={2}
                  step={0.1}
                  class="text_pole"
                  value={ex.温度}
                  onChange={(e) => {
                    const raw = Number((e.currentTarget as HTMLInputElement).value);
                    patchExtra({ 温度: Number.isFinite(raw) ? Math.max(0, Math.min(2, raw)) : 1 }, true);
                  }}
                />
              </label>

              <label class="stn-field">
                <span class="stn-field-label">最小触发字数 (0 = 不限)</span>
                <input
                  type="number"
                  min={0}
                  step={50}
                  class="text_pole"
                  value={ex.最小请求字数}
                  onChange={(e) => {
                    const n = Math.max(0, Math.floor(Number((e.currentTarget as HTMLInputElement).value) || 0));
                    patchExtra({ 最小请求字数: n }, true);
                  }}
                />
              </label>
            </div>

            <div class="stm-mvu-checks">
              <label class="stm-mvu-check">
                <input
                  type="checkbox"
                  checked={cfg.兼容性.更新到聊天变量}
                  onChange={(e) => {
                    const checked = (e.currentTarget as HTMLInputElement).checked;
                    updateMvuSettings(
                      (cur) => ({ ...cur, 兼容性: { ...cur.兼容性, 更新到聊天变量: checked } }),
                      { flushImmediate: true },
                    );
                  }}
                />
                <span>同时将最新变量镜像到聊天变量（兼容读 `/getvar` 的老卡）</span>
              </label>
              <label class="stm-mvu-check">
                <input
                  type="checkbox"
                  checked={cfg.自动清理变量.启用}
                  onChange={(e) => {
                    const checked = (e.currentTarget as HTMLInputElement).checked;
                    updateMvuSettings(
                      (cur) => ({ ...cur, 自动清理变量: { ...cur.自动清理变量, 启用: checked } }),
                      { flushImmediate: true },
                    );
                  }}
                />
                <span>自动清理远古楼层冗余变量快照（防百楼聊天卡顿膨胀）</span>
              </label>
            </div>
          </div>
        </details>
      </div>
    </div>
  );

  if (compact) {
    return body;
  }

  return (
    <Section
      title="MVU 变量框架 · 副 API 与解析设置"
      hint="告别去酒馆扩展抽屉里翻找手抄——可直接从上方「API 保险箱」或「星绘副 API」一键填入，自动补齐 /v1 并实时同步给运行中的 MVU。"
    >
      {body}
    </Section>
  );
}
