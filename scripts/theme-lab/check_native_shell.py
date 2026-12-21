"""Offline smoke test for the built extension, including switches made in one page."""
import base64
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FIX = ROOT / 'src/ui/pages/nativePreview'
SITE = 'https://preview.invalid'
EXT = '/scripts/extensions/third-party/st-starport/'
MANIFEST = json.loads((ROOT / 'manifest.json').read_text('utf8'))
PICS = re.findall(r'data:image/webp;base64,[\w+/=]+', (FIX / 'avatars.ts').read_text('utf8'))


def serve(route):
    path = urlsplit(route.request.url).path
    if route.request.url == SITE + '/':
        return route.fulfill(content_type='text/html', body='''<!doctype html><html><head>
          <meta name="viewport" content="width=device-width,initial-scale=1">
          <style id="custom-style">#send_textarea{user-select:auto}#toast-container{z-index:87}</style>
          </head><body><div id="bg1"></div><div id="top-bar"></div>
          <div style="display:none" id="extensionsMenu"></div><div id="toast-container"></div></body></html>''')
    if path.startswith(EXT):
        name = path[len(EXT):]
        if name == 'manifest.json' or re.fullmatch(r'dist/[\w.-]+', name):
            file = ROOT / name
            if file.is_file():
                return route.fulfill(path=file)
    if path.endswith('.js'):
        return route.fulfill(body='export default {};', content_type='text/javascript')
    if path.endswith(('.png', '.jpg', '.webp')) or 'thumbnail' in path:
        return route.fulfill(body=base64.b64decode(PICS[0].split(',')[1]), content_type='image/webp')
    return route.fulfill(json=[])


SETUP = """host=>{
  hostDrawers();
  const c=SillyTavern.getContext();
  c.extensionSettings.starmap_tools={shellEnabled:false, useNativeStDrawers:true, floorDisplay:{number:true}};
  c.accountStorage=localStorage;
  c.powerUserSettings.mesIDDisplay_enabled=false;
  document.body.classList.add('no-mesIDDisplay');
  c.powerUserSettings.chat_truncation=100;
  c.powerUserSettings.streaming_fps=60;
  c.eventSource.once=c.eventSource.makeFirst=c.eventSource.makeLast=()=>{};
  c.eventTypes=new Proxy({},{get:(_,key)=>key});
  c.SlashCommandParser={commands:{},addCommandObject(){}};
  c.SlashCommand={fromProps:x=>x};
  if(host==='trt')window.__TAURITAVERN__={abiVersion:2};
  else window.Luker={};
  window.hostBack=window.loads=0;
  if (host==='trt') window.__TAURITAVERN_HANDLE_BACK__=()=>{hostBack++;return true};
  const updates=[];
  c.eventSource.on=(name,fn)=>{if(name==='WORLDINFO_UPDATED')updates.push(fn)};
  const globals=document.createElement('select');
  globals.id='world_info';
  globals.multiple=true;
  globals.add(new Option('User choice','7',true,true));
  document.body.append(globals);
  window.nativeUpdate=()=>{
    globals.options[0].selected=true;
    updates.forEach(fn=>fn('Some unrelated book'));
    return updates.length>0 && globals.value==='7';
  };
  document.getElementById('extensions-settings-button').insertAdjacentHTML('beforeend',
    '<div class="drawer-content closedDrawer" id="rm_extensions_block"><div class="extensions_block"><div id="extensions_settings"></div></div></div>');
  document.getElementById('WI-SP-button').insertAdjacentHTML('beforeend',
    '<div class="drawer-content closedDrawer" id="WorldInfo"><div id="world_popup"><div class="world_popup_primary_toolbar"></div><select id="world_editor_select"></select><div id="world_popup_entries_list"></div></div></div>');
  const select=document.getElementById('world_editor_select');
  select.add(new Option('Other','other',true,true));
  const book=c.characters[0].data.extensions.world;
  select.add(new Option(book,'linked'));
  window.foreign=document.createElement('div');
  foreign.className='drawer';
  foreign.innerHTML='<div class="drawer-toggle">Foreign</div><div class="drawer-content closedDrawer"></div>';
  document.getElementById('top-settings-holder').append(foreign);
  window.drawer=open=>{
    const panel=document.getElementById('WorldInfo');
    panel.classList.toggle('openDrawer',open);
    panel.classList.toggle('closedDrawer',!open);
  };
  c.loadWorldInfo=async()=>{loads++;return {entries:{0:{key:['abc']}}}};
  const row='<div class="world_entry" uid="0"><form><div class="inline-drawer"><div class="inline-drawer-header"><div class="world_entry_thin_controls"><i class="inline-drawer-icon down"></i></div></div></div></form></div>';
  document.getElementById('world_popup_entries_list').innerHTML=row.repeat(95);
  window.nativeState=()=>[
    document.querySelectorAll('#top-settings-holder .stn-sheet-head,.stn-wi-sum,.stm-wi-tools-toggle,.stm-ext-search-row,#stn-composer-entry,#stn-composer-bar,.stn-mes-actions,.stn-world-loaded').length,
    document.body.classList.contains('stn-open-modal'),getComputedStyle(document.getElementById('toast-container')).zIndex,
    c.powerUserSettings.chat_truncation,c.powerUserSettings.streaming_fps,
    document.getElementById('stn-native-entry').sheet.disabled,
    document.querySelector('link[rel=stylesheet]').sheet.disabled
  ];
}"""


