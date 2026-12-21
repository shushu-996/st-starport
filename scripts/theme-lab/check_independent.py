"""Layout transitions on isolated Luker and TRT fixtures. No real chat or API writes."""
from playwright.sync_api import sync_playwright, expect
from check_native_shell import setup_page, start
from check_local_lookups import SETUP


def check_persona(browser):
    p, errors = setup_page(browser, 'luker', 390)
    p.evaluate(SETUP)
    p.evaluate("""()=>{
      c.extensionSettings.starmap_tools.shellEnabled=false;
      window.cardWrites=0;
      c.powerUserSettings.personas['new.png']='新档人设';
      c.powerUserSettings.persona_descriptions['new.png']={connections:[{type:'character',id:'0.png'}]};
      c.saveMetadataDebounced=()=>{};
      window.change=async (id,lock='')=>{
        c.chatId=id; c.chatMetadata=lock?{persona:lock}:{};
        await emitHost('CHAT_CHANGED',id);
      };
    }""")
    start(p)
    p.wait_for_function("handlers.CHAT_LOADED?.length && c.extensionSettings['st-persona-wardrobe']")
    p.evaluate("change('未启用')")
    p.wait_for_timeout(180)
    assert p.evaluate('!c.chatMetadata.persona')
    p.evaluate("StarNavTools.openGlobal('settings')")
    p.get_by_text('人设衣柜自动切换',exact=True).click()
    assert p.evaluate("c.extensionSettings['st-persona-wardrobe'].autoSwitchOnCharacterChat")
    p.evaluate("resetReads();change('一')")
    p.wait_for_function("c.chatMetadata.persona==='new.png'")
    assert p.evaluate('reads.body') == 0
    p.evaluate("change('二','locked.png')")
    p.wait_for_timeout(180)
    assert p.evaluate("c.chatMetadata.persona==='locked.png'")
    p.evaluate("""async()=>{
      await change('三'); c.characterId=1; await change('四');
    }""")
    p.wait_for_timeout(180)
    assert p.evaluate("!c.chatMetadata.persona")
    p.evaluate("""async()=>{
      c.characterId=0;
      await change('五');
      c.extensionSettings['st-persona-wardrobe'].autoSwitchOnCharacterChat=false;
    }""")
    p.wait_for_timeout(180)
    assert p.evaluate("!c.chatMetadata.persona")
    p.evaluate("""async()=>{
      c.extensionSettings['st-persona-wardrobe'].autoSwitchOnCharacterChat=true;
      c.powerUserSettings.persona_descriptions['other.png']={connections:[{type:'character',id:'0.png'}]};
      await change('六');
    }""")
    p.wait_for_timeout(180)
    assert p.evaluate("!c.chatMetadata.persona && !cardWrites && !document.querySelector('#st_pw_chat_picker_modal')")
    p.evaluate("""async()=>{
      delete c.powerUserSettings.persona_descriptions['other.png'];
      StarNavTools.setShellEnabled(true);
      await change('七');
    }""")
    p.wait_for_function("c.chatMetadata.persona==='new.png'")
    assert not errors,errors
    p.close()
    print('Luker auto-switch: opt-in, both layouts, locks, race, multiple bindings OK')


def check_styles_and_reading(browser, host):
    p, errors = setup_page(browser,host,390)
    p.evaluate("""()=>{
      Object.assign(SillyTavern.getContext().extensionSettings.starmap_tools,{
        tapPureReading:true,composer:{enabled:true,configured:true,mobile:true,keys:[{label:'符号',before:'(',after:')'}],favorites:[],order:[],hiddenGroups:[]}
      });
    }""")
    start(p)
    p.wait_for_function("document.querySelector('link[rel=stylesheet]').sheet.disabled")
    metrics = p.evaluate("""()=>{
      const msg=document.querySelector('.mes_text');
      msg.insertAdjacentHTML('beforeend','<details class="custom-stn-think"><summary><i class="custom-stn-think-spin"></i>思考</summary></details>');
      const btn=document.querySelector('#stn-composer-bar button');
      const summary=msg.querySelector('.custom-stn-think summary');
      return [getComputedStyle(btn).display,getComputedStyle(btn,'::after').top,getComputedStyle(summary).minHeight,summary.firstChild.getAnimations().length];
    }""")
    assert metrics == ['flex','-5px','36px',1],metrics
    p.evaluate('StarNavTools.setShellEnabled(true)')
    p.evaluate("document.querySelector('#chat').click()")
    p.wait_for_function("document.body.classList.contains('stn-pure-reading')")
    p.evaluate('StarNavTools.setShellEnabled(false)')
    p.wait_for_timeout(150)
    assert p.evaluate("document.body.classList.contains('stn-pure-reading')")
    p.keyboard.press('Escape')
    assert p.evaluate("!document.body.classList.contains('stn-pure-reading')")
    assert not errors, errors
    print(host,'native styles, reading survives layout switch, Escape OK')
    p.close()


def check_back(browser):
    p, errors = setup_page(browser,'trt',390)
    start(p)
    p.evaluate("StarNavTools.openGlobal('cards')")
    button=p.get_by_role('button',name='分类整理',exact=True).first
    button.click()
    dialog=p.locator('.stm-catmgr-dialog')
    expect(dialog).to_be_visible()
    assert p.evaluate('__TAURITAVERN_HANDLE_BACK__() && hostBack===0')
    expect(dialog).to_have_count(0)
    expect(button).to_be_visible()
    assert not errors, errors
    print('TRT back closes only the folder manager')
    p.close()


def check_basket(browser,host):
    p, errors=setup_page(browser,host,390)
    p.evaluate("""()=>{
        window.pref=SillyTavern.getContext().extensionSettings.starmap_tools;
        pref.illust={enabled:true,selectionPillEnabled:true,autoGenerate:false};
        const msg=document.querySelector('#chat .mes_text');
        const para=document.createElement('p');
        para.textContent=msg.textContent;
        msg.replaceChildren(para);
    }""")
    start(p)
    p.evaluate("""()=>{
        const text=document.querySelector('#chat .mes_text p').firstChild;
        getSelection().setBaseAndExtent(text,0,text,14);
    }""")
    p.locator('.stm-sel-pill-multi').click()
    p.wait_for_selector('.stm-multisel-bar')
    assert p.locator('.stm-para-queued').count()
    expect(p.locator('.stm-multisel-bar')).to_be_in_viewport()
    assert p.evaluate("document.querySelector('link[rel=stylesheet]').sheet.disabled")
    p.evaluate("StarNavTools.openStarPaint()")
    p.wait_for_selector('.stm-illust-top-bar')
    p.locator('.stm-illust-top-bar input[role=switch]').first.evaluate('e=>e.click()')
    p.wait_for_function("pref.illust.enabled===false && !document.querySelector('.stm-multisel-bar,.stm-para-queued')")
    assert not errors,errors
    print(host,'native selection basket and highlights cleared on disable')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        for host in ['trt','luker']:
            check_styles_and_reading(b,host)
            check_basket(b,host)
        check_back(b)
        check_persona(b)
        b.close()
