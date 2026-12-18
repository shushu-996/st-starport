import { SceneLinesEditor } from './SceneLinesEditor';
import { useState } from 'preact/hooks';
import { NAI_MODELS, OAI_IMAGE_MODELS } from '../../core/illust';
import { resolveScene, type SceneSettings, type SceneRule, type SceneRoute } from '../../core/sceneRules';
import type { IllustConfig, StylePreset } from '../../st/st';
import { SuggestedInput } from '../StarSelect';
import { SearchField } from '../SearchField';
import './sceneSettings.css';

const labels = { novelai: 'NovelAI', openai: 'GPT / 兼容接口', sdwebui: 'SD WebUI', comfyui: 'ComfyUI' };

export function SceneSettingsPanel({cfg, styles, save}: {
  cfg: IllustConfig; styles: StylePreset[]; save: (value: SceneSettings) => void;
}) {
  const [sample, setSample] = useState('');
  const [query, setQuery] = useState('');
  const [roll, setRoll] = useState(Math.random);
  const settings = cfg.sceneSettings ?? {};
  const rules = Array.isArray(settings.rules) ? settings.rules.filter(r => r && typeof r === 'object') : [];
  const pool = Array.isArray(settings.pool) ? settings.pool.filter(id => typeof id === 'string') : [];
  const patch = (part: Partial<SceneSettings>) => save({ ...settings, ...part });
  const update = (i: number, part: Partial<SceneRule>) =>
    patch({rules: rules.map((r, j) => i === j ? {...r, ...part} : r)});
  let preview: ReturnType<typeof resolveScene> | undefined;
  let previewError = '';
  if (sample.trim()) {
    try {
      preview = resolveScene(cfg, {
        cast: 'scenery', sceneTags: sample, anchorText: '', captionZh: '',
        charDynamicTags: '', userDynamicTags: '', interactionTags: '',
      }, styles, { random: roll });
    } catch (error) {
      previewError = error instanceof Error ? error.message : '场景试算失败，请检查分流设置。';
    }
  }
  const route = (key: 'sfw' | 'nsfw') => {
    const target = settings[key];
    return <div data-stn-part="subsection" class="stm-line-group"><div class="stm-route-row">
      <label>{key === 'sfw' ? 'SFW · 普通场景' : 'NSFW · 成人场景'}
        <select class="text_pole stn-select" value={target?.backend ?? ''} onChange={e => {
          const backend = e.currentTarget.value as SceneRoute['backend'];
          patch({[key]: backend ? {backend, model: ''} : undefined});
        }}>
          <option value="">沿用当前后端</option>
          {Object.entries(labels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      {target?.backend === 'novelai' ? <label>模型
        <select class="text_pole stn-select" value={target.model} onChange={e => patch({[key]: {...target, model: e.currentTarget.value}})}>
          <option value="">沿用 {cfg.naiModel}</option>
          {NAI_MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
      </label> : target?.backend === 'comfyui' ? <small>使用当前工作流指定的模型</small> : target &&
        <div class="stm-route-model">{target.backend === 'openai' ? '模型 ID' : 'Checkpoint 名称'}
          {target.backend === 'openai' ?
            <SuggestedInput title="生图模型" options={OAI_IMAGE_MODELS.map(m=>m.id)} value={target.model}
              placeholder={cfg.oaiModel} live onValue={model=>patch({[key]: {...target,model}})}/> :
            <input class="text_pole" aria-label="Checkpoint 名称" value={target.model} placeholder="沿用服务端当前模型"
              onInput={e=>patch({[key]: {...target, model:e.currentTarget.value}})}/>}
        </div>}
    </div><SceneLinesEditor lane={key} cfg={cfg} styles={styles} settings={settings} save={save}/></div>;
  };
  return <details class="stm-scene-settings">
    <summary>场景分流与画师规则 · {rules.length} 条规则 · {pool.length} 套候选</summary>
    <section>
      <strong>按分镜选择生图模型</strong>
      <small>仅对楼层配图、选段、重绘与特典生效。先在连接页配好对应接口。切换后会把这张图的提示词和适用的参考图交给所选服务。不会更换聊天模型。</small>
      {route('sfw')}{route('nsfw')}
      <label>额外 NSFW 关键词
        <input class="text_pole" value={settings.nsfwWords ?? ''} placeholder="多个词用逗号隔开" onInput={e => patch({nsfwWords: e.currentTarget.value})}/>
      </label>
      <small>依据分镜正向词、原句、人物描述及成人特典分类判断。未命中按 SFW 处理。关键词可能误判或漏判，负面词不参与。</small>
    </section>
    <section>
      <strong>条件触发器</strong>
      <small>命中任一关键词即生效，多条规则可叠加。优先使用首个兼容的指定画风。移除只匹配完整的正向标签，不改写自然语言或角色档案。</small>
      {rules.map((r, i) => <details key={i} data-stn-part="subsection" class="stm-rule">
        <summary>{i + 1} · {r.keywords || '填写触发关键词'}</summary>
        {([['keywords','关键词'],['positive','追加正向词'],['negative','追加负面词'],['remove','移除正向标签']] as const).map(([k,title]) =>
          <label key={k}>{title}<input class="text_pole" value={r[k]} placeholder="逗号分隔" onInput={e => update(i,{[k]:e.currentTarget.value})}/></label>)}
        <label>指定画风<select class="text_pole stn-select" value={r.styleId} onChange={e => update(i,{styleId:e.currentTarget.value})}>
          <option value="">不指定</option>
          {styles.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select></label>
        <button data-stn-intent="delete" type="button" class="stn-btn" onClick={() => patch({rules:rules.filter((_,j) => j !== i)})}>删除本条</button>
      </details>)}
      <button data-stn-intent="create" type="button" class="stn-btn" onClick={() => patch({rules:[...rules,{keywords:'',positive:'',negative:'',remove:'',styleId:''}]})}>添加规则</button>
    </section>
    <section>
      <details><summary>随机画师串 · 已选 {pool.length} 套</summary>
        <small>勾选即启用。每张从兼容画风中抽取，多套时避免连续重复，重绘优先沿用。只换画风词，不切换绑定配方或 Vibe。</small>
        <SearchField type="search" class="text_pole" placeholder="搜索画风" aria-label="搜索画风" value={query} onSearch={setQuery}/>
        <div class="stm-pool">{styles.filter(s=>s.name.toLowerCase().includes(query.toLowerCase())).map(s =>
          <label key={s.id}><input data-stn-part="check" type="checkbox" checked={pool.includes(s.id)} onChange={e =>
            patch({pool:e.currentTarget.checked ? [...pool,s.id] : pool.filter(id=>id!==s.id)})}/>{s.name}</label>)}</div>
        <button type="button" class="stn-btn" disabled={!pool.length} onClick={() => patch({pool:[]})}>清空并关闭随机</button>
      </details>
    </section>
    <section>
      <label>本地试算<input class="text_pole" value={sample} placeholder="输入分镜标签，例如 rain, night" onInput={e => setSample(e.currentTarget.value)}/></label>
      {previewError && <small role="alert">{previewError}</small>}
      {preview && <>
        <strong>{preview.adult ? 'NSFW' : 'SFW'} · {labels[preview.cfg.backend]} · {preview.style.name}</strong>
        <small>模型 · {preview.cfg.backend === 'openai' ? preview.cfg.oaiModel : preview.cfg.backend === 'novelai' ?
          preview.cfg.naiModel : preview.cfg.backend === 'sdwebui' ? preview.sdOverride || '服务端当前模型' : '当前工作流'}</small>
        <small>命中 {preview.rules.map(r=>r.keywords).join(' / ') || '无'}<br/>正向 {[preview.scene.sceneTags,preview.cfg.extraPositiveTags].filter(Boolean).join(', ')}<br/>负面 {preview.cfg.extraNegativeTags || '无'}</small>
        {preview.randomized && <button class="stn-btn" type="button" onClick={()=>setRoll(Math.random())}>重新试抽</button>}
      </>}
    </section>
  </details>;
}
