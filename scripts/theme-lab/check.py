"""Build an offline Starport component comparison. No running tavern or user data."""
import argparse, base64, html, json, re, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FIX = ROOT/'src/ui/pages/nativePreview'
MODULES = 'looks regex models cards illust voice notebook wishes settings backup scripts plugins memory personas presets worlds'.split()
EXTRA = 'shelf left chat right rail options extensions toast drawer'.split()
def read(p):
    return p.read_text('utf-8')

def source(path):
    if not path:
        return b'', None, '原生', 'native'
    if path.suffix == '.css':
        return path.read_bytes(), None, path.stem, 'custom'
    entries = json.loads(read(path.parent.parent/'catalog.json'))
    for entry in entries:
        for variant in entry['variants']:
            if (path.parent.parent/variant['file']).resolve() == path.resolve():
                return path.read_bytes(),variant,entry['name']+' · '+variant['variant'],entry['id']
    raise ValueError('所选 .stheme 不在本地 catalog.json')

def check_transitions(tab,w,h):
    """Test the existing chat, including a real resize rather than a clean reload."""
    row=tab.locator('.stn-mes-meta').first
    tab.evaluate('()=>{lab.setTokensOn(false);lab.setFloorOn(false);lab.setTimestampsOn(false)}')
    assert not row.is_visible(), '关闭统计后仍然画空行'
    tab.evaluate("""()=>{lab.setTokensOn(true);lab.setFloorOn(true);lab.setTimestampsOn(true);
      const m=SillyTavern.getContext().chat[0]; m.extra={};m.mes='换一条示例消息';
      lab.refresh();lab.refresh()}""")
    assert '约' in row.inner_text() and row.locator('[data-paper-field=tokens]').count()==1
    tab.evaluate("""()=>{const m=SillyTavern.getContext().chat[0];
      m.extra={stn_usage:{output:1583}};m.send_date='2026-12-10 @12h 07m 00s';lab.refresh()}""")
    assert '1,583 Token' in row.inner_text() and '12:07' in row.inner_text()
    try:
        for width,height in [(600,850),(601,850),(768,1024),(1180,820),(1440,900),(1441,900),(390,844)]:
            tab.set_viewport_size({'width':width,'height':height})
            tab.wait_for_timeout(280)
            ready=tab.evaluate('lab.ready()')
            assert ready==(width<=1440), '切换宽度失败 '+str(width)
            if ready:
                tab.evaluate('lab.refresh()')
                assert tab.locator('[data-paper-field=tokens]:visible').count()==1
                assert tab.locator('#send_textarea').is_visible()
        for layout in ('stack','row','center'):
            tab.evaluate('v=>document.documentElement.dataset.fufuHeader=v',layout)
            assert tab.locator('.stm-save-pill span').first.evaluate("e=>getComputedStyle(e).fontFamily.includes('FufuCloudASoft')&&getComputedStyle(e).fontStyle==='normal'")
    finally:
        tab.set_viewport_size({'width':w,'height':h})

