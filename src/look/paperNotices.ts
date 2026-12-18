// Toastr recreates its container after the last notice. Observe only its
// direct children and mount points, never the chat or entire DOM subtree.
export function watchPaperNotices(doc:Document, drawings:readonly string[]) {
  let next=0;
  if(!drawings.length)return;
  const touched=new WeakSet<Element>();
  let container:Element|null=null;
  const decorate=(node:Node)=>{
    if(!(node instanceof HTMLElement)||touched.has(node)||
       !node.matches('.toast,.luker-toast,.toast-info,.toast-error,.toast-success,.toast-warning'))return;
    touched.add(node);
    node.dataset.stnNoticeArt=drawings[next];
    next=(next+1)%drawings.length;
  };
  const notices=new MutationObserver(records=>{
    for(const record of records)record.addedNodes.forEach(decorate);
  });
  const bind=()=>{
    const current=doc.getElementById('toast-container');
    if(current===container)return;
    notices.disconnect();
    container=current;
    if(!container)return;
    Array.from(container.children).reverse().forEach(decorate);
    notices.observe(container,{childList:true});
  };
  const roots=new MutationObserver(bind);
  // Luker can create its very first toast inside an already-open modal.
  // Track its direct children only, without decorating the dialog itself.
  function mounts(event?:Event){
    if(event && !(event.target instanceof HTMLDialogElement))return;
    roots.disconnect();
    roots.observe(doc.body,{childList:true});
    doc.querySelectorAll('dialog[open]').forEach(dialog=>roots.observe(dialog,{childList:true}));
    bind();
  }
  doc.addEventListener('toggle',mounts,true);
  doc.addEventListener('close',mounts,true);
  mounts();
  return ()=>{
    doc.removeEventListener('toggle',mounts,true);
    doc.removeEventListener('close',mounts,true);
    roots.disconnect();notices.disconnect();
    container?.querySelectorAll('[data-stn-notice-art]').forEach(el=>el.removeAttribute('data-stn-notice-art'));
  };
}
