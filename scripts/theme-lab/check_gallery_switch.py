"""Offline checks for old swipe archives, disabled chat art and late image HEAD responses."""
from playwright.sync_api import sync_playwright
from check_native_shell import setup_page, start

SETUP = """on => {
  const c=window.c=SillyTavern.getContext();
  c.getCurrentChatId=()=>c.chatId;
  Object.assign(c.extensionSettings.starmap_tools,{shellEnabled:true,illust:{enabled:on,autoGenerate:false}});
  c.chatMetadata={}; c.chatId='A'; c.saveMetadata=async()=>{}; c.saveChat=async()=>{};
  c.setExtensionPrompt=()=>{};
  const handlers={};
  c.eventSource.on=(k,f)=>(handlers[k]??=[]).push(f);
  c.eventSource.makeFirst=(k,f)=>(handlers[k]??=[]).unshift(f);
  c.eventSource.makeLast=c.eventSource.on;
  window.fire=async(k,...args)=>{for(const fn of handlers[k]||[])await fn(...args)};
  window.art=id=>({id,imageUrl:'/user/images/'+id+'.png',swipeId:0,plan:{
    captionZh:'海边',anchorText:'明天去海边走走吧。',cast:'scenery',sceneTags:'blue sea',interactionTags:''},
    assembled:{},width:100,height:140,collapsed:false});
  window.archive=()=>c.chatMetadata.starmap_chat_gallery_archive?.map(r=>r.item.id)||[];
  window.raw=structuredClone(c.chat[0]); c.chat[0].extra={starmap_illust:[art('cover')]};
  if(!on){
    c.chat.push({...raw,extra:{starmap_illust_history:[art('before')]},
      swipe_info:[{}, {extra:{starmap_illust:[art('swipe')]}}]});
  }
  const native=window.fetch;
  window.headCount=0;window.release=null;
  window.fetch=(url,opts)=>{
    if(opts?.method==='HEAD' && String(url).includes('/user/images/')){
      headCount++;
      if(c.chatId==='A')return new Promise(done=>{window.release=()=>done(new Response(null,{status:404}))});
      return Promise.resolve(new Response(null,{status:200}));
    }
    return native(url,opts);
  };
}"""


def check(browser, host, enabled):
    t, errors = setup_page(browser, host, 390)
    t.evaluate(SETUP, enabled)
    start(t)
    if not enabled:
        t.wait_for_function("archive().includes('swipe') && archive().includes('before')")
        assert t.evaluate("!archive().includes('cover')")
        t.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        t.wait_for_timeout(1400)
        assert t.evaluate("headCount===0")
        t.evaluate("c.chat.pop();fire('MESSAGE_DELETED',1)")
        t.wait_for_function("archive().includes('cover')")
        assert t.evaluate("archive().length===3")
    else:
        t.wait_for_function("!!release && archive().includes('cover')")
        t.evaluate("""async()=>{
          c.chatId='B'; c.chatMetadata={};
          c.chat[0]={...raw,extra:{starmap_illust:[art('cover')]}};
          await fire('CHAT_CHANGED','B');
          release();
        }""")
        t.wait_for_function("headCount>=2")
        assert t.evaluate("archive().includes('cover') && c.chat[0].extra.starmap_illust[0].id==='cover'")
        t.evaluate("""async()=>{
          c.chat[0].swipe_id=1;c.chat[0].swipe_info=[{extra:{}},{extra:{}}];
          await fire('MESSAGE_SWIPED',0,{previousSwipeId:0,pendingGeneration:true});
        }""")
        t.wait_for_function("!document.querySelector('.stm-illust-card')")
        assert t.evaluate("""archive().includes('cover') &&
          c.chat[0].swipe_info[0].extra.starmap_illust[0].id==='cover' &&
          !c.chat[0].extra.starmap_illust""")
    assert not errors, errors
    print(host, 'enabled' if enabled else 'disabled', 'archive and stale result checks OK', flush=True)
    t.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for host in ('luker', 'trt'):
            for enabled in (True, False):
                check(browser, host, enabled)
        browser.close()
