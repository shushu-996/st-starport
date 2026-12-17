// 龙血玄黄 2.1.6 DeskPet.vue handles keydown and pointer gestures, not click.
// Its aria-label, title and pose classes change even when the user is idle.
export const acuPet='.acu-desk-pet-layer > .acu-desk-pet[role="button"][aria-haspopup="menu"]';
export const acuMenu='.acu-desk-pet-menu[role="menu"]';

export function stablePetPath(path:string) {
  if(path.startsWith('div[aria-label="桌宠：') && path.endsWith('，按\\ Enter\\ 打开动作菜单"]'))return acuPet;
  return path;
}

export function petMenu(button:HTMLElement) {
  return button.parentElement?.querySelector<HTMLElement>(':scope > '+acuMenu) ?? null;
}

export type BallActivation='click'|'enter'|'pointer';

export function activation(button:HTMLElement,mode?:BallActivation):BallActivation {
  if(mode)return mode;
  if(button.matches(acuPet))return 'enter';
  const shortcut=button.getAttribute('aria-keyshortcuts') || '';
  const hint=[button.ariaLabel,button.title].join(' ');
  if(button.matches('[aria-haspopup="menu"],[aria-haspopup="true"],[role=button]') &&
    (/(^|\s)Enter(\s|$)/i.test(shortcut) || /(?:按\s*(?:下\s*)?(?:Enter|回车)|press\s+enter).{0,15}(?:菜单|menu)/i.test(hint)))return 'enter';
  return 'click';
}

// Choose one path per activation. A click followed by a fallback key could execute twice.
export function activateBall(button:HTMLElement,mode?:BallActivation) {
  const method=activation(button,mode);
  if(method==='click')return button.click();
  const win=button.ownerDocument.defaultView;
  if(!win || (button.matches(acuPet) && petMenu(button)))return;
  if(method==='enter'){
    button.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Enter',code:'Enter',cancelable:true,bubbles:true,composed:true}));
    return;
  }
  const rect=button.getBoundingClientRect();
  const init={pointerId:1,pointerType:'mouse',isPrimary:true,button:0,clientX:rect.left+rect.width/2,
    clientY:rect.top+rect.height/2,bubbles:true,composed:true,cancelable:true};
  button.dispatchEvent(new win.PointerEvent('pointerdown',{...init,buttons:1}));
  button.dispatchEvent(new win.PointerEvent('pointerup',{...init,buttons:0}));
}

export function closeCapturedMenu(button:HTMLElement,mode?:BallActivation) {
  if(button.matches(acuPet)) {
    petMenu(button)?.querySelector<HTMLButtonElement>('.acu-desk-pet-menu__close')?.click();
  } else if(activation(button,mode)==='click' && button.getAttribute('aria-expanded')==='true')button.click();
}
