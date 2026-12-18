import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { formatNaiSpendShort, type MessageIllustration } from '../core/illust';
import type { ParsedAiImageMeta } from '../core/naiMeta';
import { inspectImageBlob } from '../tools/illust/naiInspect';
import { copyTextToClipboard } from '../tools/notebook';
import { embeddedVibes, readGalleryOriginal, viewedVersion, type Shot, type VibeRow } from './galleryRecord';
import './illustMobileSheet.css';
import './generationRecord.css';

type Props = { url: string; item?: MessageIllustration };
const missing = '未记录';
const decimal = (v?: number) => typeof v === 'number' && Number.isFinite(v) ? v.toFixed(2) : missing;

function Prompt({ title, value }: { title: string; value?: string }) {
  const [copied, setCopied] = useState(false);
  return <>
    <div class="sp-im-between"><strong>{title}</strong>
      {value && <button data-stn-intent="copy" type="button" class="sp-im-link" onClick={async () => setCopied(await copyTextToClipboard(value))}>
        {copied ? '已复制' : '复制'}
      </button>}
    </div>
    <p>{value || missing}</p>
  </>;
}

function Details({ url, shot, prompt }: { url: string; shot?: Shot; prompt: boolean }) {
  const record = shot?.naiHistory;
  const [meta, setMeta] = useState<ParsedAiImageMeta | null>();
  useEffect(() => {
    if (record) return;
    const controller = new AbortController();
    void readGalleryOriginal(url, controller.signal, inspectImageBlob).catch(() => null).then(result => {
      if (!controller.signal.aborted) setMeta(result);
    });
    return () => controller.abort();
  }, [url, record]);

  const loading = !record && meta === undefined;
  const positive = shot?.assembled?.fullPrompt || shot?.assembled?.basePrompt || meta?.fullPrompt || meta?.basePrompt;
  const negative = shot?.assembled?.negativePrompt || meta?.negativePrompt;
  if (prompt) return <>
    {loading && !positive && <p>正在读取原图参数…</p>}
    <Prompt title="正向提示词" value={positive} />
    <Prompt title="负向提示词" value={negative} />
  </>;

  const rows: VibeRow[] = record?.vibes ?? embeddedVibes(meta ?? null);
  const preciseRows = record?.preciseRefs ?? [];
  const showVibes = record || shot?.backend === 'novelai' || meta?.generator === 'novelai' || (!shot && !meta);
  const width = record?.width ?? shot?.width ?? meta?.width;
  const height = record?.height ?? shot?.height ?? meta?.height;
  const params = record ?? meta;
  const spend = shot?.naiSpend;
  const fields: [string, string | number | boolean | undefined | null][] = [
    ['来源', record ? (record.source === 'direct' ? 'NovelAI 直连' : 'NovelAI 代理') : shot?.backend || meta?.software],
    ['画风预设', record?.styleName],
    ['模型', record?.model || shot?.model || meta?.source],
    ['尺寸', width && height ? width + ' × ' + height : undefined],
    ['种子', record?.seed ?? shot?.seed ?? meta?.seed],
    ['采样器', params?.sampler], ['步数', params?.steps], ['提示词引导', params?.cfgScale],
    ['噪声调度', params?.noiseSchedule], ['CFG Rescale', params?.cfgRescale],
    ['SMEA', params?.smea], ['DYN', params?.dyn], ['多样性增强', record?.varietyBoost],
    ['跳过 CFG 阈值', record?.skipCfgAboveSigma === null ? '关' : record?.skipCfgAboveSigma],
    ['参考强度归一化', record?.normalizeStrength],
  ];
  return <>
    {loading && <p role="status">正在读取原图参数…</p>}
    {preciseRows.length > 0 && !loading && <>
      <div class="sp-im-between"><strong>精准参考垫图</strong>
        <small>{'按出场角色 · ' + preciseRows.length + ' 张'}</small>
      </div>
      <table aria-label="精准参考垫图">
        <thead><tr><th>角色参考</th><th>锁定维度</th><th>强度</th></tr></thead>
        <tbody>{preciseRows.map((pr, i) => <tr key={i}>
          <td><span>{String(i + 1).padStart(2, '0')}</span>{pr.name || '角色参考'}</td>
          <td>{pr.caption}</td>
          <td><b>{decimal(pr.strength)}</b>{pr.fidelity != null && pr.fidelity < 1 && <small> 忠实 {decimal(pr.fidelity)}</small>}</td>
        </tr>)}</tbody>
      </table>
    </>}
    {showVibes && !loading && <>
      <div class="sp-im-between"><strong>Vibe 参考</strong>
        <small>{rows.length ? '按生成顺序 · ' + rows.length + ' 张' : record ? '未使用' : missing}</small>
      </div>
      {rows.length > 0 ? <table aria-label="Vibe 参考">
        <thead><tr><th>参考图</th><th>参考强度</th><th>信息提取</th></tr></thead>
        <tbody>{rows.map((v,i) => <tr key={i}>
          <td><span>{String(i+1).padStart(2,'0')}</span>{v.name || '名称未记录'}</td>
          <td><b>{decimal(v.strength)}</b>
            {v.requestedStrength != null && decimal(v.requestedStrength) !== decimal(v.strength) && <small>原值 {decimal(v.requestedStrength)}</small>}</td><td>{decimal(v.informationExtracted)}</td>
        </tr>)}</tbody>
      </table> : !record && <p class="sp-gr-note">{shot ? '这张旧图没有记录 Vibe。' : '这张图没有可读取的 Vibe 记录。'}</p>}
    </>}
    <div class="sp-im-between"><strong>生成参数</strong>
      <small>{record ? '来自生成记录' : meta ? (shot ? '历史记录与原图' : '来自原图') : '仅显示已知信息'}</small>
    </div>
    <dl>{fields.map(([name,v],i) => (i < 9 || v != null) && <div key={name}><dt>{name}</dt>
      <dd>{v === true ? '开' : v === false ? '关' : v === '' || v == null ? missing : v}</dd></div>)}</dl>
    {spend && <p>⚡ {formatNaiSpendShort(spend)}（剩 {spend.remainingAnlas.toLocaleString('zh-CN')} Anlas{spend.remainingBatteryPercent !== null && ' / 电量 ' + spend.remainingBatteryPercent + '%'}）</p>}
  </>;
}

