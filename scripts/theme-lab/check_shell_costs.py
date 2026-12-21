"""Exercise the shipped scripts in offline mobile hosts. No real accounts or network."""
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from check_native_shell import setup_page, start

SETUP = """() => {
  const c=window.c=SillyTavern.getContext(), s=c.extensionSettings.starmap_tools;
  s.shellEnabled=true;s.look=true;
  const events={};
  c.eventSource.on=(ev,f)=>(events[ev]??=[]).push(f);
  c.eventSource.makeFirst=(ev,f)=>(events[ev]??=[]).unshift(f);
  c.eventSource.makeLast=c.eventSource.on;
  c.SlashCommandParser.addCommandObject=cmd=>c.SlashCommandParser.commands[cmd.name]=cmd;
  c.saveChat=async()=>{};c.setExtensionPrompt=()=>{};
  window.fire=async(ev,...a)=>{for(const f of events[ev]||[])await f(...a)};
  const sample=document.querySelector('#chat>.mes').cloneNode(true);
  const chat=document.getElementById('chat'), original=c.chat[0];
  c.chat=[];chat.replaceChildren();
  window.add=()=>{
    const i=c.chat.length, el=sample.cloneNode(true);
    c.chat.push({...original,extra:{}});
    el.setAttribute('mesid',String(i));chat.querySelector('.last_mes')?.classList.remove('last_mes');
    el.classList.add('last_mes');chat.append(el);
  };
  for(let i=0;i<100;i++)add();
  const list=window.saves=document.getElementById('select_chat_div')||document.createElement('div');
  document.body.append(list);list.id='select_chat_div';list.hidden=true;
  window.saveRow=i=>'<div class="select_chat_block_wrapper"><div class="select_chat_block" file_name="'+i+'.jsonl"><small class="select_chat_block_filename">'+i+'.jsonl</small></div></div>';
  list.innerHTML=saveRow(0)+'<div id="third-party"></div>'+saveRow(1);
  s.chatNotes={['char:'+c.characters[c.characterId].avatar+'::1']:{alias:'我的备注',pinned:true}};
  window.applied=()=>Array.from(document.querySelector('link[rel=stylesheet]').sheet.cssRules)
    .map(r=>r.media?.mediaText||'').filter(v=>v.startsWith('not stn-paper-'));
}"""