def setup_page(browser, host, width):
    t = browser.new_page(viewport={'width':width,'height':844}, has_touch=width<600,
                         is_mobile=width<600, service_workers='block')
    t.set_default_timeout(6000)
    errors = []
    t.on('pageerror', lambda err: errors.append(str(err)))
    t.route('**/*', serve)
    if host == 'luker':
        t.route('**/scripts/personas.js', lambda r: r.fulfill(content_type='text/javascript', body='''
          export let user_avatar = 'example.png';
          export function setCharacterDedicatedPersonaEntries() { window.cardWrites++; return false; }
          export async function setUserAvatar(id) { user_avatar = id; }
        '''))
    t.goto(SITE + '/')
    t.add_style_tag(content=(FIX / (host+'.css.txt')).read_text('utf8'))
    t.add_style_tag(url=EXT+MANIFEST['css'])
    markup = (FIX / (host+'.html.txt')).read_text('utf8').replace('__LEFT__','closed').replace('__RIGHT__','closed')
    t.evaluate((HERE / 'host.js').read_text('utf8'), dict(pics=PICS, name='Native', world={'entries':{}}, flavor=host, host=markup))
    t.evaluate(SETUP, host)
    return t, errors


def start(t):
    t.add_script_tag(url=EXT+MANIFEST['js'], type='module')
    t.wait_for_function('!!window.StarNavTools')


