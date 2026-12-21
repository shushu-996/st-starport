import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { settings, type StylePreset } from '../../st/st';
import { IllustMobileSheet, IllustSheetConfirm } from '../IllustMobileSheet';
import { ActionFeedback, CheckMark, Empty, NavRow, SegmentChoices, SwitchRow, Tag, TaskProgress, TextField, Toggle } from '../common';
import { SearchBox } from '../SearchField';
import { styleModelChoices, styleModelVersion } from '../../core/styleLibrary';
import { collectSelection, importedStyles, preselectedIds, remixBody, request, session, syncImports, type Recipe } from '../../core/starYuanCodex';
import './StarYuanCodexAction.css';

function Cover({ path, title }: { path: string; title: string }) {
  const [src, setSrc] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    let url = '';
    request(path, undefined, controller.signal).then(res => res.blob()).then(blob => {
      if (!controller.signal.aborted) setSrc(url = URL.createObjectURL(blob));
    }).catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => { controller.abort(); if (url) URL.revokeObjectURL(url); };
  }, [path]);
  return src ? <img src={src} alt={title} /> : <span class="sc-missing">{error || (path ? '加载中' : '明文配方')}</span>;
}

export function StarYuanCodexAction({ preset, inToolbar }: { preset?: StylePreset; inToolbar?: boolean }) {
  const [open, setOpen] = useState(false);
  if (preset && !/^codex:\d+$/.test(preset.catalogRef!)) return null;
  return <>
    <button type="button" class={inToolbar ? undefined : 'stn-btn stn-btn-small'} onClick={() => setOpen(true)}>
      <i class="fa-solid fa-book-open" />{preset ? '发布改版到星渊' : '星渊法典'}
    </button>
    {open && <Catalog key={session.value ? 'member' : 'guest'} preset={preset} close={() => setOpen(false)} />}
  </>;
}

const shelves = [['home','首页'], ['recommended','推荐区'], ['discarded','废串区']] as const;
const models = [['','全版本'], ['V5','V5'], ['V4.5','V4.5'], ['V4','V4'], ['V3','V3']] as const;
const sections = [['styles','画风图鉴'], ['prompts','提示词库'], ['plaintext','明文串库']] as const;
const vibes = [['','全部配方'], ['pkg','带 Vibe 包'], ['pure','不含 Vibe']] as const;
const defaults = { shelf: 'home', section: 'styles', vibe: '', model: '', contributor: '' };
const initialFilter = { ...defaults, q: '', page: 1 };
// 只在本次法典登录期间记住列表位置。详情与历史另开一层，原网格保留在下面。
let lastView = { filter: initialFilter, top: 0 };
const contributors = new Map<string, string>();

