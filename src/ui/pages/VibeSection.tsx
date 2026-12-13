import { SearchField } from '../SearchField';
/**
 * NovelAI Vibe 氛围参考库面板（嵌在「全局 › 生图」NovelAI 模式下）：
 * - 支持上传本地参考图自动调 `/ai/encode-vibe` 编码、导入 `.naiv4vibe` / `.naiv4vibebundle`、导出 `.naiv4vibe`；
 * - 支持一键同步「柏宝绘」与「智绘姬 (st-chatu8)」已存 Vibe 库（自动保留智绘姬 `vibeGroups` 分组与各自强度，内容指纹去重）；
 * - 支持按分组筛选、点选叠加多张 Vibe、逐张调节参考强度（0.05~1.00）以及总强度 > 1 自动归一化。
 */
import { useRef, useState } from 'preact/hooks';
import {
  checkVibeCompatibility,
  naiSupportsVibes,
  vibeModelKey,
} from '../../core/vibe';
import { askText, confirmText, settings, saveSettings, toast, type VibeItem } from '../../st/st';
import {
  activeVibeItems,
  allVibeItems,
  bumpIllust,
  getIllustConfig,
  illustTick,
  inspectBaiBaiSnapshot,
  inspectChatu8Snapshot,
  setVibeStrength,
  syncFromBaiBaiImage,
  syncFromChatu8,
  toggleVibeActive,
  updateIllustConfig,
  updateVibeMeta,
} from '../../tools/illust/engine';
import {
  createVibeFromImageFile,
  deleteVibeById,
  ensureVibeEncodedForActiveModel,
  exportVibeToFile,
  importNaiv4vibeFiles,
} from '../../tools/illust/vibeRuntime';
import { Tag, Toggle } from '../common';
import { Section } from './parts';
import { ApiDialog, ApiSearch } from './ApiV5Parts';
import { IllustMobileSheet, IllustSheetConfirm } from '../IllustMobileSheet';
import { useTouchStudio } from '../useStudioMobile';

function resolveThumbSrc(path?: string): string {
  if (!path) return '';
  if (path.startsWith('data:') || path.startsWith('http') || path.startsWith('/')) return path;
  return `/${path}`;
}

