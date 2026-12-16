import { render } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { compactViewport } from '../core/paperViewport';
import { matchSearch } from '../core/text';
import { MenuHead, MenuOpt } from './MenuOption';
import { ApiSearch } from './SearchField';
import { usePickerListKeyboard, usePickerViewport } from './PickerSheet';
import './StarSelect.css';

// Keep the original field as a form control. One listbox handles Preact,
// workbench HTML, and dynamically added choices without watching the page.
const owned = [
  '.stn-scope', '.stn-sheet', '.stn-set-item', '.stn-select', '[data-stn-select]',
  '.stm-api-v5', '.stm-mem-root', 'dialog.mem-window', 'dialog.mem-mini',
  '.st-ps-window', '#stm_ps_workbench_modal', '#stm_pw_wardrobe_modal',
  'select[class*="st-pw-"]', 'select[class*="st-ps-"]', 'select[data-change^="edit-draft-"]',
].join(',');
const tavern = '#top-settings-holder .drawer-content,#character_popup,#select_chat_popup,#completion_prompt_manager_popup,#current_chat_tools_panel,#dialogue_popup,.popup:not(.transparent_dialogue_popup)';

function eligible(target: EventTarget | null): target is HTMLSelectElement {
  if (!(target instanceof HTMLSelectElement) || target.multiple || target.size > 1 ||
      target.matches(':disabled,[hidden],.select2-hidden-accessible,[data-stn-native],[aria-hidden=true]') ||
      !target.options.length || !target.isConnected) return false;
  if (target.closest(owned)) return true;
  return document.documentElement.dataset.stnTemplate === 'paper' &&
    document.body.matches('.stn-shell.stn-compact') && !!target.closest(tavern);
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
    node:o, label:o.label, selected:o.selected, group:o.closest('optgroup')?.label, disabled:o.matches(':disabled'),
  }));
}

type Choice = ReturnType<typeof optionsOf>[number];

function SelectList({ field, title, choose }: {
  field: HTMLSelectElement; title: string; choose: (item: Choice) => void;
}) {
  const [query, search] = useState('');
  const [items, update] = useState(()=>optionsOf(field));
  const results = query ? items.filter(o=>matchSearch(query,o.label,o.group)) : items;
  const list = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  usePickerViewport(menu);
  usePickerListKeyboard(list);
  useLayoutEffect(()=>{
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
  return <div ref={menu} class="stn-menu" data-stn-part="menu" onKeyDown={event=>{
    if(event.isComposing)return;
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
    <div class="stn-menu-title"><b>{title}</b><button type="button" class="stn-iconbtn" aria-label="关闭" onClick={closeStarSelect}>×</button></div>
    {items.length>8 && <ApiSearch placeholder={'搜索'+title} value={query} onChange={search}/>}
    <div class="stn-menu-scroll" role="listbox" aria-label={title} ref={list}>
      {results.map((o,i)=>[
        o.group && o.group!==results[i-1]?.group && <MenuHead key={'g'+o.node.index}>{o.group}</MenuHead>,
        <MenuOpt key={o.node.index} title={o.label} disabled={o.disabled} selected={o.selected} onPick={()=>choose(o)}/>,
      ])}
      {!results.length && <div role="status" class="stn-menu-empty">没有匹配项</div>}
    </div>
  </div>;
}

let dismiss: (()=>void) | undefined;
export function closeStarSelect() {
  if(!dismiss)return false;
  dismiss();
  return true;
}

function open(field: HTMLSelectElement) {
  closeStarSelect();
  const dialog=document.createElement('dialog');
  const title=caption(field);
  dialog.className='stn-scope stn-menu-portal stn-choice-dialog';
  dialog.setAttribute('aria-label',title);
  const parent=field.closest('dialog');
  const close=()=>{
    if(dismiss!==close)return;
    dismiss=undefined;
    parent?.removeEventListener('close',close);
    dialog.close();
    render(null,dialog);
    dialog.remove();
    if(field.isConnected)field.focus({preventScroll:true});
  };
  const choose=(item: Choice)=>{
    const option=item.node;
    // Revalidate the live node rather than committing a stale value by index.
    close();
    if(!eligible(field) || option.closest('select')!==field || option.closest('[hidden]') ||
       option.style.display==='none' || option.matches(':disabled') || option.selected)return;
    field.selectedIndex=option.index;
    field.dispatchEvent(new Event('input',{bubbles:true}));
    field.dispatchEvent(new Event('change',{bubbles:true}));
  };
  dismiss=close;
  parent?.addEventListener('close',close);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.addEventListener('close',close);
  dialog.addEventListener('click',e=>{e.stopPropagation();if(e.target===dialog)close()});
  document.body.append(dialog);
  dialog.showModal();
  render(<SelectList field={field} title={title} choose={choose}/>,dialog);
  const selected=dialog.querySelector<HTMLButtonElement>('.cur:not(:disabled)') ??
    dialog.querySelector<HTMLButtonElement>('[role=option]:not(:disabled)');
  selected?.focus({preventScroll:true});
  selected?.scrollIntoView({block:'nearest'});
}

let installed=false;
export function installStarSelect() {
  if(installed || typeof HTMLDialogElement==='undefined' || !HTMLDialogElement.prototype.showModal)return;
  installed=true;
  // A select opens on mousedown with a mouse, on click with a touch screen.
  // Wait for click to show our list so a swipe can still scroll the page.
  window.addEventListener('mousedown',e=>{
    if(!e.defaultPrevented && e.button===0 && eligible(e.target)){
      e.preventDefault();
      e.target.focus({preventScroll:true});
    }
  },true);
  window.addEventListener('click',e=>{
    if(!e.defaultPrevented && e.button===0 && eligible(e.target)){
      e.preventDefault();
      e.stopPropagation();
      open(e.target);
    }
  },true);
  window.addEventListener('keydown',e=>{
    if(e.isComposing || e.defaultPrevented)return;
    if(dismiss && e.key==='Escape'){
      e.preventDefault();e.stopPropagation();closeStarSelect();return;
    }
    if(e.target instanceof HTMLSelectElement && !e.ctrlKey && !e.metaKey && [' ','Enter','F4','ArrowDown','ArrowUp'].includes(e.key) && eligible(e.target)){
      e.preventDefault();e.stopPropagation();open(e.target);
    }
  },true);
}
