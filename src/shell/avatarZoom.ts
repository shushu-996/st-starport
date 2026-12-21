// Native zoom windows are siblings of the app. The hidden template reuses
// closeZoom, and the host binds callbacks to all previous windows on each open.
const windowSelector = 'body > .zoomed_avatar[forchar]';
export function installAvatarZoom(signal: AbortSignal) {
  let start: {x:number;y:number;id:number;drag:boolean}|undefined;
  document.addEventListener('pointerdown', e=>{
    if (!(e.target instanceof Element && e.target.closest(windowSelector))) return;
    if (!e.isPrimary && start) { start.drag=true; return; }
    start={x:e.clientX,y:e.clientY,id:e.pointerId,drag:false};
  },{capture:true,signal});
  document.addEventListener('pointermove', e=>{
    if(start && start.id===e.pointerId && Math.hypot(e.clientX-start.x,e.clientY-start.y)>8) start.drag=true;
  },{capture:true,signal});
  document.addEventListener('pointercancel',()=>{if(start) start.drag=true},{capture:true,signal});
  const close = (popup:Element,e:Event)=>{
    e.preventDefault();
    e.stopImmediatePropagation();
    popup.remove();
  };
  // Native touchend handlers run before the synthetic click on phones.
  document.addEventListener('touchend', e=>{
    if (!(e.target instanceof Element && e.target.closest('.dragClose'))) return;
    const popup=e.target.closest(windowSelector);
    if(popup && !start?.drag) close(popup,e);
  },{capture:true,passive:false,signal});
  document.addEventListener('click', e=>{
    if (!(e.target instanceof Element)) return;
    const popup=e.target.closest(windowSelector);
    if(!popup)return;
    const photo=e.target.closest('.zoomed_avatar_container');
    if(e.target.closest('.dragClose') || (photo && !start?.drag && !document.querySelector('#zoomed_avatar_magnification:checked'))) close(popup,e);
    start=undefined;
  },{capture:true,signal});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.repeat||e.defaultPrevented||document.querySelector('dialog[open]'))return;
    const popup=Array.from(document.querySelectorAll<HTMLElement>(windowSelector)).reverse().find(el=>el.getClientRects().length);
    if(popup)close(popup,e);
  },{capture:true,signal});
}
