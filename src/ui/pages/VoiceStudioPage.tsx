import { useStudioMobile } from '../useStudioMobile';
import { useStudioConnections } from './StudioConnections';
import { StudioFold } from './StudioFold';
/**
 * 星声 · 剧情配音工坊（星航台「星声」页签 / 独立大面板 / 右栏「星声」分页共用）：
 * ① 语音接口：OpenAI 兼容 `/v1/audio/speech`（中转站、OpenAI、硅基流动 CosyVoice2）或系统内置免费语音；
 * ② 音色库：内置 + 自建音色，一键试听，设为默认角色 / 旁白 / 主控音色；
 * ③ 群像配音：给当前角色卡里的每个角色（按名字与称呼）绑定不同音色；
 * ④ 朗读设置：朗读范围、语速音量、自动播报、楼层喇叭与划词朗读开关。
 */
import { useEffect, useState } from 'preact/hooks';
import { VOICE_NAME } from '../../core/name';
import {
  BUILTIN_TTS_VOICES,
  buildOpenAiSpeechEndpointUrl,
  TTS_ENDPOINT_PRESETS,
  type TtsReadMode,
  type TtsVoiceEntry,
  type TtsVoiceGender,
} from '../../core/tts';
import { confirmText, currentCharacter, toast } from '../../st/st';
import { ensureApiVaultLoaded } from '../../tools/studio/apiVault';
import {
  applyTtsEndpointFromVaultEntry,
  auditionTtsVoice,
  deleteCustomTtsVoice,
  exportTtsVoicesAsJson,
  getCardTtsCastRules,
  getTtsConfig,
  importTtsVoicesFromJson,
  listAllTtsVoices,
  removeCardTtsCastRule,
  ttsTick,
  updateTtsConfig,
  upsertCardTtsCastRule,
  upsertCustomTtsVoice,
} from '../../tools/tts/engine';
import { Empty, Tag, Toggle } from '../common';
import { TtsMiniPlayer } from '../TtsMiniPlayer';
import { voiceStudioTab, type VoiceStudioTab } from '../views';
import { Section } from './parts';

const TABS: ReadonlyArray<{ id: VoiceStudioTab; label: string; icon: string }> = [
  { id: 'conn', label: '① 语音接口', icon: 'fa-plug' },
  { id: 'voices', label: '② 音色库', icon: 'fa-wave-square' },
  { id: 'cast', label: '③ 群像配音', icon: 'fa-users' },
  { id: 'read', label: '④ 朗读设置', icon: 'fa-sliders' },
];

const READ_MODE_OPTIONS: ReadonlyArray<{ id: TtsReadMode; label: string; desc: string }> = [
  { id: 'dialogue', label: '仅读引号台词', desc: '只念“……”「……」里的对白，最像广播剧，也最省额度' },
  { id: 'split', label: '旁白 + 对话分音色', desc: '叙述用旁白音色，引号台词按说话角色切换音色' },
  { id: 'full', label: '全文朗读', desc: '整楼用当前角色音色从头读到尾，适合听书' },
];

