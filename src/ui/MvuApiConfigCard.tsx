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
import { confirmText, toast } from '../st/st';
import { presetNames } from '../tools/cards/cards';
import { apiLiveTick, apiVaultEntries, fetchModelsFromEndpoint } from '../tools/studio/apiVault';
import {
  ensureSubApiChannelsReady,
  getMvuRuntimeStatus,
  mvuSettingsTick,
  readMvuSettings,
  removeMvuProfile,
  saveMvuProfile,
  switchMvuProfile,
  testMvuExtraApiConnection,
  updateMvuSettings,
} from '../tools/vars/mvuControl';
import { ApiMvuPicker, useMvuApiEntry } from './pages/ApiMvuPicker';
import { ApiV5Editor } from './pages/ApiV5Editor';
import { ApiDialog, ApiSearch } from './pages/ApiV5Parts';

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
  const [modal, setModal] = useState<'picker' | 'new' | 'schemes' | 'presets' | null>(null);
  const [dialogQuery, setDialogQuery] = useState('');
  const [schemeName, setSchemeName] = useState('');
  const openModal = (next: typeof modal) => {
    setDialogQuery('');
    setSchemeName('');
    setModal(next);
  };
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

  const normalizedPreview = normalizeMvuBaseUrl(ex.api地址);

  const body = (
    <div class={`stm-mvu-cfg stm-api-v5 stm-api-v5-mvu ${compact ? 'is-compact' : ''}`}>
      <section class="stm-api-v5-card">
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

      </section>

      <section class="stm-api-v5-card">
        <div class="stm-api-v5-between"><strong>副 API 连接</strong></div>
          <div class="stm-api-v5-l3" role="tablist" aria-label="副 API 模型来源">
            <button
              type="button"
              role="tab" aria-selected={ex.模型来源 === '自定义'}
              onClick={() => setModelSource('自定义')}
            >
              独立副 API
            </button>
            <button
              type="button"
              role="tab" aria-selected={ex.模型来源 === '与插头相同'}
              onClick={() => setModelSource('与插头相同')}
            >
              与主插头相同
            </button>
            {ex.模型来源 === '更多' && (
              <button type="button" role="tab" aria-selected="true" title="MVU 内置 Pi OAuth 服务商">
                更多 (Pi)
              </button>
            )}
          </div>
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

        {ex.模型来源 === '自定义' && <>
          <div class="stm-api-v5-row">
            <span class="stm-api-v5-plug active"><i class="fa-solid fa-plug" aria-hidden="true" /></span>
            <span class="stm-api-v5-info"><b>{ex.当前api方案 || '独立副 API'}</b><small>{ex.模型名称 || '未指定模型'}</small></span>
            <button type="button" onClick={() => openModal('picker')}>更换接口</button>
          </div>
          <div class="stm-api-v5-actions stm-api-v5-right">
            <button type="button" onClick={() => openModal('new')}>＋ 新建并同步到酒馆</button>
          </div>
          <details class="stm-api-v5-mvu-details">
            <summary>接口详情 <small>地址 · 密钥 · 模型 · 测速</small></summary>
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
                placeholder="输入 API Key" autocomplete="off"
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
                    <ApiSearch placeholder={`在拉取到的 ${fetchedModels.length} 个模型中搜索…`} value={modelSearch} onChange={setModelSearch} />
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
          </details>
        </>}
        <div class="stm-api-v5-row stm-api-v5-divider">
          <span class="stm-api-v5-info"><b>MVU 整套方案</b><small>{ex.当前api方案 || '默认方案'}</small></span>
          <button type="button" onClick={() => openModal('schemes')}>管理 ›</button>
        </div>
        {ex.模型来源 === '自定义' && !ex.密钥 && <p class="stm-api-v5-note">请在接口详情中填写 API Key。</p>}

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

      </section>

      <section class="stm-api-v5-card">
        <strong>解析策略</strong>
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

        {ex.破限方案 === '使用其他预设' && <div class="stm-api-v5-field">
          <span>选择其他酒馆对话预设</span>
          <button type="button" class="stm-api-v5-model-line" onClick={() => openModal('presets')}>
            <b>{ex.其他预设名称 || '请选择对话预设'}</b><small>搜索选择 ⌄</small>
          </button>
        </div>}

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

      </section>

      <section class="stm-api-v5-card">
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
      </section>

      {modal === 'picker' && <ApiMvuPicker onClose={() => { setModal(null); setTestReport(null); }} />}
      {modal === 'new' && <ApiV5Editor onClose={() => setModal(null)} onApplyMvu={(entry, key) => {
        void useMvuApiEntry(entry, key).then(() => setTestReport(null));
      }} />}
      {modal === 'presets' && <ApiDialog title="选择破限用对话预设" onClose={() => setModal(null)}>
        <ApiSearch placeholder="搜索对话预设…" value={dialogQuery} onChange={setDialogQuery} />
        {allPresets.filter((name) => name.toLocaleLowerCase().includes(dialogQuery.trim().toLocaleLowerCase())).map((name) =>
          <button type="button" class="stm-api-v5-row stm-api-v5-picker-option" key={name}
            aria-pressed={name === ex.其他预设名称}
            onClick={() => { patchExtra({ 其他预设名称: name }, true); setModal(null); }}>{name}</button>)}
      </ApiDialog>}
      {modal === 'schemes' && <ApiDialog title="MVU 整套方案管理" onClose={() => setModal(null)}>
        <p class="stm-api-v5-caption">方案保存接口、模型及此方案的解析设置。</p>
        <ApiSearch placeholder="搜索方案名称、模型…" value={dialogQuery} onChange={setDialogQuery} />
        {ex.api方案列表.filter((item) => `${item.名称} ${item.模型名称}`.toLocaleLowerCase().includes(dialogQuery.trim().toLocaleLowerCase())).map((item) =>
          <div class="stm-api-v5-row" key={item.名称}>
            <span class="stm-api-v5-info"><b>{item.名称}</b><small>{item.模型名称 || (item.backend === 'pi' ? 'Pi' : '')}</small></span>
            <div class="stm-api-v5-actions">
              <button type="button" disabled={item.名称 === ex.当前api方案} onClick={() => {
                switchMvuProfile(item.名称);
                setTestReport(null);
                setModal(null);
              }}>{item.名称 === ex.当前api方案 ? '当前' : '选用'}</button>
              <button type="button" class="danger" onClick={async () => {
                if (await confirmText('删除 MVU 副 API 方案', `确定移除「${item.名称}」吗？`, '删除方案')) removeMvuProfile(item.名称);
              }}>删除</button>
            </div>
          </div>)}
        {ex.模型来源 === '自定义' && <form class="stm-api-v5-divider stm-api-v5-field" onSubmit={(event) => {
          event.preventDefault();
          const name = schemeName.trim();
          if (!name) return;
          if (ex.api方案列表.some((item) => item.名称 === name)) {
            toast('warning', '已有同名方案，请换一个名称');
            return;
          }
          saveMvuProfile(name);
          setSchemeName('');
          setDialogQuery('');
          toast('success', `已保存方案「${name}」`);
        }}>
          <label htmlFor="stm-api-v5-scheme-name">另存当前配置为新方案</label>
          <div class="stm-api-v5-inline">
            <input id="stm-api-v5-scheme-name" value={schemeName} onInput={(event) => setSchemeName(event.currentTarget.value)} />
            <button type="submit" class="primary" disabled={!schemeName.trim()}>保存方案</button>
          </div>
        </form>}
      </ApiDialog>}
    </div>
  );

  return body;
}
