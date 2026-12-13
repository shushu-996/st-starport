// Read only an already loaded native character image. Never fetch an avatar,
// inspect the message body, or keep a process-wide copy of a private portrait.
type Host = {
  characterId?: number|string; groupId?: unknown;
  characters?: Record<string,{avatar?:string}>;
  eventTypes?: {CHAT_CHANGED?:string};
  eventSource?: {on?:(event:string,fn:()=>void)=>void; removeListener?:(event:string,fn:()=>void)=>void; off?:(event:string,fn:()=>void)=>void};
};

export function currentAvatar(host:Host|undefined) {
  const id=host?.characterId;
  if (!host || (host.groupId!=null && host.groupId!=='') || id==null || !/^\d+$/.test(String(id))) return;
  const name=host.characters?.[String(id)]?.avatar;
  return typeof name==='string' && name && name!=='none' ? name : undefined;
}

export function isCharacterImage(src:string, avatar:string, origin:string) {
  try {
    const u=new URL(src);
    if (origin==='null' || u.origin!==origin || u.username || u.password) return false;
    if (u.pathname.endsWith('/thumbnail')) return u.searchParams.get('type')==='avatar' && u.searchParams.get('file')===avatar;
    return decodeURIComponent(u.pathname).endsWith('/characters/'+avatar);
  } catch { return false; }
}

export function visiblePortrait():string|undefined {
  try {
    const avatar=currentAvatar(window.SillyTavern?.getContext());
    const chat=document.getElementById('chat');
    if (!avatar || !chat || !chat.isConnected) return;
    // StarPort moves the avatar into .ch_name on compact layouts. Do not
    // accept an img in user-authored markup or any nested message element.
    const rows=chat.querySelectorAll(':scope > .mes[mesid][is_user="false"]:not([is_system="true"]):not(.smallSysMes):not([type]:not([type=""]))');
    // A mobile full-screen sheet intentionally pauses #sheld painting.
    // Do not force it to lay out or reject its last loaded character.
    const covered=document.body.matches('.stn-shell.stn-sheet-open') && chat.closest('#sheld');
    for (let i=rows.length-1;i>=Math.max(0,rows.length-12);i--) {
      const img=rows[i].querySelector(':scope > .mesAvatarWrapper > .avatar > img, :scope > .mes_block > .ch_name > .mesAvatarWrapper > .avatar > img');
      if (!(img instanceof HTMLImageElement) || !img.complete || !img.naturalWidth || !img.naturalHeight ||
          !isCharacterImage(img.currentSrc,avatar,location.origin)) continue;
      if (!covered) {
        const r=img.getBoundingClientRect(), c=chat.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom<=Math.max(0,c.top) || r.top>=Math.min(innerHeight,c.bottom)
          || r.right<=Math.max(0,c.left) || r.left>=Math.min(innerWidth,c.right) || getComputedStyle(img).visibility!=='visible') continue;
      }
      const canvas=document.createElement('canvas');
      const scale=Math.min(1,960/Math.max(img.naturalWidth,img.naturalHeight));
      canvas.width=Math.max(1,Math.round(scale*img.naturalWidth));
      canvas.height=Math.max(1,Math.round(scale*img.naturalHeight));
      try {
        const ctx=canvas.getContext('2d');
        if (!ctx) return;
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        return canvas.toDataURL('image/jpeg',0.92);
      } finally { canvas.width=canvas.height=1; }
    }
  } catch { /* Host switched, image unreadable or unavailable: use the fixture. */ }
}

export function closeOnChatChange(close:()=>void, signal:AbortSignal) {
  window.addEventListener('pagehide',close,{once:true,signal});
  try {
    const c:Host|undefined=window.SillyTavern?.getContext();
    const event=c?.eventTypes?.CHAT_CHANGED, bus=c?.eventSource;
    const remove=bus?.removeListener ?? bus?.off;
    if (!event || !bus?.on || !remove) return;
    bus.on(event,close);
    signal.addEventListener('abort',()=>remove.call(bus,event,close),{once:true});
  } catch { /* Hosts without chat events still release the iframe on close. */ }
}
