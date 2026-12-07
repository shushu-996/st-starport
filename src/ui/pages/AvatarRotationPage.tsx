import { useRef, useState } from 'preact/hooks';
import { rotationInterval, shuffleRotationImages, type AvatarRotation } from '../../core/avatarRotation';
import { personaAvatarRotation, updatePersonaAvatarRotation, uploadRotationImage } from '../../st/avatarRotation';
import { personaIds, personaName } from '../../st/personas';
import { CheckRow, Empty } from '../common';
import { Section } from './parts';
import './avatarRotation.css';

export function AvatarRotationPage({ id }: { id: string }) {
  const [personaId, setPersonaId] = useState(id);
  return <AvatarRotationWorkspace key={personaId} id={personaId} onPersonaChange={setPersonaId} />;
}

function AvatarRotationWorkspace({ id, onPersonaChange }: { id: string; onPersonaChange: (id: string) => void }) {
  const [rotation, setRotation] = useState(() => personaAvatarRotation(id));
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const dragged = useRef('');
  const { images } = rotation;

  const update = (changes: Partial<AvatarRotation>) => {
    updatePersonaAvatarRotation(id, changes);
    setRotation(personaAvatarRotation(id));
  };

  async function upload(files: File[]) {
    if (!files.length || uploading) return;
    setUploading(true);
    let failed = 0;
    let lastError = '';
    for (const [index, file] of files.entries()) {
      setStatus(`正在上传 ${index + 1} / ${files.length}`);
      try {
        const image = await uploadRotationImage(file);
        update({ images: [...personaAvatarRotation(id).images, image] });
      } catch (error) {
        failed++;
        lastError = error instanceof Error ? error.message : '上传失败。';
      }
    }
    setUploading(false);
    setStatus(failed ? `已添加 ${files.length - failed} 张，${failed} 张上传失败。${lastError}` : `已添加 ${files.length} 张`);
  }

  function move(path: string, to: number) {
    const next = [...personaAvatarRotation(id).images];
    const from = next.findIndex((image) => image.path === path);
    if (from < 0 || from === to || to < 0 || to >= next.length) return;
    const [image] = next.splice(from, 1);
    next.splice(to, 0, image);
    update({ images: next });
  }

  return (
    <div class="stn-page stn-avatar-rotation">
      <Section title="头像轮换">
        <CheckRow label="启用头像轮换" checked={rotation.enabled} onChange={(enabled) => update({ enabled })} />
        <div class="stn-avatar-rotation-options">
          <label class="stn-field">
            <span class="stn-field-label">人设</span>
            <select class="text_pole" value={id} disabled={uploading} onChange={(event) => onPersonaChange(event.currentTarget.value)}>
              {personaIds().map((persona) => <option key={persona} value={persona}>{personaName(persona)}</option>)}
            </select>
          </label>
          <label class="stn-field">
            <span class="stn-field-label">每几条我的消息换一次</span>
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

      <Section title={`头像列表 · ${images.length} 张`} hint="发过的楼层会记住当时的头像。" actions={<>
        <button type="button" class="stn-btn stn-btn-small" disabled={images.length < 2} onClick={() => {
          update({ images: shuffleRotationImages(personaAvatarRotation(id).images), mode: 'ordered' });
          setStatus('已打乱列表，按新顺序循环');
        }}>打乱顺序</button>
        <button type="button" class="stn-btn stn-btn-primary stn-btn-small" disabled={uploading} onClick={() => fileInput.current?.click()}>添加图片</button>
        <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden onChange={(event) => {
          const input = event.currentTarget;
          const files = Array.from(input.files ?? []);
          input.value = '';
          void upload(files);
        }} />
      </>}>
        {status && <small role="status" class="stn-muted">{status}</small>}
        {!images.length && <Empty>添加想轮换的头像，可以一次选多张。</Empty>}
        {!!images.length && <ul class="stn-avatar-rotation-grid" aria-label="头像顺序">
          {images.map((image, index) => (
            <li key={image.path} draggable
              onDragStart={(event) => {
                dragged.current = image.path;
                event.dataTransfer?.setData('text/plain', image.path);
              }}
              onDragEnd={() => { dragged.current = ''; }}
              onDragOver={(event) => { if (dragged.current) event.preventDefault(); }}
              onDrop={(event) => {
                if (!dragged.current) return;
                event.preventDefault();
                move(dragged.current, personaAvatarRotation(id).images.findIndex((entry) => entry.path === image.path));
                dragged.current = '';
              }}>
              <img src={image.path} alt="" loading="lazy" draggable={false} />
              <span class="stn-avatar-rotation-name" title={image.name}>{image.name}</span>
              <div class="stn-avatar-rotation-actions">
                <button type="button" class="stn-btn stn-btn-small" aria-label={`上移 ${image.name}`} disabled={index === 0} onClick={() => move(image.path, index - 1)}>↑</button>
                <button type="button" class="stn-btn stn-btn-small" aria-label={`下移 ${image.name}`} disabled={index === images.length - 1} onClick={() => move(image.path, index + 1)}>↓</button>
                <button type="button" class="stn-btn stn-btn-small" aria-label={`从轮换移除 ${image.name}`} onClick={() => {
                  update({ images: personaAvatarRotation(id).images.filter((entry) => entry.path !== image.path) });
                }}>移除</button>
              </div>
            </li>
          ))}
        </ul>}
      </Section>
    </div>
  );
}