function RecordSheet({ url, item, close }: Props & { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const start = useRef(0);
  const [prompt, setPrompt] = useState(false);
  const [version, setVersion] = useState(() => viewedVersion(item));
  const versions = item?.versions;
  const shot = versions?.[version] ?? item;
  const activeUrl = shot?.imageUrl || url;
  const date = shot?.createdAt && new Date(shot.createdAt);
  const move = (delta: number) => {
    if (versions?.length && version >= 0) setVersion(i => (i + delta + versions.length) % versions.length);
  };
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useLayoutEffect(() => { if (scroll.current) scroll.current.scrollTop = 0; }, [version, prompt]);
  return createPortal(
    <dialog data-stn-part="dialog" data-stn-frame="viewport" ref={ref} class="stn-scope sp-im-sheet sp-gr" aria-label="生成记录"
      onCancel={e => { e.preventDefault(); e.stopPropagation(); close(); }}
      onClick={e => {
        e.stopPropagation();
        if (e.target !== ref.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) close();
      }}
      onKeyDown={e => {
        e.stopPropagation();
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <div class="sp-gr-head" onTouchStart={e => { start.current = e.touches[0].clientY; }}
        onTouchEnd={e => { if (e.changedTouches[0].clientY - start.current > 55) close(); }}>
        <div class="sp-im-between">
          <div><strong>生成记录</strong><small>{date && Number.isFinite(+date) && date.toLocaleString('zh-CN', { month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit' }) + ' · '}只读</small></div>
          {versions && version >= 0 && <div class="sp-gr-versions">
            <button type="button" class="sp-im-link" aria-label="查看上一版记录" onClick={() => move(-1)}>‹</button>
            版本 {version+1} / {versions.length}
            <button type="button" class="sp-im-link" aria-label="查看下一版记录" onClick={() => move(1)}>›</button>
          </div>}
          <button type="button" class="sp-im-link" aria-label="收起生成记录" onClick={close}>✕</button>
        </div>
      </div>
      <div data-stn-part="segments" class="sp-im-seg"><button type="button" aria-pressed={!prompt} onClick={() => setPrompt(false)}>生成参数</button>
        <button type="button" aria-pressed={prompt} onClick={() => setPrompt(true)}>提示词</button></div>
      <div ref={scroll} class="sp-gr-body"><Details key={version + ':' + activeUrl} url={activeUrl} shot={shot} prompt={prompt} /></div>
    </dialog>, document.body,
  );
}

export function GenerationRecord({ url, item, mobile }: Props & { mobile?: boolean }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" class={mobile ? 'sp-im-link sp-gr-entry' : 'stn-btn stn-btn-small'} aria-haspopup="dialog" aria-expanded={open}
      onClick={() => setOpen(true)}><i class="fa-solid fa-clock-rotate-left" /> 生成记录{mobile && ' ⌃'}</button>
    {open && <RecordSheet key={url} url={url} item={item} close={() => setOpen(false)} />}
  </>;
}
