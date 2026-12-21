import { useRef, useState } from 'preact/hooks';
import { moveRotationImages, rotationInterval, shuffleRotationImages, type AvatarRotation, type AvatarRotationTarget, type RotationPlacement } from '../../core/avatarRotation';
import { avatarRotation, avatarRotationTick, copyCurrentRotationImage, updateAvatarRotation, uploadRotationImage } from '../../st/avatarRotation';
import { confirmText } from '../../st/st';
import { ActionFeedback, CheckRow, Empty, TaskProgress } from '../common';
import { EmbeddedWardrobeView } from '../EmbeddedWorkbenches';
import { Section } from './parts';
import './avatarRotation.css';

export function AvatarRotationPage({ id }: { id: string }) {
  return <EmbeddedWardrobeView initialAvatarId={id} renderDetail={(persona) => (
    <AvatarRotationWorkspace key={persona.avatarId} target={{ kind: 'persona', id: persona.avatarId }}
      name={persona.name} title={persona.title} avatarUrl={persona.avatarUrl} />
  )} />;
}

export function AvatarRotationWorkspace({ target, name, title, avatarUrl }: {
  target: AvatarRotationTarget;
  name: string;
  title?: string;
  avatarUrl: string;
}) {
  void avatarRotationTick.value;
  const rotation = avatarRotation(target);
  const [managing, setManaging] = useState(false);
  const [selection, setSelection] = useState<Set<string>>(() => new Set());
  const [placement, setPlacement] = useState<'before' | 'after' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const confirmingRef = useRef(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number }>();
  const [status, setStatus] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const dragged = useRef('');
  const { images } = rotation;
  const selected = new Set(images.filter((image) => selection.has(image.path)).map((image) => image.path));
  const allSelected = images.length > 0 && selected.size === images.length;
  const hasOriginal = images.some((image) => image.original);

  const update = (changes: Partial<AvatarRotation>) => {
    updateAvatarRotation(target, changes);
  };

  async function upload(files: File[]) {
    if (!files.length || uploading) return;
    setUploading(true);
    let failed = 0;
    let lastError = '';
    for (const [index, file] of files.entries()) {
      setProgress({ done: index, total: files.length });
      try {
        const image = await uploadRotationImage(file);
        update({ images: [...avatarRotation(target).images, image] });
      } catch (error) {
        failed++;
        lastError = error instanceof Error ? error.message : '上传失败。';
      }
    }
    setProgress(undefined);
    setUploading(false);
    setStatus(failed ? `已添加 ${files.length - failed} 张，${failed} 张上传失败。${lastError}` : `已添加 ${files.length} 张`);
  }

  async function addCurrentAvatar() {
    if (!avatarUrl || uploading || hasOriginal) return;
    setUploading(true);
    setStatus('正在复制当前头像…');
    try {
      const image = await copyCurrentRotationImage(avatarUrl);
      update({ images: [...avatarRotation(target).images, image] });
      setStatus('已将当前头像加入轮换');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : '没能加入当前头像。');
    } finally {
      setUploading(false);
    }
  }

  function move(path: string, to: number) {
    const next = [...avatarRotation(target).images];
    const from = next.findIndex((image) => image.path === path);
    if (from < 0 || from === to || to < 0 || to >= next.length) return;
    const [image] = next.splice(from, 1);
    next.splice(to, 0, image);
    update({ images: next });
  }

  function leaveManagement() {
    setManaging(false);
    setSelection(new Set());
    setPlacement(null);
  }

  function applyPlacement(destination: RotationPlacement) {
    const current = avatarRotation(target).images;
    const next = moveRotationImages(current, selected, destination);
    if (current !== next) update({ images: next });
    setPlacement(null);
    setSelection(new Set());
    setStatus(current === next ? '所选图片已在这个位置。' : `已移动 ${selected.size} 张。`);
  }

  async function removeSelected() {
    if (!selected.size || confirmingRef.current) return;
    confirmingRef.current = true;
    setConfirming(true);
    try {
      const ok = await confirmText('移除轮换头像', `从当前轮换池移除选中的 ${selected.size} 张图片？不会删除原图或更改旧楼层头像。`, allSelected ? '清空轮换池' : '移除所选');
      if (!ok) return;
      const current = avatarRotation(target).images;
      const next = current.filter((item) => !selected.has(item.path));
      if (next.length !== current.length) update({ images: next });
      setStatus(`已移除 ${current.length - next.length} 张。`);
      if (!next.length) leaveManagement();
      else setSelection(new Set());
    } finally {
      confirmingRef.current = false;
      setConfirming(false);
    }
  }

  return (
    <div class="stn-page stn-avatar-rotation">
      <Section title="头像轮换">
        <div class="stn-avatar-rotation-target">
          {avatarUrl && <img src={avatarUrl} alt="" />}
          <span><strong>{name}</strong>{title && <small>{title}</small>}</span>
        </div>
        <CheckRow label="启用头像轮换" checked={rotation.enabled} onChange={(enabled) => update({ enabled })} />
        <div class="stn-avatar-rotation-options">
          <label class="stn-field">
            <span class="stn-field-label">{target.kind === 'character' ? '每几条角色回复换一次' : '每几条我的消息换一次'}</span>
            <input type="number" min={1} step={1} class="text_pole" value={rotation.interval}
              onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
              onBlur={(event) => {
                const interval = rotationInterval(event.currentTarget.valueAsNumber);
                event.currentTarget.value = String(interval);
                if (interval !== rotation.interval) update({ interval });
              }} />
          </label>
          <label class="stn-field">
            <span class="stn-field-label">轮换方式</span>
            <select class="text_pole" value={rotation.mode}
              onChange={(event) => update({ mode: event.currentTarget.value === 'random' ? 'random' : 'ordered' })}>
              <option value="ordered">按列表顺序循环</option>
              <option value="random">随机抽图，不连续重复</option>
            </select>
          </label>
        </div>
      </Section>

      <Section title={`头像列表 · ${images.length} 张`} hint="发过的楼层会记住当时的头像。" actions={managing ? (
        <button type="button" class="stn-btn stn-btn-small" disabled={confirming} onClick={leaveManagement}>完成管理</button>
      ) : <>
        <button type="button" class="stn-btn stn-btn-small" disabled={uploading || !images.length}
          onClick={() => { setStatus(''); setManaging(true); }}>管理</button>
        <button data-stn-intent="add" type="button" class="stn-btn stn-btn-small" disabled={uploading || !avatarUrl || hasOriginal}
          onClick={() => void addCurrentAvatar()}>{hasOriginal ? '已加入当前头像' : '加入当前头像'}</button>
        <button type="button" class="stn-btn stn-btn-small" disabled={images.length < 2} onClick={() => {
          update({ images: shuffleRotationImages(avatarRotation(target).images), mode: 'ordered' });
          setStatus('已打乱列表，按新顺序循环');
        }}>打乱顺序</button>
        <button data-stn-intent="add" type="button" class="stn-btn stn-btn-primary stn-btn-small" disabled={uploading} onClick={() => fileInput.current?.click()}>添加图片</button>
        <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden onChange={(event) => {
          const input = event.currentTarget;
          const files = Array.from(input.files ?? []);
          input.value = '';
          void upload(files);
        }} />
      </>}>
        {progress ? <TaskProgress label="上传头像" {...progress} /> : uploading
          ? <ActionFeedback tone="loading" text={status} />
          : status && <small role="status" class="stn-muted">{status}</small>}
        {!images.length && <Empty>添加想轮换的头像，可以一次选多张。</Empty>}
        {managing && !!images.length && <div class="stn-avatar-bulk-bar" role="group" aria-label="批量管理">
          <div class="stn-avatar-bulk-summary">
            <b>{placement ? `请点一张未选中的图，移到它${placement === 'before' ? '前面' : '后面'}` : `已选 ${selected.size} / ${images.length} 张`}</b>
            {placement ? <button type="button" class="stn-btn stn-btn-small" onClick={() => setPlacement(null)}>取消定位</button> :
              <button type="button" class="stn-btn stn-btn-small" disabled={confirming}
                onClick={() => setSelection(allSelected ? new Set() : new Set(images.map((image) => image.path)))}>{allSelected ? '取消全选' : '全选'}</button>}
          </div>
          {!placement && <div class="stn-avatar-bulk-actions">
            <button data-stn-intent="remove" type="button" class="stn-btn stn-btn-small stn-danger" disabled={!selected.size || confirming}
              onClick={() => void removeSelected()}>{allSelected ? '清空轮换池' : '移除所选'}</button>
            <button data-stn-intent="move" type="button" class="stn-btn stn-btn-small" disabled={!selected.size || allSelected || confirming} onClick={() => applyPlacement('first')}>移到最前</button>
            <button data-stn-intent="move" type="button" class="stn-btn stn-btn-small" disabled={!selected.size || allSelected || confirming} onClick={() => applyPlacement('last')}>移到最后</button>
            <button data-stn-intent="move" type="button" class="stn-btn stn-btn-small" disabled={!selected.size || allSelected || confirming} onClick={() => setPlacement('before')}>移到某图前</button>
            <button data-stn-intent="move" type="button" class="stn-btn stn-btn-small" disabled={!selected.size || allSelected || confirming} onClick={() => setPlacement('after')}>移到某图后</button>
          </div>}
        </div>}
        {!!images.length && <ul class="stn-avatar-rotation-grid" aria-label="头像顺序">
          {images.map((image, index) => (
            <li key={image.path} draggable={!managing} class={managing ? 'stn-avatar-managing' : undefined}
              onDragStart={(event) => {
                dragged.current = image.path;
                event.dataTransfer?.setData('text/plain', image.path);
              }}
              onDragEnd={() => { dragged.current = ''; }}
              onDragOver={(event) => { if (dragged.current) event.preventDefault(); }}
              onDrop={(event) => {
                if (!dragged.current) return;
                event.preventDefault();
                move(dragged.current, avatarRotation(target).images.findIndex((entry) => entry.path === image.path));
                dragged.current = '';
              }}>
              {managing ? (
                <button type="button" class={`stn-avatar-bulk-thumb${selected.has(image.path) ? ' is-selected' : ''}`}
                  aria-pressed={placement ? undefined : selected.has(image.path)}
                  aria-label={placement ? `移动到第 ${index + 1} 张${placement === 'before' ? '前' : '后'}：${image.name}` : `第 ${index + 1} 张：${image.name}`}
                  disabled={confirming || (placement !== null && selected.has(image.path))}
                  onClick={() => {
                    if (placement) applyPlacement({ anchor: image.path, side: placement });
                    else setSelection((previous) => {
                      const next = new Set(previous);
                      if (next.has(image.path)) next.delete(image.path);
                      else next.add(image.path);
                      return next;
                    });
                  }}>
                  <img src={image.path} alt="" loading="lazy" draggable={false} />
                  <span class="stn-avatar-bulk-number">{index + 1}</span>
                  {!placement && <span class="stn-avatar-bulk-check" aria-hidden="true">{selected.has(image.path) ? '✓' : ''}</span>}
                </button>
              ) : <img src={image.path} alt="" loading="lazy" draggable={false} />}
              <span class="stn-avatar-rotation-name" title={image.name}>{image.name}</span>
              {!managing && <div class="stn-avatar-rotation-actions">
                <button type="button" class="stn-btn stn-btn-small" aria-label={`上移 ${image.name}`} disabled={index === 0} onClick={() => move(image.path, index - 1)}>↑</button>
                <button type="button" class="stn-btn stn-btn-small" aria-label={`下移 ${image.name}`} disabled={index === images.length - 1} onClick={() => move(image.path, index + 1)}>↓</button>
                <button data-stn-intent="remove" type="button" class="stn-btn stn-btn-small" aria-label={`从轮换移除 ${image.name}`} onClick={() => {
                  update({ images: avatarRotation(target).images.filter((entry) => entry.path !== image.path) });
                }}>移除</button>
              </div>}
            </li>
          ))}
        </ul>}
      </Section>
    </div>
  );
}
