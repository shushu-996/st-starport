import { shellActive } from '../ui/views';
import { effect, signal } from '@preact/signals';
import { settings, saveSettings } from '../st/st';
import { currentStTheme, lookId, lookOn } from './look';

export const extrasRevision = signal(0);
export function extraKey() {
  return lookOn.value ? 'builtin:'+lookId.value : 'theme:'+currentStTheme();
}
export function readExtra(key:string) {
  void extrasRevision.value;
  return settings().themeExtras?.[key] ?? {css:'',enabled:false};
}
export function saveExtra(key:string,css:string,enabled:boolean) {
  const map=settings().themeExtras ??= {};
  if(css.trim()) map[key]={css,enabled};
  else delete map[key];
  extrasRevision.value++;
  saveSettings();
}

// Independent last layer. Never rewrite a downloaded theme or the host editor.
export function installThemeExtras() {
  const style=document.createElement('style');
  style.id='stn-user-css';
  return effect(()=>{
    const rule=readExtra(extraKey());
    if(shellActive.value && rule.enabled && rule.css){
      style.textContent=rule.css;
      document.head.append(style);
    }
    return ()=>style.remove();
  });
}
