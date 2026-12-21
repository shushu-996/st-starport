import { CardDialog } from './CardDialog';
import { TitleBar } from './TitleBar';
import type { ComponentChildren } from 'preact';
import './illustMobileSheet.css';

/** 手机星绘用独立底抽屉。原生 top layer 避开三栏的遮挡；嵌套面板只关闭最上层。 */
export function IllustMobileSheet({ title, children, footer, actions, full, busy, className = '', onClose }: {
  title: string;
  children: ComponentChildren;
  footer?: ComponentChildren;
  actions?: ComponentChildren;
  full?: boolean;
  busy?: boolean;
  className?: string;
  onClose: () => void;
}) {
  return (
    <CardDialog drawer viewport={full} className={`sp-im-sheet ${full ? 'is-full' : ''} ${className}`}
      title={title} busy={busy} onClose={onClose}>
      <TitleBar dialog class="sp-im-hd" title={title} disabled={busy} onClose={onClose}>{actions}</TitleBar>
      <div class="sp-im-body">{children}</div>
      {footer && <footer class="sp-im-ft stn-dialog-actions">{footer}</footer>}
    </CardDialog>
  );
}

/** 在原生抽屉上方确认，避免宿主用非 top-layer 弹窗时删除确认落到遮罩下。 */
export function IllustSheetConfirm({ title, message, label = '删除', onConfirm, onClose }: {
  title: string; message: string; label?: string; onConfirm: () => void; onClose: () => void;
}) {
  return <IllustMobileSheet title={title} onClose={onClose}
    footer={<>
      <button type="button" data-stn-action="secondary" class="sp-im-btn" onClick={onClose}>取消</button>
      <button type="button" data-stn-action="danger" class="sp-im-btn danger" onClick={onConfirm}>{label}</button>
    </>}>
    <div data-stn-part="card" class="sp-im-card" style={{overflowWrap:'anywhere'}}>{message}</div>
  </IllustMobileSheet>;
}
