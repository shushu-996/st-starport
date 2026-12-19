"""Compare Star Letters in the two layouts using the same offline application scenes.

python -B scripts/theme-lab/check_paper_pairs.py --out PATH [--pages right hub-memory chat]
"""
import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

from check import ROOT, offline_fixture
from scenarios import CHILD, DRAW, MEMORY, MODULES, STUDIO, WORKBENCH, show_scene


HUBS = {'memory': 'memory', 'paint': 'illust', 'writer': 'writer', 'voice': 'voice', 'orbit': 'memory'}
PANELS = ['dock-voice', 'dock-notebook', 'dock-illust', 'dock-flow']
SCENES = [
    'chat', 'chat-top', 'right', 'left', 'recent', 'shelf', 'drawer', 'writer-start',
    *PANELS, *('hub-'+k for k in HUBS),
    *MODULES, *WORKBENCH, *CHILD, *DRAW, *MEMORY, *STUDIO,
    'compass', 'rail', 'rail-edit', 'floor-edit', 'reasoning', 'typing', 'waiting',
    'reading', 'history', 'host-dialog', 'paragraph-editor', 'options', 'extensions', 'toast',
]


def open_scene(tab, page, mount, theme, host):
    hub = page.removeprefix('hub-') if page.startswith('hub-') else None
    scene = HUBS.get(hub, page)
    if page in PANELS:
        scene = 'desktop'
    elif page == 'chat-top':
        scene = 'chat'
    elif page == 'writer-start':
        scene = 'writer'
    elif page == 'drawer' and tab.viewport_size['width'] > 1000:
        # The desktop equivalent of the phone's "all modules" drawer is the permanent rail.
        scene = 'regex'
    # Use the host chat fixture behind the dock as it appears in the app.
    mount(tab, 'desktop' if page in ('right', 'left', 'recent', 'mem-dock', *CHILD) else scene, theme)
    if scene == 'chat':
        tab.evaluate("lab.show('chat','sample-chat',true)")
        tab.evaluate('lab.setBirdOn(true)')
    elif page in PANELS:
        show_scene(tab, 'right', host)
        tab.evaluate('id=>lab.openPanel(id)', page[5:])
    else:
        show_scene(tab, scene, host)
    if page == 'writer-start':
        tab.locator('.stm-xz-launch-actions button.primary').first.click()
        expand = tab.locator('.stm-xz-setup-row[aria-expanded=false]')
        if expand.count():
            expand.first.click()
        step = tab.locator('.stm-xz-step-pill.is-current')
        step.wait_for()
        assert step.evaluate("""n=>{
            const range=document.createRange();
            range.selectNodeContents(n);
            const r=range.getBoundingClientRect(), box=n.getBoundingClientRect();
            return Math.abs((r.left+r.right-box.left-box.right)/2)<2;
        }"""), 'Selected writing step is off-center'
    if hub:
        tab.locator('.stm-masthead-btn[data-stn-hub=hub]:visible').first.click()
        switch_icon = tab.locator('.stm-hub-switch-item[data-stn-hub=hub] .stm-hub-switch-ico:visible').first
        assert switch_icon.evaluate("""n=>{
            const probe=document.createElement('i');
            probe.style.cssText='display:none;background:var(--stn-hub-icon)';
            document.body.append(probe);
            const expected=getComputedStyle(probe).backgroundImage;
            probe.remove();
            return expected!=='none' && getComputedStyle(n).backgroundImage===expected;
        }"""), 'Station picker must use the same telescope as the shortcut'
        tab.locator(f'.stm-hub-switch-item[data-stn-hub={hub}]').click()
        tab.locator(f'.stm-masthead-btn[data-stn-hub={hub}]:visible').first.wait_for()
    tab.evaluate('lab.installThemeStudioRuntime()')
    tab.evaluate("""()=>{
        if(document.body.classList.contains('stn-paper-desktop')){
            document.documentElement.style.setProperty('--sheldWidth','50vw');
            document.body.style.setProperty('--stn-dock-w','400px');
        }
    }""")
    tab.wait_for_timeout(460)
    if scene == 'chat':
        if page == 'chat':
            tab.locator('#chat').evaluate('c=>c.scrollTop=c.scrollHeight')
        else:
            tab.locator('#chat').evaluate('c=>c.scrollTop=0')
        tab.wait_for_timeout(160)
    if page == 'drawer' and scene == 'regex':
        tab.locator('.stm-atlas-rail:visible').first.wait_for()
    tab.mouse.move(1, 1)
    tab.evaluate('async()=>{await document.fonts.ready}')


