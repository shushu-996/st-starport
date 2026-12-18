/**
 * 星航台 › 世界书 › 全局与书库顶部「扫描与递归设置」折叠卡：
 * - 置顶于「全局世界书」与「世界书库」之上，默认收起并在右侧常驻实时摘要（深度 · 递归 · 预算）；
 * - 高频项（递归扫描 / 扫描深度 / 最大递归步数 / 上下文预算 % / Token 上限）在前，
 *   次高频项（插入策略 / 大小写敏感 / 全词匹配）在后；
 * - 双向同步酒馆原生 #world_info_* 控件与 loaded.worldInfo，兼容标准酒馆与 Luker。
 */
import { useEffect, useState } from 'preact/hooks';
import { toast, loaded, type Any } from '../../st/st';
import { Toggle } from '../common';

export interface WorldEngineSettings {
  recursive: boolean;
  depth: number;
  maxRecursionSteps: number;
  budgetPercent: number;
  budgetCap: number;
  insertionStrategy: number;
  caseSensitive: boolean;
  matchWholeWords: boolean;
}

const INSERTION_STRATEGIES: { value: number; label: string }[] = [
  { value: 0, label: '均匀插入' },
  { value: 1, label: '角色书优先' },
  { value: 2, label: '全局书优先' },
];

function readDomCheckbox(id: string, fallback: boolean): boolean {
  const el = document.getElementById(id) as HTMLInputElement | null;
  if (el && typeof el.checked === 'boolean') return el.checked;
  return fallback;
}