def run(args):
    bundle = subprocess.check_output(['node',str(HERE/'bundle.cjs')],cwd=ROOT).decode()
    portraits = re.findall(r'data:image/webp;base64,[\w+/=]+',read(FIX/'avatars.ts'))
    if args.portraits:
        portraits = ['data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted(args.portraits.glob('*.webp'))[:8]] or portraits
    css = read((args.dist or ROOT/'dist')/'style.css')
    host_css = read(FIX/(args.host+'.css.txt')) + read(FIX/'extraSymbols.css.txt')
    host_html = read(FIX/(args.host+'.html.txt'))
    data,variant,name,theme=source(args.theme)
    if args.fufu:
        theme='fufu'
    out=args.out
    out.mkdir(parents=True,exist_ok=True)
    results=[]
    def route(r):
        path=r.request.url
        if path=='https://preview.invalid/':
            return r.fulfill(body='<!doctype html><html data-stm-surface="dark" style="--SmartThemeBodyColor:white;--SmartThemeBlurTintColor:#171717;--SmartThemeBorderColor:#353535;--stnd-bg1:#171717;--stnd-text1:#eee;--stnd-accent:orange;--shadowWidth:2"><head><meta charset="utf-8"><style id="custom-style"></style></head><body class="stn-shell stn-shell-ready stn-ink-light no-timestamps no-tokenCount no-mesIDDisplay"><div id="stn-shell-root"></div></body></html>',content_type='text/html;charset=utf-8')
        if path=='https://preview.invalid/candidate':
            return r.fulfill(body=data)
        if path=='https://preview.invalid/dist/style.css':
            return r.fulfill(body=css,content_type='text/css;charset=utf-8')
        if path=='https://preview.invalid/fonts/FufuCloudASoft.woff2':
            return r.fulfill(path=ROOT/'fonts/FufuCloudASoft.woff2',content_type='font/woff2')
        if path.endswith('.js'):
            return r.fulfill(body='export default {};',content_type='application/javascript')
        if path.endswith(('.png','.webp','.jpg')) or '/thumbnail' in path:
            index = re.search(r'(\d+)\.png',path)
            pic = portraits[int(index[1])%len(portraits) if index else 0]
            return r.fulfill(body=base64.b64decode(pic.split(',')[1]),content_type='image/webp')
        return r.fulfill(body='[]',content_type='application/json')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=args.channel)
        for size in args.sizes:
            w,h=map(int,size.split('x'))
            for label in (['native',theme] if args.compare and theme!='native' else [theme]):
                tab=browser.new_page(viewport={'width':w,'height':h},has_touch=not args.mouse,service_workers='block')
                tab.route('**/*',route)
                tab.set_default_timeout(4000)
                errors=[]
                tab.on('pageerror', lambda e:errors.append(str(e)[:200]))
                for page in args.pages:
                    errors.clear()
                    title=f'{label}-{args.ink}-{size}-{page}'
                    entry={'name':title,'errors':errors.copy()}
                    try:
                        tab.goto('https://preview.invalid/')
                        tab.evaluate("""css=>{const el=document.createElement('style');el.textContent=css;document.head.prepend(el);
                          const l=document.createElement('link');l.rel='stylesheet';l.href='/dist/style.css';
                          return new Promise((ok,bad)=>{l.onload=()=>ok(true);l.onerror=bad;document.querySelector('#custom-style').before(l)})}""",host_css)
                        tab.evaluate(read(HERE/'host.js'),dict(pics=portraits,name=name if label!='native' else '原生',host=host_html if page in ['chat','options','extensions','rail'] else ''))
                        tab.add_script_tag(content=bundle)
                        tab.evaluate("a=>lab.start(a)",dict(variant=variant if label!='native' else None,theme=label,ink=args.ink))
                        if label=='fufu' and tab.evaluate("document.body.classList.contains('stn-compact')"):
                            tab.wait_for_function('lab.ready()')
                        scene={'drawer':'regex','options':'chat','extensions':'chat','toast':'presets'}.get(page,page)
                        tab.evaluate('m=>lab.show(m)',scene)
                        tab.wait_for_timeout(400)
                        if page in ('options','extensions','toast'):
                            tab.evaluate('m=>hostPortal(m)',page)
                        if page=='rail':
                            tab.locator('.sp-pin').click()
                            tab.locator('[data-entry=hub]').first.hover()
                        if page=='drawer':
                            tab.locator('button[aria-haspopup=dialog][aria-label*=全部模块]').first.click()
                        tab.wait_for_timeout(240)
                        tab.evaluate('document.fonts.ready')
                        tab.screenshot(path=out/(title+'.png'))
                        entry['nodes']=tab.evaluate("""()=>Array.from(document.querySelectorAll(
                         '.stn-sheet-body,.stn-panel,.stn-home-gallery,.stn-hcard,.stm-save-pill>span,.stn-mes-meta,.stn-recent-time,.stn-recent-preview,.stm-gtab-drawer,.sp-rail button,[data-stn-action],[data-stn-part=search],#options,#extensionsMenu,#toast-container>.toast,.st-pw-view-seg,.st-pw-view-seg-btn.active,.stm-current-bottom nav'
                        )).slice(0,60).map(n=>{let s=getComputedStyle(n);return {node:n.id||n.className,visible:!!n.getClientRects().length,box:[n.offsetWidth,n.offsetHeight],font:s.fontFamily,ink:s.color,base:s.backgroundColor,image:s.backgroundImage!=='none',overflow:n.scrollWidth-n.clientWidth}})""")
                        if page in ('options','extensions','toast'):
                            sel={'options':'#options','extensions':'#extensionsMenu','toast':'#toast-container>.toast'}[page]
                            assert tab.locator(sel).is_visible(), '弹层未显示'
                            entry['portal']=tab.locator(sel).evaluate("""e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,body:document.body.clientHeight,html:document.documentElement.clientHeight,opacity:getComputedStyle(e).opacity,front:e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}}""")
                            assert entry['portal']['front'], '弹层不在窗口内或被遮挡'
                        if page in MODULES:
                            body=tab.locator('.stn-sheet-body')
                            if not body.inner_text().strip() or body.evaluate('e=>e.scrollWidth-e.clientWidth')>1:
                                errors.append('模块为空或出现横向溢出')
                        if label=='fufu' and tab.evaluate('lab.ready()'):
                            if page in ('chat','left'):
                                selector='.stm-save-pill>span' if page=='chat' else '.stn-recent-time,.stn-recent-preview'
                                assert tab.locator(selector).evaluate_all("els=>els.length>0&&els.every(e=>getComputedStyle(e).fontFamily.includes('FufuCloudASoft'))"),'数字字体不统一'
                            if page in ('options','extensions','toast'):
                                assert tab.locator(sel).evaluate("e=>getComputedStyle(e).backgroundImage!=='none'"),'宿主弹层没有纸纹'
                            if page=='rail':
                                assert tab.locator('.sp-rail button[data-entry=hub]').evaluate("e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'"),'快捷栏有实底'
                            if page=='chat':
                                row=tab.locator('.stn-mes-meta').first
                                assert row.locator('[data-paper-field]:visible').count()==3, '猫爪后的楼数、Token 或时间缺失'
                                if args.transitions and not args.mouse:
                                    check_transitions(tab,w,h)
                            if page=='drawer':
                                assert tab.locator('.stm-paper-module-art:visible').count()>15,'目录图标缺失'
                            if page=='shelf':
                                assert tab.locator('.stn-hcard:visible').count()>0,'书架未加载'
                                assert tab.locator('.stn-hcard').first.evaluate('e=>Math.abs(e.offsetWidth/e.offsetHeight-1.13)<.025'),'书架比例不对'
                            if page=='personas':
                                assert tab.locator('.st-pw-view-seg:visible,.st-pw-view-seg-btn.active:visible').evaluate_all('''es=>es.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(e).backgroundImage==='none')'''),'衣柜按钮仍有实底'
                            if page=='right':
                                assert tab.locator('[data-pick-key="对话模型"]').count(),'本卡模型未加载'
                    except Exception as ex:
                        errors.append(str(ex)[:240])
                    entry['errors']=list(errors)
                    results.append(entry)
                    print(title,errors or 'OK',flush=True)
                tab.close()
        browser.close()
    (out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
    cards=''.join('<figure><figcaption>'+html.escape(r['name'])+(' ⚠' if r['errors'] else '')+'</figcaption><a href="'+html.escape(r['name'])+'.png"><img loading="lazy" src="'+html.escape(r['name'])+'.png"></a></figure>' for r in results)
    (out/'index.html').write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>星港主题检查</title><style>body{background:#f7f4ed;color:#36493e;font:15px system-ui;margin:24px}main{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr))}figure{margin:0}img{width:100%}figcaption{padding-block:10px}</style><h2>星港组件与宿主样例</h2>本地示例，菜单和通知为模拟。点图查看原尺寸。<main>'+cards+'</main>',encoding='utf8')
    if any(r['errors'] for r in results):
        raise SystemExit('存在未通过的场景，见 report.json')

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--theme',type=Path)
    ap.add_argument('--fufu',action='store_true',help='用于芙芙的未打包 CSS')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--dist',type=Path)
    ap.add_argument('--portraits',type=Path)
    ap.add_argument('--host',choices=['luker','trt'],default='luker')
    ap.add_argument('--ink',choices='seasalt sage sakura twilight dark warm peach light pomegranate frost moonmist lilac'.split(),default='sakura')
    ap.add_argument('--compare',action='store_true')
    ap.add_argument('--mouse',action='store_true')
    ap.add_argument('--transitions',action='store_true',help='在触控聊天场景中检查芙芙统计和横竖屏切换')
    ap.add_argument('--channel',default='chrome')
    ap.add_argument('--pages',nargs='+',choices=MODULES+EXTRA,default=MODULES+EXTRA)
    ap.add_argument('--sizes',nargs='+',default=['361x844'])
    run(ap.parse_args())