function VoiceSelect({
  value,
  onChange,
  voices,
  allowEmpty,
  emptyLabel = '不单独区分',
}: {
  value: string;
  onChange: (v: string) => void;
  voices: TtsVoiceEntry[];
  allowEmpty?: boolean;
  emptyLabel?: string;
}) {
  const customs = voices.filter((v) => v.source === 'custom');
  const oai = voices.filter((v) => v.source !== 'custom' && !v.id.startsWith('sf-'));
  const sf = voices.filter((v) => v.source !== 'custom' && v.id.startsWith('sf-'));
  return (
    <select class="text_pole stn-select" value={value} onChange={(e) => onChange((e.currentTarget as HTMLSelectElement).value)}>
      {allowEmpty && <option value="">{emptyLabel}</option>}
      {customs.length > 0 && (
        <optgroup label="我的音色收藏">
          {customs.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </optgroup>
      )}
      <optgroup label="OpenAI / 通用中转站">
        {oai.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
      </optgroup>
      <optgroup label="硅基流动 CosyVoice2">
        {sf.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
      </optgroup>
    </select>
  );
}

function ConnTab() {
  const cfg = getTtsConfig();
  const [showKey, setShowKey] = useState(false);
  useEffect(() => { void ensureApiVaultLoaded(); }, []);
  const mobile = useStudioMobile();
  const { entries: vault, refresh } = useStudioConnections();
  const endpoint = buildOpenAiSpeechEndpointUrl(cfg.apiUrl);
  const activePreset = TTS_ENDPOINT_PRESETS.find((p) => cfg.apiUrl.includes(new URL(p.apiUrl).host));

  const formatField = (
    <label class="stn-field">
      <span class="stn-field-head"><span class="stn-field-label">音频格式</span></span>
      <select class="text_pole stn-select" value={cfg.responseFormat} onChange={(e) => updateTtsConfig({ responseFormat: (e.currentTarget as HTMLSelectElement).value as 'mp3' | 'wav' | 'opus' })}>
        <option value="mp3">MP3（推荐，兼容最好）</option>
        <option value="opus">Opus（体积小，iOS 旧版可能不支持）</option>
        <option value="wav">WAV（无损，体积大）</option>
      </select>
    </label>
  );
  return (
    <>
      <Section title="语音合成方式" hint="推荐 OpenAI 兼容接口（中转站、OpenAI、硅基流动都支持）；没有语音额度时可先用系统内置语音免费试听。">
        <div class="stm-backend-segbar" role="tablist" aria-label="语音合成方式">
          <button type="button" role="tab" aria-selected={cfg.provider === 'openai'} class={cfg.provider === 'openai' ? 'active' : ''} onClick={() => updateTtsConfig({ provider: 'openai' })}>
            <i class="fa-solid fa-cloud" aria-hidden="true" /> OpenAI 兼容接口
          </button>
          <button type="button" role="tab" aria-selected={cfg.provider === 'browser'} class={cfg.provider === 'browser' ? 'active' : ''} onClick={() => updateTtsConfig({ provider: 'browser' })}>
            <i class="fa-solid fa-computer" aria-hidden="true" /> 系统内置语音（免费）
          </button>
        </div>
        {cfg.provider === 'browser' && (
          <p class="stn-muted">使用设备自带的语音朗读，不需要密钥，但音色较机械、不同设备效果不同。男声 / 女声会按所选音色的性别自动挑选最接近的系统声线。</p>
        )}
      </Section>

      {cfg.provider === 'openai' && (
        <Section title="接口地址与密钥" hint="地址填到 /v1 即可，星声会自动补全为 /v1/audio/speech；从聊天反代复制来的 /chat/completions 也能自动识别。">
          <div class="stm-voice-preset-row">
            {TTS_ENDPOINT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                class={`stm-quick-pill ${activePreset?.id === p.id ? 'on' : ''}`}
                title={p.hint}
                onClick={() => updateTtsConfig({
                  apiUrl: p.apiUrl,
                  model: p.defaultModel,
                  defaultCharVoiceId: p.defaultVoiceId,
                  narratorVoiceId: p.id === 'siliconflow' ? 'sf-anna' : 'oai-alloy',
                })}
              >
                {mobile && p.id === 'siliconflow' ? '硅基流动 SiliconFlow' : p.label}
              </button>
            ))}
          </div>

          <div class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">复用已有 API</span>
                <button type="button" class="stn-linkbtn" onClick={refresh}>重新扫描</button>
              </span>
              <select
                class="text_pole stn-select"
                aria-label="复用已有 API"
                value=""
                onChange={(e) => {
                  const id = (e.currentTarget as HTMLSelectElement).value;
                  e.currentTarget.value = "";
                  const hit = vault.find((v) => v.id === id);
                  if (hit) void applyTtsEndpointFromVaultEntry(hit);
                }}
              >
                <option value="">选择支持语音的酒馆或插件副 API…</option>
                {vault.map((v) => <option key={v.id} value={v.id}>{v.name}{v.group ? ` · ${v.group}` : ''}</option>)}
              </select>
          </div>

          <div class="stm-illust-editor-grid">
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">接口地址</span></span>
              <input
                class="text_pole"
                value={cfg.apiUrl}
                placeholder="https://你的中转站/v1"
                onChange={(e) => updateTtsConfig({ apiUrl: (e.currentTarget as HTMLInputElement).value.trim() })}
              />
              {endpoint && <small class="stn-muted stm-voice-endpoint">实际请求：{endpoint}</small>}
            </label>
            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">API 密钥</span>
                <button type="button" class="stn-linkbtn" onClick={() => setShowKey(!showKey)}>{showKey ? '隐藏' : '显示'}</button>
              </span>
              <input
                type={showKey ? 'text' : 'password'}
                class="text_pole"
                value={cfg.apiKey}
                placeholder="sk-...（本地服务可留空）"
                autocomplete="off"
                onChange={(e) => updateTtsConfig({ apiKey: (e.currentTarget as HTMLInputElement).value.trim() })}
              />
            </label>
          </div>

          <div class="stm-illust-editor-grid">
            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">语音模型</span>
                <small class="stn-field-hint">音色里单独写了模型时以音色为准</small>
              </span>
              <input
                class="text_pole"
                list="stm-tts-model-list"
                value={cfg.model}
                placeholder="gpt-4o-mini-tts"
                onChange={(e) => updateTtsConfig({ model: (e.currentTarget as HTMLInputElement).value.trim() })}
              />
              <datalist id="stm-tts-model-list">
                {TTS_ENDPOINT_PRESETS.flatMap((p) => p.models).map((m) => <option key={m} value={m} />)}
              </datalist>
            </label>
            {!mobile && formatField}
          </div>
          <StudioFold mobile={mobile} title="进阶连接" meta={cfg.responseFormat.toUpperCase() + ' · ' + ({auto:'自动代发',server:'服务端',browser:'浏览器'})[cfg.transportMode]}>
            {mobile && formatField}
          <label class="stn-field">
            <span class="stn-field-head">
              <span class="stn-field-label">连接方式</span>
              <small class="stn-field-hint">服务端代发可绕开跨域限制，也支持本机 / 内网地址</small>
            </span>
            <select class="text_pole stn-select" value={cfg.transportMode} onChange={(e) => updateTtsConfig({ transportMode: (e.currentTarget as HTMLSelectElement).value as 'auto' | 'server' | 'browser' })}>
              <option value="auto">自动（优先酒馆服务端代发，失败回退浏览器直连）</option>
              <option value="server">只走酒馆服务端代发</option>
              <option value="browser">只走浏览器直连（接口需允许跨域）</option>
            </select>
          </label>

          </StudioFold>
          <div class="stm-voice-actions">
            <button type="button" class="stn-btn stn-btn-primary" onClick={() => { void auditionTtsVoice(cfg.defaultCharVoiceId); }}>
              <i class="fa-solid fa-play" aria-hidden="true" /> 用默认角色音色试听
            </button>
          </div>
        </Section>
      )}
    </>
  );
}

function VoiceEditor({ initial, onDone }: { initial?: TtsVoiceEntry; onDone: () => void }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [voice, setVoice] = useState(initial?.voice ?? '');
  const [model, setModel] = useState(initial?.model ?? '');
  const [gender, setGender] = useState<TtsVoiceGender | ''>(initial?.gender ?? '');
  const [speed, setSpeed] = useState(initial?.speed !== undefined ? String(initial.speed) : '');
  const [instructions, setInstructions] = useState(initial?.instructions ?? '');
  const [descZh, setDescZh] = useState(initial?.descZh ?? '');

  const save = () => {
    try {
      upsertCustomTtsVoice({
        id: initial?.source === 'custom' ? initial.id : undefined,
        name: name.trim(),
        voice: voice.trim(),
        model: model.trim() || undefined,
        gender: gender || undefined,
        speed: speed.trim() ? Number(speed) : undefined,
        instructions: instructions.trim() || undefined,
        descZh: descZh.trim() || undefined,
      });
      toast('success', `已保存音色「${name.trim()}」`, VOICE_NAME);
      onDone();
    } catch (e) {
      toast('error', (e as Error).message, VOICE_NAME);
    }
  };

  return (
    <div class="stm-voice-editor">
      <div class="stm-illust-editor-grid">
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">显示名称</span></span>
          <input class="text_pole" value={name} placeholder="如：沈清晏 · 冷感低音" onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label class="stn-field">
          <span class="stn-field-head">
            <span class="stn-field-label">Voice ID</span>
            <small class="stn-field-hint">发给接口的 voice 参数</small>
          </span>
          <input class="text_pole" value={voice} placeholder="onyx / speech:xxx / 克隆音色 URI" onInput={(e) => setVoice((e.currentTarget as HTMLInputElement).value)} />
        </label>
      </div>
      <div class="stm-illust-editor-grid">
        <label class="stn-field">
          <span class="stn-field-head">
            <span class="stn-field-label">专属模型（可空）</span>
            <small class="stn-field-hint">留空用全局模型</small>
          </span>
          <input class="text_pole" value={model} placeholder="FunAudioLLM/CosyVoice2-0.5B" onInput={(e) => setModel((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">性别（用于系统语音兜底）</span></span>
          <select class="text_pole stn-select" value={gender} onChange={(e) => setGender((e.currentTarget as HTMLSelectElement).value as TtsVoiceGender | '')}>
            <option value="">不指定</option>
            <option value="male">男声</option>
            <option value="female">女声</option>
            <option value="neutral">中性</option>
          </select>
        </label>
      </div>
      <div class="stm-illust-editor-grid">
        <label class="stn-field">
          <span class="stn-field-head">
            <span class="stn-field-label">单独语速（可空）</span>
            <small class="stn-field-hint">0.5 ~ 2.0</small>
          </span>
          <input type="number" step={0.05} min={0.5} max={2} class="text_pole" value={speed} placeholder="跟随全局" onInput={(e) => setSpeed((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">一句话描述</span></span>
          <input class="text_pole" value={descZh} placeholder="如：低沉克制，适合冷峻上位者" onInput={(e) => setDescZh((e.currentTarget as HTMLInputElement).value)} />
        </label>
      </div>
      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">语气指令（可空）</span>
          <small class="stn-field-hint">仅 gpt-4o-mini-tts 等模型支持；填写后改走浏览器直连</small>
        </span>
        <textarea class="text_pole" rows={2} value={instructions} placeholder="如：语气慵懒低沉，带一点似笑非笑的压迫感" onInput={(e) => setInstructions((e.currentTarget as HTMLTextAreaElement).value)} />
      </label>
      <div class="stm-voice-actions">
        <button type="button" class="stn-btn stn-btn-primary" disabled={!name.trim() || !voice.trim()} onClick={save}>保存音色</button>
        <button type="button" class="stn-btn stn-btn-quiet" onClick={onDone}>取消</button>
      </div>
    </div>
  );
}

function VoicesTab() {
  void ttsTick.value;
  const cfg = getTtsConfig();
  const voices = listAllTtsVoices();
  const [editing, setEditing] = useState<TtsVoiceEntry | 'new' | null>(null);
  const [filter, setFilter] = useState<'all' | 'custom' | 'oai' | 'sf'>('all');

  const shown = voices.filter((v) =>
    filter === 'all'
      ? true
      : filter === 'custom'
        ? v.source === 'custom'
        : filter === 'sf'
          ? v.source !== 'custom' && v.id.startsWith('sf-')
          : v.source !== 'custom' && !v.id.startsWith('sf-'),
  );

  const onImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const res = importTtsVoicesFromJson(await file.text());
        toast('success', `已导入 ${res.voices} 个音色${res.rules ? `、${res.rules} 条群像配音规则` : ''}`, VOICE_NAME);
      } catch (e) {
        toast('error', (e as Error).message, VOICE_NAME);
      }
    };
    input.click();
  };

  return (
    <>
      <Section title="默认音色" hint="没有在「群像配音」里单独绑定的角色，一律使用默认角色音色；角色卡也可以在「本卡配套 › 角色配音」里单独绑定。">
        <div class="stm-illust-editor-grid">
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">默认角色音色</span></span>
            <VoiceSelect voices={voices} value={cfg.defaultCharVoiceId} onChange={(v) => updateTtsConfig({ defaultCharVoiceId: v })} />
          </label>
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">旁白音色</span><small class="stn-field-hint">「旁白+对话分音色」时使用</small></span>
            <VoiceSelect voices={voices} value={cfg.narratorVoiceId} onChange={(v) => updateTtsConfig({ narratorVoiceId: v })} />
          </label>
        </div>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">主控（你）的台词音色</span><small class="stn-field-hint">正文里你说的话用这个音色</small></span>
          <VoiceSelect voices={voices} allowEmpty emptyLabel="不单独区分（跟随角色音色）" value={cfg.userVoiceId} onChange={(v) => updateTtsConfig({ userVoiceId: v })} />
        </label>
      </Section>

      <Section
        title={`音色库 (${voices.length})`}
        actions={
          <span class="stm-sec-act-group">
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => setEditing('new')}>
              <i class="fa-solid fa-plus" aria-hidden="true" /> 新建音色
            </button>
            <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" title="导入音色包 JSON" onClick={onImport}>
              <i class="fa-solid fa-file-import" aria-hidden="true" />
            </button>
            <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" title="导出自建音色与本卡群像配音" onClick={() => exportTtsVoicesAsJson()}>
              <i class="fa-solid fa-file-export" aria-hidden="true" />
            </button>
          </span>
        }
      >
        {editing && (
          <VoiceEditor key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />
        )}

        <div class="stm-style-src-pills" role="tablist" aria-label="音色来源筛选">
          {([
            ['all', '全部'],
            ['custom', '我的收藏'],
            ['oai', 'OpenAI / 中转'],
            ['sf', '硅基流动'],
          ] as const).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={filter === id} class={filter === id ? 'active' : ''} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <Empty>这里还没有音色。点「新建音色」添加中转站或克隆音色的 Voice ID。</Empty>
        ) : (
          <ul class="stm-voice-list">
            {shown.map((v) => {
              const isChar = cfg.defaultCharVoiceId === v.id;
              const isNarr = cfg.narratorVoiceId === v.id;
              const isUser = cfg.userVoiceId === v.id;
              return (
                <li key={v.id} class="stm-voice-item">
                  <button type="button" class="stm-voice-play" title="试听" aria-label={`试听 ${v.name}`} onClick={() => { void auditionTtsVoice(v.id); }}>
                    <i class="fa-solid fa-play" aria-hidden="true" />
                  </button>
                  <div class="stm-voice-item-main">
                    <div class="stm-voice-item-title">
                      <b>{v.name}</b>
                      {v.source === 'custom' && <Tag tone="accent">自建</Tag>}
                      {isChar && <Tag tone="ok">角色</Tag>}
                      {isNarr && <Tag>旁白</Tag>}
                      {isUser && <Tag>主控</Tag>}
                    </div>
                    <small class="stn-muted">{v.descZh || v.voice}{v.model ? ` · ${v.model}` : ''}</small>
                  </div>
                  <div class="stm-voice-item-btns">
                    <button type="button" class="stn-linkbtn" disabled={isChar} onClick={() => updateTtsConfig({ defaultCharVoiceId: v.id })}>设为角色</button>
                    <button type="button" class="stn-linkbtn" disabled={isNarr} onClick={() => updateTtsConfig({ narratorVoiceId: v.id })}>设为旁白</button>
                    {v.source === 'custom' ? (
                      <>
                        <button type="button" class="stn-linkbtn" onClick={() => setEditing(v)}>编辑</button>
                        <button
                          type="button"
                          class="stn-linkbtn"
                          onClick={async () => {
                            if (await confirmText('删除音色？', `将从音色库删除「${v.name}」。`, '删除')) deleteCustomTtsVoice(v.id);
                          }}
                        >
                          删除
                        </button>
                      </>
                    ) : (
                      <button type="button" class="stn-linkbtn" title="复制为自建音色后可调语速与语气" onClick={() => setEditing({ ...v, id: '', name: `${v.name}（副本）`, source: 'custom' })}>复制</button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </>
  );
}

function CastTab() {
  void ttsTick.value;
  const char = currentCharacter();
  const voices = listAllTtsVoices();
  const rules = getCardTtsCastRules(char?.avatar);
  const [name, setName] = useState('');
  const [aliases, setAliases] = useState('');
  const [voiceId, setVoiceId] = useState(BUILTIN_TTS_VOICES[0]?.id ?? '');

  if (!char) {
    return <Empty>先打开一张角色卡，再为卡里的角色分别绑定音色（群像卡、多男主卡都适用）。</Empty>;
  }

  const add = () => {
    const cleanName = name.trim();
    if (!cleanName || !voiceId) return;
    upsertCardTtsCastRule({
      characterName: cleanName,
      aliases: aliases.split(/[，,、\s]+/).map((s) => s.trim()).filter(Boolean),
      voiceId,
    }, char.avatar);
    setName('');
    setAliases('');
    toast('success', `已为「${cleanName}」绑定音色`, VOICE_NAME);
  };

  return (
    <Section
      title={`「${char.name}」的群像配音 (${rules.length})`}
      hint="写上正文里出现的角色名（可加称呼），朗读时会根据“沈清晏冷笑道：……”“……”他低声说 这类上下文自动识别说话人并切换音色；识别不到的台词使用本卡角色音色。"
    >
      {rules.length > 0 ? (
        <ul class="stm-voice-list">
          {rules.map((r) => (
            <li key={r.id} class="stm-voice-item">
              <button type="button" class="stm-voice-play" title="试听" aria-label={`试听 ${r.characterName}`} onClick={() => { void auditionTtsVoice(r.voiceId, `我是${r.characterName}。`); }}>
                <i class="fa-solid fa-play" aria-hidden="true" />
              </button>
              <div class="stm-voice-item-main">
                <div class="stm-voice-item-title">
                  <b>{r.characterName}</b>
                  {r.aliases?.length ? <small class="stn-muted">（{r.aliases.join('、')}）</small> : null}
                </div>
                <VoiceSelect voices={voices} value={r.voiceId} onChange={(v) => upsertCardTtsCastRule({ ...r, voiceId: v }, char.avatar)} />
              </div>
              <div class="stm-voice-item-btns">
                <Toggle checked={r.enabled !== false} title="启用 / 停用" onChange={(on) => upsertCardTtsCastRule({ ...r, enabled: on }, char.avatar)} />
                <button type="button" class="stn-linkbtn" onClick={() => removeCardTtsCastRule(r.id, char.avatar)}>移除</button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>还没有绑定。单人卡不用设置，直接用「本卡配套 › 角色配音」即可。</Empty>
      )}

      <div class="stm-voice-editor">
        <div class="stm-illust-editor-grid">
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">角色名</span></span>
            <input class="text_pole" value={name} placeholder="沈清晏" onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)} />
          </label>
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">称呼 / 简称（可空）</span><small class="stn-field-hint">逗号分隔</small></span>
            <input class="text_pole" value={aliases} placeholder="清晏，师尊" onInput={(e) => setAliases((e.currentTarget as HTMLInputElement).value)} />
          </label>
        </div>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">音色</span></span>
          <VoiceSelect voices={voices} value={voiceId} onChange={setVoiceId} />
        </label>
        <div class="stm-voice-actions">
          <button type="button" class="stn-btn stn-btn-primary" disabled={!name.trim()} onClick={add}>
            <i class="fa-solid fa-plus" aria-hidden="true" /> 添加绑定
          </button>
        </div>
      </div>
    </Section>
  );
}

function ReadTab() {
  const cfg = getTtsConfig();
  const switchRow = (label: string, desc: string, checked: boolean, onChange: (v: boolean) => void) => (
    <div class="stn-switch-row">
      <div class="stn-switch-text">
        <span>{label}</span>
        <small>{desc}</small>
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );

  return (
    <>
      <Section title="朗读范围">
        <div class="stm-voice-mode-list" role="radiogroup" aria-label="朗读范围">
          {READ_MODE_OPTIONS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={cfg.readMode === m.id}
              class={`stm-voice-mode ${cfg.readMode === m.id ? 'active' : ''}`}
              onClick={() => updateTtsConfig({ readMode: m.id })}
            >
              <b>{m.label}</b>
              <small>{m.desc}</small>
            </button>
          ))}
        </div>
        {cfg.readMode !== 'full' && switchRow(
          '『……』心声也朗读',
          '默认只读“……”与「……」，打开后把『……』里的内心独白也当台词念出来',
          cfg.includeInnerQuotes,
          (v) => updateTtsConfig({ includeInnerQuotes: v }),
        )}
      </Section>

      <Section title="语速与音量">
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">语速</span><small class="stn-field-hint">{cfg.speed.toFixed(2)}×</small></span>
          <input type="range" min={0.5} max={2} step={0.05} value={cfg.speed} onChange={(e) => updateTtsConfig({ speed: Number((e.currentTarget as HTMLInputElement).value) })} />
        </label>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">音量</span><small class="stn-field-hint">{Math.round(cfg.volume * 100)}%</small></span>
          <input type="range" min={0.05} max={1} step={0.05} value={cfg.volume} onInput={(e) => updateTtsConfig({ volume: Number((e.currentTarget as HTMLInputElement).value) })} />
        </label>
      </Section>

      <Section title="入口与自动播报">
        {switchRow('启用星声', '关闭后聊天里的喇叭按钮、划词朗读与自动播报全部隐藏', cfg.enabled, (v) => updateTtsConfig({ enabled: v }))}
        {switchRow('AI 回复后自动朗读', '新回复生成完毕自动从第一句开始播报（报错或中途停止的楼层不会读）', cfg.autoPlay, (v) => updateTtsConfig({ autoPlay: v }))}
        {cfg.autoPlay && switchRow('暂停自动播报', '临时不自动读，保留设置', cfg.autoPlayPaused, (v) => updateTtsConfig({ autoPlayPaused: v }))}
        {switchRow('自动播报时也读自己发的楼层', '手动点喇叭时始终可读', cfg.readUserMessages, (v) => updateTtsConfig({ readUserMessages: v }))}
        {switchRow('楼层右上角显示朗读按钮', '每楼多一个喇叭，点一下读、再点停', cfg.showFloorBtn, (v) => updateTtsConfig({ showFloorBtn: v }))}
        {switchRow('划词胶囊显示「朗读」', '框选正文后可直接朗读选中的句子', cfg.selectionPillEnabled, (v) => updateTtsConfig({ selectionPillEnabled: v }))}
      </Section>
    </>
  );
}

export function VoiceStudioPage({ compact = false }: { compact?: boolean } = {}) {
  void ttsTick.value;
  const mobile = useStudioMobile();
  const tab = voiceStudioTab.value;
  const cfg = getTtsConfig();
  const ready = cfg.provider === 'browser' || Boolean(cfg.apiUrl.trim());

  return (
    <div class={`stn-page stm-voice-studio ${compact ? 'is-compact' : ''}`}>
      <div class={mobile ? "stm-studio-dock" : "stm-studio-segbar"} role="tablist" aria-label="星声配置步骤">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} class={tab === t.id ? 'active' : ''} onClick={() => { voiceStudioTab.value = t.id; }}>
            {mobile ? t.label.slice(2) : <><i class={`fa-solid ${t.icon}`} aria-hidden="true" /> {t.label}</>}
          </button>
        ))}
      </div>

      {mobile ? <div class="stm-studio-card">
        <div class="stm-studio-line"><Toggle checked={cfg.enabled} onChange={enabled => updateTtsConfig({enabled})} />
          <b>剧情配音</b><span class={ready ? 'ok' : 'warn'}>{ready ? '✓ 已就绪' : '● 待配接口'}</span></div>
        <div class="stm-studio-line">
          <button type="button" aria-pressed={cfg.autoPlay} onClick={() => updateTtsConfig({autoPlay: !cfg.autoPlay})}>自动播报：{cfg.autoPlay ? '开' : '关'}</button>
          <button type="button" onClick={() => {voiceStudioTab.value = 'read';}}>{READ_MODE_OPTIONS.find(m => m.id === cfg.readMode)?.label} ›</button>
        </div>
      </div> : (
      <div class="stm-illust-top-bar">
        <div class="stm-illust-top-row">
          <div class="stm-illust-master">
            <Toggle checked={cfg.enabled} onChange={(v) => updateTtsConfig({ enabled: v })} />
            <b>剧情配音</b>
            <div class="stm-illust-pills">
              <button type="button" class={`stm-quick-pill ${cfg.autoPlay ? 'on' : ''}`} onClick={() => updateTtsConfig({ autoPlay: !cfg.autoPlay })}>
                自动播报{cfg.autoPlay ? '：开' : '：关'}
              </button>
              <span class="stm-quick-pill on" title="朗读范围">{READ_MODE_OPTIONS.find((m) => m.id === cfg.readMode)?.label}</span>
            </div>
          </div>
          {!ready && <Tag tone="warn">还没填语音接口</Tag>}
        </div>
      </div>

      )}
      <TtsMiniPlayer />

      {tab === 'conn' && <ConnTab />}
      {tab === 'voices' && <VoicesTab />}
      {tab === 'cast' && <CastTab />}
      {tab === 'read' && <ReadTab />}
    </div>
  );
}
