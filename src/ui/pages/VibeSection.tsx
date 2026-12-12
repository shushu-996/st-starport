/**
 * NovelAI Vibe 氛围参考库面板（嵌在「全局 › 生图」NovelAI 模式下）：
 * - 支持上传本地参考图自动调 `/ai/encode-vibe` 编码、导入 `.naiv4vibe` / `.naiv4vibebundle`、导出 `.naiv4vibe`；
 * - 支持一键同步「柏宝绘」与「智绘姬 (st-chatu8)」已存 Vibe 库（自动保留智绘姬 `vibeGroups` 分组与各自强度，内容指纹去重）；
 * - 支持按分组筛选、点选叠加多张 Vibe、逐张调节参考强度（0.05~1.00）以及总强度 > 1 自动归一化。
 */
import { useState } from 'preact/hooks';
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
import { useStudioMobile } from '../useStudioMobile';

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

  const mobile = useStudioMobile();
  const [query, setQuery] = useState('');
  const [groupQuery, setGroupQuery] = useState('');
  const [newGroup, setNewGroup] = useState('');
  const [groupsOpen, setGroupsOpen] = useState(false);
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [assignGroup, setAssignGroup] = useState<string>();
  const [assigned, setAssigned] = useState<Set<string>>(new Set());
  const [assignQuery, setAssignQuery] = useState('');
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
    if (groups.includes(name)) {toast('warning','已有同名分组');return false;}
    if (old) {
      for (const vibe of vibes.filter(v=>v.group===old)) updateVibeMeta(vibe.id,{group:name});
      if (groupFilter===old) setGroupFilter(name);
    }
    storeGroups({
      names:[...prefs.names.filter(group=>group!==old),name],
      pinned:prefs.pinned.map(group=>group===old?name:group),
      recent:prefs.recent.map(group=>group===old?name:group),
    });
    setGroupEditor(undefined);
    return true;
  }
  async function deleteGroup(group: string) {
    if (!await confirmText('删除分组', `「${group}」里的参考图将移到未分组。`, '删除')) return;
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

  const onDeleteVibe = async (v: VibeItem) => {
    if (!(await confirmText('删除 Vibe', `确定从星绘移除 Vibe「${v.name}」吗？（不会影响柏宝绘或智绘姬内的原数据）`, '移除'))) return;
    await deleteVibeById(v.id, bumpIllust);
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
      {editing && <ApiDialog title="编辑 Vibe" onClose={()=>setEditing(undefined)}
        footer={<button type="button" class="primary" onClick={()=>{
          updateVibeMeta(editing.id,{name:editing.name,group:editing.group || ''});
          setVibeStrength(editing.id,editing.strength);
          setEditing(undefined);
        }}>保存</button>}>
        <label class="stm-api-v5-field">名称<input value={editing.name} onInput={e=>setEditing({...editing,name:e.currentTarget.value})}/></label>
        <label class="stm-api-v5-field">分组<input value={editing.group || ''} onInput={e=>setEditing({...editing,group:e.currentTarget.value})}/></label>
        <label class="stm-api-v5-field">强度 {editing.strength.toFixed(2)}
          <input type="range" min={0.05} max={1} step={0.05} value={editing.strength} onInput={e=>setEditing({...editing,strength:e.currentTarget.valueAsNumber})}/>
        </label>
      </ApiDialog>}
      {groupsOpen && <ApiDialog studioSheet title={`全部 Vibe 分组 (${groups.length})`} onClose={()=>setGroupsOpen(false)}>
        <div class="sp-vibe-new">
          <div><b>新建 Vibe 分组</b><small>标星 ★ 的分组优先置顶到首页</small></div>
          <div>
            <input aria-label="新分组名" placeholder="输入新分组名" value={newGroup} onInput={e=>setNewGroup(e.currentTarget.value)}/>
            <button type="button" class="primary" disabled={!newGroup.trim()} onClick={()=>{
              if (renameGroup(undefined,newGroup)) {setNewGroup('');setGroupQuery('');setPinnedOnly(false);}
            }}>+ 新建</button>
          </div>
        </div>
        <div class="sp-vibe-search">
          <ApiSearch value={groupQuery} onChange={setGroupQuery} placeholder={`搜索 ${groups.length} 个分组名称…`}/>
          <div role="group" aria-label="筛选分组">
            <button type="button" aria-pressed={!pinnedOnly} onClick={()=>setPinnedOnly(false)}>全部</button>
            <button type="button" aria-pressed={pinnedOnly} onClick={()=>setPinnedOnly(true)}>★ 置顶</button>
          </div>
        </div>
        <div class="sp-vibe-list">
          <div><b>分组列表 ({matchingGroups.length})</b><small>点组名直达筛选 · 删组不删图</small></div>
          {!matchingGroups.length && <small>暂无匹配的分组</small>}
          {matchingGroups.map(group=>{
          const pinned = prefs.pinned.includes(group);
          return <div class="sp-vibe-group" key={group}>
            <button type="button" aria-label={pinned?'取消置顶':'置顶'} aria-pressed={pinned}
              onClick={()=>storeGroups({pinned:pinned?prefs.pinned.filter(name=>name!==group):[group,...prefs.pinned]})}>{pinned?'★':'☆'}</button>
            <button class="link" type="button" onClick={()=>{selectGroup(group);setGroupsOpen(false);}}>{group} · {vibes.filter(v=>v.group===group).length} 张</button>
            <button type="button" onClick={()=>{
              setAssigned(new Set(vibes.filter(v=>v.group===group).map(v=>v.id)));
              setAssignQuery('');
              setAssignGroup(group);
            }}>归类</button>
            <button type="button" onClick={()=>setGroupEditor({old:group,name:group})}>改名</button>
            <button type="button" class="danger" onClick={()=>void deleteGroup(group)}>删</button>
          </div>;
          })}
        </div>
      </ApiDialog>}
      {groupEditor && <ApiDialog title={groupEditor.old?'改名':'新建 Vibe 分组'} onClose={()=>setGroupEditor(undefined)}
        footer={<button type="button" class="primary" disabled={!groupEditor.name.trim()}
          onClick={()=>renameGroup(groupEditor.old,groupEditor.name)}>保存</button>}>
        <label class="stm-api-v5-field">分组名称<input value={groupEditor.name}
          onInput={e=>setGroupEditor({...groupEditor,name:e.currentTarget.value})}/></label>
      </ApiDialog>}
      {assignGroup && <ApiDialog title={`归类到 ${assignGroup}`} onClose={()=>setAssignGroup(undefined)}
        footer={<button type="button" class="primary" onClick={()=>{
          for (const vibe of vibes) {
            if (assigned.has(vibe.id) && vibe.group!==assignGroup) updateVibeMeta(vibe.id,{group:assignGroup});
            if (!assigned.has(vibe.id) && vibe.group===assignGroup) updateVibeMeta(vibe.id,{group:''});
          }
          setAssignGroup(undefined);
        }}>保存归类</button>}>
        <ApiSearch value={assignQuery} onChange={setAssignQuery} placeholder="搜索参考图…"/>
        <div class="sp-vibe-assign">
          {vibes.filter(v=>v.name.toLowerCase().includes(assignQuery.trim().toLowerCase())).map(v=>
            <label key={v.id}>
              {v.thumbnailPath && <img src={resolveThumbSrc(v.thumbnailPath)} alt="" loading="lazy"/>}
              <input type="checkbox" checked={assigned.has(v.id)} onChange={e=>{
                const next=new Set(assigned);
                if (e.currentTarget.checked) next.add(v.id); else next.delete(v.id);
                setAssigned(next);
              }}/>
              <span>{v.name}</span>
            </label>)}
        </div>
      </ApiDialog>}
    </Section>
  );
}