def check(browser, host, width):
    t, errors = setup_page(browser, host, width)
    start(t)
    for cycle in range(3):
        t.wait_for_function("document.querySelector('link[rel=stylesheet]').sheet.disabled")
        t.evaluate("drawer(true)")
        assert t.evaluate("nativeUpdate()")
        if host == 'luker':
            assert t.evaluate("typeof window.__TAURITAVERN_HANDLE_BACK__==='undefined'")
        elif cycle:
            assert t.evaluate("(()=>{hostBack=0;return __TAURITAVERN_HANDLE_BACK__() && hostBack===1})()")
        t.wait_for_timeout(140)
        state = t.evaluate("nativeState()")
        assert state == [0, False, '87', 100, 60, False, True], state
        assert t.evaluate('loads') == cycle
        assert t.evaluate("document.body.classList.contains('no-mesIDDisplay') && !SillyTavern.getContext().powerUserSettings.mesIDDisplay_enabled")
        assert t.locator('#world_editor_select').input_value() == ('other' if cycle < 2 else 'linked')
        assert t.evaluate("!foreign.id && !foreign.querySelector('.stn-ext-drawer,.stn-sheet-head')")
        assert t.evaluate("!document.body.matches('.stn-compact,.stn-shell,.stn-shell-ready')")
        assert t.evaluate("!document.documentElement.style.getPropertyValue('--stn-full-vh')")
        assert t.evaluate("getComputedStyle(document.getElementById('send_textarea')).userSelect==='auto'")
        if cycle == 1:
            t.evaluate("document.getElementById('world_editor_select').selectedIndex=-1")
        t.evaluate("drawer(false)")
        t.evaluate('StarNavTools.setShellEnabled(true)')
        t.wait_for_selector('.stn-nav', state='visible')
        assert t.locator('#WorldInfo > .stn-sheet-head').count() == 1
        assert t.evaluate("!document.body.classList.contains('no-mesIDDisplay') && !SillyTavern.getContext().powerUserSettings.mesIDDisplay_enabled")
        assert t.locator('.stm-ext-search-row').count() == 1
        assert t.evaluate('loads') == cycle
        assert t.evaluate("nativeUpdate()")
        if width < 600 and cycle == 0:
            t.locator('.stn-nav-menu').tap()
            t.wait_for_selector('.stn-left-scrim')
            if host == 'trt':
                assert t.evaluate('__TAURITAVERN_HANDLE_BACK__() && hostBack===0')
            else:
                t.locator('.stn-left button[title="关闭侧栏"]').tap()
            t.wait_for_selector('.stn-left-scrim', state='detached')
        t.evaluate('drawer(true)')
        t.wait_for_function("document.querySelectorAll('.stn-wi-sum').length===95")
        assert t.locator('#world_editor_select').input_value() == ('other' if cycle == 0 else 'linked')
        assert t.evaluate("!!foreign.querySelector('.stn-ext-drawer .stn-sheet-head')")
        t.evaluate("foreign.remove()")
        assert t.evaluate('loads') == cycle + 1
        t.evaluate('StarNavTools.setShellEnabled(false)')
        t.wait_for_function("document.querySelector('link[rel=stylesheet]').sheet.disabled")
        assert t.locator('#WorldInfo.openDrawer').count() == 1
        assert t.locator('#chat .stn-mes-meta,#chat[data-stn-portrait],#chat .stn-turn-sky').count() == 0
        assert t.evaluate("!foreign.id && !foreign.querySelector('.stn-ext-drawer,.stn-sheet-head')")
        t.evaluate("document.getElementById('top-settings-holder').append(foreign)")
    t.evaluate('drawer(false)')
    t.evaluate('StarNavTools.openPanel("card")')
    t.wait_for_selector('.stn-dock .stn-titlebar-x', state='visible')
    assert t.evaluate("!document.querySelector('link[rel=stylesheet]').sheet.disabled")
    t.locator('.stn-dock .stn-titlebar-x').click()
    t.wait_for_function("document.querySelector('link[rel=stylesheet]').sheet.disabled")
    assert not errors, errors
    print(host, width, 'OK', flush=True)
    t.close()


