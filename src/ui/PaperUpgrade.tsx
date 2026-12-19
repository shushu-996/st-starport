import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { ctx, toast } from '../st/st';
import {
  alreadyShown, currentMigration, migratePaper, recordShown, requestedMigration, sameTarget,
  type MigrationTarget, type UpgradeResult,
} from '../look/paperUpgrade';
import { blockedPaper } from '../look/paperActivation';
import './paperUpgrade.css';

interface DialogProps {
  name: string;
  beforeActivation?:boolean;
  onClose: () => void;
  onVisible?: () => void;
  onUpdate: (confirmed?: string) => Promise<UpgradeResult>;
}

export function PaperUpgradeDialog({name,beforeActivation,onClose,onVisible,onUpdate}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState<string>();
  const [error, setError] = useState('');
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    onVisible?.();
    return () => dialog.close();
  }, []);
  async function update() {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await onUpdate(confirmed);
      if ('modified' in result) setConfirmed(result.modified);
      else onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : '更新失败，请稍后重试。');
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return createPortal(
    <dialog class="stn-scope stn-paper-upgrade" data-stn-part="dialog" ref={ref}
      aria-labelledby="stn-migration-title" aria-describedby="stn-migration-copy"
      onKeyDown={e => { if (e.key === 'Escape') e.stopPropagation(); }}
      onCancel={e => { e.preventDefault(); if (!running.current) onClose(); }}>
      <small>{name}</small>
      <h2 id="stn-migration-title">{confirmed ? '替换本地改动吗？' : '更新「'+name.split(' · ')[0]+'」？'}</h2>
      <p id="stn-migration-copy" aria-live="polite">{confirmed
        ? '本机的主题样式和商店记录不一致。继续会直接覆盖本地 CSS，不保留旧样式。'
        : beforeActivation ? '启用前必须更新到最新版。'
        : '启用前必须更新到最新版。星港已将插画和字体移到主题包，更新后才能恢复完整外观。'}</p>
      <p>{confirmed ? '想保留自己的改动，可以先导出主题，稍后再处理。'
        : beforeActivation ? '取消将保留当前主题。更新会保留个人设置和角色绑定。'
        : '直接替换旧样式，保留个人设置和角色绑定。选择稍后处理，下次打开酒馆时再提醒。'}</p>
      {error && <p role="alert">{error}</p>}
      <footer aria-busy={busy}>
        <button type="button" data-stn-action="text" class="stn-btn" disabled={busy} onClick={onClose}>{beforeActivation?'取消启用':'稍后处理'}</button>
        <button type="button" data-stn-action="primary" data-stn-intent="save"
          class="stn-btn stn-btn-primary" disabled={busy} onClick={update}>
          {busy ? '正在处理…' : confirmed ? '确认替换' : '立即更新'}
        </button>
      </footer>
    </dialog>,document.body);
}

// Never fetch the store or write a theme just because a legacy sheet was seen.
export function PaperUpgradeHost() {
  const target = currentMigration();
  const blocked=blockedPaper.value;
  const request = requestedMigration.value;
  useEffect(() => {
    if (!target || alreadyShown(target)) return;
    let ready = false;
    const offer = () => {
      if (!ready || document.hidden || document.querySelector('dialog[open]') ||
          requestedMigration.peek() || !sameTarget(target) || alreadyShown(target)) return;
      requestedMigration.value = target;
    };
    const timer = setTimeout(() => { ready = true; offer(); }, 1000);
    document.addEventListener('visibilitychange',offer);
    document.addEventListener('close',offer,true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',offer);
      document.removeEventListener('close',offer,true);
    };
  },[target?.owner,target?.name,target?.card]);
  useEffect(() => {
    if (request && !sameTarget(request) && requestedMigration.peek() === request) requestedMigration.value = null;
  },[target?.owner,target?.name,target?.card,request]);
  if(blocked)return <PaperUpgradeDialog key={blocked.name} name={blocked.name} beforeActivation
    onClose={()=>{if(blockedPaper.peek()===blocked)blockedPaper.value=null}}
    onUpdate={async confirmation=>{
      const result=await migratePaper(blocked,confirmation);
      if('updated' in result)toast('success','主题已更新。请重新选择新版主题。');
      return result;
    }}/>;
  if (!request || !sameTarget(request,target)) return null;
  return <PaperUpgradeDialog name={request.name} onVisible={() => recordShown(request)}
    onClose={() => { if (requestedMigration.peek() === request) requestedMigration.value = null; }}
    onUpdate={async confirmation => {
      const result = await migratePaper(request,confirmation);
      if ('updated' in result && request.owner === (ctx().accountStorage ?? ctx().extensionSettings)) {
        toast('success',result.reloadRequired?'主题已更新，请刷新酒馆页面载入新版。个人设置和角色绑定已保留。':'主题已更新。已保留个人设置和角色绑定。');
      }
      return result;
    }}/>;
}
