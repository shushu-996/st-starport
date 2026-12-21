import { render } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { compactViewport } from '../core/paperViewport';
import { matchSearch } from '../core/text';
import { MenuList, MenuTitle } from './MenuOption';
import { ApiSearch, searchHandlesEscape } from './SearchField';
import { usePickerListKeyboard, usePickerViewport } from './PickerSheet';
import './StarSelect.css';

// Keep the original field as a form control. One listbox handles Preact,
// workbench HTML, and dynamically added choices without watching the page.
const owned = [
  '[data-stn-part="dialog"]', '[data-stn-part="drawer"]', '[data-stn-part="menu"]', '[data-stn-part="panel"]',
  'select[data-stn-part="filter"]', '.stn-scope', '.stn-sheet', '.stn-set-item', '.stn-select', '[data-stn-select]',
  '.stm-api-v5', '.stm-mem-root', 'dialog.mem-window', 'dialog.mem-mini',
  '.st-ps-window', '#stm_ps_workbench_modal', '#stm_pw_wardrobe_modal',
  'select[class*="st-pw-"]', 'select[class*="st-ps-"]', 'select[data-change^="edit-draft-"]',
].join(',');
const tavern = '#top-settings-holder .drawer-content,#character_popup,#select_chat_popup,#completion_prompt_manager_popup,#current_chat_tools_panel,#export_format_popup,#dialogue_popup';

function eligible(target: EventTarget | null): target is HTMLSelectElement {
  if (!(target instanceof HTMLSelectElement) || target.multiple || target.size > 1 ||
      target.matches(':disabled,[hidden],.select2-hidden-accessible,[data-stn-native],[aria-hidden=true]') ||
      !target.options.length || !target.isConnected) return false;
  if (target.closest('.mes_text, #PersonaManagement, [data-stn-native], [data-stn-theme-preview]')) return false;
  // Arbitrary plugins may provide their own picker. Only opt in the native
  // translation controls, which use the standard change event.
  if (target.closest('.stm-plugin-slot')) {
    return document.body.classList.contains('stn-shell') && target.matches('.translation_settings [data-stm-plugin-path="target"] :is(#translation_auto_mode,#translation_provider,#translation_target_language,#deepl_api_endpoint):not(.luker-gpselect-native)');
  }
  if (target.closest(owned)) return true;
  return document.documentElement.dataset.stnTemplate === 'paper' &&
    document.body.matches('.stn-shell:is(.stn-compact,.stn-paper-desktop)') && !!target.closest(tavern);
}

// A label can activate its control even if the original click did not
// target the select. Never take over a separate action inside the label.
function trigger(target: EventTarget | null) {
  if (eligible(target)) return target;
  if (!(target instanceof Element)) return;
  const label = target.closest('label');
  if (!label || target.closest('button,a,input,textarea,select,[role=button],[contenteditable=true]')) return;
  const field = label.control;
  if (eligible(field)) return field;
}

function caption(field: HTMLSelectElement) {
  const by = field.getAttribute('aria-labelledby')?.split(/\s+/).map(id=>document.getElementById(id)?.textContent).join(' ').trim();
  const label = field.labels?.[0];
  const text = label && Array.from(label.childNodes).filter(n=>!n.contains(field) && !['SMALL','BUTTON'].includes(n.nodeName))
    .map(n=>n.textContent).join(' ').trim();
  return field.getAttribute('aria-label')?.trim() || by || field.title || text ||
    field.closest('.stn-field,.stn-set-item')?.querySelector('.stn-field-label,.stn-set-text>span')?.textContent || '选择一项';
}

function optionsOf(field: HTMLSelectElement) {
  return Array.from(field.options).filter(o=>!o.closest('[hidden]') && o.style.display!=='none').map(o=>({
    key:o.index, node:o, label:o.label, selected:o.selected, group:o.closest('optgroup')?.label, disabled:o.matches(':disabled'),
  }));
}

type Choice = { key: number; node?: HTMLOptionElement; label: string; selected: boolean; group?: string; disabled?: boolean };
type Anchor = HTMLSelectElement | HTMLButtonElement;

