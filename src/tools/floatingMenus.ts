import { acuPet, acuMenu, petMenu } from './floatingActivation';
import { installedExtensions } from '../st/installedExtensions';
import { describe, locate, type Ball } from './floatingTargets';

type Root = Document | ShadowRoot;
const menuSelector='[role=menu],[role=menubar],[popover],.menu,.dropdown-menu,.floating-menu,[class$="-menu"],[id$="-menu"],[id$="_menu"]';
const action='button,[role=button],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],a[href],[data-action],[onclick],.menu-item,.menu_button';
const blocked='#chat,#send_form,#top-bar,#stn-root,.stn-composer,.stn-ball-manager,[data-stn-qr-picker]';

const exclude='html,body,'+blocked;

export function owner(el:HTMLElement) {
  const extensions=installedExtensions().filter(e=>e.enabled);
  let guess='';
  for(let node:HTMLElement|null=el;node && !node.matches('body,html');) {
    const data=node.dataset;
    const script=/^TH-script--(.+)--[^ ]+$/.exec(node.id);
    if(script)return '酒馆助手 · '+script[1];
    if(data.scriptName)return '脚本 · '+data.scriptName;
    const path=node.getAttribute('src') || (node===el ? node.querySelector('img[src*="/extensions/third-party/"]')?.getAttribute('src') : null);
    const name=data.extensionName || data.pluginName || data.extensionId || data.pluginId || data.extension ||
      path?.match(/\/extensions\/third-party\/([^/?#]+)/)?.[1];
    if(name) {
      const id=name.replace(/^third-party\//,'').slice(0,80);
      return extensions.find(e=>e.id===id)?.name || id;
    }
    if(!guess) {
      const tokens=[node.id,...node.classList].map(t=>t.toLowerCase());
      const matches=extensions.filter(e=>e.id.length>=3 && tokens.some(t=>{
        const id=e.id.toLowerCase();
        return t===id || t.startsWith(id+'-') || t.startsWith(id+'_');
      })).sort((a,b)=>b.id.length-a.id.length);
      if(matches.length)guess='可能是 '+matches[0].name;
    }
    const root=node.getRootNode() as Root;
    node=node.parentElement && !node.parentElement.matches('body,html') ? node.parentElement :
      ('host' in root ? root.host as HTMLElement : root.defaultView?.frameElement as HTMLElement|null);
  }
  return guess;
}

export function trigger(el:HTMLElement) {
  if(el.matches('button,a,[role=button],[aria-controls],[popovertarget]'))return el;
  const buttons=[...el.querySelectorAll<HTMLElement>('button,[role=button],[aria-controls],[popovertarget]')]
    .filter(b=>!b.closest(menuSelector));
  return buttons.length===1 ? buttons[0] : el;
}

export function findMenu(el:HTMLElement,b:Ball,roots:Set<Root>) {
  if(el.matches(acuPet))return petMenu(el);
  if(b.menu) {
    try { return locate(b.menu.selector,roots); } catch { return null; }
  }
  const root=el.getRootNode() as Root;
  for(const btn of new Set([trigger(el),el])) {
    for(const attr of ['aria-controls','aria-owns','popovertarget','data-target','data-bs-target','data-menu']) {
      const id=btn.getAttribute(attr)?.trim().replace(/^#/,'');
      const menu=id && root.getElementById(id);
      if(menu && !menu.contains(btn) && !menu.matches(exclude))return menu;
    }
    if(btn.id) {
      const id=CSS.escape(btn.id);
      const menu=root.querySelector<HTMLElement>('[aria-labelledby~="'+id+'"]:is('+menuSelector+'),[data-menu-for="'+id+'"]');
      if(menu)return menu;
      const prefix=btn.id.replace(/[-_](?:floating[-_]?)?(?:ball|fab|button|btn|toggle)$/i,'');
      if(prefix && prefix!==btn.id)for(const suffix of ['-menu','_menu']) {
        const sibling=root.getElementById(prefix+suffix);
        if(sibling && !sibling.contains(btn))return sibling;
      }
    }
  }
  const nested=el.querySelector<HTMLElement>(menuSelector);
  if(nested)return nested;
  const parent=el.parentElement;
  if(parent && !parent.matches(exclude) && parent.children.length===2) {
    const sibling=el.nextElementSibling || el.previousElementSibling;
    if(sibling?.matches(menuSelector))return sibling as HTMLElement;
  }
  return null;
}

export function menuItems(menu:HTMLElement|null) {
  if(!menu || menu.closest(blocked) || menu.matches('body,html,form,dialog') ||
    menu.querySelector('textarea,input[type=password],form'))return [];
  const rows:{key:string;label:string;el:HTMLElement}[]=[];
  // Never turn a confirmation or a private recall result into a shortcut.
  const pet=menu.matches(acuMenu);
  for(const el of menu.querySelectorAll<HTMLElement>(pet ? 'button.acu-desk-pet-menu__action[role=menuitem]' : action)) {
    const hidden=el.closest('[hidden],[aria-hidden=true]');
    if(typeof el.click!=='function' || el.querySelector(action) || el.matches(':disabled,[aria-disabled=true],a[href^="javascript:" i]') ||
      hidden && hidden!==menu && menu.contains(hidden))continue;
    const caption=pet && el.querySelector('.acu-desk-pet-menu__label')?.textContent;
    const label=(caption || el.ariaLabel || el.title || el.textContent || '').replace(/\s+/g,' ').trim().slice(0,80);
    if(!label)continue;
    const key=JSON.stringify([el.id || el.dataset.action || '',label]);
    rows.push({key,label,el});
    if(rows.length>60)return [];
  }
  return rows.filter(r=>rows.filter(x=>x.key===r.key).length===1);
}

export function pickedMenu(el:HTMLElement|null,ball:HTMLElement):Ball['menu'] {
  for(let node=el;node && !node.matches(exclude);node=node.parentElement) {
    if(node.contains(ball))return;
    if(!node.matches(menuSelector) && node.querySelectorAll(action).length<2)continue;
    const rows=menuItems(node);
    if(rows.length && rows.length<=60)return {selector:describe(node).selector,items:rows.map(({key,label})=>({key,label}))};
    return;
  }
}

// Use the live plugin image. Never copy image data or temporary blob URLs to settings.
export function ballImage(el:HTMLElement) {
  const button=trigger(el);
  const img=button.matches('img') ? button as HTMLImageElement : button.querySelector('img');
  const win=el.ownerDocument.defaultView;
  const background=(node:Element)=>win?.getComputedStyle(node).backgroundImage.match(/^url\(["']?(.+?)["']?\)$/)?.[1];
  const url=img?.currentSrc || img?.src || background(button) || (button!==el && background(el));
  return url && /^(https?:|blob:|data:image\/)/i.test(url) ? url : undefined;
}

// Only consider popups that appeared during this particular opening.
export function observeOpening(el:HTMLElement,b:Ball,accept:(menu:NonNullable<Ball['menu']>)=>void) {
  const root=el.getRootNode() as Root;
  const selector=menuSelector+',[id$="-popup"],.popup-menu,.dropdown-content,[class$="-popup"]';
  const visible=(node:HTMLElement)=>node.getClientRects().length && node.ownerDocument.defaultView?.getComputedStyle(node).visibility==='visible';
  const popups=()=>[...root.querySelectorAll<HTMLElement>(selector)].filter(node=>
    !node.contains(el) && !node.closest(blocked+',dialog,[role=dialog]') && visible(node));
  const before=new Set(popups());
  const anchor=el.getBoundingClientRect();
  const started=performance.now();
  const timer=window.setInterval(()=>{
    if(!el.isConnected || performance.now()-started>1200){clearInterval(timer);return;}
    const linked=findMenu(el,b,new Set());
    const candidates=linked ? [linked] : el.matches(acuPet) ? [] : popups().filter(node=>{
      if(before.has(node))return false;
      const rect=node.getBoundingClientRect();
      return rect.left<=anchor.right+100 && rect.right>=anchor.left-100 &&
        rect.top<=anchor.bottom+100 && rect.bottom>=anchor.top-100;
    });
    if(candidates.length!==1)return;
    const menu=candidates[0];
    const items=menuItems(menu).map(({key,label})=>({key,label}));
    if(!items.length)return;
    clearInterval(timer);
    accept({selector:describe(menu).selector,items});
  },80);
  return ()=>clearInterval(timer);
}