# Record unthemed controls for review. Content authored inside a message or native
# drawer is intentionally not a Starport UI control. Ignore hidden/offscreen roots.
MEASURE = r"""() => {
    const shell = document.body;
    const visible = n => {
        if (!n.getClientRects().length || n.closest('[hidden],.displayNone,[inert]')) return false;
        const r = n.getBoundingClientRect(), s = getComputedStyle(n);
        return r.width && r.height && r.top<innerHeight && r.left<innerWidth && r.bottom>0 &&
            r.right>0 && s.visibility==='visible' && s.opacity!=='0';
    };
    const text = n => [...n.childNodes].filter(c=>c.nodeType===3).map(c=>c.textContent).join('').trim();
    const issues=[], heads=[], sans=new Set(), white=new Set(), overflow=new Set();
    const probe=document.createElement('i');
    // Use the independent shortcut artwork. The old title token used a shooting star.
    probe.style.cssText='display:none;background:var(--stn-hub-icon)';
    shell.append(probe);
    const icon=getComputedStyle(probe).backgroundImage;
    probe.remove();
    const selector='.stn-sheet,.stm-hub-switch-popover,.stn-dock,.stn-left,.stn-nav,#chat,#send_form,.stn-home-gallery,dialog.stn-scope';
    const nodes=[...document.querySelectorAll(':is('+selector+'),:is('+selector+') *')];
    for(const n of nodes){
        if(!(n instanceof HTMLElement) || n.closest('.mes_text,[data-stn-native],.stm-plugin-slot,pre,code') || !visible(n)) continue;
        const s=getComputedStyle(n), name=n.id||n.classList[0]||n.tagName;
        if(n.matches('.stm-masthead-btn[data-stn-hub]')){
            const id=n.dataset.stnHub, b=getComputedStyle(n,'::before');
            const title=getComputedStyle(n.querySelector('.stm-masthead-compact')||n);
            heads.push([id,n.innerText.trim(),title.fontFamily]);
            if (/(?:sans-serif|system-ui)/i.test(title.fontFamily)) issues.push(id+' title font');
            if(id==='hub' && (icon==='none'||b.backgroundImage!==icon)) issues.push('station icon');
        }
        if(n.matches('[role=tablist],.stn-vseg,.stm-resource-tabs,.stm-scope-tabs,[data-stn-part=segments]') &&
           /^rgb\(2[45]\d, 2[45]\d, 2[45]\d\)$/.test(s.backgroundColor) && s.backgroundColor!==getComputedStyle(shell).backgroundColor)
            white.add(name);
        if (/[一-龥]/.test(text(n)) && /(?:system-ui|sans-serif|Arial|Roboto|Segoe UI|Microsoft YaHei)/.test(s.fontFamily))
            sans.add(name);
        if(n.matches('#chat,#send_form,.stn-sheet,.stn-panel,.stn-nav,.stn-left,.stm-current-bottom nav') &&
           n.scrollWidth>n.clientWidth+2 && !['auto','scroll'].includes(s.overflowX)) overflow.add(name);
    }
    // Portals can live outside .stn-sheet. Check exposed corners on the painted
    // surface, not the full-screen scrim, dock or content supplied by a card.
    const corners={}, radii=s=>['TopLeft','TopRight','BottomRight','BottomLeft']
        .map(side=>parseFloat(s['border'+side+'Radius']));
    const surfaces=[
        '[data-stn-part=dialog]', '[data-stn-part=menu]', '[data-stn-part=drawer]',
        '[data-stn-part=float-tools]', '.stm-para-sheet', '.stn-paper-desktop .stn-sheet',
        '.stm-fate-dialog', '.stm-fate-trio-card', '.stm-fate-trio-card>img', '.stm-fate-solo-cover',
        '.stm-ft-tile', '.stm-ft-art', '.stn-home-grid:not(.list) .stn-hcard', '.stn-hcard-img',
        '.stm-portrait-tiles img', '.stn-ink-sample', '.stm-style-card-art', '.sp-im-style-art',
        '.stm-hub-switch-popover', '.stn-asheet', '.stn-float-menu', '#lab-tavern', '#lab-native-list',
    ];
    for(const n of document.querySelectorAll(surfaces.join(','))){
        if(!visible(n)||n.closest('.mes_text,[data-stn-native],.stm-plugin-slot')) continue;
        const r=n.getBoundingClientRect(), values=radii(getComputedStyle(n));
        const name=n.id||n.classList[0]||n.parentElement.classList[0]+' '+n.tagName;
        const bottomSheet=n.matches('.mem-window,.sp-im-sheet,.stm-current-sheet,.stn-menu-portal>.stn-menu')
            && r.bottom>=innerHeight-1 && r.width>=innerWidth-1;
        const free=bottomSheet ? values.slice(0,2) : values;
        corners[name]=values;
        const s=getComputedStyle(n), arch=s.getPropertyValue('--p20-picture').trim();
        if(n.matches('.stm-fate-trio-card>img') && arch){
            // The photo is clipped to the arch, not a rounded rectangular box.
            if(!arch.startsWith('url("data:image/svg+xml,') || s.maskImage!==arch ||
               s.maskSize!=='100% 100%' || s.maskRepeat!=='no-repeat') issues.push('Missing arch mask');
        }else if(free.some(x=>!(x>=6))) issues.push(name+' sharp corner '+values.join('/'));
        if(n.matches('.stm-fate-dialog')){
            const radius=arch ? Math.min(28,Math.max(19,innerWidth*.068)) : 10;
            if(values.some(x=>Math.abs(x-radius)>.1)) issues.push('Draw dialog radius');
        }
        if(n.matches('.stm-ft-tile[aria-pressed=true]')){
            const mark=getComputedStyle(n,'::before');
            corners.selection=radii(mark);
            if(mark.borderTopStyle!=='dashed'||mark.pointerEvents!=='none'||corners.selection.some(x=>!(x>=7)))
                issues.push('Style selection outline');
        }
    }
    // A centered, capped illustration leaves a gap above the desktop rail.
    // The daylight panorama must follow the actual panel and keep its aspect ratio.
    if(shell.classList.contains('stn-paper-desktop') &&
       !['dark','twilight'].includes(document.documentElement.dataset.stnTone)){
        for(const n of document.querySelectorAll('.stm-home-head,.stm-navb-head-wrap')){
            if(!visible(n)) continue;
            const art=getComputedStyle(n,'::before');
            if(n.matches('.stm-home-head') && art.getPropertyValue('--sheet-h').trim()){
                // Two overlapping frames meet on the sun. Only the water between
                // the fixed subjects should expand on an ultrawide bookshelf.
                for(const side of [art, getComputedStyle(n,'::after')]){
                    const h=parseFloat(side.height), w=parseFloat(side.width);
                    if(!side.borderImageSource.startsWith('url(')||side.backgroundImage==='none'||
                       side.pointerEvents!=='none'||!(h>0 && Math.abs(w-n.clientWidth/2-1.5*h)<1))
                        issues.push('Incomplete bookshelf illustration');
                }
            }else if(art.backgroundImage==='none'||art.backgroundSize!=='100% auto'||
                     art.pointerEvents!=='none'||Math.abs(parseFloat(art.width)-n.clientWidth)>1)
                issues.push('Incomplete panorama '+n.classList[0]);
        }
    }
    if(shell.classList.contains('stn-paper-desktop') &&
       ['dark','twilight'].includes(document.documentElement.dataset.stnTone)){
        const header=document.querySelector('.stm-navb-head-wrap:has(.stm-masthead-btn[data-stn-hub=hub])');
        if(header && visible(header)){
            const bar=header.querySelector('.stn-sheet-bar');
            for(const side of ['::before','::after']){
                const art=getComputedStyle(header,side),join=getComputedStyle(bar,side);
                if(art.borderImageSource!=='none'||art.backgroundImage==='none'||art.backgroundSize!=='auto 100%'||
                   join.backgroundImage==='none'||join.maskImage==='none'||art.pointerEvents!=='none'||join.pointerEvents!=='none')
                    issues.push('Distorted or missing night panorama '+side);
            }
        }
    }
    return {compact:shell.classList.contains('stn-compact'),desktop:shell.classList.contains('stn-paper-desktop'),
        version:getComputedStyle(document.documentElement).getPropertyValue('--stn-paper-version').trim(),
        heads,corners,issues,sans:[...sans],white:[...white],overflow:[...overflow]};
}"""


