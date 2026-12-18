import { useEffect, useId, useMemo, useState } from 'preact/hooks';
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
import { RspChevron } from './pages/rspShared';
import { ApiDialog, ApiSearch } from './pages/ApiV5Parts';

const RESPONSE_FORMAT_OPTIONS: Array<{ value: MvuResponseFormat; label: string }> = [
  { value: '聊天消息', label: '普通聊天消息（最稳通用）' },
  { value: '工具调用', label: '工具调用 (Tool Call 函数包裹)' },
  { value: '格式化输出', label: '结构化输出 (JSON Schema)' },
  { value: '格式化输出(v4兼容)', label: '结构化输出 (v4 兼容模式)' },
];

const JAILBREAK_OPTIONS: Array<{ value: MvuJailbreakStrategy; label: string }> = [
  { value: '使用内置破限', label: 'MVU 内置轻量破限' },
  { value: '使用当前预设', label: '复用当前对话预设' },
  { value: '使用其他预设', label: '指定其他对话预设' },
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

  const fieldId = useId();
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
    <div class="stm-api-v5 stm-api-v5-mvu">
      <section data-stn-frame="card" class="stm-api-v5-card">
        <header class="stm-api-v5-mvu-heading">
          <strong>变量更新方式</strong>
          <span
            class={`stm-api-v5-mvu-status ${runtime.mvuLoaded ? 'is-running' : ''}`}
            role="status"
            title={runtime.mvuLoaded ? undefined : '进入含 MVU 的角色卡时自动唤醒'}
          >
            {runtime.isAnalyzing ? '副 API 请求中…' : runtime.mvuLoaded ? 'MVU 运行中' : 'MVU 待机'}
          </span>
          {compact && onClose && <button type="button" onClick={onClose}>收起</button>}
        </header>
        <div data-stn-part="segments" class="stm-mvu-mode-grid" role="group" aria-label="变量更新方式">
          <button
            type="button"
            class="stm-mvu-mode-btn"
            aria-pressed={cfg.更新方式 === '随AI输出'}
            onClick={() => setMethod('随AI输出')}
          >
            <b>随 AI 主回复输出</b>
            <small>正文与变量一起生成</small>
          </button>
          <button
            type="button"
            class="stm-mvu-mode-btn"
            aria-pressed={cfg.更新方式 === '额外模型解析'}
            onClick={() => setMethod('额外模型解析')}
          >
            <b>独立副 API 解析</b>
            <small>用副模型单独算变量</small>
          </button>
        </div>
        {runtime.cardOverride.active && (
          <div class="stm-mvu-alert info">
            <i class="fa-solid fa-book-bookmark" aria-hidden="true" />
            <span>
              当前角色卡的世界书指定了专属更新方式
              {runtime.cardOverride.effectiveMethod ? <>：<b>{runtime.cardOverride.effectiveMethod}</b></> : null}
              。这里修改的是全局默认设置，仅在未锁定的角色卡生效。
            </span>
          </div>
        )}
      </section>

      <section data-stn-frame="card" class="stm-api-v5-card">
        <header><strong>副 API 连接</strong></header>
        <div data-stn-part="segments" class="stm-sub-pills stm-sub-tabs" role="tablist" aria-label="副 API 模型来源">
          <button
            type="button"
            class="stm-chip-btn"
            role="tab" aria-selected={ex.模型来源 === '自定义'}
            onClick={() => setModelSource('自定义')}
          >
            独立副 API
          </button>
          <button
            type="button"
            class="stm-chip-btn"
            role="tab" aria-selected={ex.模型来源 === '与插头相同'}
            onClick={() => setModelSource('与插头相同')}
          >
            与主插头相同
          </button>
          {ex.模型来源 === '更多' && (
            <button type="button" class="stm-chip-btn" role="tab" aria-selected="true" title="MVU 内置 Pi OAuth 服务商">
              更多 (Pi)
            </button>
          )}
        </div>
        {ex.模型来源 === '与插头相同' && (
          <p class="stm-api-v5-mvu-source-note">副解析复用酒馆当前聊天的接口与模型。</p>
        )}

        {ex.模型来源 === '更多' && (
          <div class="stm-mvu-alert info">
            <i class="fa-solid fa-circle-info" aria-hidden="true" />
            <span>
              当前使用 MVU 内置的 Pi OAuth 连接。
            </span>
          </div>
        )}

        {ex.模型来源 === '自定义' && <>
          <div data-stn-part="subsection" class="stm-api-v5-row stm-api-v5-mvu-connection">
            <span class="stm-api-v5-plug active"><i class="fa-solid fa-plug" aria-hidden="true" /></span>
            <span class="stm-api-v5-info"><b>{ex.当前api方案 || '独立副 API'}</b><small>{ex.模型名称 || '未指定模型'}</small></span>
            <button data-stn-action="tool" type="button" onClick={() => openModal('picker')}>更换接口</button>
          </div>
          <small class="stn-muted">同步给外部插件 · MVU 单独保存此配置。修改副 API 后，请在「更换接口」重新选用。</small>
          <div data-stn-part="tools" class="stm-api-v5-actions stm-api-v5-mvu-create">
            <button data-stn-intent="create" type="button" onClick={() => openModal('new')}>＋ 新建并同步到酒馆</button>
          </div>
          <details class="stm-api-v5-mvu-fold stm-api-v5-mvu-details">
            <summary>
              <strong>接口详情</strong>
              <small>地址 · 密钥 · 模型 · 测速</small>
            </summary>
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

              <div class="stn-field">
                <div class="stm-api-v5-between">
                  <label class="stn-field-label" htmlFor={`${fieldId}-key`}>API 密钥 (API Key)</label>
                  <button
                    type="button"
                    class="link"
                    onClick={() => setShowKey((v) => !v)}
                  >
                    {showKey ? '隐藏密钥' : '显示密钥'}
                  </button>
                </div>
                <input
                  id={`${fieldId}-key`}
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
              </div>

              <div class="stn-field">
                <span class="stn-field-head">
                  <label class="stn-field-label" htmlFor={`${fieldId}-model`}>模型名称</label>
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
                  id={`${fieldId}-model`}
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
        <div data-stn-part="subsection" class="stm-api-v5-row stm-api-v5-mvu-scheme">
          <span class="stm-api-v5-info">
            <b>MVU 整套方案</b>
            <small>{ex.当前api方案 || '默认方案'} · 保存接口与解析设置</small>
          </span>
          <button data-stn-action="tool" type="button" onClick={() => openModal('schemes')}>管理 ›</button>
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

      <section data-stn-frame="card" class="stm-api-v5-card">
        <header><strong>解析策略</strong></header>
        <div class="stm-api-v5-mvu-strategy">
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
            <b>{ex.其他预设名称 || '请选择对话预设'}</b><small class="stm-inline-chev-text">搜索选择<RspChevron size={12} /></small>
          </button>
        </div>}

        <div class="stm-api-v5-mvu-checks">
          <label class="stm-mvu-check">
            <span>收到 AI 回复后自动触发副 API 解析</span>
            <input data-stn-part="check"
              type="checkbox"
              checked={ex.启用自动请求}
              onChange={(e) => patchExtra({ 启用自动请求: (e.currentTarget as HTMLInputElement).checked }, true)}
            />
          </label>
          <label class="stm-mvu-check">
            <span>关闭模型思考</span>
            <input data-stn-part="check"
              type="checkbox"
              checked={ex.关闭thinking}
              onChange={(e) => patchExtra({ 关闭thinking: (e.currentTarget as HTMLInputElement).checked }, true)}
            />
          </label>
          <label class="stm-mvu-check">
            <span>兼容假流式反代</span>
            <input data-stn-part="check"
              type="checkbox"
              checked={ex.兼容假流式}
              onChange={(e) => patchExtra({ 兼容假流式: (e.currentTarget as HTMLInputElement).checked }, true)}
            />
          </label>
        </div>

      </section>

      <section data-stn-frame="card" class="stm-api-v5-card stm-api-v5-mvu-advanced">
        <details class="stm-api-v5-mvu-fold">
          <summary>
            <strong>进阶请求参数</strong>
            <small>最近 {ex.max_chat_history} 楼 · 最多试 {ex.请求次数} 次</small>
          </summary>
          <div class="stm-api-v5-mvu-fields">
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
          </div>
        </details>
        <details class="stm-api-v5-mvu-fold">
          <summary><strong>变量兼容与清理</strong></summary>
          <div class="stm-api-v5-mvu-checks">
            <label class="stm-mvu-check">
              <span>镜像到聊天变量（兼容读取 /getvar 的旧卡）</span>
              <input data-stn-part="check"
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
            </label>
            <label class="stm-mvu-check">
              <span>自动清理旧楼层的冗余变量快照</span>
              <input data-stn-part="check"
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
            </label>
          </div>
        </details>
      </section>

      {modal === 'picker' && <ApiMvuPicker onClose={() => { setModal(null); setTestReport(null); }} />}
      {modal === 'new' && <ApiV5Editor onClose={() => setModal(null)} onApplyMvu={async (entry, key) => {
        if (!await useMvuApiEntry(entry, key)) throw new Error('已存入酒馆，但未能应用到 MVU。');
        setTestReport(null);
      }} />}
      {modal === 'presets' && <ApiDialog title="选择破限用对话预设" onClose={() => setModal(null)}>
        <ApiSearch placeholder="搜索对话预设…" value={dialogQuery} onChange={setDialogQuery} />
        {allPresets.filter((name) => name.toLocaleLowerCase().includes(dialogQuery.trim().toLocaleLowerCase())).map((name) =>
          <button type="button" data-stn-part="option" class="stm-api-v5-row stm-api-v5-picker-option" key={name}
            aria-pressed={name === ex.其他预设名称}
            onClick={() => { patchExtra({ 其他预设名称: name }, true); setModal(null); }}>{name}</button>)}
      </ApiDialog>}
      {modal === 'schemes' && <ApiDialog title="MVU 整套方案管理" onClose={() => setModal(null)}>
        <p class="stm-api-v5-caption">方案保存接口、模型及此方案的解析设置。</p>
        <ApiSearch placeholder="搜索方案名称、模型…" value={dialogQuery} onChange={setDialogQuery} />
        {ex.api方案列表.filter((item) => `${item.名称} ${item.模型名称}`.toLocaleLowerCase().includes(dialogQuery.trim().toLocaleLowerCase())).map((item) =>
          <div data-stn-part="subsection" class="stm-api-v5-row" key={item.名称}>
            <span class="stm-api-v5-info"><b>{item.名称}</b><small>{item.模型名称 || (item.backend === 'pi' ? 'Pi' : '')}</small></span>
            <div data-stn-part="tools" class="stm-api-v5-actions">
              <button data-stn-action="tool" type="button" disabled={item.名称 === ex.当前api方案} onClick={() => {
                switchMvuProfile(item.名称);
                setTestReport(null);
                setModal(null);
              }}>{item.名称 === ex.当前api方案 ? '当前' : '选用'}</button>
              <button data-stn-intent="delete" type="button" class="danger" onClick={async () => {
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
            <button data-stn-intent="save" type="submit" class="primary" disabled={!schemeName.trim()}>保存方案</button>
          </div>
        </form>}
      </ApiDialog>}
    </div>
  );

  return body;
}
