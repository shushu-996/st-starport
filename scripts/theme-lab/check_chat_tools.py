"""Offline smoke tests. No chat, image or voice requests leave the fixture."""
from playwright.sync_api import sync_playwright, expect
from check_native_shell import setup_page, start

def check_compass(browser,host,shell):
    t, errors = setup_page(browser, host, 390)
    t.evaluate("""shell=>{
      const c=SillyTavern.getContext(), s=c.extensionSettings.starmap_tools;
      s.shellEnabled=shell;
      s.compass={enabled:true,items:['models','card','memory','hub','worlds'],y:0.92};
      window.draft=document.getElementById('send_textarea');
    }""",shell)
    start(t)
    pin=t.locator('.sp-pin')
    expect(pin).to_be_visible()
    def check_styles(full):
        t.wait_for_function('''full => document.querySelector('link[rel=stylesheet]').sheet.disabled === !full
            && document.getElementById('stn-native-entry').sheet.disabled === full
            && document.getElementById('stn-viewport-height').sheet.disabled === !full''', arg=full)
    check_styles(shell)
    assert pin.bounding_box()['width'] >= 44
    pin.tap()
    t.locator('.sp-edit').tap()
    search=t.locator('.sp-filter input')
    search.fill('预设')
    expect(t.get_by_role('button',name='添加预设')).to_be_visible()
    check_styles(shell)
    t.locator('.sp-editor [data-compass-back]').tap()
    t.locator('.sp-rail').press('Escape')
    expect(pin).to_be_visible()
    t.locator('#send_textarea').fill('这句话写到一半，还没发送')
    assert t.evaluate('document.activeElement===draft')
    t.evaluate("""()=>{
      Object.defineProperty(visualViewport,'height',{configurable:true,value:396});
      visualViewport.dispatchEvent(new Event('resize'))
    }""")
    t.wait_for_function("document.querySelector('.sp-pin')?.getBoundingClientRect().bottom <= 396 && !!document.querySelector('.sp-pin')")
    assert t.evaluate("document.activeElement===draft")
    await_api=t.locator('.sp-rail [data-entry=models]')
    pin.tap()
    expect(await_api).to_be_visible()
    check_styles(shell)
    await_api.tap()
    expect(t.locator('[role=tablist][aria-label="模型与 API"]').first).to_be_visible(timeout=4500)
    check_styles(True)
    if not shell:
        t.locator('.stn-dock-titlebar button[aria-label="关闭右栏"]').tap()
        expect(pin).to_be_visible()
        check_styles(False)
    assert t.evaluate("draft.isConnected && draft.value==='这句话写到一半，还没发送'")
    assert not errors,errors
    print(host,'shell',shell,'mobile keyboard, compass, API and draft OK',flush=True)
    t.close()

def check_tools(browser,host,configured):
    t, errors=setup_page(browser,host,390)
    t.evaluate("""configured=>{
      const c=SillyTavern.getContext(),s=c.extensionSettings.starmap_tools;
      if(configured)Object.assign(s,{perfNativeEnabled:false,chatVisionEnabled:true,
        composer:{enabled:true,side:'right',mobile:true,keys:[{label:'括号',before:'(',after:')'}],favorites:[],hiddenGroups:[],order:[]},
        illust:{enabled:true,bonus:{showFloorBtn:false}},tts:{enabled:true,showFloorBtn:true},starMem:{enabled:true},paraEditTrigger:'select'});
      window.buttons=()=>['#stn-composer-entry','#stn-composer-bar','#stm-chat-vision-style','.stm-tts-mes-btn','.stm-mes-illust-btn','.stm-mem-mes-omit-btn'].map(s=>document.querySelectorAll(s).length);
    }""",configured)
    start(t)
    for state in (False,True,False):
        t.evaluate('state=>StarNavTools.setShellEnabled(state)',state)
        t.wait_for_timeout(420)
        actual=t.evaluate('buttons()')
        target=[1,1,1,1,1,1] if configured else [1,0,1,1,1,0] if state else [0]*6
        assert actual==target,(host,state,configured,actual,t.evaluate("document.querySelector('.mes')?.outerHTML.slice(0,600)"),errors)
        if not state:
            assert not t.locator('.stn-nav,.stn-sheet-head').count()
            assert t.evaluate("document.querySelector('link[rel=stylesheet]').sheet.disabled")
    assert not errors,errors
    t.close()
    print(host,'saved tools',configured,'OK',flush=True)

