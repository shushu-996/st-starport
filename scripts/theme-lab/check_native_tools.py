"""Offline regression for standalone tools and reusable panels. No user/API data."""
from playwright.sync_api import expect, sync_playwright
from check_native_shell import setup_page, start
from check_reply_bar import SETUP as REPLIES


def styles(t, full=False):
    t.wait_for_function("""on => {
        const main = document.querySelector('link[rel=stylesheet]')?.sheet;
        const lite = document.getElementById('stn-native-entry')?.sheet;
        const height = document.getElementById('stn-viewport-height')?.sheet;
        return main?.disabled === !on && lite?.disabled === on && height?.disabled === !on;
    }""", arg=full)


def tools(browser, host, width):
    t, errors = setup_page(browser, host, width)
    t.evaluate(REPLIES, True)
    t.evaluate("""()=>{
        const c = SillyTavern.getContext(), prefs = c.extensionSettings.starmap_tools;
        Object.assign(prefs, {
            compass:{enabled:true}, tapPureReading:true, paraEditTrigger:'select',
            illust:{enabled:true,autoGenerate:false,bonus:{boxTheme:'random',boxSfx:false}},
            tts:{provider:'browser',readMode:'full',enabled:true,showFloorBtn:true}
        });
        c.saveChat = async()=>true;
        window.SpeechSynthesisUtterance = class {};
        Object.defineProperty(window,'speechSynthesis',{value:{
            getVoices:()=>[{name:'demo',lang:'zh-CN',voiceURI:'demo',localService:true,default:true}],
            cancel(){},speak(u){u.onstart()},pause(){},resume(){},addEventListener(){},removeEventListener(){}
        }});
        const pic = {
            imageUrl:'/user/images/preview.png',swipeId:0,model:'example',seed:1,backend:'gpt',
            createdAt:'2026-11-06',width:100,height:140,collapsed:false,
            assembled:{basePrompt:'sea',fullPrompt:'sea',negativePrompt:'',characterPrompts:[],warnings:[]},
            plan:{captionZh:'海边',anchorText:'明天去海边走走吧。',cast:'scenery',sceneTags:'blue sea',
                interactionTags:'',charDynamicTags:'',userDynamicTags:''}
        };
        const item = {...pic,id:'first',versions:[pic,{...pic,seed:2}],activeVersionIndex:1};
        const bonus = {...pic,id:'gift',bonusMeta:{themeId:'example',themeName:'测试',categoryId:'art',
            categoryLabel:'sample',boxStyle:'starlight',unwrapped:false}};
        c.chat[0].extra.starmap_illust = [item,bonus];
        window.updateArt = (skin,open=false)=>{
            bonus.bonusMeta.boxStyle=skin;
            bonus.bonusMeta.unwrapped=open;
            window.refreshFloor(0);
        };
        const on=c.eventSource.on;
        c.eventSource.on=(event,fn)=>{
            if(event==='MESSAGE_UPDATED'){
                const prev=window.refreshFloor;
                window.refreshFloor=id=>{prev?.(id);fn(id)};
            }
            on(event,fn);
        };
    }""")
    start(t)
    art = t.locator('[data-illust-id=first]')
    expect(art).to_be_visible()
    styles(t)
    expect(t.locator('.sp-pin')).to_be_visible()
    expect(art.locator('.stm-illust-img-wrap')).to_have_css('position','relative')
    expect(art.locator('.stm-illust-img-wrap img')).to_have_css('display','block')
    # Exercise all skins, including an already unwrapped item and an offscreen floor.
    for skin, part in [('starlight','cube-float'),('capsule','gacha-orb'),('envelope','orrery-asm')]:
        t.evaluate('skin=>updateArt(skin)',skin)
        node=t.locator('.stm-bbx--'+skin+' .stm-bbx-'+part)
        expect(node).to_have_count(1)
        assert node.evaluate("n=>getComputedStyle(n).animationName.startsWith('stm-bbx-')")
        styles(t)
    t.emulate_media(reduced_motion='reduce')
    expect(node).to_have_css('animation-name','none')
    t.locator('.stm-bbx-pedestal').evaluate('n=>n.click()')
    expect(t.locator('.stm-bbx-stage .stm-illust-card')).to_be_visible()
    styles(t)
    t.locator('.stm-bbx-fold-btn').last.evaluate('n=>n.click()')
    expect(t.locator('.stm-bbx-pedestal')).to_be_visible()
    t.emulate_media(reduced_motion='no-preference')

    def activate(selector):
        t.locator(selector).first.evaluate('node=>node.click()')

    activate('.stm-tts-mes-btn')
    player=t.locator('.stm-voice-player.is-floating')
    expect(player).to_have_css('position','fixed')
    expect(player.locator('.stm-voice-player-dot')).to_have_css('animation-name','stm-voice-pulse')
    player.get_by_role('button',name='暂停').click()
    expect(player.get_by_role('button',name='继续')).to_be_visible()
    styles(t)
    player.get_by_role('button',name='继续').click()
    expect(player.get_by_role('button',name='暂停')).to_be_visible()
    player.get_by_role('button',name='停止朗读').click()
    expect(player).to_have_count(0)

    activate('.stm-illust-actions .stn-btn')
    expect(art.locator('.stm-illust-editor-grid').first).to_have_css('display','grid')
    art.locator('.stm-floor-refine textarea').fill('海浪')
    styles(t)
    activate('.stm-illust-actions .stn-btn')
    activate('.stm-ver-num')
    expect(t.locator('.stm-compare-pair')).to_have_css('display','grid')
    styles(t)
    activate('.stm-compare header button')
    activate('.stm-illust-img-wrap')
    expect(t.locator('.stm-lightbox')).to_have_css('position','fixed')
    styles(t)
    activate('.stm-lightbox-close')
    activate('.stm-illust-actions .stn-more-btn')
    expect(t.locator('.stn-asheet-wrap,.stn-more-menu').first).to_have_css('position','fixed')
    styles(t)
    t.keyboard.press('Escape')
    expect(t.locator('.stn-asheet-wrap,.stn-more-menu')).to_have_count(0)
    activate('.stm-img-orb-trigger')
    activate('.stm-img-act-btn:has(.fa-eye-slash)')
    expect(t.locator('.stm-illust-collapsed')).to_be_visible()
    styles(t)
    activate('.stm-illust-collapsed')
    expect(art).to_be_visible()

    t.evaluate('StarNavTools.openFloorCatalog()')
    expect(t.locator('.stm-catalog-sheet')).to_have_css('position','fixed')
    expect(t.locator('.stm-catalog-head .stn-icon-btn')).to_be_visible()
    styles(t)
    activate('[aria-label=关闭目录]')
    activate('#stn-composer-entry')
    dialog=t.locator('.stn-composer-dialog')
    expect(dialog).to_have_css('display','flex')
    styles(t)
    dialog.locator('.stn-ball-manager summary').click()
    dialog.get_by_role('button',name='手动捕获').click()
    expect(t.locator('.stn-ball-prompt')).to_have_css('position','relative')
    assert t.locator('[data-stn-qr-picker]').bounding_box()['height'] >= 840
    styles(t)
    t.get_by_role('button',name='取消捕获').click()
    expect(dialog).to_be_visible()
    styles(t)
    dialog.get_by_role('button',name='输入助手',exact=True).click()
    dialog.get_by_role('button',name='括号',exact=True).click()
    expect(t.locator('#send_textarea')).to_have_value('()')
    t.evaluate("document.querySelector('#chat').click()")
    expect(t.locator('.stm-pure-controls')).to_have_css('position','fixed')
    styles(t)
    t.keyboard.press('Escape')
    expect(t.locator('.stm-pure-controls')).to_have_count(0)
    t.evaluate("StarNavTools.setShellEnabled(true)")
    styles(t,True)
    expect(t.locator('.stn-nav')).to_be_visible()
    expect(art).to_be_visible()
    t.evaluate("StarNavTools.setShellEnabled(false)")
    styles(t)
    expect(art).to_be_visible()
    assert not errors,errors
    print(host,width,'art, skins, player, menus, composer, catalog, reading and shell OK',flush=True)
    t.close()


