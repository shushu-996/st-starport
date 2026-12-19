"""Build an offline Starport component comparison. No running tavern or user data."""
import argparse, base64, json, re, subprocess, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright

from notices import luker_files, show_deck, check_deck
from gallery import write_gallery
from desktop import check_desktop_menu, check_desktop, check_desktop_shelf, check_workspace
from shop_test import install_store,show_store,exercise_store,exercise_native_store
from controls import check_host_dialog, check_picker_gestures, check_large_menu, check_marks, check_fold, check_suggestions, check_layout_tabs, check_single_picker, check_font_cards, check_paper_checkboxes, check_reading_numbers
from controls import fufu_default, check_composer, check_appearance_folds, check_css_editor, check_toast_cats, check_selects, check_inks, check_header, check_mvu, check_picker, check_segment, check_shortcuts
from checks import (check_body_layout, check_avatar_quality, check_chat, check_child, check_draw, check_host_window,
                    check_icons, check_image_cache, check_keyboard, check_left, check_memory,
                    check_palette, check_pressed, check_reading_controls, check_shelf, shelf_photos,
                    check_tavern_controls, check_transitions, check_workbench,
                    check_preset_copy, check_save_menu)
from scenarios import (CHAT, CHILD, DRAW, EXTRA, MEMORY, MODULES, NATIVE_CHAT, SAVES, WORKBENCH, show_scene)

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FIX = ROOT/'src/ui/pages/nativePreview'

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