def check_native_actions(browser):
    t, errors=setup_page(browser,'trt',390)
    t.evaluate("""()=>{
      const c=SillyTavern.getContext(), s=c.extensionSettings.starmap_tools;
      window.c=c;
      window.image='/user/images/starport_avatar_rotation/a.png';
      s.characterAvatarRotations={'hero.png':{enabled:true,images:[{path:image}],mode:'ordered',interval:1}};
      c.chat[0].original_avatar='hero.png';
      c.chat[0].stnCharacterAvatar={id:'hero.png',path:image,uses:1};
      c.chat[0].extra.starmap_illust=[{id:'first',imageUrl:'/user/images/preview.png',swipeId:0,
        plan:{captionZh:'海边',anchorText:'明天去海边走走吧。',cast:'single',prompt:'sample'},width:100,height:140,collapsed:false}];
      s.illust={enabled:true,autoGenerate:false,selectionPillEnabled:false};
      s.tts={enabled:true,showFloorBtn:false,selectionPillEnabled:false};
      s.tapPureReading=true;
      s.paraEditTrigger='select';
      s.thinkFold=true;
      s.autoImportWorld=true;
      window.hooks={};
      c.messageFormatter={addHook:(fn,o)=>{hooks[o.stage]=fn},stage:{AFTER_REGEX:'start',AFTER_MARKDOWN:'end'}};
      window.format=()=>hooks.end(hooks.start('<think>片段</think>正文',{messageId:0}),{messageId:0});
    }""")
    start(t)
    t.wait_for_timeout(430)
    assert not errors, errors
    assert t.evaluate("document.querySelector('#chat .avatar img').getAttribute('src')===image")
    assert t.locator('#chat .stm-illust-mount').count()==1
    assert not t.locator('.stm-tts-mes-btn').count()
    assert not t.locator('#stn_auto_world').is_checked() and not t.locator('#stn_think_fold').is_checked()
    assert t.evaluate("format().includes('<think>')")
    t.evaluate("document.querySelector('#stn_think_fold').click()")
    assert t.evaluate("format().includes('<details')")
    t.evaluate("document.querySelector('#stn_think_fold').click()")
    assert t.evaluate("format().includes('<think>')")
    t.evaluate("""()=>{
      const text=document.querySelector('#chat .mes_text').firstChild;
      const selection=window.getSelection();
      selection.setBaseAndExtent(text,0,text,6);
    }""")
    t.wait_for_timeout(260)
    assert t.locator('.stm-sel-pill:not([hidden])').count()==1,errors
    assert t.locator('.stm-sel-pill-act:not([hidden])').count()==2
    t.evaluate("getSelection().removeAllRanges()")
    t.wait_for_timeout(180)
    assert not t.locator('.stm-sel-pill').count()
    t.evaluate("document.querySelector('#chat').click()")
    assert t.evaluate("document.body.classList.contains('stn-pure-reading')")
    t.keyboard.press('Escape')
    assert not t.evaluate("document.body.classList.contains('stn-pure-reading')")
    assert not errors,errors
    t.close()
    print('Native art, per-speaker rotation, opt-outs, thought folding, text selection and reading OK',flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        for host in ('trt','luker'):
            for on in (False,True):
                check_compass(b,host,on)
                check_tools(b,host,on)
        check_native_actions(b)
        b.close()
