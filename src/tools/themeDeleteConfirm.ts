import { ctx, toast } from '../st/st';

type Mode = 'single' | 'batch' | 'legacy';
export type ThemeDeleteChoice = { backup: boolean; remember: boolean };
const preference = 'stn-theme-delete-backup-v1';

export function readDeleteChoice(): ThemeDeleteChoice {
  try {
    const value = ctx().accountStorage?.getItem(preference);
    return { backup: value !== 'off', remember: value === 'on' || value === 'off' };
  } catch { return { backup: true, remember: false }; }
}

// The caller verifies the current account after confirmation, before writing a preference.
export function rememberDeleteChoice(choice: ThemeDeleteChoice) {
  try {
    const store = ctx().accountStorage;
    if (choice.remember) {
      if (!store?.setItem) throw Error();
      const value = choice.backup ? 'on' : 'off';
      if (store.getItem(preference) !== value) store.setItem(preference, value);
    } else if (store?.getItem(preference) != null) {
      store.removeItem(preference);
    }
  } catch {
    toast('warning', '无法保存偏好，删除时请核对备份开关。');
  }
}

export async function confirmThemeDelete(names: string[], mode: Mode, skipped: number): Promise<ThemeDeleteChoice | null> {
  const optional = mode !== 'legacy';
  const choice = optional ? readDeleteChoice() : { backup: true, remember: false };
  const dialog = document.createElement('dialog');
  dialog.setAttribute('data-stn-part', 'dialog');
  dialog.id = 'stm-theme-delete-confirm';
  dialog.setAttribute('aria-labelledby', 'stm-td-question');
  dialog.setAttribute('aria-describedby', 'stm-td-consequence');
  dialog.innerHTML = `
    <div class="td-head">
      <svg class="td-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6h17M9 6V3h6v3M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/></svg>
      <strong id="stm-td-question"></strong>
      <button type="button" class="td-close" data-stn-part="icon" aria-label="关闭"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg></button>
    </div>
    <div class="td-body">
      <ul class="td-names" aria-label="将删除的美化"></ul>
      <small class="td-skip"></small>
      <div class="td-backup">
        <button type="button" class="td-switch" data-stn-part="switch" role="switch" aria-describedby="stm-td-consequence">删除前保存备份<i data-stn-part="switch-track" aria-hidden="true"></i></button>
        <small id="stm-td-consequence" aria-live="polite"></small>
      </div>
      <button type="button" role="checkbox" class="td-remember" data-stn-part="check"><svg data-stn-part="check-indicator" viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10 3.5 3.5 7.5-7.5"/></svg>记住我的选择</button>
    </div>
    <div class="td-actions"><button type="button" class="td-cancel" data-stn-action="secondary" autofocus>取消</button><button data-stn-intent="delete" data-stn-emphasis="strong" type="button" class="td-remove" data-stn-action="danger"></button></div>`;
  const get = (selector: string) => dialog.querySelector<HTMLElement>(selector)!;
  get('strong').textContent = names.length === 1 ? '删除这套美化？' : `删除 ${names.length} 套美化？`;
  const list = get('.td-names');
  for (const name of names) {
    const row = document.createElement('li');
    row.textContent = name;
    list.append(row);
  }
  if (names.length > 3) list.tabIndex = 0;
  get('.td-skip').hidden = !skipped;
  get('.td-skip').textContent = `另有 ${skipped} 套受保护或不可用，已跳过。`;
  const toggle = get('.td-switch'), remember = get('.td-remember'), remove = get('.td-remove');
  toggle.hidden = remember.hidden = !optional;
  const sync = () => {
    dialog.classList.toggle('td-no-backup', !choice.backup);
    toggle.setAttribute('aria-checked', String(choice.backup));
    remember.setAttribute('aria-checked', String(choice.remember));
    get('#stm-td-consequence').textContent = !choice.backup ? '不留备份，删除后无法撤销。'
      : mode === 'legacy' ? '删除前自动备份。完成后请刷新酒馆页面。'
      : mode === 'single' ? '15 秒内可撤销，也可在「备份管理」恢复。' : '可在「备份管理」恢复这些美化。';
    remove.textContent = choice.backup ? '备份并删除' : '直接删除';
  };
  toggle.onclick = () => { choice.backup = !choice.backup; sync(); };
  remember.onclick = () => { choice.remember = !choice.remember; sync(); };
  sync();
  const cancel = () => dialog.close();
  const cancelButton = get('.td-cancel');
  cancelButton.addEventListener('blur', () => cancelButton.removeAttribute('autofocus'), { once: true });
  get('.td-close').onclick = cancelButton.onclick = cancel;
  remove.onclick = () => dialog.close('delete');
  const outside = (event: MouseEvent) => {
    const r = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom);
  };
  let outsideDown = false;
  dialog.onpointerdown = e => { outsideDown = outside(e); };
  dialog.onclick = e => {
    e.stopPropagation();
    if (outsideDown && outside(e)) cancel();
    outsideDown = false;
  };
  try {
    document.body.append(dialog);
    const closed = new Promise<void>(resolve => dialog.addEventListener('close', () => resolve(), { once: true }));
    dialog.showModal();
    await closed;
    return dialog.returnValue === 'delete' ? choice : null;
  } finally { dialog.remove(); }
}