export function VibeSection() {
  void illustTick.value;
  const cfg = getIllustConfig();
  const model = cfg.naiModel || 'nai-diffusion-4-5-full';
  const modelSupported = naiSupportsVibes(model);
  const curModelKey = vibeModelKey(model);

  const vibes = allVibeItems();
  const activeList = activeVibeItems(cfg);
  const activeSet = new Set(activeList.map((v) => v.id));

  const bbi = inspectBaiBaiSnapshot();
  const c8 = inspectChatu8Snapshot();

  const [groupFilter, setGroupFilter] = useState<string>('__all__');
  const [encodingBusy, setEncodingBusy] = useState(false);
  const [encodingItemId, setEncodingItemId] = useState<string | null>(null);
  const [syncingC8, setSyncingC8] = useState(false);

  const mobile = useTouchStudio();
  const [query, setQuery] = useState('');
  const [groupQuery, setGroupQuery] = useState('');
  const [newGroup, setNewGroup] = useState('');
  const [groupsOpen, setGroupsOpen] = useState(false);
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [removingGroup, setRemovingGroup] = useState<string>();
  const [removingVibe, setRemovingVibe] = useState(false);
  const [assignGroup, setAssignGroup] = useState<string>();
  const [assignQuery, setAssignQuery] = useState('');
  // 更新归类同时会写 updatedAt。抽屉打开期间固定展示顺序，避免边勾边跳行。
  const assignmentOrder = useRef(new Map<string,number>());
  const assignable: VibeItem[] = [];
  if (assignGroup) {
    const order = assignmentOrder.current;
    for (const vibe of vibes) {
      if (!order.has(vibe.id)) order.set(vibe.id,order.size);
      if ([vibe.name,vibe.group].some(t=>t?.toLowerCase().includes(assignQuery.trim().toLowerCase()))) assignable.push(vibe);
    }
    assignable.sort((a,b)=>order.get(a.id)!-order.get(b.id)!);
  }
  const [preview, setPreview] = useState<VibeItem>();
  const [editing, setEditing] = useState<VibeItem>();
  const [groupEditor, setGroupEditor] = useState<{old?: string; name: string}>();
  const prefs = settings().vibeGroupPrefs ?? {names:[],pinned:[],recent:[]};
  const groups = [...new Set([...prefs.names, ...vibes.map(v => (v.group || '').trim()).filter(Boolean)])];
  const quickGroups = [...new Set([groupFilter, ...prefs.pinned, ...prefs.recent, ...groups])]
    .filter(group=>groups.includes(group)).slice(0,3);
  const matchingGroups = groupsOpen ? [...new Set([...prefs.pinned, ...prefs.recent, ...groups])]
    .filter(group => groups.includes(group) && (!pinnedOnly || prefs.pinned.includes(group)) &&
      group.toLowerCase().includes(groupQuery.trim().toLowerCase())) : [];
  const search = query.trim().toLowerCase();
  const visibleVibes = vibes.filter(v => search
    ? [v.name,v.group].some(text=>text?.toLowerCase().includes(search))
    : groupFilter==='__all__' || (v.group || '') === (groupFilter==='__ungrouped__' ? '' : groupFilter));
  function storeGroups(patch: Partial<typeof prefs>) {
    settings().vibeGroupPrefs = {...prefs,...patch};
    saveSettings();
    bumpIllust();
  }
  function selectGroup(group: string) {
    setQuery('');
    setGroupFilter(group);
    if (groups.includes(group)) storeGroups({recent:[group,...prefs.recent.filter(name=>name!==group)].slice(0,50)});
  }
  function renameGroup(old: string | undefined, name: string) {
    name = name.trim();
    if (!name || old === name) return false;
    if (['未分组','__all__','__ungrouped__'].includes(name) || groups.includes(name)) {toast('warning','已有同名分组');return false;}
    if (old) {
      for (const vibe of vibes.filter(v=>v.group===old)) updateVibeMeta(vibe.id,{group:name});
      if (groupFilter===old) setGroupFilter(name);
    }
    storeGroups({
      names:[...prefs.names.filter(group=>group!==old),name],
      pinned:old?prefs.pinned.map(group=>group===old?name:group):[name,...prefs.pinned],
      recent:old?prefs.recent.map(group=>group===old?name:group):[name,...prefs.recent].slice(0,50),
    });
    setGroupEditor(undefined);
    return true;
  }
  function deleteGroup(group: string) {
    setRemovingGroup(undefined);
    for (const vibe of vibes.filter(v=>v.group===group)) updateVibeMeta(vibe.id,{group:''});
    if (groupFilter===group) setGroupFilter('__ungrouped__');
    storeGroups({
      names:prefs.names.filter(name=>name!==group), pinned:prefs.pinned.filter(name=>name!==group),
      recent:prefs.recent.filter(name=>name!==group),
    });
  }

  const onPickImageToEncode = () => {
    if (encodingBusy) return;
    if (!modelSupported) {
      toast('warning', '当前所选 NAI V5 模型官方暂未开放 Vibe 协议，请先切换为 NAI V4.5 或 V3');
      return;
    }
    const input = Object.assign(document.createElement('input'), {
      type: 'file',
      accept: 'image/png,image/jpeg,image/webp,image/*',
    });
    input.addEventListener(
      'change',
      async () => {
        const f = input.files?.[0];
        if (!f) return;
        setEncodingBusy(true);
        try {
          const item = await createVibeFromImageFile(f, cfg, bumpIllust);
          toast('success', `已编码并启用 Vibe「${item.name}」！`);
        } catch (err) {
          toast('error', (err as Error).message);
        } finally {
          setEncodingBusy(false);
        }
      },
      { once: true },
    );
    input.click();
  };

  const onImportFiles = () => {
    const input = Object.assign(document.createElement('input'), {
      type: 'file',
      accept: '.naiv4vibe,.naiv4vibebundle,.json,application/json',
      multiple: true,
    });
    input.addEventListener(
      'change',
      async () => {
        if (!input.files || !input.files.length) return;
        try {
          const res = await importNaiv4vibeFiles(input.files, bumpIllust);
          if (res.imported > 0) {
            toast('success', `已导入并启用 ${res.imported} 张 Vibe${res.skippedDuplicates ? `（自动跳过重复 ${res.skippedDuplicates} 张）` : ''}`);
          } else {
            toast('info', `所选 Vibe 已在库中（跳过重复 ${res.skippedDuplicates} 张）`);
          }
        } catch (err) {
          toast('error', (err as Error).message);
        }
      },
      { once: true },
    );
    input.click();
  };

  const onEncodeSingleForActiveModel = async (v: VibeItem) => {
    if (encodingItemId) return;
    setEncodingItemId(v.id);
    try {
      await ensureVibeEncodedForActiveModel(v, cfg, bumpIllust);
      toast('success', `已为「${v.name}」补齐 ${curModelKey} 模型编码！`);
    } catch (err) {
      toast('error', (err as Error).message);
    } finally {
      setEncodingItemId(null);
    }
  };

  const onRenameVibe = async (v: VibeItem) => {
    const nextName = await askText('重命名 Vibe', v.name, '保存');
    if (!nextName) return;
    updateVibeMeta(v.id, { name: nextName });
  };

  const onDeleteVibe = async (v: VibeItem, confirmed = false) => {
    if (!confirmed && !(await confirmText('删除 Vibe', `确定从星绘移除 Vibe「${v.name}」吗？（不会影响柏宝绘或智绘姬内的原数据）`, '移除'))) return;
    await deleteVibeById(v.id, bumpIllust);
    setEditing(current=>current?.id===v.id?undefined:current);
    toast('success', `已移除 Vibe「${v.name}」`);
  };

  const onSyncChatu8Vibes = async () => {
    if (syncingC8) return;
    setSyncingC8(true);
    try {
      await syncFromChatu8({ overwriteConfig: false });
    } finally {
      setSyncingC8(false);
    }
  };

  return (
    <Section
      title="Vibe 参考图氛围转移"
      hint={
        activeList.length > 0
          ? `已启用 ${activeList.length} / ${vibes.length} 张 · 叠加固定画风笔触与色调氛围`
          : `共 ${vibes.length} 张 · 支持原图编码、.naiv4vibe 导入及柏宝绘/智绘姬无损同步`
      }
      actions={!mobile &&
        <span class="stm-sec-act-group">
          <button
            type="button"
            class="stn-btn stn-btn-small"
            disabled={encodingBusy}
            onClick={onPickImageToEncode}
            title="选择一张参考图片，自动通过当前 NovelAI 接入点编码为 Vibe"
          >
            <i class={`fa-solid ${encodingBusy ? 'fa-spinner fa-spin' : 'fa-image'}`} /> {encodingBusy ? '编码中…' : '+ 图片编码'}
          </button>
          <button
            type="button"
            class="stn-btn stn-btn-small"
            onClick={onImportFiles}
            title="导入官方、柏宝绘或智绘姬导出的 .naiv4vibe / .naiv4vibebundle 文件"
          >
            <i class="fa-solid fa-file-import" /> 导入文件
          </button>
        </span>
      }
    >
      {!modelSupported && (
        <div class="stm-vibe-v5-tip">
          <i class="fa-solid fa-circle-info" />
          <span>当前所选 <b>NAI V5</b> 模型官方暂未开放 Vibe 协议；此处勾选的 Vibe 会原样保留并在出图时自动跳过，切回 <b>NAI V4.5</b> 即可立即生效。</span>
        </div>
      )}

      {mobile && <div class="sp-vibe-actions">
        <button class="stn-btn stn-btn-small stn-btn-primary" type="button" disabled={encodingBusy} onClick={onPickImageToEncode}>
          {encodingBusy ? '编码中…' : '+ 图片编码'}
        </button>
        <button class="stn-btn stn-btn-small" type="button" onClick={onImportFiles}>导入 .naiv4vibe</button>
      </div>}

      {(bbi.summary.vibeCount > 0 || c8.summary.vibeCount > 0) && (
        <div class="stm-vibe-sync-bar">
          <small class="stn-muted">从已有插件无损同步 Vibe 编码（免重扣 Anlas）：</small>
          <div class="stm-size-pills">
            {bbi.summary.vibeCount > 0 && (
              <button
                type="button"
                class="stn-btn stn-btn-small"
                onClick={() => syncFromBaiBaiImage({ overwriteConfig: false })}
              >
                <i class="fa-solid fa-arrows-rotate" /> 同步柏宝绘 Vibe ({bbi.summary.vibeCount})
              </button>
            )}
            {c8.summary.vibeCount > 0 && (
              <button
                type="button"
                class="stn-btn stn-btn-small"
                disabled={syncingC8}
                onClick={() => { void onSyncChatu8Vibes(); }}
              >
                <i class={`fa-solid ${syncingC8 ? 'fa-spinner fa-spin' : 'fa-arrows-rotate'}`} /> 同步智绘姬 Vibe ({c8.summary.vibeCount})
              </button>
            )}
          </div>
        </div>
      )}

      {vibes.length === 0 && !mobile ? (
        <small class="stn-muted">
          尚未添加 Vibe 参考图。点右上角「+ 图片编码」上传喜欢的画风参考图，或直接「导入文件」载入 <code>.naiv4vibe</code> / <code>.naiv4vibebundle</code>。
        </small>
      ) : (
        <>
          {mobile && <div class="sp-vibe-search">
            <ApiSearch value={query} onChange={setQuery} placeholder="搜索 Vibe 名称或分组名…" />
            <label title="总强度超过 1 时自动按比例降低"><input type="checkbox" checked={cfg.naiNormalizeVibeStrength!==false}
              onChange={e=>updateIllustConfig({naiNormalizeVibeStrength:e.currentTarget.checked})}/> 归一化</label>
          </div>}
          <div class="stm-vibe-toolbar">
            <div class="stm-vibe-groups">
              <button
                type="button"
                class={`stm-quick-pill ${groupFilter === '__all__' ? 'on' : ''}`}
                onClick={() => selectGroup('__all__')}
              >
                全部 ({vibes.length})
              </button>
              {(mobile ? quickGroups : groups).map((g) => (
                <button
                  key={g}
                  type="button"
                  class={`stm-quick-pill ${groupFilter === g ? 'on' : ''}`}
                  onClick={() => selectGroup(g)}
                >
                  {mobile && prefs.pinned.includes(g) && '★ '}{g}
                </button>
              ))}
              {(mobile || (groups.length > 0 && vibes.some(v=>!v.group?.trim()))) && (
                <button
                  type="button"
                  class={`stm-quick-pill ${groupFilter === '__ungrouped__' ? 'on' : ''}`}
                  onClick={() => selectGroup('__ungrouped__')}
                >
                  未分组
                </button>
              )}
              {mobile && <button type="button" class="stn-linkbtn" onClick={()=>setGroupsOpen(true)}>全部 {groups.length} 组 ›</button>}
            </div>

            <div class="stm-vibe-toolbar-end">
              {activeList.length > 0 && (
                <button
                  type="button"
                  class="stn-linkbtn"
                  onClick={() => updateIllustConfig({ activeVibeIds: [] })}
                >
                  取消全选
                </button>
              )}
              {!mobile && <label class="stm-vibe-norm-toggle" title="同时勾选多张 Vibe 且强度总和超过 1 时，自动按比例压回 1，避免画面过曝崩坏">
                <span>强度归一化</span>
                <Toggle
                  checked={cfg.naiNormalizeVibeStrength !== false}
                  onChange={(v) => updateIllustConfig({ naiNormalizeVibeStrength: v })}
                />
              </label>}
            </div>
          </div>

          <div class="stm-vibe-grid">
            {visibleVibes.map((v) => {
              const on = activeSet.has(v.id);
              const compat = checkVibeCompatibility(v, model);
              const thumbSrc = resolveThumbSrc(v.thumbnailPath);
              return (
                <div key={v.id} class={`stm-vibe-card ${on ? 'active' : ''}`}>
                  <div class="stm-vibe-card-top" onClick={() => toggleVibeActive(v.id)}>
                    <div class="stm-vibe-thumb">
                      {thumbSrc ? (
                        <button class="sp-vibe-image" type="button" aria-label={`查看 ${v.name}`}
                          onClick={e=>{e.stopPropagation();setPreview(v);}}><img src={thumbSrc} alt={v.name} loading="lazy" /></button>
                      ) : (
                        <i class="fa-solid fa-palette" />
                      )}
                    </div>
                    <div class="stm-vibe-info">
                      <div class="stm-vibe-title-row">
                        <b>{v.name}</b>
                        {on && <Tag tone="accent">叠加中</Tag>}
                      </div>
                      <div class="stm-vibe-badges">
                        {v.group && <Tag>{v.group}</Tag>}
                        {compat === 'ready' && <Tag tone="ok">适配 {curModelKey}</Tag>}
                        {compat === 'can-encode' && (
                          <button
                            type="button"
                            class="stn-linkbtn"
                            disabled={encodingItemId === v.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              void onEncodeSingleForActiveModel(v);
                            }}
                          >
                            {encodingItemId === v.id ? '编码中…' : `补编码 ${curModelKey}`}
                          </button>
                        )}
                        {compat === 'missing-encoding' && (
                          <Tag>{v.modelKeys.length ? `仅 ${v.modelKeys.join('/')}` : '缺编码'}</Tag>
                        )}
                      </div>
                    </div>
                  </div>

                  <div class="stm-vibe-card-foot">
                    <label class="stm-vibe-slider-wrap" title="Vibe 参考强度（0.05 ~ 1.00）">
                      <span>强度</span>
                      <input
                        type="range"
                        min={0.05}
                        max={1}
                        step={0.05}
                        value={v.strength}
                        onInput={(e) => setVibeStrength(v.id, (e.currentTarget as HTMLInputElement).value)}
                      />
                      <b class="stm-vibe-str-val">{v.strength.toFixed(2)}</b>
                    </label>
                    <div class="stm-vibe-card-acts">
                      <button type="button" class="stn-iconbtn" title="编辑" onClick={() => { if (mobile) setEditing({...v}); else void onRenameVibe(v); }}>
                        <i class="fa-solid fa-pen" />
                      </button>
                      <button type="button" class="stn-iconbtn" title="导出 .naiv4vibe 文件" onClick={() => { void exportVibeToFile(v.id); }}>
                        <i class="fa-solid fa-download" />
                      </button>
                      <button type="button" class="stn-iconbtn stn-danger" title="移除" onClick={() => { void onDeleteVibe(v); }}>
                        <i class="fa-solid fa-trash-can" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {preview && <ApiDialog title={preview.name} onClose={()=>setPreview(undefined)}>
        <img class="sp-vibe-preview" src={resolveThumbSrc(preview.thumbnailPath)} alt={preview.name}/>
      </ApiDialog>}
      {editing && <IllustMobileSheet title="编辑 Vibe 与分组" onClose={()=>setEditing(undefined)}
        footer={<>
          <button type="button" class="sp-im-btn danger" onClick={()=>setRemovingVibe(true)}>移除</button>
          <button type="button" class="sp-im-btn primary" disabled={!editing.name.trim()} onClick={()=>{
            updateVibeMeta(editing.id,{name:editing.name.trim(),group:editing.group?.trim() || ''});
            setVibeStrength(editing.id,editing.strength);
            setEditing(undefined);
          }}>保存设置</button>
        </>}>
        <div class="sp-im-card">
          <label class="sp-im-field">Vibe 名称
            <input class="sp-im-input" placeholder="输入名称" value={editing.name} onInput={e=>setEditing({...editing,name:e.currentTarget.value})}/>
          </label>
          <label class="sp-im-field">
            <span class="sp-im-between">所属分组 <small class="sp-im-hint">留空则归入未分组</small></span>
            <input class="sp-im-input" placeholder="输入或选择分组" value={editing.group || ''} onInput={e=>setEditing({...editing,group:e.currentTarget.value})}/>
          </label>
          <div class="sp-im-chips">{[...groups,''].map(group=>
            <button key={group} type="button" class="sp-im-chip" aria-pressed={(editing.group || '')===group}
              onClick={()=>setEditing({...editing,group})}><span>{group||'未分组'}</span></button>)}</div>
          <label class="sp-im-field">
            <span class="sp-im-between">默认参考强度 <b style={{color:'var(--im-blue)'}}>{editing.strength.toFixed(2)}</b></span>
            <input type="range" min={0.05} max={1} step={0.05} style={{width:'100%',accentColor:'var(--im-blue)'}} value={editing.strength}
              onInput={e=>setEditing({...editing,strength:e.currentTarget.valueAsNumber})}/>
          </label>
        </div>
      </IllustMobileSheet>}
      {groupsOpen && <IllustMobileSheet full title={`全部 Vibe 分组 (${groups.length})`} onClose={()=>setGroupsOpen(false)}
        footer={<button type="button" class="sp-im-btn primary" onClick={()=>setGroupsOpen(false)}>完成</button>}>
        <div class="sp-im-card" style={{gap:8}}>
          <div class="sp-im-between"><b>新建 Vibe 分组</b><small class="sp-im-hint">标星 ★ 的分组会优先置顶到首页</small></div>
          <div class="sp-im-row">
            <input class="sp-im-input" aria-label="新分组名" placeholder="输入新分组名，如：厚涂光影 / 胶片人像" value={newGroup}
              onInput={e=>setNewGroup(e.currentTarget.value)}/>
            <button type="button" class="sp-im-btn primary" style={{height:33,padding:'0 12px'}} disabled={!newGroup.trim()} onClick={()=>{
              if (renameGroup(undefined,newGroup)) {setNewGroup('');setGroupQuery('');setPinnedOnly(false);}
            }}>+ 新建</button>
          </div>
        </div>
        <div class="sp-im-row" style={{gap:6}}>
          <SearchField class="sp-im-input" style={{background:'var(--im-card)'}} value={groupQuery} onSearch={setGroupQuery}
            placeholder={`搜索 ${groups.length} 个分组名称…`}/>
          <div class="sp-im-seg blue" style={{width:104,flexShrink:0}} role="group" aria-label="筛选分组">
            <button type="button" aria-pressed={!pinnedOnly} onClick={()=>setPinnedOnly(false)}>全部</button>
            <button type="button" aria-pressed={pinnedOnly} onClick={()=>setPinnedOnly(true)}>★ 置顶</button>
          </div>
        </div>
        <div class="sp-im-card" style={{gap:7}}>
          <div class="sp-im-between"><b class="sp-im-card-title">分组列表 ({matchingGroups.length})</b><small class="sp-im-hint">点组名直达筛选 · 删组不删图</small></div>
          {!matchingGroups.length && <span class="sp-im-sub">未搜到匹配的分组。</span>}
          {matchingGroups.map(group=>{
            const pinned = prefs.pinned.includes(group);
            const count = vibes.filter(v=>v.group===group).length;
            return <div class="sp-im-item sp-im-group" key={group} aria-current={groupFilter===group}>
              <button type="button" class="sp-im-btn icon" aria-label={pinned?'取消置顶':'置顶'} aria-pressed={pinned}
                onClick={()=>storeGroups({pinned:pinned?prefs.pinned.filter(name=>name!==group):[group,...prefs.pinned]})}>★</button>
              <button class="sp-im-link" type="button" onClick={()=>{selectGroup(group);setGroupsOpen(false);}}>
                <span>{group}</span><small class={count?'has-items':''}>{count} 张</small>
              </button>
              <button class="sp-im-btn sm tint" type="button" onClick={()=>{assignmentOrder.current.clear();setAssignQuery('');setAssignGroup(group);}}>归类</button>
              <button class="sp-im-btn sm" style={{background:'var(--im-card)'}} type="button" onClick={()=>setGroupEditor({old:group,name:group})}>改名</button>
              <button type="button" class="sp-im-btn sm danger" onClick={()=>setRemovingGroup(group)}>删</button>
            </div>;
          })}
        </div>
      </IllustMobileSheet>}
      {groupEditor && <IllustMobileSheet title="重命名分组" onClose={()=>setGroupEditor(undefined)}
        footer={<>
          <button type="button" class="sp-im-btn" onClick={()=>setGroupEditor(undefined)}>取消</button>
          <button type="button" class="sp-im-btn primary" disabled={!groupEditor.name.trim()}
            onClick={()=>renameGroup(groupEditor.old,groupEditor.name)}>确认改名</button>
        </>}>
        <div class="sp-im-card"><label class="sp-im-field">新分组名称
          <input class="sp-im-input" value={groupEditor.name} onInput={e=>setGroupEditor({...groupEditor,name:e.currentTarget.value})}/>
        </label></div>
      </IllustMobileSheet>}
      {assignGroup && <IllustMobileSheet title={`归类到「${assignGroup}」`} onClose={()=>setAssignGroup(undefined)}
        footer={<button type="button" class="sp-im-btn primary" onClick={()=>setAssignGroup(undefined)}>完成归类</button>}>
        <div class="sp-im-card" style={{gap:7}}>
          <SearchField class="sp-im-input" value={assignQuery} onSearch={setAssignQuery} placeholder="搜索要归类的 Vibe 名称…"/>
          <div class="sp-im-sub">勾选即归入「{assignGroup}」，取消勾选则退回未分组：</div>
          {assignable.map(v=>
            <label key={v.id} class="sp-im-item">
              <input type="checkbox" checked={v.group===assignGroup} onChange={e=>updateVibeMeta(v.id,{group:e.currentTarget.checked?assignGroup:''})}/>
              <span class="sp-im-vibe-thumb">{v.thumbnailPath && <img src={resolveThumbSrc(v.thumbnailPath)} alt="" loading="lazy"/>}</span>
              <span class="sp-im-item-text"><b>{v.name}</b><small>当前：{v.group || '未分组'}</small></span>
            </label>)}
        </div>
      </IllustMobileSheet>}
      {removingGroup && <IllustSheetConfirm title="删除分组" message={`「${removingGroup}」里的参考图将移到未分组。`}
        onClose={()=>setRemovingGroup(undefined)} onConfirm={()=>deleteGroup(removingGroup)}/>}
      {removingVibe && editing && <IllustSheetConfirm title="删除 Vibe" label="移除"
        message={`确定从星绘移除 Vibe「${editing.name}」吗？（不会影响柏宝绘或智绘姬内的原数据）`}
        onClose={()=>setRemovingVibe(false)} onConfirm={()=>{setRemovingVibe(false); void onDeleteVibe(editing,true);}}/>}
    </Section>
  );
}