function readDomNumber(id: string, fallback: number): number {
  const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
  if (el && el.value !== '') {
    const n = Number(el.value);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

export function readWorldEngineSettings(): WorldEngineSettings {
  const wi: Any = loaded.worldInfo ?? {};
  return {
    recursive: readDomCheckbox('world_info_recursive', Boolean(wi.world_info_recursive ?? false)),
    depth: Math.max(0, Math.round(readDomNumber('world_info_depth', Number(wi.world_info_depth ?? 2)))),
    maxRecursionSteps: Math.max(0, Math.round(readDomNumber('world_info_max_recursion_steps', Number(wi.world_info_max_recursion_steps ?? 0)))),
    budgetPercent: Math.max(0, Math.min(100, Math.round(readDomNumber('world_info_budget', Number(wi.world_info_budget ?? 25))))),
    budgetCap: Math.max(0, Math.round(readDomNumber('world_info_budget_cap', Number(wi.world_info_budget_cap ?? 0)))),
    insertionStrategy: Math.round(readDomNumber('world_info_character_strategy', Number(wi.world_info_character_strategy ?? 1))),
    caseSensitive: readDomCheckbox('world_info_case_sensitive', Boolean(wi.world_info_case_sensitive ?? false)),
    matchWholeWords: readDomCheckbox('world_info_match_whole_words', Boolean(wi.world_info_match_whole_words ?? true)),
  };
}

function syncNativeCheckbox(domId: string, value: boolean) {
  const $ = window.jQuery;
  if ($ && $(`#${domId}`).length) {
    $(`#${domId}`).prop('checked', value).trigger('input');
    return true;
  }
  const el = document.getElementById(domId) as HTMLInputElement | null;
  if (el) {
    el.checked = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  toast('warning', '未找到酒馆对应的世界书控件，本次修改未保存。请打开原生世界书面板检查。');
  return false;
}

function syncNativeNumeric(domId: string, value: number, eventName: 'input' | 'change' = 'input') {
  const str = String(value);
  const $ = window.jQuery;
  if ($ && $(`#${domId}`).length) {
    $(`#${domId}`).val(str).trigger(eventName);
    return true;
  }
  const el = document.getElementById(domId) as HTMLInputElement | HTMLSelectElement | null;
  if (el) {
    el.value = str;
    el.dispatchEvent(new Event(eventName, { bubbles: true }));
    return true;
  }
  toast('warning', '未找到酒馆对应的世界书控件，本次修改未保存。请打开原生世界书面板检查。');
  return false;
}

export function formatWorldEngineSummary(s: WorldEngineSettings): string {
  const rec = s.recursive
    ? (s.maxRecursionSteps > 0 ? `递归 ${s.maxRecursionSteps}步` : '递归开')
    : '递归关';
  const budget = s.budgetCap > 0 ? `预算 ${s.budgetPercent}%/${s.budgetCap}t` : `预算 ${s.budgetPercent}%`;
  return `深度 ${s.depth} · ${rec} · ${budget}`;
}

export function WorldScanEngineCard() {
  const [open, setOpen] = useState(false);
  const [eng, setEng] = useState<WorldEngineSettings>(readWorldEngineSettings);

  useEffect(() => {
    setEng(readWorldEngineSettings());
  }, [open]);

  const updateBool = (
    key: 'recursive' | 'caseSensitive' | 'matchWholeWords',
    domId: string,
    next: boolean,
  ) => {
    if (syncNativeCheckbox(domId, next) === false) return setEng(readWorldEngineSettings());
    setEng((cur) => ({ ...cur, [key]: next }));
  };

  const updateNum = (
    key: 'depth' | 'maxRecursionSteps' | 'budgetPercent' | 'budgetCap',
    domId: string,
    raw: string,
    opts?: { min?: number; max?: number },
  ) => {
    const parsed = Number(raw);
    const clamped = Number.isFinite(parsed)
      ? Math.min(opts?.max ?? 999999, Math.max(opts?.min ?? 0, Math.round(parsed)))
      : 0;
    if (syncNativeNumeric(domId, clamped, 'input') === false) return setEng(readWorldEngineSettings());
    setEng((cur) => ({ ...cur, [key]: clamped }));
  };

  const updateStrategy = (val: number) => {
    if (syncNativeNumeric('world_info_character_strategy', val, 'change') === false) return;
    setEng((cur) => ({ ...cur, insertionStrategy: val }));
  };

  const summary = formatWorldEngineSummary(eng);

  return (
    <section data-stn-part="card" class={`stm-flat-card stm-weng-card ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        data-stn-part="fold-trigger" class="stm-weng-head"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span class="stm-weng-head-left">
          <svg
            class="stm-weng-chev"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
          <span class="stm-weng-title">扫描与递归设置</span>
        </span>
        <span class="stm-weng-summary" title={summary}>{summary}</span>
      </button>

      {open && (
        <div class="stm-weng-body">
          {/* 高频设置：递归扫描 + 核心四数值 */}
          <div class="stm-weng-toggle-row">
            <div class="stm-weng-label-col">
              <span>递归扫描</span>
              <small>允许已触发词条的内容继续激活其他绿灯词条</small>
            </div>
            <Toggle
              checked={eng.recursive}
              onChange={(v) => updateBool('recursive', 'world_info_recursive', v)}
              title="递归扫描"
            />
          </div>

          <div class="stm-weng-grid-2">
            <label data-stn-frame="none" class="stm-weng-num-cell">
              <span>扫描深度（楼）</span>
              <input
                type="number"
                min={0}
                max={100}
                value={eng.depth}
                onInput={(e) => updateNum('depth', 'world_info_depth', (e.currentTarget as HTMLInputElement).value, { min: 0, max: 100 })}
              />
            </label>
            <label data-stn-frame="none" class="stm-weng-num-cell">
              <span>最大递归步数（0=不限）</span>
              <input
                type="number"
                min={0}
                max={99}
                value={eng.maxRecursionSteps}
                disabled={!eng.recursive}
                onInput={(e) => updateNum('maxRecursionSteps', 'world_info_max_recursion_steps', (e.currentTarget as HTMLInputElement).value, { min: 0, max: 99 })}
              />
            </label>
            <label data-stn-frame="none" class="stm-weng-num-cell">
              <span>上下文预算 (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={eng.budgetPercent}
                onInput={(e) => updateNum('budgetPercent', 'world_info_budget', (e.currentTarget as HTMLInputElement).value, { min: 0, max: 100 })}
              />
            </label>
            <label data-stn-frame="none" class="stm-weng-num-cell">
              <span>Token 上限（0=不限）</span>
              <input
                type="number"
                min={0}
                max={200000}
                step={256}
                value={eng.budgetCap}
                onInput={(e) => updateNum('budgetCap', 'world_info_budget_cap', (e.currentTarget as HTMLInputElement).value, { min: 0, max: 200000 })}
              />
            </label>
          </div>

          {/* 次高频设置：插入策略 + 匹配选项 */}
          <div class="stm-weng-divider" />

          <div class="stm-weng-strategy-row">
            <span class="stm-weng-sub-label">插入策略</span>
            <div data-stn-part="segments" class="stm-weng-seg" role="radiogroup" aria-label="世界书插入策略">
              {INSERTION_STRATEGIES.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={eng.insertionStrategy === opt.value}
                  class={eng.insertionStrategy === opt.value ? 'is-active' : ''}
                  onClick={() => updateStrategy(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div class="stm-weng-toggle-row compact">
            <span>大小写敏感</span>
            <Toggle
              checked={eng.caseSensitive}
              onChange={(v) => updateBool('caseSensitive', 'world_info_case_sensitive', v)}
              title="大小写敏感"
            />
          </div>

          <div class="stm-weng-toggle-row compact">
            <span>全词匹配</span>
            <Toggle
              checked={eng.matchWholeWords}
              onChange={(v) => updateBool('matchWholeWords', 'world_info_match_whole_words', v)}
              title="全词匹配"
            />
          </div>
        </div>
      )}
    </section>
  );
}