def capture(browser, args, device, fixture):
    theme, route, mount, _ = fixture
    phone = device == 'm'
    size = args.phone if phone else args.desktop
    w, h = map(int, size.lower().split('x'))
    tab = browser.new_page(viewport=dict(width=w, height=h), has_touch=phone, is_mobile=phone,
                           service_workers='block', device_scale_factor=args.dpr)
    tab.route('**/*', route)
    tab.set_default_timeout(7000)
    errors = []
    tab.on('pageerror', lambda e: errors.append(str(e)[:180]))
    failed = []
    for page in args.pages:
        name = page+'-'+device
        errors.clear()
        state = {}
        try:
            open_scene(tab, page, mount, theme, args.host)
            state = tab.evaluate(MEASURE)
            if not state['version'] or not state['compact' if phone else 'desktop']:
                errors.append('Wrong layout or inactive theme')
            if page in MODULES and not any(head[0]=='hub' for head in state['heads']):
                errors.append('Missing station title')
            if page=='gacha' and 'stm-fate-trio-card' not in state['corners']:
                errors.append('Missing draw cards')
            if page=='thought-library' and 'stm-ft-art' not in state['corners']:
                errors.append('Missing style previews')
            errors.extend(state['issues'])
            if args.ink=='warm':
                errors.extend('White tab bar: '+key for key in state['white'])
            errors.extend('System font: '+key for key in state['sans'])
            errors.extend('Horizontal overflow: '+key for key in state['overflow'])
            tab.screenshot(path=args.out/(name+'.png'), scale='device')
        except Exception as e:
            errors.append(str(e)[:250])
        if errors:
            failed.append(name)
        state.update(scene=page, device=device, size=[w,h], dpr=args.dpr, errors=errors)
        (args.out/(name+'.json')).write_text(json.dumps(state,ensure_ascii=False,indent=2), 'utf8')
        print(name, 'FAIL '+str(errors) if errors else 'OK', flush=True)
    tab.close()
    return failed


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out', type=Path, required=True)
    ap.add_argument('--device', choices=('m','d','both'), default='both')
    ap.add_argument('--phone', default='390x844')
    ap.add_argument('--desktop', default='1560x940')
    ap.add_argument('--theme', type=Path, default=ROOT/'test-themes/starletters/mini.stheme')
    ap.add_argument('--pages', nargs='+', choices=SCENES, default=SCENES)
    ap.add_argument('--ink', default='warm')
    ap.add_argument('--host', choices=('luker','trt'), default='luker')
    ap.add_argument('--dpr', type=float, default=1)
    ap.add_argument('--portraits', type=Path)
    ap.add_argument('--icons-public', type=Path)
    ap.set_defaults(dist=ROOT/'dist', luker_public=None, fufu=False)
    args=ap.parse_args()
    args.out.mkdir(exist_ok=True,parents=True)
    fixture=offline_fixture(args)
    failures=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        for device in ('m','d') if args.device=='both' else [args.device]:
            failures.extend(capture(browser, args, device, fixture))
        browser.close()
    if failures:
        raise SystemExit('Failed: '+', '.join(failures))


if __name__=='__main__':
    main()
