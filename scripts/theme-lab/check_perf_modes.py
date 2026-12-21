"""Offline integration check against the public bundle. No account or live settings needed."""
from playwright.sync_api import sync_playwright
from check_native_shell import setup_page, start

# ST's two consumers run in /script.js. Other callers see the native values.
HOST = """
const power_user = SillyTavern.getContext().powerUserSettings;
export async function printMessages() {
  const count = power_user.chat_truncation || Number.MAX_SAFE_INTEGER;
  return Math.min(count, 300);
}
export function showMoreMessages() { return power_user.chat_truncation; }
export class StreamingProcessor {
  async generate() { await Promise.resolve(); return power_user.streaming_fps; }
}
export function snapshot() { return JSON.parse(JSON.stringify({ power_user })).power_user; }
"""


def check(browser, host, width, native=True):
    t, errors = setup_page(browser, 'luker' if host == 'luker' else 'trt', width)
    t.route('**/script.js', lambda r: r.fulfill(content_type='text/javascript', body=HOST))
    t.evaluate('''async ([host,native])=>{
      if (host==='normal') delete window.__TAURITAVERN__;
      if (host==='managed') window.__TAURITAVERN__.api={chatSurface:{isManagedOwnershipRequired:()=>true}};
      const c=SillyTavern.getContext(), s=c.extensionSettings.starmap_tools;
      if(!native) s.perfNativeEnabled=false;
      s.performanceTools={gpu:true,cards:true,keep:1};
      const h=await import('/script.js');
      window.pu=c.powerUserSettings;
      window.readLimits=async()=>[await h.printMessages(),await new h.StreamingProcessor().generate()];
      window.togglePerf=id=>document.getElementById('stn_perf_'+id).click();
      window.stored=()=>{
        const a=h.snapshot(),b=structuredClone(pu);
        return [a.chat_truncation,a.streaming_fps,b.chat_truncation,b.streaming_fps,h.showMoreMessages()];
      };
      const chat=document.getElementById('chat');
      const sample=chat.querySelector('.mes').cloneNode(true);
      for(let i=1;i<20;i++){
        const floor=sample.cloneNode(true);
        floor.setAttribute('mesid',i);
        floor.classList.remove('last_mes');
        floor.querySelector('.mes_text').innerHTML='<table><tbody><tr><td>历史内容</td></tr></tbody></table>';
        chat.prepend(floor);
      }
    }''', [host, native])
    start(t)
    t.wait_for_selector('#stn_perf_native', state='attached')
    t.wait_for_timeout(360)
    owns = host in ('normal','trt')
    limits = ([28,15] if width < 600 else [64,60]) if owns else [100,60]
    def expect_limits(expected):
        actual=t.evaluate('readLimits()')
        assert actual == expected, (host,width,native,actual,expected)
    assert t.locator('#stn_perf_native').is_checked()==native
    assert t.evaluate("document.getElementById('stn_perf_load').closest('label').hidden") == (not owns)
    expect_limits(limits if native else [100,60])
    assert t.evaluate("stored()")==[100,60,100,60,100]
    assert t.evaluate("document.querySelector('link[rel=stylesheet]').sheet.disabled")
    assert not t.locator('.stn-nav,.stn-sheet-head,#stn-composer-bar').count()
    assert t.locator('.stm-mes-hibernate').count()==(12 if native and host!='managed' else 0)
    if native and host!='managed':
        assert t.evaluate("getComputedStyle(document.querySelector('.stm-perf-fold')).display==='none'")
    if native:
        t.evaluate("togglePerf('native')")
    expect_limits([100,60])
    assert t.evaluate("!document.documentElement.classList.contains('stm-perf-gpu')")
    assert not t.locator('.stm-perf-fold,.stm-perf-reveal,.stm-mes-hibernate').count()
    assert t.evaluate("Object.getOwnPropertyDescriptor(pu,'chat_truncation').value===100")
    t.evaluate('StarNavTools.setShellEnabled(true)')
    t.wait_for_selector('.stn-nav')
    expect_limits(limits)
    if owns:
        t.evaluate("togglePerf('load')")
        expect_limits([100,limits[1]])
        t.evaluate("togglePerf('load');togglePerf('stream')")
        expect_limits([limits[0],60])
        t.evaluate("togglePerf('stream');pu.chat_truncation=10;pu.streaming_fps=5")
        expect_limits([10,5])
        t.evaluate('pu.chat_truncation=0;pu.streaming_fps=30')
        expect_limits([limits[0],15 if width<600 else 30])
        assert t.evaluate("stored()")==[0,30,0,30,0]
        t.evaluate("pu.chat_truncation=100;pu.streaming_fps=60;togglePerf('engine')")
        expect_limits([100,60])
        t.evaluate("togglePerf('engine')")
        expect_limits(limits)
    t.evaluate('StarNavTools.setShellEnabled(false)')
    expect_limits([100,60])
    t.evaluate("togglePerf('native')")
    expect_limits(limits)
    assert not errors, errors
    t.close()
    print(host,width,'native initially',native,'OK',flush=True)


def check_saved_preferences(browser):
    def fresh(saved):
        t, errors = setup_page(browser, 'trt', 390)
        t.route('**/script.js', lambda r: r.fulfill(content_type='text/javascript', body=HOST))
        t.evaluate('''async saved=>{
          const c=SillyTavern.getContext();
          Object.assign(c.extensionSettings.starmap_tools,saved.prefs);
          Object.assign(c.powerUserSettings,saved.raw);
          const h=await import('/script.js');
          window.readLimits=async()=>[await h.printMessages(),await new h.StreamingProcessor().generate()];
        }''', saved)
        start(t)
        t.wait_for_selector('#stn_perf_native', state='attached')
        return t, errors

    t, errors = fresh({})
    t.evaluate('''()=>{
      const pu=SillyTavern.getContext().powerUserSettings;
      pu.chat_truncation=93;
      pu.streaming_fps=45;
      document.getElementById('stn_perf_load').click();
      document.getElementById('stn_perf_native').click();
    }''')
    saved = t.evaluate('''()=>{
      const c=SillyTavern.getContext();
      return JSON.parse(JSON.stringify({prefs:c.extensionSettings.starmap_tools, raw:c.powerUserSettings}));
    }''')
    assert saved['raw']['chat_truncation']==93 and saved['raw']['streaming_fps']==45
    assert not errors, errors
    t.close()
    t, errors = fresh(saved)
    assert not t.locator('#stn_perf_native').is_checked()
    assert not t.locator('#stn_perf_load').is_checked()
    assert t.locator('#stn_perf_stream').is_checked()
    assert t.evaluate("readLimits()")==[93,45]
    t.evaluate("StarNavTools.setShellEnabled(true)")
    assert t.evaluate("readLimits()")==[93,15]
    t.evaluate("StarNavTools.setShellEnabled(false)")
    assert t.evaluate("readLimits()")==[93,45]
    assert not errors, errors
    t.close()
    t, errors = fresh({'prefs':{'perfFloorWindowEnabled':False}})
    assert not t.locator('#stn_perf_load').is_checked()
    assert t.evaluate("readLimits()")==[100,15]
    assert not errors, errors
    t.close()
    print('Saved preferences, native edits, and old window opt-out OK', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        for host in ('normal','trt','managed','luker'):
            for width in (390,1280):
                check(browser,host,width)
        check(browser,'normal',390,False)
        check_saved_preferences(browser)
        browser.close()