function SelectList({ field, title, choices, choose }: {
  field: Anchor; title: string; choices: Choice[]; choose: (item: Choice) => void;
}) {
  const [query, search] = useState('');
  const [items, update] = useState(choices);
  const results = query ? items.filter(o=>matchSearch(query,o.label,o.group)) : items;
  const list = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  usePickerViewport(menu);
  usePickerListKeyboard(list);
  useLayoutEffect(()=>{
    if (!(field instanceof HTMLSelectElement)) return;
    const observer = new MutationObserver(()=>{
      if (!eligible(field)) closeStarSelect();
      else update(optionsOf(field));
    });
    observer.observe(field,{childList:true,subtree:true,characterData:true,attributes:true,
      attributeFilter:['label','hidden','disabled','selected','value','multiple','size']});
    return ()=>observer.disconnect();
  },[field]);
  useLayoutEffect(()=>{
    const panel=menu.current!;
    const dialog=panel.closest('dialog')!;
    const position=()=>{
      if(!field.isConnected || !field.getClientRects().length){
        closeStarSelect();
        return;
      }
      const phone=compactViewport();
      dialog.classList.toggle('is-anchored',!phone);
      if(phone)return;
      const box=field.getBoundingClientRect();
      const width=panel.offsetWidth, height=panel.offsetHeight;
      const y=box.bottom+height+10>innerHeight && box.top>innerHeight-box.bottom ? box.top-height-4 : box.bottom+4;
      panel.style.setProperty('--list-x',Math.max(8,Math.min(box.left,innerWidth-width-8))+'px');
      panel.style.setProperty('--list-y',Math.max(8,Math.min(y,innerHeight-height-8))+'px');
    };
    const resize=new ResizeObserver(position);
    resize.observe(panel);
    resize.observe(field);
    position();
    window.addEventListener('resize',position);
    return ()=>{resize.disconnect();window.removeEventListener('resize',position)};
  },[field]);
  const first = () => list.current?.querySelector<HTMLButtonElement>('.cur:not(:disabled)') ??
    list.current?.querySelector<HTMLButtonElement>('button:not(:disabled)');
  useLayoutEffect(()=>{
    if (!query) first()?.scrollIntoView({block:'nearest'});
    else if(list.current)list.current.scrollTop=0;
  },[query,items]);
  return <div ref={menu} class="stn-menu" data-stn-part="menu" data-stn-dialog="choice" onKeyDown={event=>{
    if(event.isComposing)return;
    event.stopPropagation();
    const input=event.target instanceof HTMLInputElement;
    if(input && event.key==='Enter'){
      event.preventDefault();
      list.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.click();
      return;
    }
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key) || (input && !event.key.startsWith('Arrow')))return;
    event.preventDefault();
    const buttons=Array.from(list.current!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    const current=buttons.indexOf(document.activeElement as HTMLButtonElement);
    const index=event.key==='Home'?0:event.key==='End'?buttons.length-1:
      event.key==='ArrowDown'?Math.min(current+1,buttons.length-1):current<0?buttons.length-1:Math.max(0,current-1);
    buttons[index]?.focus();
  }}>
    <MenuTitle title={title} onClose={closeStarSelect} />
    {(items.length>8 || query || field instanceof HTMLButtonElement || field.hasAttribute('data-stn-searchable')) && <ApiSearch placeholder={'搜索'+title} value={query} onChange={search}/>}
    <MenuList title={title} listRef={list} empty="没有匹配项" items={results.map(o => ({
      key: o.key, title: o.label, group: o.group, disabled: o.disabled, selected: o.selected, onPick: () => choose(o),
    }))} />
  </div>;
}

let dismiss: (()=>void) | undefined;
export function closeStarSelect() {
  if(!dismiss)return false;
  dismiss();
  return true;
}

function openList(field: Anchor, title: string, choices: Choice[], commit: (item: Choice) => void) {
  closeStarSelect();
  const dialog=document.createElement('dialog');
  dialog.setAttribute('data-stn-part', 'overlay');
  dialog.setAttribute('role','dialog');
  if(field instanceof HTMLButtonElement)field.setAttribute('aria-expanded','true');
  dialog.className='stn-scope stn-menu-portal stn-choice-dialog';
  dialog.setAttribute('aria-label',title);
  const parent=field.closest('dialog');
  const close=()=>{
    if(dismiss!==close)return;
    dismiss=undefined;
    parent?.removeEventListener('close',close);
    // showModal may itself restore focus during close(). Do not let that
    // restoration activate another focus-driven picker in the host.
    if(field instanceof HTMLButtonElement)field.setAttribute('aria-expanded','false');
    restoring=field;
    try {
      dialog.close();
      render(null,dialog);
      dialog.remove();
      if(field.isConnected && !parent?.matches('dialog:not([open])'))field.focus({preventScroll:true});
    } finally { restoring=undefined; }
  };
  const choose=(item: Choice)=>{
    close();
    if(field.isConnected && !field.matches(':disabled'))commit(item);
  };
  dismiss=close;
  parent?.addEventListener('close',close);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.addEventListener('close',close);
  dialog.addEventListener('click',e=>{e.stopPropagation();if(e.target===dialog)close()});
  document.body.append(dialog);
  dialog.showModal();
  render(<SelectList field={field} title={title} choices={choices} choose={choose}/>,dialog);
  const selected=dialog.querySelector<HTMLButtonElement>('.cur:not(:disabled)') ??
    dialog.querySelector<HTMLButtonElement>('[role=option]:not(:disabled)');
  selected?.focus({preventScroll:true});
  selected?.scrollIntoView({block:'nearest'});
}