def overlays(browser, host):
    t,errors=setup_page(browser,host,390)
    t.evaluate("""()=>{
        const cached=window.cached=document.createElement('div');
        cached.id='stm_ps_workbench_modal';
        cached.className='st-ps-modal-root';
        cached.dataset.stnPart='overlay';
        cached.hidden=true;
        document.body.append(cached);
    }""")
    start(t)
    styles(t)
    t.evaluate('cached.hidden=false')
    styles(t,True)
    t.evaluate("""()=>{
        const second=window.second=document.createElement('dialog');
        second.dataset.stnPart='dialog';
        document.body.append(second);
        second.showModal();
        cached.hidden=true;
    }""")
    styles(t,True)
    for _ in range(2):
        t.evaluate('second.close()')
        styles(t)
        t.evaluate('second.showModal()')
        styles(t,True)
    t.evaluate('second.remove();cached.remove()')
    styles(t)
    group=t.locator('#st_pw_group_member_modal')
    for _ in range(2):
        t.evaluate("StarNavTools.openGlobal('personas',{personaTab:'wardrobe'})")
        t.locator('.st-pw-add-group-btn').click()
        expect(group).to_be_visible()
        t.locator('.st-pw-gp-cancel-btn').click()
        expect(group).to_be_hidden()
        styles(t,True)
        t.locator('.stn-dock-titlebar .stn-titlebar-x').click()
        styles(t)
        expect(group).to_have_count(1)
        expect(group).to_have_css('display','none')
    t.evaluate("""()=>{
        window.group=document.querySelector('#st_pw_group_member_modal');
        group.classList.remove('st-pw-hidden');
    }""")
    styles(t,True)
    t.evaluate("group.classList.add('st-pw-hidden')")
    styles(t)
    assert not errors,errors
    t.close()
    print(host,'cached, nested and reopened overlays OK',flush=True)