def offline_fixture(args):
    bundle = subprocess.check_output(['node',str(HERE/'bundle.cjs')],cwd=ROOT).decode()
    portraits = re.findall(r'data:image/webp;base64,[\w+/=]+',read(FIX/'avatars.ts'))
    if args.portraits:
        portraits = ['data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted(args.portraits.glob('*.webp'))[:8]] or portraits
    css = read((args.dist or ROOT/'dist')/'style.css')
    host_css = read(FIX/(args.host+'.css.txt')) + read(FIX/'extraSymbols.css.txt')
    if args.icons_public:
        # Supply only the missing host icon classes and local faces, entirely offline.
        # Host visibility rules (e.g. hidden message actions) must still win.
        icons = read(args.icons_public/'css/fontawesome.min.css') + read(args.icons_public/'css/solid.min.css')
        if (args.icons_public/'css/brands.min.css').is_file():
            icons += read(args.icons_public/'css/brands.min.css')
        host_css = icons + host_css + '.fa-solid,.fas{font-family:"Font Awesome 6 Free","StarPort Symbols"}'
    host_html = read(FIX/(args.host+'.html.txt'))
    luker = luker_files(args.luker_public)
    if luker and args.host!='luker':
        raise ValueError('--luker-public 只用于 Luker 快照')
    data,variant,name,theme=source(args.theme)
    if not 1 <= args.dpr <= 4:
        raise ValueError('DPR 需在 1 到 4 之间')
    if args.fufu:
        theme='fufu'
    world={'entries':{str(i):dict(uid=i,comment=name,key=[name],keysecondary=[],position=1,
        constant=i%3!=2,disable=i%7==5,order=100+i*10,content=('远处的灯塔在午后亮起。'*((8-i)*12)))
        for i,name in enumerate(['海边小镇','灯塔','图书馆','咖啡馆','邮局','山坡上的风车','小岛','一张旧照片'])}}
    def route(r):
        path=r.request.url
        if path=='https://preview.invalid/':
            return r.fulfill(body='<!doctype html><html data-stm-surface="dark" style="height:100%;--SmartThemeBodyColor:white;--SmartThemeBlurTintColor:#171717;--SmartThemeBorderColor:#353535;--stnd-bg1:#171717;--stnd-text1:#eee;--stnd-accent:orange;--shadowWidth:2"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style id="custom-style"></style></head><body class="stn-shell stn-shell-ready stn-ink-light no-timestamps no-tokenCount no-mesIDDisplay"><div id="stn-shell-root"></div></body></html>',content_type='text/html;charset=utf-8')
        if args.icons_public and path.partition('?')[0]=='https://preview.invalid/webfonts/fa-solid-900.woff2':
            return r.fulfill(path=args.icons_public/'webfonts/fa-solid-900.woff2',content_type='font/woff2')
        if args.icons_public and path.partition('?')[0]=='https://preview.invalid/webfonts/fa-brands-400.woff2':
            return r.fulfill(path=args.icons_public/'webfonts/fa-brands-400.woff2',content_type='font/woff2')
        if path=='https://preview.invalid/candidate':
            return r.fulfill(body=data)
        if path=='https://preview.invalid/dist/style.css':
            return r.fulfill(body=css,content_type='text/css;charset=utf-8')
        if path.startswith('https://preview.invalid/api/worldinfo/get'):
            return r.fulfill(json=world)
        if path.endswith('/characters/unavailable.png') or '/thumbnail?type=avatar&file=missing-thumb.png' in path:
            return r.fulfill(status=404)
        if path in luker and path.endswith('.js'):
            return r.fulfill(body=luker[path],content_type='text/javascript')
        if path.endswith('.js'):
            return r.fulfill(body='export default {};',content_type='application/javascript')
        if path.partition('?')[0].endswith(('.png','.webp','.jpg')) or '/thumbnail' in path:
            index = re.search(r'(\d+)\.png',path)
            pic = portraits[int(index[1])%len(portraits) if index else 0]
            return r.fulfill(body=base64.b64decode(pic.split(',')[1]),content_type='image/webp')
        return r.fulfill(body='[]',content_type='application/json')
    def mount(tab, page, label):
        tab.goto('https://preview.invalid/')
        tab.evaluate("""css=>{const el=document.createElement('style');el.textContent=css;document.head.prepend(el);
          const l=document.createElement('link');l.rel='stylesheet';l.href='/dist/style.css';
          return new Promise((ok,bad)=>{l.onload=()=>ok(true);l.onerror=bad;document.querySelector('#custom-style').before(l)})}""",host_css)
        tab.evaluate(read(HERE/'host.js'),dict(pics=portraits,world=world,flavor=args.host,name=name if label!='native' else '原生',host=host_html if page in CHAT else ''))
        tab.add_script_tag(content=bundle)
        tab.evaluate("a=>lab.start(a)",dict(variant=variant if label!='native' else None,theme=label,ink=args.ink))
    return theme, route, mount, luker


def run(args):
    theme, route, mount, luker = offline_fixture(args)
    out=args.out
    out.mkdir(parents=True,exist_ok=True)
    results=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=args.channel)
        for size in args.sizes:
            w,h=map(int,size.split('x'))
            for label in (['native',theme] if args.compare and theme!='native' else [theme]):
                tab=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=args.dpr,has_touch=not args.mouse,is_mobile=args.mobile,service_workers='block')
                tab.route('**/*',route)
                tab.set_default_timeout(4000)
                errors=[]
                tab.on('pageerror', lambda e:errors.append(str(e)[:200]))
                for page in args.pages:
                    errors.clear()
                    prefix=f'fufu-{args.ink}' if label=='fufu' else label
                    title=f'{prefix}-{size}-{page}'
                    entry={'name':title,'page':page,'theme':label,'host':args.host,'dpr':args.dpr,
                           'cssSize':[w,h],'pointer':'mouse' if args.mouse else 'mobile' if args.mobile else 'touch',
                           'transitions':args.transitions,'errors':[],'images':[]}
                    if page in ('merge','chat-tools','toast-deck') and args.host!='luker':
                        entry['skipped']='该入口仅在 Luker 快照提供'
                        results.append(entry)
                        print(title,'SKIP',entry['skipped'],flush=True)
                        continue
                    pending={}
                    def photo(state=''):
                        path=out/(title+state+'.png')
                        pending[path]=path.stat().st_mtime_ns if path.exists() else None
                        return path
                    try:
                        mount(tab,page,label)
                        compact=tab.evaluate("document.body.classList.contains('stn-compact')")
                        if label=='fufu':
                            tab.wait_for_function('lab.ready()')
                        desk=tab.evaluate("document.body.classList.contains('stn-paper-desktop')")
                        paper=tab.evaluate('lab.paper()')
                        fufu=label=='fufu' and compact
                        entry['mode']='fufu-desktop' if desk else 'desktop' if not compact else 'fufu' if fufu else 'paper' if paper else 'base'
                        if args.require_paper and label!='native':
                            expected=w<=1000 or (not args.mouse and w<=1440)
                            desktop_opt_in=tab.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--stn-paper-desktop').trim()==='on'")
                            assert compact==expected and desk==(desktop_opt_in and not expected), '桌面 / 紧凑断点异常'
                            assert paper==(expected or desk), '主题未按约定启用'
                        if paper:
                            assert tab.evaluate("!!getComputedStyle(document.body).getPropertyValue('--page-paper').trim()"),'未加载纸张模板样式'
                        if page in ('left-choices','right-choices') and not tab.evaluate('lab.shortcuts()'):
                            entry['skipped']='当前布局未启用纸张自选'
                            results.append(entry)
                            print(title,'SKIP',entry['skipped'],flush=True)
                            continue
                        if page=='desktop' and (compact or not args.mouse):
                            entry['skipped']='仅检查宽屏鼠标三栏'
                            results.append(entry)
                            continue
                        if page=='shop-native':
                            exercise_native_store(tab)
                        elif page=='shop-buttons':
                            install_store(tab,'buttons')
                            show_scene(tab,'looks',args.host)
                            tab.get_by_role('button',name='主题商店').first.click()
                            tab.locator('.stm-shop-title').click()
                            tab.locator('.stm-shop-actions button:disabled').wait_for()
                            sizes=tab.locator('.stm-shop-actions button').evaluate_all('''els=>els.map(e=>[e.innerText,e.offsetWidth,e.offsetHeight,e.scrollWidth-e.clientWidth])''')
                            assert [s[0] for s in sizes]==['下载','使用中'] and all(80<=w<=150 and h>=40 and x<=1 for _,w,h,x in sizes), sizes
                            entry['shopButtons']=sizes
                        elif page=='shop-update':
                            install_store(tab, args.host)
                            show_scene(tab,'looks',args.host)
                            show_store(tab)
                        else:
                            show_scene(tab,page,args.host)
                        tab.wait_for_timeout(240)
                        if page in ('writer','writer-solo'):
                            tab.locator('.stm-xz-root').wait_for()
                        if page=='toast-deck':
                            entry['noticeHost']=show_deck(tab,luker,photo('-stacked') if luker else None)
                        if page=='shelf' and paper:
                            tab.wait_for_function('''()=>[...document.querySelectorAll('.stn-hcard-img')].filter(e=>{
                              const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight
                            }).every(e=>e.complete&&e.naturalWidth&&e.currentSrc.startsWith('blob:')&&!e.src.startsWith('blob:'))''')
                            if fufu or desk:
                                assert not tab.locator('.stn-home-grid:not(.list) .stn-hcard[style*="--tint"]').count(), '自绘封面的纸张书架不应逐卡取色'
                        tab.evaluate('document.fonts.ready')
                        # Use the control contract, even for themes that intentionally have no border.
                        check_frames=getattr(args,'check_frames',False) or (
                            paper and tab.evaluate("document.documentElement.dataset.stnControls==='shared'"))
                        if getattr(args,'frame_map',False) or check_frames:
                            frames=tab.evaluate(read(HERE/'frame-map.js'))
                            entry['frameMap']=title+'-frames.json'
                            (out/entry['frameMap']).write_text(json.dumps(frames,ensure_ascii=False),encoding='utf8')
                            entry['frameIssues']=[(row['key'],row['issue'],row.get('join',row.get('gaps'))) for row in frames if row.get('issue')]
                            if check_frames:
                                if page=='shop-native':
                                    assert not tab.locator('body.stn-shell').count(), '原生商店不应套用星港纸张'
                                    entry['frameScope']='host'
                                else:
                                    assert tab.evaluate("document.body.matches('.stn-shell:is(.stn-compact,.stn-paper-desktop)') && document.documentElement.dataset.stnControls==='shared' && document.documentElement.dataset.stnFrames==='shared'"),'未启用公共外框'
                                    entry['frameScope']='shared'
                                assert not entry['frameIssues'], '外框检查失败 '+repr(entry['frameIssues'][:4])
                        if getattr(args,'control_map',False):
                            control_map=tab.evaluate(read(HERE/'control-map.js'))
                            entry['controlMap']=title+'-controls.json'
                            (out/entry['controlMap']).write_text(json.dumps(control_map,ensure_ascii=False),encoding='utf8')
                        entry['edgeFields']=tab.evaluate(read(HERE/'field-edges.js'))
                        if page in ('world-entry','paint-connect','paint-director','illust','paint-model','voice-model') and paper:
                            assert not entry['edgeFields'], '控件贴边 '+repr(entry['edgeFields'])
                        roots = '.stn-sheet,.stn-panel,.stm-drawer-sheet,.stm-modal-card,.stn-menu-portal,.sp-im-sheet,.stm-shop,.stn-scope,.stm-mem-root,.mem-window,.stm-api-v5-dialog,.stm-api-v5,.stm-rsp-modal,.stm-para-sheet,.stm-embedded-wardrobe,.stm-embedded-stitcher'
                        actions = '.stn-btn,.mem-primary,.stm-solid-btn,.sp-im-btn.primary,.stm-rsp-btn.primary,.stm-rsp-more-btn,.st-pw-primary-btn,.st-ps-btn-pri,.stm-api-v5-actions>button,[data-stn-action=primary],[data-stn-action=secondary],.stm-rsp-import-options>button'
                        exclude = '[role=tab],[role=switch],.stn-navrow,[data-stn-action=paired],[data-stn-part=paired-actions]>button,[data-stn-part=segments]>button'
                        commands = tab.locator(f':is({roots}) button:is({actions}):not({exclude}):visible, .st-pw-hero-switch>.st-pw-current-pill:visible'
                                               + ('' if compact else ', .stn-sheet-body button.stn-linkbtn:not([role=tab],[role=switch],.stn-navrow):visible'))
                        entry['longCommands'] = commands.evaluate_all('''(els, compact)=>els.filter(e=>{
                            const em = parseFloat(getComputedStyle(e).fontSize);
                            // Launch illustrations and full-row directory links use their own bounds.
                            if(compact && e.parentElement.matches('.stm-xz-launch-actions')){
                              const max=e.dataset.stnIntent==='create'?18*em:e.parentElement.clientWidth;
                              return e.offsetWidth>max+2 || e.scrollWidth>e.clientWidth+2 || e.offsetWidth>e.parentElement.clientWidth+2;
                            }
                            return e.offsetWidth > (compact ? Math.min(200,12*em) : Math.min(240,13*em))+2;
                        }).map(e=>[e.className,e.offsetWidth])''', compact)
                        assert not entry['longCommands'], '操作按钮过宽 '+repr(entry['longCommands'])
                        assert not tab.locator('.stm-rsp-import-list button.primary:visible').count(), '导入目标不应使用主操作按钮'
                        if not compact and args.mouse:
                            if page=='voice-system':
                                assert tab.locator('.stm-voice-audition button').evaluate('e=>e.offsetWidth<220 && e.innerText.trim()==="试听"')
                            if page=='mem-empty':
                                assert tab.locator('.mem-no-chat').evaluate('e=>e.offsetWidth<=682')
                        tab.screenshot(path=photo())
                        if not compact and args.mouse and (desk or label=='native') and (page in MODULES or page in ('shelf','desktop','regex-cards','regex-presets','scripts-list')):
                            entry['workspace']=check_workspace(tab,page,desk,args.transitions,photo)
                        if desk and args.transitions:
                            entry['menuScale']=check_desktop_menu(tab,page)
                        if page in ('writer','writer-solo') and args.transitions:
                            from desktop import check_writer
                            check_writer(tab,photo,paper)
                        if desk and page=='desktop':
                            entry['desktop']=check_desktop(tab,args.transitions,photo)
                        if desk and page=='shelf' and args.transitions:
                            check_desktop_shelf(tab,photo)
                        if label=='native' and not compact and args.mouse and page=='shelf' and args.transitions:
                            from desktop import check_shell_menus
                            check_shell_menus(tab,photo)
                        if desk and page in MODULES:
                            assert tab.locator('.stm-atlas-rail button[data-module]').evaluate_all('''buttons=>buttons.length>=12 &&
                              buttons.every(b=>getComputedStyle(b.querySelector('i')).backgroundImage!=='none')'''), '桌面模块缺少图标'
                        if page in ('paint-model','voice-model') and args.transitions:
                            check_suggestions(tab,page,not args.mouse,photo('-choice'))
                        if page=='theme-controls' and args.transitions:
                            check_appearance_folds(tab,photo)
                        if page=='typography':
                            if args.transitions:
                                check_reading_numbers(tab,photo('-values'))
                                layout=tab.locator('.stm-body-layout')
                                layout.evaluate("e=>e.closest('section').scrollIntoView({block:'center'})")
                                layout.get_by_role('button',name='偏右',exact=True).click()
                                layout.get_by_role('button',name='两端对齐',exact=True).click()
                                tab.wait_for_timeout(180)
                                assert layout.evaluate('e=>[e,...e.querySelectorAll("button,[role=group]")].every(n=>n.scrollWidth<=n.clientWidth+2)'),'正文位置控件溢出'
                                tab.screenshot(path=photo('-body'))
                            tab.evaluate('lab.resetStudioTypo()')
                        if args.transitions and paper:
                            if (fufu or desk) and page in ('reasoning','thinking'):
                                check_fold(tab,page=='thinking')
                            if page=='theme-layout':
                                check_paper_checkboxes(tab,photo('-mixed'))
                                if fufu:
                                    anchor=tab.locator('select[aria-label=聊天顶栏排版]')
                                    if args.mobile:
                                        check_picker_gestures(tab,anchor)
                                    check_single_picker(tab,anchor,not args.mouse,photo('-single'),layout=True)
                                check_layout_tabs(tab,not args.mouse,photo)
                            if page=='font-library':
                                check_font_cards(tab,photo)
                        if page=='shop-update':
                            exercise_store(tab)
                        if page=="custom-css":
                            check_css_editor(tab)
                        if page in ('toast-stack','toast-deck'):
                            if paper:
                                assert tab.locator('#toast-container>.toast').evaluate_all('''es=>es.length===4&&es.every(e=>
                                  lab.paperSurface(e) || (e.querySelector('.luker-toast-surface') && lab.paperSurface(e.querySelector('.luker-toast-surface'))))'''),'通知没有使用主题纸面'
                            if fufu:
                                entry['notices']=check_toast_cats(tab,page=='toast-deck')
                            if page=='toast-deck' and args.transitions and luker:
                                check_deck(tab,photo('-mini'),photo('-modal'))
                        entry['nodes']=tab.evaluate("""()=>Array.from(document.querySelectorAll(
                         '.stn-sheet-body,.stn-panel,.stn-home-gallery,.stn-hcard,.stm-save-pill>span,.stn-mes-meta,.stn-recent-time,.stn-recent-preview,.stm-gtab-drawer,.sp-rail button,[data-stn-action],[data-stn-part=search],#options,#extensionsMenu,#toast-container>.toast,.st-pw-view-seg,.st-pw-view-seg-btn.active,.stm-current-bottom nav'
                        )).slice(0,60).map(n=>{let s=getComputedStyle(n);return {node:n.id||n.className,visible:!!n.getClientRects().length,box:[n.offsetWidth,n.offsetHeight],font:s.fontFamily,ink:s.color,base:s.backgroundColor,image:s.backgroundImage!=='none',overflow:n.scrollWidth-n.clientWidth}})""")
                        if page in ('options','extensions','toast'):
                            sel={'options':'#options','extensions':'#extensionsMenu','toast':'#toast-container>.toast'}[page]
                            assert tab.locator(sel).is_visible(), '弹层未显示'
                            entry['portal']=tab.locator(sel).evaluate("""e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,body:document.body.clientHeight,html:document.documentElement.clientHeight,opacity:getComputedStyle(e).opacity,front:e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}}""")
                            assert entry['portal']['front'], '弹层不在窗口内或被遮挡'
                        if page=='thought-select' and args.transitions:
                            check_picker(tab,paper,not args.mouse)
                        if page in ('chat','desktop') and args.transitions and (desk or fufu):
                            from desktop import check_portraits
                            check_portraits(tab,photo)
                        if page=='chat' and args.transitions:
                            assert not tab.locator('#chat .mes:not([is_system=true]) .mes_ghost:visible').count(), '普通消息露出隐藏标记'
                            check_avatar_quality(tab)
                        if page in MODULES:
                            body=tab.locator('.stn-sheet-body')
                            if not body.inner_text().strip() or body.evaluate('e=>e.scrollWidth-e.clientWidth')>1:
                                errors.append('模块为空或出现横向溢出')
                        if paper:
                            if args.transitions:
                                entry['selectedControls']=check_marks(tab)
                                entry['searchFields']=tab.locator('input:is([type=search],[data-stn-part=search],.st-pw-themed-search):visible').evaluate_all('''es=>es.filter(e=>!e.closest('[inert],#chat') && e.closest('.stn-scope,.stn-sheet,.stn-left,.stn-panel,.stm-mem-root,.mem-window,.st-ps-window,#stm_pw_wardrobe_modal,.sp-compass')).map(e=>[e.placeholder,e.autocomplete,!!e.list])''')
                                assert all(a=='off' and not l for _,a,l in entry['searchFields']), '原生搜索建议仍开启 '+repr(entry['searchFields'])
                            entry['discs']=tab.evaluate(read(HERE/'round-icons.js'))
                            entry['surfaceReview']=tab.evaluate(read(HERE/'paper-surfaces.js'))
                            entry['solidBands']=tab.evaluate(read(HERE/'paper-surfaces.js'),True)
                            unthemed=[r['surface'] for r in entry['solidBands'] if any(cls in r['surface'].split(' > ')[-1].split('.') for cls in (
                                'stm-illust-top-bar','stm-fold','stm-field-box','stm-backend-segbar','stm-studio-segbar',
                                'stm-nai-quota-card','stm-prompt-mod-seg','stm-wish-hist-row'))]
                            assert not unthemed, '纸纹被实色背景覆盖 '+repr(unthemed)
                            if args.transitions and page!='thought-select':
                                entry['checkedSelects'],entry['physicalSelects']=check_selects(tab,not args.mouse)
                            surface={'left':'.stn-left','recent':'.stn-left','right':'.stn-panel','shelf':'.stn-home-gallery'}.get(page)
                            if page in DRAW:
                                surface='.stn-home-gallery'
                            if surface:
                                assert tab.locator(surface).first.evaluate('e=>lab.paperSurface(e)'), '底纸与当前主题不一致 '+surface
                            if page=='shelf':
                                assert tab.locator('.stn-hcard:visible').count()>0,'书架未加载'
                                if fufu:
                                    check_shelf(tab)
                                entry['photos']=shelf_photos(tab)
                                if args.transitions:
                                    entry['imageCache']=check_image_cache(tab)
                            if page=='paragraph-editor':
                                pane=tab.locator('.stm-para-sheet')
                                save=pane.get_by_role('button',name='保存修改')
                                save.scroll_into_view_if_needed()
                                save.click(trial=True)
                                assert pane.locator('.stm-para-body').evaluate('e=>e.scrollWidth<=e.clientWidth+1'), '精修内容横向越界'
                                assert pane.evaluate("e=>lab.paperSurface(e)") and pane.locator('.stm-para-toolbar').evaluate(
                                  "e=>e.scrollWidth<=e.clientWidth+1"),'精修面板底纸缺失或工具栏越界'
                            if page=='export-format' and args.transitions:
                                popup=tab.locator('#export_format_popup')
                                assert popup.evaluate('e=>lab.paperSurface(e)') and popup.locator('.export_format:visible').count()==2
                                # Some integrations add a regular select to the host list.
                                popup.evaluate("""e=>e.insertAdjacentHTML('beforeend','<label>格式 <select class="text_pole"><option>PNG</option><option>JSON</option></select></label>')""")
                                check_single_picker(tab,popup.locator('select'),not args.mouse,photo('-native-list'))
                            if page=='paint-library' and args.transitions:
                                def check_covers():
                                    covers=tab.locator('.sp-im-style-art:not(:has(img)),.stm-style-card-art.no-img,.stm-style-thumb-empty')
                                    assert covers.count()>0 and covers.evaluate_all("els=>els.every(e=>lab.paperSurface(e))"), '无封面画风仍有独立底色'
                                check_covers()
                                tag=tab.locator('select[aria-label=来源与标签]')
                                if tag.count():
                                    tag.click()
                                    dialog=tab.locator('dialog.stn-choice-dialog[open]')
                                    assert dialog.count()==1 and tag.evaluate("e=>!CSS.supports('selector(:open)') || !e.matches(':open')")
                                    dialog.get_by_role('option',name='#海边',exact=True).click()
                                    assert not dialog.count()
                                    assert tag.input_value()=='tag:海边'
                                    assert tab.locator('.sp-im-style-pick').count()==1
                                else:
                                    assert tab.locator('.stm-folder-chip[aria-pressed=true]').count()==1
                                group=tab.locator('[aria-label=画风库显示样式]')
                                for mode in ['画廊','列表']:
                                    button=group.get_by_role('button',name=mode)
                                    button.click()
                                    assert button.get_attribute('aria-pressed')=='true'
                                    assert group.locator('[aria-pressed=true]').count()==1
                                    check_covers()
                                    check_marks(tab)
                                    if mode=='画廊':
                                        tab.screenshot(path=photo('-grid'))
                            if page in ('left-choices','right-choices') and args.transitions:
                                check_shortcuts(tab,page=='left-choices')
                            if compact and page in ('left','recent'):
                                check_left(tab,w,h,args.transitions,photo('-keyboard') if args.transitions and page=='left' else None)
                            if compact and page=='right' and args.transitions:
                                check_large_menu(tab)
                            if page=='chat':
                                fields=tab.locator('.stn-mes-meta [data-paper-field]:visible')
                                if tab.evaluate('lab.stats()'):
                                    if tab.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--stn-reply-footer').trim()==='on'"):
                                        assert fields.count()==2 and fields.evaluate_all("els=>els.map(e=>e.dataset.paperField).sort().join()")== 'number,timestamp'
                                        stats=tab.locator('#chat .stn-reply-stats:visible')
                                        assert stats.count()==1 and '18 Token' in stats.inner_text(), '正文下方缺少本楼统计'
                                    else:
                                        assert fields.count()==3, '楼层、Token 或时间缺失'
                                    if compact and args.transitions and not args.mouse:
                                        check_transitions(tab,w,h)
                                else:
                                    assert not fields.count(), '未启用纸张统计却出现额外信息'
                            if page=='thought':
                                check_segment(tab)
                            if page=='host-dialog':
                                check_host_dialog(tab,not args.mouse,photo('-native-list') if args.transitions else None)
                            if page in NATIVE_CHAT:
                                check_tavern_controls(tab,page)
                            if page in DRAW:
                                check_draw(tab,page,args.transitions)
                            if page in CHILD:
                                check_child(tab,page)
                            if page in ('regex-presets','regex-cards'):
                                rows=tab.locator('.stn-navrow + .stn-navrow')
                                assert rows.count() and rows.evaluate_all('''rows=>rows.every(row=>{
                                    const line=getComputedStyle(row,'::before');
                                    return line.display!=='none' && line.borderTopStyle==='dashed' &&
                                        getComputedStyle(row.previousElementSibling).borderBottomWidth==='0px' &&
                                        getComputedStyle(row).borderTopWidth==='0px';
                                })'''),'相邻行之间应仅有一道虚线'
                            if page in ('worlds','presets') or page in WORKBENCH:
                                check_workbench(tab,page,w)
                            if page=='memory' or page in MEMORY:
                                check_memory(tab,page,entry['surfaceReview'])
                            if page in ('options','extensions','toast'):
                                assert tab.locator(sel).evaluate("e=>lab.paperSurface(e)"),'宿主弹层没有使用主题纸面'
                            if page in SAVES or page in ('native-preset','native-card','catalog'):
                                check_host_window(tab,page)
                            if args.transitions:
                                preview=photo if page in ('rail','options','extensions','memory','regex','drawer') else None
                                state=check_pressed(tab,page,preview)
                                if state:
                                    entry['pressed']=state
                        if fufu:
                            if page in ('right','left','shelf','chat') and args.transitions:
                                entry['inks']=check_inks(tab,page)
                            if page=='chat-title':
                                chat_title=tab.locator('.stn-nav-phone .stn-nav-title')
                                assert chat_title.evaluate('''el=>{
                                    const box=el.getBoundingClientRect(),group=el.querySelector('.stm-chat-id-group').getBoundingClientRect();
                                    const left=getComputedStyle(el,'::before'),right=getComputedStyle(el,'::after');
                                    return Math.abs(group.left+group.right-box.left-box.right)<2 &&
                                        group.width<=box.width+1 && left.backgroundSize===right.backgroundSize &&
                                        parseFloat(left.width)<=36 && parseFloat(right.width)<=36 &&
                                        !left.backgroundSize.includes('100% 100%');
                                }'''),'长标题与卷线相互挤压'
                            if page=='api-mvu':
                                check_mvu(tab)
                        if (fufu or desk) and page=='compass':
                            pin=tab.locator('.sp-pin')
                            assert pin.evaluate('''e=>getComputedStyle(e,'::before').backgroundImage.includes('image/webp') &&
                              getComputedStyle(e.querySelector('.sp-dial')).display==='none' && e.offsetHeight>=44''')
                            if args.transitions:
                                box=pin.bounding_box()
                                tab.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
                                tab.mouse.down()
                                art="e=>getComputedStyle(e,'::before').backgroundImage"
                                docked=pin.evaluate(art)
                                tab.mouse.move(w/2,box['y'],steps=4)
                                assert pin.evaluate(art)!=docked,'拖出时没有换图'
                                tab.mouse.up()
                                assert tab.evaluate('lab.drop.x>0 && lab.drop.x<1') and pin.evaluate(art)!=docked
                                tab.screenshot(path=photo('-free'))
                                box=pin.bounding_box()
                                tab.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
                                tab.mouse.down()
                                tab.mouse.move(2,box['y']-30,steps=4)
                                tab.mouse.up()
                                assert tab.evaluate('lab.drop?.left===true && lab.drop.x===undefined') and pin.is_visible(),'拖动未吸附或误开菜单'
                                assert pin.evaluate(art)==docked
                                tab.screenshot(path=photo('-left'))
                            pin.click()
                            tab.locator('.sp-rail').wait_for()
                        if fufu:
                            if page=='find':
                                assert tab.locator('.stm-current-lane>button i:first-child').evaluate_all('''es=>es.length===5 &&
                                  es.every(e=>getComputedStyle(e).backgroundImage!=='none' && getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)')''')
                            if page=='right':
                                check_header(tab)
                            if page in ('chat','left','recent'):
                                selector='.stm-save-pill>span' if page=='chat' else '.stn-recent-time,.stn-recent-preview'
                                assert tab.locator(selector).evaluate_all("(els,f)=>els.length>0&&els.every(e=>getComputedStyle(e).fontFamily.split(',')[0]===f)",fufu_default(tab)),'数字字体不统一'
                            if page in ('rail','rail-edit'):
                                check_icons(tab,page)
                            if page in ('chat','typing','waiting','reading'):
                                check_chat(tab,page)
                            if page=='rail':
                                assert tab.locator('.sp-rail button[data-entry=hub]').evaluate("e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'"),'快捷栏有实底'
                            if page=='chat':
                                if args.transitions and not args.mouse:
                                    check_reading_controls(tab,photo('-bold'))
                            if page=='drawer':
                                assert tab.locator('.stm-paper-module-art:visible').count()>15,'目录图标缺失'
                            if page=='personas':
                                assert tab.locator('.st-pw-view-seg:visible,.st-pw-view-seg-btn.active:visible').evaluate_all('''es=>es.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(e).backgroundImage==='none')'''),'衣柜按钮仍有实底'
                            if page=='right':
                                assert tab.locator('[data-pick-key="对话模型"]').count(),'本卡模型未加载'
                            if args.transitions and page=='memory':
                                entry['palette']=check_palette(tab)
                        if args.transitions and page=='chat':
                            if compact and paper and not args.mouse:
                                check_keyboard(tab,w,h,fufu)
                            check_body_layout(tab)
                        if args.transitions and page in ('desktop','chat'):
                            check_composer(tab,photo)
                        if args.transitions and page=='save-menu':
                            check_save_menu(tab,not args.mouse)
                        if args.transitions and page=='preset-group':
                            check_preset_copy(tab,not args.mouse,photo)
                    except Exception as ex:
                        frame=traceback.extract_tb(ex.__traceback__)[-1]
                        errors.append(f'{frame.name} L{frame.lineno} '+str(ex)[:360])
                        try:
                            tab.screenshot(path=photo('-failure'),timeout=1800)
                        except Exception:
                            pass # Keep the original failure if the browser closed.
                    entry['errors']=list(errors)
                    entry['images']=[p.name for p,old in pending.items() if p.is_file() and p.stat().st_mtime_ns!=old]
                    results.append(entry)
                    print(title,errors or 'OK',flush=True)
                tab.close()
        browser.close()
    (out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
    write_gallery(out,results)
    if not any('skipped' not in r for r in results):
        raise SystemExit('所选场景全部跳过，见 report.json')
    if any(r['errors'] for r in results):
        raise SystemExit('存在未通过的场景，见 report.json')

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--theme',type=Path)
    ap.add_argument('--fufu',action='store_true',help='用于芙芙的未打包 CSS')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--dist',type=Path)
    ap.add_argument('--portraits',type=Path)
    ap.add_argument('--icons-public',type=Path,help='可选，本机酒馆 public 目录，用于补全离线快照的 Font Awesome 图标')
    ap.add_argument('--luker-public',type=Path,help='在 toast-deck 中使用指定本地 Luker public 的通知脚本和样式')
    ap.add_argument('--host',choices=['luker','trt'],default='luker')
    ap.add_argument('--ink',choices='seasalt sage sakura twilight dark warmblack warm peach light pomegranate frost moonmist lilac'.split(),default='sakura')
    ap.add_argument('--check-frames',action='store_true',help='检查公共外框的变量联动、遗漏、重复套框与分段错位，并输出外框清单')
    ap.add_argument('--frame-map',action='store_true',help='记录实际外框、普通描边及边缘相贴的嵌套容器')
    ap.add_argument('--control-map', action='store_true', help='记录控件、圆底、阴影、伪元素和实际生效的主题变量')
    ap.add_argument('--compare',action='store_true')
    ap.add_argument('--require-paper',action='store_true',help='校验候选主题在预期的触屏和窄屏断点已接入纸张模板')
    pointer=ap.add_mutually_exclusive_group()
    pointer.add_argument('--mouse',action='store_true')
    pointer.add_argument('--mobile',action='store_true',help='启用浏览器移动视口，额外验证滑动与连续触摸')
    ap.add_argument('--transitions',action='store_true',help='实测按下反馈、配色切换、头像缓存、排版、键盘及横竖屏切换')
    ap.add_argument('--channel',default='chrome')
    ap.add_argument('--dpr',type=float,default=1,help='截图像素倍率，手机 3，平板 2')
    ap.add_argument('--pages',nargs='+',choices=MODULES+EXTRA,default=MODULES+EXTRA)
    ap.add_argument('--sizes',nargs='+',default=['361x844'])
    args=ap.parse_args()
    if args.require_paper and not args.theme:
        ap.error('--require-paper 需要指定 --theme')
    run(args)