def check(browser, host):
    t, errors = setup_page(browser, host, 390)
    paths = []
    t.on('request', lambda req: paths.append(urlsplit(req.url).path))
    t.evaluate(SETUP)
    start(t)
    t.wait_for_function("c.SlashCommandParser.commands.pwardrobe && c.SlashCommandParser.commands.stitcher")
    assert paths.count('/version') == 1
    assert '/api/avatars/get' not in paths
    assert not any('/chunk-wardrobe-' in p or '/chunk-stitcher-' in p for p in paths)
    assert t.evaluate("applied().length") == 0
    assert t.locator('#chat .stm-tts-mes-btn').count() == 100
    assert not t.locator('#select_chat_div .stm-chat-title-view').count()
    t.evaluate("saves.insertAdjacentHTML('beforeend',saveRow(2));saves.hidden=false")
    t.wait_for_function("saves.querySelectorAll('.stm-chat-title-view').length===3")
    assert t.evaluate("""()=>saves.children[1].id==='third-party' &&
      saves.firstElementChild.querySelector('.stm-chat-title-main').textContent==='我的备注' &&
      saves.firstElementChild.querySelector('.select_chat_block_filename').textContent==='1.jsonl'""")
    t.evaluate("""()=>{window.firstTitle=saves.querySelector('.stm-chat-title-main');
      saves.insertAdjacentHTML('beforeend',saveRow(3))}""")
    t.wait_for_function("saves.querySelectorAll('.stm-chat-title-view').length===4")
    assert t.evaluate("firstTitle===saves.querySelector('.stm-chat-title-main')")
    t.evaluate("saves.querySelector('.stn-chat-more').click()")
    t.get_by_role('menuitem', name='取消分支置顶').click()
    t.wait_for_function("saves.querySelector('.select_chat_block_filename').textContent==='0.jsonl'")
    assert t.evaluate("saves.children[1].id==='third-party'")
    t.evaluate("""async()=>{
      saves.hidden=true;
      for(const id of [5,6,7])document.querySelector('#chat>.mes[mesid="'+id+'"] .stm-tts-mes-btn').remove();
      await fire('MESSAGE_UPDATED',5);await fire('MESSAGE_UPDATED','6');
      add();await fire('CHARACTER_MESSAGE_RENDERED',100);
    }""")
    t.wait_for_function("document.querySelectorAll('#chat .stm-tts-mes-btn').length===100")
    assert t.evaluate("""()=>!!document.querySelector('#chat>.last_mes[mesid="100"] .stn-mes-swipes')
      && !document.querySelector('#chat>.mes[mesid="7"] .stm-tts-mes-btn')
      && document.querySelectorAll('#chat .stn-mes-swipes').length===1""")
    t.evaluate("fire('MORE_MESSAGES_LOADED')")
    t.wait_for_function("document.querySelectorAll('#chat .stm-tts-mes-btn').length===101")
    t.evaluate("""async()=>{
      c.chat.pop();document.querySelector('#chat>.last_mes').remove();
      document.querySelector('#chat>.mes[mesid="99"]').classList.add('last_mes');
      await fire('MESSAGE_DELETED',100);
    }""")
    t.wait_for_function("document.querySelector('#chat>.last_mes .stn-mes-swipes')")
    t.evaluate("""()=>{
      window.late=null;
      c.loadWorldInfo=name=>{ loads++;return name==='Other'
        ? new Promise(ok=>{window.late=ok})
        : Promise.resolve({entries:{0:{key:['新的关键词']}}}) };
      drawer(true);
    }""")
    t.wait_for_function("!!late && document.querySelectorAll('.stn-wi-sum').length===95")
    t.evaluate("""()=>{let sel=document.querySelector('#world_editor_select');sel.value='linked';
      sel.dispatchEvent(new Event('change',{bubbles:true}))}""")
    t.wait_for_function("document.querySelector('.stn-wi-sum')?.textContent.includes('新的关键词')")
    t.evaluate("late({entries:{0:{key:['旧的关键词']}}})")
    t.wait_for_timeout(100)
    assert t.evaluate("!document.querySelector('#WorldInfo').textContent.includes('旧的关键词')")
    t.evaluate("window.lastLoads=loads;drawer(false)")
    t.wait_for_timeout(120)
    t.evaluate("drawer(true)")
    t.wait_for_timeout(220)
    assert t.evaluate('loads===lastLoads')
    t.evaluate("""()=>{drawer(false);const s=c.extensionSettings.starmap_tools;
      const css=':root{--stn-template:paper;--stn-controls:shared;--stn-dock:floating}';
      window.setTheme=x=>{c.powerUserSettings.custom_css=x;document.querySelector('#custom-style').textContent=x};
      s.look=false;StarNavTools.setShellEnabled(false);setTheme(css);StarNavTools.setShellEnabled(true);
    }""")
    t.wait_for_function("applied().includes('not stn-paper-shared') && applied().includes('not stn-paper-floating')")
    t.evaluate("setTheme(':root{--stn-template:paper;--stn-dock:framed}')")
    t.wait_for_function("""applied().includes('not stn-paper-framed') &&
      !applied().some(q=>q.endsWith('shared')||q.endsWith('floating'))""")
    t.evaluate("setTheme('')")
    t.wait_for_function("applied().length===0")
    t.evaluate("c.SlashCommandParser.commands.stitcher.callback({},'manage_wb')")
    t.wait_for_function("document.getElementById('stm_ps_workbench_modal')?.isConnected")
    assert any('/chunk-stitcher-' in p for p in paths)
    t.evaluate("StarNavTools.openGlobal('personas')")
    t.wait_for_function("document.getElementById('stm_pw_wardrobe_modal')?.isConnected")
    assert any('/chunk-wardrobe-' in p for p in paths)
    assert '/api/avatars/get' in paths
    assert not errors, errors
    print(host, 'lazy editors, native titles, floor changes, stale books and theme switches OK', flush=True)
    t.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for host in ('trt', 'luker'):
            check(browser, host)
        browser.close()