def check_library(browser):
    t, errors = setup_page(browser, 'luker', 390)
    requests = []
    t.on('request', lambda req: requests.append(urlsplit(req.url).path))
    t.evaluate('''()=>{
      window.c=SillyTavern.getContext();
      const sample=c.characters[0];
      const now=Date.now();
      c.characters=Array.from({length:600},(_,i)=>({...sample,name:'角色'+i,avatar:i+'.png',date_added:now+i}));
      c.characters[0].data=structuredClone(sample.data);
      c.characters[0].data.extensions.luker={dedicated_personas:[
        {name:'专属甲',avatar:'a.png'}, {name:'专属乙',avatar:'b.png'}
      ]};
      window.cardWrites=0;
      window.saves={};
      window.current='第一档';
      c.getCurrentChatId=()=>current;
      c.saveMetadata=async()=>{saves[current]=c.chatMetadata.persona};
      c.powerUserSettings.persona_allow_multi_connections=false;
      c.powerUserSettings.personas['extra.png']='全局丙';
      c.powerUserSettings.personas['four.png']='全局丁';
      window.thumbCount=0;
      const thumb=c.getThumbnailUrl;
      c.getThumbnailUrl=(k,f)=>{if(k==='avatar')thumbCount++;return thumb(k,'0.png')};
    }''')
    start(t)
    t.evaluate('StarNavTools.setShellEnabled(true)')
    t.wait_for_selector('.stn-nav')
    t.wait_for_timeout(350)
    assert t.locator('.stn-left .stn-recent-row').count() == 0
    assert t.evaluate('thumbCount<20 && c.powerUserSettings.chat_truncation===100 && c.powerUserSettings.streaming_fps===60')
    t.locator('.stn-nav-menu').tap()
    t.wait_for_function("document.querySelectorAll('.stn-left .stn-recent-row').length===40")
    expect(t.locator('.stn-recent-name').first).to_have_text('角色599', use_inner_text=True)
    t.locator('.stn-recent').evaluate('list=>list.scrollTop=list.scrollHeight')
    t.wait_for_function("document.querySelectorAll('.stn-left .stn-recent-row').length>=80")
    t.locator('.stn-left button[title="关闭侧栏"]').tap()
    t.wait_for_function("!document.querySelector('.stn-left .stn-recent-row')")
    def pick(action, name):
        t.locator('.stn-nav-persona').tap()
        t.locator('.stm-pquick-foot').get_by_text(action, exact=True).tap()
        t.locator('.stm-pquick-row').filter(has_text=name).tap()
        t.wait_for_selector('.stm-pquick-card', state='detached')
    pick('锁本档', '专属乙')
    pick('绑本卡', '全局丙')
    pick('绑本卡', '全局丁')
    assert t.evaluate("c.chatMetadata.persona==='b.png' && !c.powerUserSettings.persona_allow_multi_connections")
    t.evaluate("current='第二档';c.chatMetadata={}")
    pick('锁本档', '专属甲')
    assert t.evaluate('saves') == {'第一档':'b.png','第二档':'a.png'}
    assert t.evaluate("['extra.png','four.png'].every(id=>c.extensionSettings['st-persona-wardrobe'].profiles[id].boundCharacters.includes('角色0'))")
    assert t.evaluate("cardWrites===0 && c.characters[0].data.extensions.luker.dedicated_personas.length===2")
    t.evaluate('c.characterId=undefined;StarNavTools.setShellEnabled(true)')
    t.wait_for_selector('.stn-hcard')
    t.locator('.stn-home-search input').fill('角色')
    t.wait_for_timeout(300)
    t.locator('.stn-home-manage').tap()
    t.locator('.stn-manage-bar').get_by_text('全选', exact=True).tap()
    t.wait_for_function("document.querySelector('.stn-manage-count')?.textContent.includes('600')")
    assert t.locator('.stn-hcard').count() == 60
    t.locator('.stn-home-manage').tap()
    t.locator('.stn-home-search input').fill('角色598')
    t.wait_for_function("document.querySelectorAll('.stn-hcard').length===1")
    assert '角色598' in t.locator('.stn-hcard-name').inner_text()
    assert '/api/chats/recent' not in requests
    assert '/api/characters/chats' not in requests
    assert not any(path.startswith('/user/files/stn-mem-') for path in requests)
    assert not errors, errors
    print('600 cards, full selection, independent chat locks and no background history scan OK', flush=True)
    t.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for flavor in ('trt','luker'):
            for size in (390,1280):
                check(browser,flavor,size)
        check_library(browser)
        browser.close()
