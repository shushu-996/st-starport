from pathlib import Path
import sys
sys.path.insert(0,str(Path('scripts/theme-lab').resolve()))
from check import *
from types import SimpleNamespace
args=SimpleNamespace(dist=Path('dist'),theme=Path('test-themes/starletters/mini.stheme'),icons_public=None,luker_public=None,ink="frost",host='luker',dpr=1,portraits=None,fufu=False)
theme,route,mount,_=offline_fixture(args)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 tab=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 tab.route('**/*',route);tab.on('pageerror',lambda e:print('ERROR',str(e)[:180]))
 tab.set_default_timeout(4000)
 mount(tab,'chat',theme);tab.evaluate("lab.show('chat','sample-chat',true)")
 tab.wait_for_timeout(550)
 print(tab.evaluate("document.body.className"))
 tab.evaluate("""()=>{let d=document.createElement('div');d.style.cssText='height:100dvh;flex:none;width:1px';document.body.prepend(d)}""")
 tab.evaluate('lab.compass.value={...lab.compass.value,enabled:true}')
 for tone in ['frost','dark','twilight']:
  tab.evaluate("v=>lab.setPaper(v)",tone)
  for entry in ['nav','card','nav']:
   tab.locator('.sp-pin').wait_for()
   if entry=='card':
    tab.locator('.sp-pin').tap()
    tab.locator('.sp-rail [data-entry=card]').tap()
   else:tab.locator('.stm-inspector-toggle:visible').first.tap()
   tab.locator('.stn-panel').wait_for()
   tab.wait_for_timeout(650)
   pos=tab.evaluate("""()=>{let e=document.querySelector('.stn-panel');return [getComputedStyle(e).position,e.getBoundingClientRect().top,e.contains(document.elementFromPoint(180,340)),!!document.querySelector('.sp-pin')]}""")
   print(tone,entry,pos,flush=True)
   assert pos==['fixed',0,True,False]
   tab.get_by_role('button',name='关闭右栏').first.tap()
   tab.locator('.sp-pin').wait_for()
