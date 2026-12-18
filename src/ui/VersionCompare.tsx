import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { IllustrationVersion } from '../core/illust';
import './versionCompare.css';

type Props = {
  versions: IllustrationVersion[];
  active: number;
  onLoad?: (version: IllustrationVersion) => void;
};

export function VersionCompare({ versions, active, onLoad }: Props) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" class="stm-ver-num" aria-haspopup="dialog" title="对比重绘版本"
      onClick={() => setOpen(true)}>{active + 1} / {versions.length} · 对比</button>
    {open && createPortal(<CompareDialog versions={versions} active={active} onLoad={onLoad}
      onClose={() => setOpen(false)} />, document.body)}
  </>;
}

function CompareDialog({ versions, active, onLoad, onClose }: Props & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [left, setLeft] = useState(active === 0 ? 1 : active - 1);
  const [right, setRight] = useState(active);
  useLayoutEffect(() => { dialog.current!.showModal(); }, []);
  const a = versions[left];
  const b = versions[right];
  const prompts = [
    ['正向提示词', a.assembled?.fullPrompt ?? '', b.assembled?.fullPrompt ?? ''],
    ['负向提示词', a.assembled?.negativePrompt ?? '', b.assembled?.negativePrompt ?? ''],
  ];
  return <dialog data-stn-part="dialog" ref={dialog} class="stm-compare stn-scope" aria-label="版本对比"
    onClose={onClose} onKeyDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
    <header><strong>版本对比</strong>
      <button type="button" onClick={() => dialog.current!.close()}>关闭</button>
    </header>
    <div class="stm-compare-pair" style={{ '--vc-ratio': Math.min(a.width / a.height, b.width / b.height) }}>
      {[left, right].map((index, side) => {
        const v = versions[index];
        return <div key={side}>
          <select data-stn-part="field" aria-label={side ? '对照版本' : '基准版本'} value={index}
            onChange={e => {
              const next = Number(e.currentTarget.value);
              if (next === (side ? left : right)) (side ? setLeft : setRight)(index);
              (side ? setRight : setLeft)(next);
            }}>
            {versions.map((_, i) => <option key={i} value={i}>第 {i + 1} 版{i === active && ' · 当前'}</option>)}
          </select>
          <img src={v.imageUrl} alt={v.plan.captionZh} referrerPolicy="no-referrer" />
          <div>{v.backend} · {v.model}</div>
          <div>{v.width} × {v.height}</div>
          <div>种子 {v.seed}</div>
          {onLoad && <button type="button" onClick={() => {
            dialog.current!.close();
            onLoad(v);
          }}>载入第 {index + 1} 版提示词</button>}
        </div>;
      })}
    </div>
    {onLoad && <p>载入会替换微调草稿，保留当前图片。确认重绘后才会生成新版。</p>}
    {prompts.map(([title, before, after]) => {
      const { added, removed } = compareTags(before, after);
      return <section key={title}>
        <strong>{title} · 第 {left + 1} 版 → 第 {right + 1} 版</strong>
        {added.length > 0 && <div class="stm-compare-add">＋ 新增　{added.join(', ')}</div>}
        {removed.length > 0 && <div class="stm-compare-remove">− 移除　{removed.join(', ')}</div>}
        {!added.length && !removed.length && <p>{before === after ? '没有变化' : '仅顺序或分隔格式变化'}</p>}
        {(before || after) && <details><summary>查看原文</summary>
          <p>第 {left + 1} 版　{before || '无'}</p>
          <p>第 {right + 1} 版　{after || '无'}</p>
        </details>}
      </section>;
    })}
  </dialog>;
}

export function compareTags(before: string, after: string) {
  const remaining = new Map<string, number>();
  for (const tag of before.split(/[,，\n]/).map(t => t.trim()).filter(Boolean)) {
    remaining.set(tag, (remaining.get(tag) ?? 0) + 1);
  }
  const added: string[] = [];
  for (const tag of after.split(/[,，\n]/).map(t => t.trim()).filter(Boolean)) {
    const count = remaining.get(tag);
    if (count) remaining.set(tag, count - 1);
    else added.push(tag);
  }
  const removed = Array.from(remaining, ([tag, count]) => Array<string>(count).fill(tag)).flat();
  return { added, removed };
}