def stylesheet_order(browser):
    t,errors=setup_page(browser,'luker',390)
    t.evaluate('''()=>{
        const old=document.querySelector('link[rel=stylesheet]');
        window.makeLink=(name,url=old.href)=>{
            const link=document.createElement('link');
            link.rel='stylesheet';link.href=url+'?rev='+name;link.id=name;
            document.head.append(link);
            return link;
        };
        old.remove();
        makeLink('unrelated','data:text/css,body%7B--other%3A1%7D');
        makeLink('bad-url','http://[');
        makeLink('opted-out').disabled=true;
    }''')
    start(t)
    assert not t.locator('#stn-native-entry').count()
    t.evaluate("makeLink('first');makeLink('second')")
    def check(full):
        t.wait_for_function('''on=>['first','second'].every(id=>
          document.getElementById(id).sheet?.disabled===!on) &&
          document.getElementById('stn-native-entry')?.sheet.disabled===on''',arg=full)
        assert t.locator('#stn-native-entry').count()==1
        assert t.evaluate("document.getElementById('opted-out').disabled && !document.getElementById('unrelated').sheet.disabled")
    check(False)
    t.evaluate("StarNavTools.setShellEnabled(true)")
    check(True)
    t.evaluate("document.getElementById('second').remove();makeLink('second')")
    check(True)
    t.evaluate("StarNavTools.setShellEnabled(false)")
    check(False)
    assert not errors,errors
    t.close()
    print('Late and replaced stylesheets, duplicate cache keys and host isolation OK',flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        stylesheet_order(browser)
        for host in ('luker','trt'):
            overlays(browser,host)
            for width in (390,1280):
                tools(browser,host,width)
        browser.close()