function open(field: HTMLSelectElement) {
  openList(field,caption(field),optionsOf(field),({node:option})=>{
    // Revalidate the live node rather than committing a stale value by index.
    if(!eligible(field) || !option || option.closest('select')!==field || option.closest('[hidden]') ||
       option.style.display==='none' || option.matches(':disabled') || option.selected)return;
    field.selectedIndex=option.index;
    field.dispatchEvent(new Event('input',{bubbles:true}));
    field.dispatchEvent(new Event('change',{bubbles:true}));
  });
}

/** Editable ID plus an optional Starport list. Keep free text and use
 * the same modal, keyboard handling and result rows as ordinary selects. */
export function SuggestedInput({title, value, placeholder, options, live, onValue}: {
  title: string; value: string; placeholder: string; options: readonly string[];
  live?: boolean; onValue: (value: string) => void;
}) {
  const input=useRef<HTMLInputElement>(null);
  const button=useRef<HTMLButtonElement>(null);
  const show=()=>{
    const current=input.current!.value;
    const items=Array.from(new Set(options),(label,key)=>({key,label,selected:label===current}));
    openList(button.current!,title,items,item=>{
      if(input.current && input.current.value!==item.label)onValue(item.label);
    });
  };
  return <span class="stn-suggested-input">
    <input data-stn-part="field" ref={input} type="text" class="text_pole" value={value} placeholder={placeholder} autoComplete="off" aria-label={title}
      onInput={live?e=>onValue(e.currentTarget.value):undefined}
      onChange={live?undefined:e=>onValue(e.currentTarget.value)}
      onKeyDown={e=>{
        if(!e.isComposing && e.key==='ArrowDown' && options.length){
          e.preventDefault();e.stopPropagation();show();
        }
      }}/>
    <button data-stn-part="icon" ref={button} type="button" class="stn-iconbtn" aria-label={'选择'+title} aria-haspopup="dialog"
      disabled={!options.length} onClick={show}>
      <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
  </span>;
}

let installed=false;
let restoring: Anchor | undefined;
export function installStarSelect() {
  if(installed || typeof HTMLDialogElement==='undefined' || !HTMLDialogElement.prototype.showModal)return;
  installed=true;
  // A host can open its own picker before click, on press or focus.
  // Claim the gesture at capture time, leaving native scroll and pinch
  // alone. The form still receives normal input/change on a real choice.
  for(const type of ['focus','focusin'] as const){
    window.addEventListener(type,e=>{
      if(e.target===restoring)e.stopImmediatePropagation();
    },true);
  }
  for(const type of ['pointerdown','pointerup','mousedown','mouseup'] as const){
    window.addEventListener(type,e=>{
      if(e.button!==0 || !trigger(e.target))return;
      e.stopImmediatePropagation();
      if(type==='pointerdown'||type==='mousedown')e.preventDefault();
    },true);
  }

  let tap: {field: HTMLSelectElement; id: number; x: number; y: number} | undefined;
  window.addEventListener('touchstart',e=>{
    cancelTap();
    const field=trigger(e.target);
    if(!field || e.touches.length!==1 || e.defaultPrevented)return;
    e.stopImmediatePropagation();
    const t=e.touches[0];
    tap={field,id:t.identifier,x:t.clientX,y:t.clientY};
    window.addEventListener('touchend',endTap,{capture:true,passive:false,once:true});
    window.addEventListener('touchcancel',cancelTap,{capture:true,once:true});
  },{capture:true,passive:true});
  window.addEventListener('touchmove',e=>{
    if(!tap)return;
    const t=e.touches[0];
    if(!t || t.identifier!==tap.id || Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>10)cancelTap();
  },{capture:true,passive:true});
  function cancelTap() {
    if (!tap) return;
    tap=undefined;
    window.removeEventListener('touchend',endTap,true);
    window.removeEventListener('touchcancel',cancelTap,true);
  }
  function endTap(e: TouchEvent) {
    const start=tap;
    cancelTap();
    const field=trigger(e.target);
    if(!field)return;
    e.stopImmediatePropagation();
    // A cancelled touchend suppresses the compatibility mouse sequence.
    // If the browser cannot cancel, only the click handler should open.
    if(!start || start.field!==field || e.touches.length || e.defaultPrevented || !e.cancelable)return;
    const t=e.changedTouches[0];
    if(!t || t.identifier!==start.id || Math.hypot(t.clientX-start.x,t.clientY-start.y)>10)return;
    e.preventDefault();
    open(field);
  }
  window.addEventListener('click',e=>{
    if(e.button!==0 || e.defaultPrevented)return;
    const field=trigger(e.target);
    if(!field)return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(!dismiss)open(field);
  },true);
  window.addEventListener('keydown',e=>{
    if(e.isComposing || e.defaultPrevented)return;
    if(dismiss && e.key==='Escape' && !searchHandlesEscape(e)){
      e.preventDefault();e.stopImmediatePropagation();closeStarSelect();return;
    }
    if(!e.ctrlKey && !e.metaKey && [' ','Enter','F4','ArrowDown','ArrowUp'].includes(e.key) && eligible(e.target)){
      e.preventDefault();e.stopImmediatePropagation();open(e.target);
    }
  },true);
}
