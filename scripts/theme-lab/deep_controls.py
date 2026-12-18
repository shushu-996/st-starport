"""Inspect actual expanded components on an offline mock host, using no account data.
Run once per stylesheet and dist. The JSON contains component signatures, not field contents.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
from check import offline_fixture
from scenarios import MODULES, MEMORY, STUDIO, DRAW, CHILD, WORKBENCH, show_scene

ROOT = Path(__file__).resolve().parent
EXTRAS = ['left','left-choices','recent','right','right-choices','shelf','chat','floor-edit','reading','reasoning','paragraph-editor',
          'catalog','drawer','rail','rail-edit','writer-solo','saves','save-menu','backups','merge']
# Only navigate to presentation states in the disposable fixture. Never invoke
# generation, network auth, bulk delete, publishing or import on the real host.
ROUTES = {
    'manual-shade':('looks',['tab:样式调整','tab:背景与换图','folds','mode:背景图调暗']),
    'theme-colors':('looks',['tab:样式调整','tab:调色']),
    'theme-materials':('looks',['tab:样式调整','tab:材质效果']),
    'theme-type':('looks',['tab:样式调整','tab:字体排版']),
    'theme-organize':('looks',['text:整理']),
    'theme-assignment':('looks',['css:.stm-lib-card .stn-navrow','match:分配角色']),
    'theme-detail':('looks',['css:.stm-lib-card .stn-navrow']),
    'cards-sort':('cards',['css:.stn-ct-sort-trigger']),
    'cards-folder':('cards',['css:.stn-ct-folder-trigger']),
    'theme-sort':('looks',['css:.stm-theme-sort>button']),
    'theme-more':('looks',['css:.stm-lib-card .stm-lib-card-acts button[aria-label=更多]']),
    'theme-notes':('looks',['css:.stm-lib-card .stn-navrow','ifclosed:.stm-acc-toggle']),
    'color-value':('looks',['tab:样式调整','tab:调色','folds','css:.stm-code-picker .stm-color-chip:visible']),
    'mem-row':('memory',['css:.stm-mem-row-main.mem-fact']),
    'mem-event':('mem-tree',['css:.stm-mem-leaf-head[aria-expanded=false]']),
    'mem-thread-detail':('mem-thread',['css:.stm-mem-row-main[aria-expanded=false]']),
    'mem-filter-choice':('mem-filter',['css:button.mem-review[aria-expanded=false]:enabled']),
    'paint-transport':('paint-connect',['css:.stm-nai-help-button']),
    'gacha-card':('pairing',['css:.stm-card-hero-acts button[aria-expanded]:first-child']),
    'gacha-notes':('pairing',['css:.stm-card-hero-acts button[aria-expanded]:not(.primary)']),
    'card-world-more':('card-world',['css:.stn-use-add button:enabled']),
    'model-binding':('models',['tab:模型绑定']),
    'voice-2':('voice',['dock:2']),
    'paint-roster':('illust',['dock:3','folds']),
    'paint-editor':('illust',['dock:3','css:.sp-rg-card [data-stn-intent=create]']),
    'paint-gallery':('illust',['dock:3','match:插图画廊']),
    'paint-rule':('illust',['css:.stm-scene-settings>summary','match:添加规则']),
    'writer-start':('writer',['match:四步聊出新卡','ifclosed:.stm-xz-stage-head .stm-xz-setup-row']),
    'regex-batch':('regex',['text:整理']),
    'plugins-batch':('plugins',['text:整理']),
    'scripts-batch':('scripts',['text:整理']),
    'persona-batch':('personas',['match:多选']),
    'persona-switch':('personas',[]),
    'persona-switch-detail':('personas',['css:.st-pw-persona-item[data-avatar-id="2.png"]']),
    'orbit-grants':('memory',['css:.mem-begin:has(.mem-orbit-link)','index:2/[aria-label=星轨工作台] button']),
    'persona-entry':('personas',['css:.st-pw-active-persona-link']),
    'weaver-template':('personas',['tab:AI 编织','index:0/.stm-pw-ctx-chip']),
    'weaver-avatar':('personas',['tab:AI 编织','index:1/.stm-pw-ctx-chip']),
    'weaver-history':('personas',['tab:AI 编织','index:2/.stm-pw-ctx-chip']),
    'weaver-source':('personas',['tab:AI 编织','index:3/.stm-pw-ctx-chip']),
    'world-advanced':('world-entry',['css:.st-ps-wb-adv-trigger']),
    'world-help':('world-entry',['css:.st-ps-wb-adv-help-btn']),
    'prompt-editor':('preset-group',['css:.st-ps-group-body .st-ps-row-head .st-ps-row-title']),
    'theme-font-add':('font-library',['match:网络字体']),
    'theme-hosts':('looks',['css:.stm-lib-card-acts button[aria-label=更多]','match:批量生成全部预览图']),
    'voice-add':('voice-library',['match:新建音色']),
    'voice-speech':('voice',['css:.sp-v-status .sp-v-summary']),
    'model-picker':('models',['tab:模型绑定','css:.stm-inline-chev-btn']),
    'vibe-groups':('illust',['folds','css:.stm-vibe-groups .stn-linkbtn']),
    'bonus-draw':('illust',['match:工坊','ifclosed:.bb-between .bb-link']),
    'bonus-tools':('illust',['match:工坊','match:特典词库']),
    'bonus-batch':('illust',['match:工坊','match:特典词库','text:批量']),
    'bonus-editor':('illust',['match:工坊','match:特典词库','folds','css:button[title=编辑特典词条]']),
    'bonus-categories':('illust',['match:工坊','match:特典词库','css:.bb-actions button[aria-expanded]:not(.bb-more)']),
    'bonus-menu':('illust',['match:工坊','match:特典词库','css:.bb-more[aria-label=词库操作]']),
    'writer-form':('writer',['match:四步聊出新卡','dock:1']),
    'writer-settings':('writer',['match:四步聊出新卡','ifclosed:.stm-xz-stage-head .stm-xz-setup-row','index:0/.stm-xz-mode-row .stm-xz-chip']),
    'writer-channels':('writer',['match:四步聊出新卡','ifclosed:.stm-xz-stage-head .stm-xz-setup-row','index:1/.stm-xz-mode-row .stm-xz-chip']),
    'persona-tags':('personas',['css:.st-pw-active-persona-link','css:.st-pw-persona-add-tag']),
    'orbit-person':('memory',['css:.mem-begin:has(.mem-orbit-link)','index:1/[aria-label=星轨工作台] button','css:.orb-person-trigger']),
    'preset-picker':('presets',['css:.st-ps-picker-trigger']),
    'world-picker':('worlds',['css:.st-ps-picker-trigger']),
    'scripts-search':('scripts',['css:.stm-rsp-srch-ico']),
    'regex-search':('regex',['css:.stm-rsp-srch-ico']),
    'plugins-search':('plugins',['css:.stm-rsp-srch-ico']),
    'bonus-choose':('illust',['match:工坊','ifclosed:.bb-between .bb-link','folds','css:.bb-extras .bb-seg button:nth-child(2)']),
    'bonus-group':('illust',['match:工坊','match:特典词库','css:.bb-category-head .bb-link']),
    'paint-more':('illust',['css:.sp-more button']),
    'theme-versions':('looks',['css:.stm-lib-card-acts button[aria-label=更多]','match:备份管理']),
    'writer-index':('writer',['match:四步聊出新卡','dock:2']),
    'writer-review':('writer',['match:四步聊出新卡','dock:3']),
    'director-edit':('paint-director',['folds','css:.sp-dir-zoom']),
    'orbit-feed':('memory',['css:.mem-begin:has(.mem-orbit-link)']),
    'orbit-actors':('memory',['css:.mem-begin:has(.mem-orbit-link)','index:1/[aria-label=星轨工作台] button']),
    'orbit-knowing':('memory',['css:.mem-begin:has(.mem-orbit-link)','index:2/[aria-label=星轨工作台] button']),
    'orbit-settings':('memory',['css:.mem-begin:has(.mem-orbit-link)','index:3/[aria-label=星轨工作台] button']),
    'quick-search':('worlds',['css:button[aria-label^=全局快搜]']),
    'left-search':('left',['search:.stm-left-search input']),
    'memory-options':('mem-config',['folds']),
    'writer-expert':('writer',['match:四步聊出新卡','ifclosed:.stm-xz-stage-head .stm-xz-setup-row','css:.stm-xz-mode-row button:nth-child(2)']),
    'weaver':('personas',['match:AI 编织']),
    'world-stitch':('worlds',['match:世界书缝合']),
    'preset-stitch':('presets',['tab:预设缝合']),
    'preset-params':('presets',['tab:生成参数']),
}
# These layouts are only rendered by the wide workbench.
DESKTOP = {
    'wide-voice':('voice',['index:3/[aria-label=星声配置步骤] button']),
    'wide-bonus':('illust',['css:button[title^=打开番外特典]']),
    'wide-library':('illust',['css:button[title^=打开番外特典]','css:.stm-bonus-top-tabs button:nth-child(2)']),
    'wide-category':('illust',['css:button[title^=打开番外特典]','css:.stm-bonus-top-tabs button:nth-child(2)','css:.stm-bonus-lib-actions button:nth-child(2)']),
    'wide-roles':('illust',['index:3/[aria-label=星绘配置步骤] button']),
    'wide-voice-api':('voice',[]),
}
EXPECTED = {
    'persona-switch':'.st-pw-use-persona-btn','persona-switch-detail':'.st-pw-detail-switch-btn',
    'orbit-grants':'.orb-holder-chip',
    'wide-voice':'.stm-voice-mode','wide-bonus':'.stm-bonus-trigger-seg',
    'wide-category':'.stm-bonus-newcat-bar','wide-library':'.stm-bonus-lib-actions',

    'theme-hosts':'#stm-preview-batch[open]','color-value':'.stm-spectrum',
    'bonus-draw':'.bb-sheet .bb-card','bonus-tools':'.bb-sheet .bb-fold',
    'writer-expert':'.stm-xz-mode-row button:nth-child(2)[aria-pressed=true]',
    'writer-start':'.stm-xz-mode-row',
    'writer-settings':'.stm-xz-mode-row .stm-xz-chip[aria-expanded=true]',
    'writer-channels':'.stm-xz-mode-row .stm-xz-chip[aria-expanded=true]',
    'orbit-person':'.orb-person-trigger[aria-expanded=true]',
    'bonus-choose':'.bb-extras .bb-chip','bonus-batch':'.bb-batch','bonus-editor':'.bb-sheet:not(.bb-full)',
    'bonus-categories':'.bb-wrap.bb-options','bonus-menu':'.bb-options [data-stn-intent=import]',
    'world-advanced':'.st-ps-wb-logic-opt',
    'quick-search':'.stm-navb-search-item',
    'paint-roster':'.stm-bbi-ref-row','voice-speech':'.sp-v-options>button',
    'preset-picker':'.st-ps-picker-item-kind','theme-organize':'.stm-org-row',
    'world-picker':'.st-ps-picker-item-kind','weaver-avatar':'.stm-pw-vision-item',
    'theme-sort':'.stm-theme-sort-list','cards-sort':'.stn-ct-sort-pop',
    'cards-folder':'.stn-ct-folder-pop',
    **{name+'-batch':'.stm-rsp-chk' for name in ('regex','plugins','scripts')},
    **{'orbit-'+name:'.orb-root' for name in ('feed','actors','knowing','settings')},
}
DEFAULT = list(dict.fromkeys([*MODULES,*EXTRAS,*DRAW,*CHILD,*WORKBENCH,*STUDIO,*MEMORY,*ROUTES]))
# A native details toggle is safe here. For JS-driven folds only operate
# recognized disclosure controls. Menus and dialog triggers have their own routes.
# Keep mutually exclusive menus out of the "open all" pass. Each menu
# needs its own snapshot while it is visible, even if opening the next closes it.
DISCLOSURES = """()=>{
 const eligible=e=>e.getClientRects().length&&!e.closest('[hidden],[inert],.mes_text,.stm-plugin-slot,[data-stn-native]')&&!e.disabled;
 const items=[...document.querySelectorAll(`details:not(.st-pw-action-menu,[open])>summary:first-of-type,
   :is(button,[role=button])[aria-expanded=false]:is([data-stn-part=fold-trigger],.stn-fold-head,
   .stm-mem-fold-head,.stm-rsp-sec-bar,.stm-appearance-head,.stm-fold-head,.sp-v-summary,
   .sp-rg-title,.sp-rg-timeline-toggle,.stm-pw-wi-book-toggle,.stm-rsp-sec-head,.orb-fold-head,
   .orb-disclosure-btn,.bb-fold,.bb-extras .bb-link,.stm-fsp-group-head,.ms-fold-button,.stn-script-more,.stm-weng-head,
   .stm-mem-inj-raw-head,.stm-picker-group,.stm-folder-trigger,.stm-lib-loose-toggle,
   .stm-xz-cover-toggle,.ff-tucked,.stn-sent-row,.st-pw-right-block-toggle,.mem-heading>.mem-help)`)];
 const seen=window.__seenFolds??=new WeakSet();
 const todo=items.filter(e=>eligible(e)&&!e.hasAttribute('aria-haspopup')&&!seen.has(e));
 let opens=0;
 for(const el of todo){
   seen.add(el);
   if(el.isConnected && eligible(el) && el.getAttribute('aria-expanded')!=='true'
      && !el.matches('.st-ps-wb-adv-summary-btn,.st-ps-wb-adv-trigger')){el.click();opens++}
 }
 return opens
}"""
def expand(page):
    opened=0
    for _ in range(10):
        n=page.evaluate(DISCLOSURES)
        if not n:break
        opened+=n
        page.wait_for_timeout(95)
    return opened


def measure(page,probe):
    result=page.evaluate(probe)
    seen={json.dumps(item) for item in result['nodes']}
    result['exclusiveMenus']=0

    def collect():
        result['exclusiveMenus']+=1
        for item in page.evaluate(probe)['nodes']:
            k=json.dumps(item)
            if k not in seen:
                result['nodes'].append(item)
                seen.add(k)

    for control in page.locator('details.st-pw-action-menu>summary:visible').all():
        if not control.evaluate('e=>e.parentElement.open'):
            control.evaluate('e=>e.click()')
            page.wait_for_timeout(65)
        if not control.evaluate('e=>e.parentElement.open'):
            raise AssertionError('menu failed to open')
        collect()
    # A selector for closed panes would change its indices after every click.
    for control in page.locator('section.stm-current-lane>button[aria-expanded]:visible').all():
        if control.get_attribute('aria-expanded')=='true':continue
        control.evaluate('e=>e.click()')
        page.wait_for_timeout(65)
        if control.get_attribute('aria-expanded')!='true':
            raise AssertionError('finder group failed to open')
        collect()
    return result


def navigate(page,action):
    if action=='folds':return expand(page)
    kind,query=action.split(':',1)
    if kind=='ifclosed':
        if 'stm-xz-' in query:
            page.locator('.stm-xz-stage-head :is(.stm-xz-setup-row,.stm-xz-mode-row)').first.wait_for()
        target=page.locator(query+'[aria-expanded=false]:visible')
        if target.count():
            target.first.click()
            page.wait_for_timeout(140)
            return 1
        return 0
    if kind=='search':
        page.locator(query).first.fill('预设')
        page.locator('.stm-dsearch-hit').first.wait_for()
        return 0
    if kind=='index':
        i,sel=query.split('/',1)
        target=page.locator(sel).nth(int(i))
    elif kind=='tab':target=page.get_by_role('tab',name=query,exact=True)
    elif kind=='text':target=page.get_by_text(query,exact=True)
    elif kind=='match':target=page.locator('button:visible,summary:visible').filter(has_text=query)
    elif kind=='css':target=page.locator(query)
    elif kind=='dock':target=page.locator('.stm-sheet-dock-host button:visible').nth(int(query))
    elif kind=='mode':
        page.locator('select[aria-label="'+query+'"]').first.select_option('manual')
        return 0
    else: raise ValueError(action)
    target.first.click(timeout=2300)
    page.wait_for_timeout(160)
    return 0

def seed(page,key):
    # Cover controls that only appear for a second persona or a populated
    # event. This is the disposable context constructed by host.js.
    if key in ('persona-switch','persona-switch-detail'):
        page.evaluate("""()=>{
          const cfg=window.SillyTavern.getContext().powerUserSettings;
          cfg.personas['2.png']='沈知夏';
          cfg.persona_descriptions['2.png']={description:'小镇图书馆的管理员'};
        }""")
    if key=='orbit-grants':
        page.evaluate('lab.seedOrbit()')


# Only test named surfaces where the shared stylesheet owns the paint. The
# diagnostic probe still inventories the rest for human review, including
# genuine artwork, charts and controls in host-native dialogs.
CHECKS = {
    'voice-speech':('.sp-v-options', 'ui-option-on'),
    'wide-voice':('.stm-voice-mode', 'ui-option-on'),
    'world-advanced':('.st-ps-wb-rec-chip','ui-choice'),
    'weaver-template':('.stm-pw-tpl-pill','ui-tool'),
    'persona-switch-detail':('.st-pw-primary-btn','ui-primary'),
    'orbit-grants':('.orb-holder-chip','ui-badge'),
    'theme-organize':('.stm-move-mini','ui-move'),
    'theme-sort':('.stm-overflow-item','ui-option-on'),
    'bonus-tools':('.bb-item','ui-inner-divider'),
    'paint-roster':('.stm-bbi-ref-row','ui-inner-divider'),
    **{name+'-batch':('.stm-rsp-chk','ui-check') for name in ('regex','plugins','scripts')},
}


def verify_paint(key, rows):
    if key not in CHECKS:return
    target,token=CHECKS[key]
    matching=(row for row in rows if target in (row['id']+' '+row['parent']))
    if not any(token in row['tokens'] for row in matching):
        raise AssertionError(target+' did not react to --stn-'+token)


def run(args):
    args.host='luker'
    args.luker_public=args.portraits=None
    args.dpr=1
    args.fufu=False
    theme,route,mount,_=offline_fixture(args)
    args.out.mkdir(exist_ok=True,parents=True)
    probe=(ROOT/'deep_controls.js').read_text('utf8')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        failed=[]
        for key in args.pages:
            # A previous writing draft can skip the welcome screen. Give each
            # route a fresh origin so running a subset yields the same result.
            page=browser.new_page(viewport={'width':args.width,'height':844},is_mobile=args.width<900,
                                  has_touch=args.width<900,service_workers='block')
            page.route('**/*',route)
            page.set_default_timeout(3600)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)[:150]))
            scene,steps=DESKTOP.get(key,ROUTES.get(key,(key,[])))
            result={'scene':key,'opened':0,'errors':errors}
            try:
                mount(page,scene,theme)
                assert page.evaluate("document.documentElement.dataset.stnControls==='shared'"),'missing shared controls'
                seed(page,key)
                show_scene(page,scene,args.host)
                for step in steps:result['opened']+=navigate(page,step)
                if key in EXPECTED:page.locator(EXPECTED[key]).first.wait_for()
                result['opened']+=expand(page)
                page.wait_for_timeout(190)
                result.update(measure(page,probe))
                if args.verify:verify_paint(key,result["nodes"])
                if key in args.capture:page.screenshot(path=args.out/(key+'.png'))
                if not result['nodes']:errors.append('no controls mounted')
                if result['remainingDetails']:errors.append('uninspected native disclosure')
            except Exception as exc:
                errors.append((str(exc).splitlines() or [type(exc).__name__])[0][:158])
                if args.diagnose:
                    print(key,'buttons',page.evaluate("""()=>[...document.querySelectorAll('button,summary')].filter(e=>e.getClientRects().length).map(e=>(e.title||e.ariaLabel||e.textContent).trim().slice(0,14)).slice(0,60)"""),flush=True)
            if errors:failed.append(key)
            page.close()
            (args.out/(key+'.json')).write_text(json.dumps(result,ensure_ascii=False),'utf8')
            print(key,result['opened'],errors or 'OK',flush=True)
        browser.close()
    if failed:raise SystemExit('Failed scenes: '+', '.join(failed))

if __name__=='__main__':
    ap=ArgumentParser()
    ap.add_argument('--theme',required=True,type=Path)
    ap.add_argument('--dist',required=True,type=Path)
    ap.add_argument('--out',required=True,type=Path)
    ap.add_argument('--icons-public',type=Path)
    ap.add_argument('--ink',default='frost')
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--capture',nargs='*',default=[])
    ap.add_argument('--diagnose',action='store_true')
    ap.add_argument('--verify',action='store_true',help='Check live shared CSS markers for known inner controls')
    ap.add_argument('--pages',nargs='+',choices=[*DEFAULT,*DESKTOP],default=DEFAULT)
    run(ap.parse_args())