function Catalog({ preset, close }: { preset?: StylePreset; close: () => void }) {
  const token = session.value;
  const source = preset?.catalogRef?.split(':')[1];
  const [qq, setQQ] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState(lastView.filter);
  const [draft, setDraft] = useState<typeof defaults>();
  const [more, setMore] = useState(false);
  const grid = useRef<HTMLFieldSetElement>(null);
  const [history, setHistory] = useState(false);
  const [historyModel, setHistoryModel] = useState('');
  const [confirmCopy, setConfirmCopy] = useState(false);
  const [selected, setSelected] = useState(new Map<number, Recipe>());
  const [batchVibe, setBatchVibe] = useState(true);
  const [batch, setBatch] = useState<AbortController>();
  const [progress, setProgress] = useState<{ done: number; total: number }>();
  const [stopping, setStopping] = useState(false);
  const [listError, setListError] = useState('');
  const [items, setItems] = useState<Recipe[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<Recipe>();
  const [withVibe, setWithVibe] = useState(false);
  const [revision, refresh] = useState(0);
  const [published, setPublished] = useState(0);

  useEffect(() => {
    if (!token || preset) return;
    const controller = new AbortController();
    const signal = controller.signal;
    setLoading(true);
    setListError('');
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ ...filter, page: String(filter.page), pageSize: '12' });
        const data = await (await request('/api/codex/list?' + params, undefined, signal)).json();
        if (signal.aborted) return;
        // 法典目录只列分区前 24 位，补上这次登录浏览过的其他发布者。
        for (const { qq, name } of data.contributors) contributors.set(qq, name);
        for (const { contributorQq: id, contributorName } of data.items) {
          if (id && !contributors.has(id)) contributors.set(id, contributorName);
        }
        setItems(data.items); setTotal(data.total);
      } catch (e) {
        if (!signal.aborted) { setItems([]); setTotal(0); setListError((e as Error).message); }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }, filter.q ? 280 : 0);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [filter, token, revision]);

  useLayoutEffect(() => {
    if (!grid.current) return;
    const body = grid.current.parentElement!;
    body.scrollTop = lastView.top;
    const remember = () => { lastView.top = body.scrollTop; };
    body.addEventListener('scroll', remember);
    return () => body.removeEventListener('scroll', remember);
  }, [items, loading]);

  async function run(action: () => Promise<void>) {
    setBusy(true); setError(''); setNotice('');
    try { await action(); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  function show(id: number, page = 1) {
    void run(async () => {
      const { entry } = await (await request('/api/codex/entry/' + id + '?samplePage=' + page)).json();
      setDetail(entry);
      if (detail?.id !== id) setWithVibe(Boolean(entry.vibeBundleUrl));
    });
  }
  function login() {
    void run(async () => {
      const data = await (await request('/api/auth/login', { qq: qq.trim(), password })).json();
      contributors.clear();
      lastView = { filter: initialFilter, top: 0 };
      setPassword(''); session.value = data.token;
    });
  }
  function publish() {
    void run(async () => {
      const data = await (await request('/api/codex/entry/' + source + '/remix', remixBody(preset!))).json();
      setPublished(data.id);
      setNotice((data.existing ? '已有相同改版' : '已发布改版') + ' #' + data.id + '，原配方已保留');
    });
  }
  const library = settings();
  const imports = importedStyles(Object.values(library.stylePresets));
  const imported = detail && imports.get(detail.id);
  const historyModels = history ? styleModelChoices([...imports.values()]) : [];
  const pending = [...selected.values()].filter(item => !imports.has(item.id));
  function toggle(item: Recipe, checked: boolean) {
    const next = new Map(selected);
    if (checked) next.set(item.id, item); else next.delete(item.id);
    setSelected(next);
    setNotice(''); setError('');
  }
  function save(selection?: Recipe[], includeVibe = true) {
    void run(async () => {
      const entries = selection ?? (await preselectedIds()).filter(id => !imports.has(id));
      if (!entries.length) {
        setNotice('没有待导入的预选。已在本库的画风可从导入历史同步到星渊。');
        return;
      }
      const controller = new AbortController();
      setBatch(controller);
      const total = entries.length;
      setProgress({ done: 0, total });
      try {
        const result = await collectSelection(entries, includeVibe, controller.signal, done => setProgress({ done, total }));
        const next = new Map(selected);
        for (const id of result.saved) next.delete(id);
        setSelected(next);
        if (result.failed) setError(result.text); else setNotice(result.text);
      } finally { setBatch(undefined); setProgress(undefined); setStopping(false); }
    });
  }
  const covers = detail && (detail.samples.length ? detail.samples.map(s => s.coverUrl) : [detail.coverUrl].filter(Boolean));
  const change = (value: Partial<typeof filter>) => {
    lastView = { filter: { ...filter, page: 1, ...value }, top: 0 };
    setFilter(lastView.filter); setNotice(''); setError('');
  };
  const back = () => { setDetail(undefined); setNotice(''); setError(''); };
  const summary = [
    filter.contributor && '发布者 · ' + contributors.get(filter.contributor),
    filter.model,
    filter.shelf !== defaults.shelf && shelves.find(([v]) => v === filter.shelf)?.[1],
    filter.section !== defaults.section && sections.find(([v]) => v === filter.section)?.[1],
    filter.vibe && vibes.find(([v]) => v === filter.vibe)?.[1],
  ].filter(Boolean).join(' · ');
  const logout = () => { session.value = ''; contributors.clear(); lastView = { filter: initialFilter, top: 0 }; };
  const syncing = progress && progress.done === progress.total;
  const feedback = progress
    ? <TaskProgress label={syncing ? '正在同步导入记录' : stopping ? '本套完成后停止' : '导入画风'} {...progress} />
    : <ActionFeedback tone={error ? 'error' : busy ? 'loading' : 'success'} text={error || (busy ? '正在处理…' : notice)} />;
  return <>
  <IllustMobileSheet className="sc-catalog" full={!!token && !preset} busy={busy}
    title={preset ? '发布画风改版' : '星渊法典'} onClose={close}
    actions={token && (preset ? <button type="button" class="sp-im-btn" disabled={busy} onClick={logout}>退出登录</button>
      : <button type="button" class="sp-im-btn icon" disabled={busy} aria-label="更多操作" aria-haspopup="dialog" onClick={() => setMore(true)}>
        <i class="fa-solid fa-ellipsis" aria-hidden="true" /></button>)}
    footer={<>
      {!detail && !history && feedback}
      {!token ? <button type="button" class="sp-im-btn primary" disabled={busy || !qq.trim() || !password} onClick={login}>登录法典</button>
        : preset ? <><button type="button" class="sp-im-btn" disabled={busy} onClick={close}>返回编辑</button>
          <button type="button" class="sp-im-btn primary" disabled={busy || !!published} onClick={publish}>{published ? '已发布' : '确认发布'}</button></>
        : batch && !detail ? <button type="button" data-stn-intent="stop" class="sp-im-btn" disabled={stopping || syncing}
          onClick={() => { batch.abort(); setStopping(true); }}>停止</button>
        : <>
          {(total > 12 || filter.page > 1) && <>
            <button type="button" class="sp-im-btn" disabled={busy || loading || filter.page === 1} onClick={() => change({page: filter.page - 1})}>上一页</button>
            <span>{filter.page} / {Math.max(filter.page, Math.ceil(total / 12))}</span>
            <button type="button" class="sp-im-btn" disabled={busy || loading || filter.page * 12 >= total} onClick={() => change({page: filter.page + 1})}>下一页</button>
          </>}
          <button type="button" data-stn-intent="import" class="sp-im-btn primary" disabled={busy}
            onClick={() => pending.length ? save(pending, batchVibe) : save()}>{pending.length ? `导入 ${pending.length} 套` : '导入预选'}</button>
          {pending.length > 0 && <div class="sp-im-row sc-options">
            {pending.some(item => item.vibeBundleUrl) && <label class="sp-im-row">同时绑定 Vibe
              <Toggle title="同时绑定 Vibe" checked={batchVibe} disabled={busy} onChange={setBatchVibe} /></label>}
            <button type="button" class="sp-im-btn" disabled={busy} onClick={() => setSelected(new Map())}>清空选择</button>
          </div>}
        </>}
    </>}>
    {!token ? <form data-stn-part="card" class="sp-im-card" onSubmit={e => { e.preventDefault(); if (!busy && password && qq.trim()) login(); }}>
      <TextField label="白名单 QQ 号" value={qq} onInput={setQQ} />
      <label class="stn-field"><span class="stn-field-label">通行口令</span>
        <input class="text_pole stn-input" type="password" autoComplete="current-password" value={password}
          onInput={e => setPassword(e.currentTarget.value)} /></label>
      <button type="submit" hidden>登录</button>
      <small>使用星渊法典账号，仅在当前页面保持登录。口令直接交给法典验证。</small>
    </form> : preset ? <section data-stn-part="card" class="sp-im-card">
      <b>{preset.name} · 改自 #{source}</b>
      <span>将当前编辑内容作为新配方发布给法典白名单成员。沿用原作封面，不上传本地图、Vibe 文件或连接信息。</span>
      <b>画师串</b><div>{preset.prefixTags}</div>
      <b>质量词</b><div>{preset.suffixTags || '无'}</div>
      <b>负面词</b><div>{preset.negativeTags || '无'}</div>
      <small>步数 {preset.boundRecipe?.steps ?? '—'} · CFG {preset.boundRecipe?.cfgScale ?? '—'} · 采样器 {preset.boundRecipe?.sampler || '—'}</small>
    </section> : <>
      <div class="sp-im-row sc-search">
        <SearchBox value={filter.q} onSearch={q => change({ q })} placeholder="搜索画风、画师或帖子" disabled={busy} />
        <button type="button" class="sp-im-btn" aria-haspopup="dialog" disabled={busy}
          onClick={() => setDraft({shelf:filter.shelf, section:filter.section, vibe:filter.vibe, model:filter.model, contributor:filter.contributor})}>
          <i class="fa-solid fa-sliders" aria-hidden="true" /> 筛选
        </button>
      </div>
      {summary && <small class="sp-im-sub">{summary}</small>}
      {loading ? <ActionFeedback tone="loading" text="正在加载配方…" /> : listError ?
        <ActionFeedback tone="error" text={listError} onRetry={() => refresh(n => n + 1)} />
        : !items.length ? <Empty>这里暂时没有匹配的配方</Empty> :
        <fieldset class="sc-grid" ref={grid} disabled={busy} aria-label="选择要导入的画风">{items.map(item => {
          const saved = imports.has(item.id);
          const checked = !saved && selected.has(item.id);
          return <article key={item.id} class={checked ? 'is-selected' : ''}>
            <button type="button" class="sp-im-card" data-stn-part="card" onClick={() => show(item.id)}>
              <Cover path={item.coverUrl} title={item.title} /><b>{item.title}</b>
              <small>{item.modelShort || '未标注'}{item.vibeBundleUrl && ' · Vibe'}{item.remixOf && ' · 改自 #' + item.remixOf}</small>
            </button>
            {saved || item.imported ? <span class="sp-im-card sc-badge" data-stn-part="card"><Tag tone={saved ? 'ok' : 'accent'}>{saved ? '已导入' : '曾导入'}</Tag></span>
              : <label class="sp-im-card sc-pick" data-stn-part="card"><CheckMark checked={checked} onChange={v => toggle(item, v)} />
                <span class="sc-sr">选择 {item.title}</span></label>}
          </article>;
        })}</fieldset>}
    </>}
  </IllustMobileSheet>
  {more && <IllustMobileSheet className="sc-catalog" title="更多操作" onClose={() => setMore(false)}>
    <section class="sp-im-card" data-stn-part="card">
      <NavRow title="导入历史" onClick={() => { setMore(false); back(); setHistory(true); }} />
      <NavRow title="退出登录" onClick={logout} />
    </section>
  </IllustMobileSheet>}
  {draft && <IllustMobileSheet className="sc-catalog" title="筛选配方" onClose={() => setDraft(undefined)}
    footer={<>
      <button type="button" class="sp-im-btn" data-stn-intent="reset" onClick={() => setDraft(defaults)}>重置</button>
      <button type="button" class="sp-im-btn primary" onClick={() => {
        if (draft.shelf !== filter.shelf || draft.section !== filter.section || draft.model !== filter.model ||
          draft.vibe !== filter.vibe || draft.contributor !== filter.contributor) change(draft);
        setDraft(undefined);
      }}>应用筛选</button>
    </>}>
    <SegmentChoices label="模型版本" options={models} value={draft.model} onSelect={model => setDraft({...draft, model})} />
    <SegmentChoices label="口碑分区" options={shelves} value={draft.shelf} onSelect={shelf => setDraft({...draft, shelf})} />
    <select class="text_pole" aria-label="发布者" data-stn-searchable="" value={draft.contributor}
      onChange={e => setDraft({...draft, contributor:e.currentTarget.value})}>
      <option value="">全部发布者</option>
      {[...contributors].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select>
    <div class="sp-im-row">
      <select class="text_pole" aria-label="配方分类" value={draft.section} onChange={e => setDraft({...draft, section:e.currentTarget.value})}>
        {sections.map(([v,label]) => <option key={v} value={v}>{label}</option>)}
      </select>
      <select class="text_pole" aria-label="氛围筛选" value={draft.vibe} onChange={e => setDraft({...draft, vibe:e.currentTarget.value})}>
        {vibes.map(([v,label]) => <option key={v} value={v}>{label}</option>)}
      </select>
    </div>
  </IllustMobileSheet>}
  {history && <IllustMobileSheet className="sc-catalog" title="导入历史" full busy={busy}
    onClose={() => { back(); setHistory(false); }}
    footer={<>
      {!detail && feedback}
      <button type="button" class="sp-im-btn" disabled={busy} onClick={() => { back(); setHistory(false); }}>返回列表</button>
      <button type="button" class="sp-im-btn" disabled={busy || !imports.size} onClick={() => void run(async () => {
        await syncImports([...imports.keys()]);
        setNotice('已同步到当前星渊账号');
      })}>同步到星渊</button>
    </>}>
    {imports.size ? <>
      <span class="sp-im-sub">按本库最近导入排序，每套只列一次。同步只发送配方编号。</span>
      {historyModels.length > 0 && <SegmentChoices label="历史模型版本" options={historyModels} value={historyModel} onSelect={setHistoryModel} />}
      <section class="sp-im-card" data-stn-part="card">
        {[...imports].filter(([,style]) => !historyModel || (styleModelVersion(style) || '-') === historyModel)
          .sort(([,a],[,b]) => (b.addedAt ?? 0) - (a.addedAt ?? 0)).map(([id, style]) =>
          <NavRow key={id} title={style.name} sub={`${styleModelVersion(style) || '未标注'} · #${id} · ${style.addedAt ? new Date(style.addedAt).toLocaleString() : '早期导入'}`}
            trailing={<Tag tone="ok">{library.styleShortcuts?.recent.includes(style.id) ? '最近用过' : '已导入'}</Tag>}
            onClick={() => { if (!busy) show(id); }} />)}
      </section>
    </> : <Empty>画风库里还没有来自星渊的画风</Empty>}
  </IllustMobileSheet>}
  {detail && <IllustMobileSheet className="sc-catalog" title={detail.title} full busy={busy} onClose={back}
    footer={<>
      {feedback}
      <button type="button" class="sp-im-btn" disabled={busy} onClick={back}>{history ? '返回历史' : '返回列表'}</button>
      {imported ? <button type="button" data-stn-intent="save" class="sp-im-btn" disabled={busy || !!notice} onClick={() => setConfirmCopy(true)}>另存副本</button>
        : <button data-stn-intent="import" type="button" class="sp-im-btn primary" disabled={busy}
          onClick={() => save([detail], withVibe)}>导入画风库</button>}
    </>}>
      {imported ? <span><Tag tone="ok">已导入</Tag> 本库画风「{imported.name}」</span>
        : detail.imported && <span>此星渊账号曾导入，本库里还没有。</span>}
      {covers!.length > 0 && <div class="sc-samples" key={detail.samplePage}>{covers!.map(url => <Cover key={url} path={url} title={detail.title} />)}</div>}
      {detail.samplePages > 1 && <div class="sp-im-between">
        <button class="sp-im-btn" type="button" disabled={busy || detail.samplePage === 1} onClick={() => show(detail.id, detail.samplePage - 1)}>上一组</button>
        <span>例图 {detail.samplePage} / {detail.samplePages}</span>
        <button class="sp-im-btn" type="button" disabled={busy || detail.samplePage === detail.samplePages} onClick={() => show(detail.id, detail.samplePage + 1)}>下一组</button>
      </div>}
      <section data-stn-part="card" class="sp-im-card">
        <small>{detail.modelShort || '未标注'} · {detail.contributorName} {detail.sourceChannel && ' · ' + detail.sourceChannel}</small>
        {detail.remixOf && <button class="sp-im-btn" type="button" disabled={busy} onClick={() => show(detail.remixOf!)}>改自 #{detail.remixOf} · {detail.remixTitle}</button>}
        <b>画师串与提示词</b><div>{detail.artistString || detail.positivePrompt}</div>
        {detail.qualityPrompt && <><b>质量词</b><div>{detail.qualityPrompt}</div></>}
        {detail.negativePrompt && <><b>负面词</b><div>{detail.negativePrompt}</div></>}
        {detail.vibeBundleUrl && <SwitchRow class="sp-im-btn" checked={withVibe} onToggle={() => setWithVibe(!withVibe)}>同时收藏并绑定 Vibe</SwitchRow>}
        <small>同名时另存副本。入库后不自动启用画风和 Vibe。</small>
      </section>
      {confirmCopy && <IllustSheetConfirm title="另存画风副本" message="本库已导入这套画风。仍要再保存一份吗？" label="另存副本"
        onClose={() => setConfirmCopy(false)} onConfirm={() => { setConfirmCopy(false); save([detail], withVibe); }} />}
  </IllustMobileSheet>}
  </>;
}
