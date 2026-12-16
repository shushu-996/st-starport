import { PAPER_MEDIA } from '../core/paperViewport';
import { effect, untracked } from '@preact/signals';
import { currentStTheme, lookShown, themeTick, stThemeHasCss } from './look';
import { appliedCardTheme } from './cardLook';
import { ctx, settings } from '../st/st';
import { shellOn, setShellEnabled } from '../shell/Shell';
import { applyBigAvatarToDom } from '../tools/studio/themeStudio';
import { syncCustomPaper } from './paperLayout';
import { registerShellGate, policy, policyTick, selectedPaperTheme, fufuActive, pauseAvatars, pauseThoughts } from './storePolicy';

export function installStorePolicy(){
  registerShellGate(()=>{
    if(!shellOn.peek())setShellEnabled(true);
    return shellOn.peek()&&document.body.classList.contains('stn-shell');
  });
  const c=ctx();
  const refresh=()=>{themeTick.value++};
  for(const key of ['UI_THEME_CHANGED','APP_READY','SETTINGS_LOADED_AFTER']){
    if(c.eventTypes[key]) c.eventSource.on(c.eventTypes[key],refresh);
  }
  effect(()=>{
    void policyTick.value;
    const card=appliedCardTheme.value;
    const name=card || currentStTheme();
    const builtin=lookShown();
    const enabled=shellOn.value;
    return untracked(()=>{
      const selected=document.querySelector<HTMLSelectElement>('#themes')?.selectedOptions[0];
      const native=selected?.dataset.themeSource==='builtin' && (selected.dataset.themeName||selected.value)===name;
      const next=policy(name,builtin,settings(),!!card || (!native && (selected?.dataset.themeSource==='user' || stThemeHasCss())));
      // Read the package opt-in only at theme changes. No document-wide watcher.
      const root=document.documentElement;
      const paper=next.fufu || (!builtin && typeof getComputedStyle==='function'
        && getComputedStyle(root).getPropertyValue('--stn-template').trim()==='paper');
      if (paper !== (root.dataset.stnTemplate === 'paper')) {
        if (paper) root.dataset.stnTemplate='paper';
        else delete root.dataset.stnTemplate;
        document.dispatchEvent?.(new Event('stn-template-change'));
      }
      const changedPet=fufuActive.peek()!==next.fufu;
      if(fufuActive.peek()&&!next.fufu){
        delete document.documentElement.dataset?.fufuInk;
        delete document.documentElement.dataset?.fufuHeader;
      }
      selectedPaperTheme.value=next.fufu?name:'';
      fufuActive.value=next.fufu;
      if(next.fufu)document.dispatchEvent?.(new Event('stm-fufu-refresh'));
      if(next.fufu&&!enabled)setShellEnabled(true);
      if(changedPet||next.avatar!==pauseAvatars.peek()){pauseAvatars.value=next.avatar;applyBigAvatarToDom()}
      if(changedPet||next.thought!==pauseThoughts.peek()){
        pauseThoughts.value=next.thought;
        document.getElementById('chat')?.dispatchEvent(new Event('stm-thought-apply'));
      }
      const media=paper && !next.fufu && enabled && typeof matchMedia==='function'
        ? matchMedia(PAPER_MEDIA) : null;
      const syncLayout=()=>syncCustomPaper(!!media?.matches,root);
      syncLayout();
      media?.addEventListener('change',syncLayout);
      return ()=>media?.removeEventListener('change',syncLayout);
    });
  });
}
