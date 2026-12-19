"""Assertions over the live components in the disposable theme lab."""
from controls import fufu_default

def check_transitions(tab,w,h):
    """Test the existing chat, including a real resize rather than a clean reload."""
    row=tab.locator('.stn-mes-meta').first
    tab.evaluate('()=>{lab.setTokensOn(false);lab.setFloorOn(false);lab.setTimestampsOn(false)}')
    assert not row.is_visible(), '关闭统计后仍然画空行'
    tab.evaluate("""()=>{lab.setTokensOn(true);lab.setFloorOn(true);lab.setTimestampsOn(true);
      const m=SillyTavern.getContext().chat[0]; m.extra={};m.mes='换一条示例消息';
      lab.refresh();lab.refresh()}""")
    footer=tab.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--stn-reply-footer').trim()==='on'")
    token=tab.locator('.stn-reply-stats' if footer else '.stn-mes-meta [data-paper-field=tokens]')
    assert token.count()==1 and '约' in token.inner_text()
    tab.evaluate("""()=>{const m=SillyTavern.getContext().chat[0];
      m.extra={stn_usage:{output:1583}};m.send_date='2026-12-10 @12h 07m 00s';lab.refresh()}""")
    assert '1,583 Token' in token.inner_text() and '12:07' in row.inner_text()
    try:
        for width,height in [(600,850),(601,850),(768,1024),(1180,820),(1440,900),(1441,900),(390,844)]:
            tab.set_viewport_size({'width':width,'height':height})
            tab.wait_for_timeout(280)
            ready=tab.evaluate('lab.stats()')
            fufu=tab.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--stn-paper-desktop').trim()==='on'")
            assert ready==(width<=1440 or fufu), '切换宽度失败 '+str(width)
            assert tab.evaluate('document.body.classList.contains("stn-paper-desktop")')==(width>1440 and fufu)
            if ready:
                tab.evaluate('lab.refresh()')
                assert token.count()==1 and token.is_visible()
                assert tab.locator('#send_textarea').is_visible()
            else:
                assert not tab.locator('[data-paper-field]').count(), '离开紧凑布局仍保留纸张楼层'
        if not tab.evaluate('lab.ready()'):
            return
        for layout in ('stack','row','center'):
            tab.evaluate('v=>document.documentElement.dataset.stnHeader=v',layout)
            assert tab.locator('.stm-save-pill span').first.evaluate("(e,f)=>getComputedStyle(e).fontFamily.split(',')[0]===f&&getComputedStyle(e).fontStyle==='normal'",fufu_default(tab))
    finally:
        tab.set_viewport_size({'width':w,'height':h})

def set_size(tab,value):
    slider=tab.locator('#lab-typography input[type=range]').first
    slider.evaluate("(s,v)=>{s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))}",value)
    tab.wait_for_timeout(110)

def check_reading_controls(tab, preview):
    tab.evaluate('lab.resetStudioTypo();lab.readingControls()')
    tab.locator('#lab-typography [data-studio-fold=type]').evaluate('el=>el.open=true')
    toggle=tab.locator('#lab-typography button').filter(has_text='正文加粗')
    toggle.evaluate('b=>b.click()')
    tab.wait_for_function("getComputedStyle(document.querySelector('#chat .mes_text')).fontWeight==='700'")
    tab.evaluate('document.fonts.ready')
    tab.screenshot(path=preview)
    toggle.evaluate('b=>b.click()')
    tab.wait_for_function("getComputedStyle(document.querySelector('#chat .mes_text')).fontWeight==='400'")
    tab.evaluate("""()=>{
      const text=document.querySelector('#chat .mes_text');
      text.innerHTML='<p>正文 <q>引文</q> <em>强调</em></p><pre><code>example</code></pre>';
      const copy=document.createElement('div');copy.className='TH-streaming';
      copy.innerHTML='<div><p>正在回复</p></div>';text.after(copy)}""")
    # Unset menu size follows the body. Test independence with an explicit menu size.
    tab.evaluate('lab.updateStudioTypo({menuFontSize:17})')
    tab.wait_for_timeout(130)
    controls=tab.locator('.stn-mes-meta [data-paper-field=number],#send_textarea')
    sizes="es=>es.map(e=>getComputedStyle(e).fontSize)"
    fixed=controls.evaluate_all(sizes)
    body=tab.locator('#chat .mes_text,#chat .mes_text :is(p,q,em),#chat .TH-streaming,#chat .TH-streaming>div,#chat .TH-streaming p')
    for value,expected in [(21.5,'21.5px'),(24,'24px'),(13,'13px'),(11,'17px')]:
        set_size(tab,value)
        actual=body.evaluate_all(sizes)
        assert len(actual)>=7 and set(actual)=={expected},'正文字号未响应 '+repr((value,actual))
        assert controls.evaluate_all(sizes)==fixed,'修改字号影响了输入框或楼层'
    for field,value in zip(tab.locator('#lab-typography .stm-reading-number:not([aria-label="菜单字号"])').all(),['30.25','2.75','2.25','4.5']):
        field.fill(value)
        field.press('Enter')
    tab.wait_for_timeout(140)
    paragraphs=tab.locator('#chat .mes_text p,#chat .TH-streaming p')
    actual=paragraphs.evaluate_all('''els=>els.map(e=>{
      const s=getComputedStyle(e);
      return [s.fontSize,s.lineHeight,s.marginBottom,s.letterSpacing].map(parseFloat)
    })''')
    assert len(actual)>=2 and all(all(abs(a-b)<.02 for a,b in zip(row,[30.25,83.1875,68.0625,4.5])) for row in actual),repr(actual)
    tab.evaluate('lab.resetStudioTypo()')
    weights="es=>es.map(e=>getComputedStyle(e).fontWeight)"
    other=tab.locator('#chat .mes_text code,#send_textarea,.stn-mes-meta [data-paper-field=number]')
    initial=other.evaluate_all(weights)
    for enabled in (True,False,True):
        toggle.evaluate('b=>b.click()')
        tab.wait_for_timeout(120)
        assert toggle.get_attribute('aria-pressed')==str(enabled).lower(),repr(toggle.evaluate('b=>b.outerHTML'))
        assert set(body.evaluate_all(weights))==({'700'} if enabled else {'400'}),repr(body.evaluate_all(weights))
        assert other.evaluate_all(weights)==initial,'加粗影响了代码、输入框或楼层'
    set_size(tab,21)
    assert set(body.evaluate_all(weights))=={'700'} and set(body.evaluate_all(sizes))=={'21px'}
    tab.locator('#lab-typography button').filter(has_text='恢复默认排版').evaluate('b=>b.click()')
    assert set(body.evaluate_all(weights))=={'400'} and set(body.evaluate_all(sizes))=={'17px'},repr((body.evaluate_all(weights),body.evaluate_all(sizes)))

def check_body_layout(tab):
    """Drive the real controls on a message, then load a competing theme rule."""
    tab.evaluate("""()=>{
      lab.resetStudioTypo();
      if(!document.querySelector('#lab-typography'))lab.readingControls();
      const text=document.querySelector('#chat>.mes .mes_text');
      text.innerHTML='<p>风吹过海岸，灯塔亮了。</p><p style="text-align:center">居中标题</p>';
      const block=text.closest('.mes_block');
      block.querySelector('.TH-streaming')?.remove();
      const copy=document.createElement('div');copy.className='TH-streaming';
      copy.innerHTML='<div><p>正在回复</p></div>';text.after(copy);
    }""")
    tab.locator('#lab-typography [data-studio-fold=layout]').evaluate('el=>el.open=true')
    panel=tab.locator('#lab-typography .stm-body-layout')
    def pick(group,name):
        panel.locator('[aria-label="'+group+'"] button').filter(has_text=name).evaluate('e=>e.click()')
        tab.wait_for_timeout(100)
    def measure(left,right):
        tab.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))")
        result=tab.evaluate("""()=>[...document.querySelectorAll('#chat>.mes .mes_block>:is(.mes_text,.TH-streaming)')].slice(0,2).map(n=>{
          const b=n.getBoundingClientRect(),p=n.querySelector('p').getBoundingClientRect();
          const shift=parseFloat(getComputedStyle(n).getPropertyValue('--stn-scroll-shift'))||0;
          return [b.width,p.left-b.left,b.right-p.right,shift,n.scrollWidth-n.clientWidth];
        })""")
        assert len(result)==2 and all(w>0 and overflow<2 and
            abs(a-w*left/100-(shift if left==right and left else 0))<1 and
            abs(b-w*right/100+(shift if left==right and left else 0))<1
            for w,a,b,shift,overflow in result),repr((left,right,result))
    text=tab.locator('#chat .mes_text').first
    initial=text.evaluate('e=>getComputedStyle(e).paddingRight')
    pick('正文位置','居中')
    late=tab.add_style_tag(content="""html body #sheld #chat#chat .mes .mes_block > :is(.mes_text,.TH-streaming){
      padding-inline:17px 34px!important;max-width:72%!important;margin-inline:7px!important}
      #chat .mes_text>p:not([style]){margin-left:13px!important;text-align:left!important}""")
    measure(2,2)
    for name,left,right in [('偏左',0,10),('偏右',10,0),('满屏',0,0)]:
        pick('正文位置',name)
        measure(left,right)
    for side,value in [('左',3.5),('右',8)]:
        panel.locator('[aria-label="'+side+'留白"]').evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}",value)
    tab.wait_for_timeout(110)
    measure(3.5,8)
    for label,value in [('居中','center'),('右对齐','right'),('两端对齐','justify'),('左对齐','left')]:
        pick('段落对齐',label)
        assert tab.locator('#chat .mes_text>p').first.evaluate('p=>getComputedStyle(p).textAlign')==value,label
        assert tab.locator('#chat .mes_text>p[style]').first.evaluate('p=>getComputedStyle(p).textAlign')=='center'
    measure(3.5,8)
    panel.locator('..').get_by_role('button',name='跟随主题',exact=True).evaluate('e=>e.click()')
    tab.wait_for_timeout(120)
    assert text.evaluate('e=>getComputedStyle(e).paddingRight')=='34px','未恢复第三方主题边距'
    late.evaluate('e=>e.remove()')
    assert text.evaluate('e=>getComputedStyle(e).paddingRight')==initial,'未恢复原始主题边距'
    tab.evaluate('lab.resetStudioTypo()')

def check_avatar_quality(tab):
    """Exercise the studio runtime and native image load/error events, not just CSS."""
    tab.evaluate("lab.installThemeStudioRuntime()")
    img=tab.locator('#chat>.mes .mesAvatarWrapper .avatar img').first
    def set_image(src):
        img.evaluate("(im,src)=>{im.src=src;im.scrollIntoView({block:'center'})}",src)
    def expect(src):
        tab.wait_for_function("""s=>{const e=document.querySelector('#chat>.mes .mesAvatarWrapper .avatar img');
            return e.getAttribute('src')===s&&e.complete&&e.naturalWidth>0}""",arg=src)
    for i,(pause,internal,mode) in enumerate([(True,False,'banner'),(False,True,'off'),(False,False,'off'),(False,True,'banner'),(True,False,'off')]):
        tab.evaluate("""([pause,internal,mode])=>{lab.pauseAvatars.value=pause;lab.lookOn.value=internal;
            lab.updateStudioBigAvatar({mode,hiResExternal:false})}""",[pause,internal,mode])
        set_image(f'/thumbnail?type=avatar&file={i}.png')
        expect(f'/characters/{i}.png')
    set_image('/thumbnail?type=persona&file=user.png&t=2')
    expect('/User Avatars/user.png?t=2')
    set_image('/thumbnail?type=avatar&file=missing-thumb.png')
    expect('/characters/missing-thumb.png')
    set_image('/st/thumbnail?type=avatar&file=covered.png')
    expect('/st/characters/covered.png')
    img.evaluate("im=>{im.srcset='/characters/direct.png 1x'; im.src='/thumbnail?type=avatar&file=srcset.png'}")
    tab.wait_for_timeout(160)
    assert 'srcset.png' in img.get_attribute('src') and 'direct.png' in img.get_attribute('srcset')
    img.evaluate("im=>im.removeAttribute('srcset')")
    set_image('/thumbnail?type=avatar&file=unavailable.png')
    tab.wait_for_function("document.querySelector('#chat .avatar img').dataset.stmHiFailed==='1'")
    expect('/thumbnail?type=avatar&file=unavailable.png')
    tab.wait_for_timeout(220)
    assert tab.evaluate("performance.getEntriesByName(location.origin+'/characters/unavailable.png').length")==1,'失败的头像重复请求'
    set_image('/thumbnail?type=avatar&file=7.png')
    expect('/characters/7.png')
    set_image('/characters/rotated.png')
    tab.evaluate("lab.updateStudioBigAvatar({mode:'off'})")
    expect('/characters/rotated.png')
    # Out-of-view floors can use a cached small image before they enter the viewport.
    tab.evaluate("""()=>{
        const chat=document.querySelector('#chat'),copy=chat.querySelector('.mes').cloneNode(true);
        copy.id='lab-earlier';copy.style.setProperty('margin-top','250vh','important');
        const im=new Image();im.src='/thumbnail?type=avatar&file=8.png';copy.querySelector('.avatar img').replaceWith(im);
        chat.append(copy);chat.scrollTop=0;
    }""")
    tab.wait_for_timeout(180)
    off=tab.locator('#lab-earlier .avatar img').first
    assert 'thumbnail?' in off.get_attribute('src'),'屏外楼层提前下载原图'
    off.evaluate("e=>e.scrollIntoView({block:'center'})")
    tab.wait_for_function("document.querySelector('#lab-earlier .avatar img').getAttribute('src')==='/characters/8.png'")
    tab.evaluate("document.querySelector('#lab-earlier').remove()")


def check_keyboard(tab,w,h,companion=False):
    """Exercise both layout resize and a visual-only IME over a scrollable chat."""
    field=tab.locator('#send_textarea')
    draft='明天见，先不发送。\n'*18
    def visible():
        tab.wait_for_function("""()=>{
            const q=s=>document.querySelector(s),c=q('#chat'),v=visualViewport;
            const end=v.offsetTop+v.height;
            return q('#send_textarea')===document.activeElement && c.clientHeight>65 &&
              ['#send_textarea','#send_but','#send_form'].every(s=>!q(s)||q(s).getBoundingClientRect().bottom<=end+1) &&
              Math.abs(c.scrollHeight-c.scrollTop-c.clientHeight)<3 && !window.scrollY;
        }""")
    def visual(height,top):
        tab.evaluate("""([height,top])=>{
            const v=visualViewport;
            Object.defineProperties(v,{height:{value:height,configurable:true},offsetTop:{value:top,configurable:true}});
            v.dispatchEvent(new Event('resize'));
            v.dispatchEvent(new Event('scroll'));
        }""",[height,top])
        tab.wait_for_timeout(120)
    def reset():
        tab.evaluate("""()=>{delete visualViewport.height;delete visualViewport.offsetTop;
            visualViewport.dispatchEvent(new Event('resize'))}""")
    old=field.input_value()
    height=field.evaluate("e=>e.style.height")
    top=tab.evaluate("""()=>{
        const c=document.querySelector('#chat'),t=c.scrollTop,s=document.createElement('div');
        s.id='lab-scroll-space';s.style.cssText='height:3000px;flex:none;pointer-events:none';
        c.prepend(s);c.scrollTop=c.scrollHeight;return t;
    }""")
    try:
        field.focus()
        tab.set_viewport_size({'width':w,'height':min(390,h)})
        field.fill('明天见')
        tab.wait_for_timeout(180)
        if companion:check_chat(tab,'typing')
        visible()
        field.evaluate("e=>e.style.height='auto'")
        field.fill(draft)
        tab.wait_for_timeout(170)
        visible()
        tab.set_viewport_size({'width':w,'height':h})
        tab.wait_for_timeout(240)
        visible()
        if h>=550:
            visual(360,31)
            visible()
            visual(330,0)
            visible()
            reset()
            tab.wait_for_timeout(200)
            visible()
        field.blur()
        tab.wait_for_timeout(400)
        assert field.input_value()==draft, '收起键盘后草稿丢失'
        pos=tab.evaluate("()=>{const c=document.querySelector('#chat');c.scrollTop=700;return c.scrollTop}")
        field.focus()
        visual(340,15)
        assert tab.evaluate("document.querySelector('#chat').scrollTop")==pos, '阅读中被拉到底部'
        field.blur()
        reset()
        tab.wait_for_timeout(400)
        assert tab.evaluate("document.querySelector('#chat').scrollTop")==pos, '收起键盘后阅读位置改变'
        assert not tab.evaluate("document.querySelector('#sheld').style.getPropertyValue('--stn-ime-bottom')")
    finally:
        reset()
        tab.set_viewport_size({'width':w,'height':h})
        field.fill(old)
        field.evaluate('(el,height)=>el.style.height=height',height)
        field.blur()
        tab.evaluate("t=>{document.querySelector('#lab-scroll-space')?.remove();document.querySelector('#chat').scrollTop=t}",top)

def check_composer_icons(tab):
    # Model a WebView that accepts the mask but leaves the entire ink layer visible.
    reset=tab.add_style_tag(content="""#send_form #nonQRFormItems :is(#options_button,#extensionsMenuButton,#stn-composer-entry)::before{
      -webkit-mask:none!important;mask:none!important}""")
    try:
        icons=tab.evaluate("""async()=>Promise.all(['options_button','extensionsMenuButton','stn-composer-entry'].map(async id=>{
          const button=document.getElementById(id);
          if(!button || !button.offsetWidth) return false;
          const style=getComputedStyle(button,'::before');
          if(style.backgroundColor!=='rgba(0, 0, 0, 0)' || !style.backgroundImage.startsWith('url("data:image/svg+xml,')) return false;
          const img=new Image();
          img.src=style.backgroundImage.slice(5,-2);
          await img.decode();
          return img.src;
        }))""")
        assert all(icons) and len(set(icons))==3,'输入框图标缺失、重复或出现不透明色块'
    finally:
        reset.evaluate('e=>e.remove()')

def check_chat(tab,page):
    check_composer_icons(tab)
    if page=='chat':
        assert tab.locator('#chat>.mes .mesAvatarWrapper .avatar').first.evaluate("""e=>{
            const b=e.getBoundingClientRect(), img=e.querySelector('img');
            return Math.abs(b.height-Math.min(410,b.width/1.55))<2 &&
              getComputedStyle(img).objectPosition==='50% 21%' && getComputedStyle(img).objectFit==='cover';
        }"""),'对话头像高度或取景错误'
    icon=tab.locator('.stn-nav-phone .fa-book-bookmark')
    assert icon.evaluate("""e=>{let s=getComputedStyle(e);return s.opacity==='1'&&s.backgroundImage!=='none'&&e.clientWidth>=24}"""),'目录书签图标不可见'
    assert tab.locator('#nonQRFormItems').evaluate("""e=>{
      const s=getComputedStyle(e,'::after'),chat=document.querySelector('#chat');
      return s.display!=='none'&&s.backgroundImage!=='none'&&s.pointerEvents==='none'&&parseFloat(s.top)<0&&
        e.getBoundingClientRect().top-chat.getBoundingClientRect().bottom<5&&
        chat.getBoundingClientRect().bottom<=e.getBoundingClientRect().top+1}"""),'输入框上方有遮挡或芙芙消失'
    if page=='typing':
        assert tab.locator('#send_form').get_attribute('data-pose')=='typing','没有进入打字状态'
    if page=='waiting':
        assert tab.evaluate('''()=>{
          const chat=document.querySelector('#chat'),mes=[...chat.querySelectorAll(':scope>.mes')].at(-1);
          const row=document.createElement('div');
          row.className='stn-gen';row.dataset.s='think';
          row.innerHTML='<i class="stn-gen-bird fa-solid fa-compass"></i><span>正在思考 · 1 分 29 秒 · 3,327 字 · ~4,477 tokens</span>';
          mes.after(row);
          lab.alignUsageRow(row,mes);
          const body=mes.querySelector('.mes_text');
          const left=body.getBoundingClientRect().left+parseFloat(getComputedStyle(body).paddingLeft);
          const ok=Math.abs(row.firstElementChild.getBoundingClientRect().left-left)<=1 && row.scrollWidth<=row.clientWidth+1;
          row.remove();
          return ok;
        }'''),'罗盘统计未跟正文左边缘对齐或超出屏幕'
        assert tab.locator('.stn-companion-motion').is_visible(),'缺少等待动画'
        form=tab.locator('#send_form')
        poke=tab.get_by_role('button',name='戳醒芙芙')
        assert poke.count()==1
        poke.click()
        assert form.get_attribute('data-pose')=='wait' and form.get_attribute('data-stn-reaction') is not None
        assert not tab.locator('.stn-companion-motion').is_visible()
        poke.click()
        assert form.get_attribute('data-stn-reaction')=='curious'
        poke.click()
        assert form.get_attribute('data-stn-reaction')=='startled' and form.get_attribute('data-pose')=='wait'
        tab.locator('.stn-companion-motion').wait_for(state='visible',timeout=2100)
        assert form.get_attribute('data-stn-reaction') is None
    if page=='reading':
        assert tab.locator('#chat .mes_text').first.evaluate("e=>getComputedStyle(e).fontSize==='21.5px'"),'字号预览失败'

def check_left(tab,w,h,resize,preview=None):
    assert tab.locator('.stm-master-shelf-main').evaluate("""button=>{
        const label=button.querySelector('.stm-left-nav-label');
        const count=button.querySelector('.stm-left-nav-count');
        const range=document.createRange();
        range.selectNodeContents(label);
        const start=range.getBoundingClientRect().right;
        range.selectNodeContents(count);
        const number=range.getBoundingClientRect();
        const end=button.getBoundingClientRect().right;
        return number.left>=start && number.right<=end+1 &&
          Math.abs(number.left-start-(end-number.right))<=9;
    }"""),'书架数量未居中或挤压标题'
    def verify():
        assert tab.locator('.stn-left').evaluate("""e=>{
          const v=visualViewport,b=e.getBoundingClientRect(),f=e.querySelector('.stn-left-foot').getBoundingClientRect();
          return e.scrollTop===0&&Math.abs(b.y-v.offsetTop)<1.2&&Math.abs(f.bottom-v.offsetTop-v.height)<1.2
            &&f.bottom<=b.bottom+1&&f.right<=b.right+1&&f.left>=b.left-1
            &&(lab.ready()?f.height>=53&&Math.abs(f.width-b.width*.97)<1.2:f.height>=36&&f.width>=b.width*.92)
            &&Array.from(e.querySelectorAll('.stn-left-foot .stn-foot-btn')).every(n=>n.getBoundingClientRect().height>=(lab.ready()?39:36))}"""),'左栏或底部操作脱离可见区域'
    verify()
    if resize:
        try:
            tab.evaluate("""()=>{Object.defineProperties(visualViewport,{
                height:{value:395,configurable:true},offsetTop:{value:31,configurable:true}});
                visualViewport.dispatchEvent(new Event('resize'))}""")
            tab.wait_for_timeout(130)
            verify()
            if preview:
                tab.evaluate('lab.updateStudioTypo({menuFontSize:24})')
                tab.wait_for_timeout(180)
                assert tab.locator('.stm-left-nav-label').first.evaluate("e=>getComputedStyle(e).fontSize==='24px'")
                verify()
                tab.screenshot(path=preview,clip={'x':0,'y':31,'width':w,'height':min(h-31,395)})
                tab.evaluate('lab.resetStudioTypo()')
            tab.evaluate("""()=>{delete visualViewport.height;delete visualViewport.offsetTop;
                visualViewport.dispatchEvent(new Event('scroll'))}""")
            tab.wait_for_timeout(130)
            verify()
            for height in [390,560,744,h]:
                tab.set_viewport_size({'width':w,'height':height})
                tab.wait_for_timeout(130)
                tab.evaluate("()=>document.querySelectorAll('.stn-left,.stn-left-main,.stn-recent').forEach(e=>e.scrollTop=99999)")
                tab.wait_for_timeout(100)
                verify()
        finally:
            tab.set_viewport_size({'width':w,'height':h})

def check_icons(tab,page):
    target='.sp-rail' if page=='rail' else '.sp-editor :is(.sp-entry,.sp-options)'
    drawn=tab.locator(target+' svg[data-module]').evaluate_all("""es=>es.filter(e=>getComputedStyle(e).backgroundImage!=='none'
      &&getComputedStyle(e.firstElementChild).visibility==='hidden').map(e=>e.dataset.module)""")
    expected=tab.evaluate("lab.allItems") if page=='rail-edit' else ['hub','regex','presets','models','worlds','looks','scripts','plugins','edit']
    assert set(drawn)==set(expected),'缺少快捷插画 '+str(set(expected)-set(drawn))

def check_image_cache(tab):
    result=tab.evaluate("""async()=>{
        const shot=async (name,width)=>{
          const src=await lab.sharpImage(name,'/thumbnail?type=avatar&file='+name,width);
          const im=new Image();im.src=src;await im.decode();return im.naturalWidth;
        };
        const db=await new Promise((ok,fail)=>{
          const req=indexedDB.open('stn-card-images');
          req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);
        });
        const record=fn=>new Promise((ok,fail)=>{
          const r=fn(db.transaction('img','readwrite').objectStore('img'));
          r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);
        });
        // Simulate a pre-upgrade entry with no requested-width metadata.
        const small=await shot('9000.png',360);
        const {blob}=await record(s=>s.get('9000.png'));
        await record(s=>s.put({v:'',blob},'9004.png'));
        const [upgrade,parallel]=await Promise.all([shot('9004.png',600),shot('9004.png',600)]);
        const target=(await record(s=>s.get('9004.png'))).target;
        const requests=performance.getEntriesByName(location.origin+'/characters/9004.png').length;
        await record(s=>s.put({v:'',blob},'unavailable.png'));
        const offline=await shot('unavailable.png',600);
        db.close();
        return {small,upgrade,parallel,target,requests,offline};
    }""")
    assert result['small']<=360 and result['upgrade']>=result['small'] and result['target']==600
    assert result['requests']==1 and result['parallel']==result['upgrade'],'并发加载同一张高清头像未去重'
    assert result['offline']==result['small'],'原图失败时丢失可用的旧缓存'
    return result


def check_shelf(tab):
    cards=tab.locator('.stn-hcard')
    assert cards.first.evaluate('e=>Math.abs(e.offsetWidth/e.offsetHeight-.78)<.025'),'书架比例不对'
    assert tab.locator('.stn-hcard-meta.added').evaluate_all("""es=>es.length===2&&es.every(e=>{
      const b=e.getBoundingClientRect(),c=e.closest('.stn-hcard').getBoundingClientRect();
      return b.width>30&&b.width<c.width*.68&&b.y>=c.y&&b.bottom<c.bottom&&e.scrollWidth<=e.clientWidth+1})"""),'同名纸签异常'
    assert cards.evaluate_all("""es=>es.slice(0,4).every(e=>{
      const t=e.querySelector('.stn-hcard-text'),s=getComputedStyle(t,'::after');
      return s.backgroundSize==='100% auto'&&s.display!=='none'&&parseFloat(s.left)>=0&&
        parseFloat(s.left)+parseFloat(s.width)<t.clientWidth-24
    })"""),'书架插画横向裁切或挡住菜单'

def shelf_photos(tab):
    return tab.locator('.stn-hcard-img').evaluate_all("""es=>es.slice(0,4).map(e=>({
      natural:e.naturalWidth,width:e.clientWidth,pixels:Math.ceil(e.clientWidth*devicePixelRatio),sharp:e.currentSrc.startsWith('blob:')
    }))""")

def check_host_window(tab,page):
    sel={'saves':'#select_chat_popup','merge':'dialog.popup[open]','save-menu':'.stn-float-menu,.stn-float-asheet .stn-asheet-items',
         'backups':'.chatBackupsList.open','catalog':'.stm-catalog-sheet','native-preset':'#left-nav-panel','native-card':'#right-nav-panel'}[page]
    target=tab.locator(sel).first
    assert target.is_visible(),'宿主窗口没有打开 '+sel
    assert target.evaluate("""e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}"""),'宿主窗口被盖住 '+sel
    assert target.evaluate("e=>lab.paperSurface(e)"),'宿主窗口未使用纸底 '+sel
    if page in ('saves','merge','catalog','backups'):
        assert target.evaluate("e=>e.scrollWidth<=e.clientWidth+2"),'宿主窗口超宽 '+sel
    if page=='merge':
        assert tab.locator('.cms-dialog').evaluate("e=>e.scrollWidth<=e.clientWidth+2"),'合并聊天横向溢出'


def _activate(locator,touch):
    locator.evaluate("e=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
    if touch:
        locator.tap()
    else:
        locator.click()


def check_save_menu(tab,touch):
    menu=tab.locator('body>.stn-chat-save-menu')
    assert menu.count()==1 and menu.is_visible(), '聊天存档菜单未单独打开'
    # Only the local fixture handles these clicks. Never rename a real save.
    tab.locator('#select_chat_div .select_chat_block').evaluate_all("""rows=>{
        window.saveActions=[];
        rows.forEach((row,i)=>{
            row.addEventListener('click',()=>window.saveActions.push('switch'+i));
            const rename=document.createElement('button');
            rename.className='renameChatButton';
            rename.hidden=true;
            rename.onclick=event=>{event.stopPropagation();window.saveActions.push('rename'+i)};
            row.append(rename);
        })
    }""")
    cancel=menu.locator('.stn-asheet-cancel')
    if cancel.is_visible():
        _activate(cancel,touch)
    else:
        tab.keyboard.press('Escape')
    assert not menu.count() and tab.locator('#select_chat_popup').is_visible(), '取消菜单后未回到聊天存档'
    _activate(tab.locator('#select_chat_div .select_chat_block .stn-chat-more').nth(1),touch)
    assert menu.count()==1, '重开菜单时层数异常'
    _activate(menu.get_by_role('menuitem',name='改底层文件名'),touch)
    assert not menu.count() and tab.evaluate('window.saveActions')==['rename1'], '存档操作错行、重复或误切换聊天'


def check_preset_copy(tab,touch,photo):
    rows=tab.locator('.st-ps-flat-manage .st-ps-group-body [data-target-preset-id]:visible')
    def ids():
        return rows.evaluate_all('es=>es.map(e=>e.dataset.targetPresetId)')
    def content(key):
        return tab.locator(f'textarea[data-input=edit-draft-preset-content][data-item-id="{key}"]:visible').first
    before=ids()
    assert len(before)>=2, '缺少用于检查分组顺序的条目'
    switch=rows.first.locator('[role=switch]').first
    if switch.get_attribute('aria-checked')=='true':
        _activate(switch,touch)
    _activate(rows.first.locator('.st-ps-row-title').first,touch)
    button=tab.locator(f'[data-action=duplicate-draft-preset-item][data-item-id="{before[0]}"]:visible').first
    button.scroll_into_view_if_needed()
    tab.screenshot(path=photo('-opened'))
    assert button.evaluate("""e=>{
        const bar=e.parentElement,r=bar.getBoundingClientRect();
        return bar.scrollWidth<=bar.clientWidth+2 && r.left>=-1 && r.right<=innerWidth+1 &&
            [...bar.querySelectorAll('button')].every(b=>{
                const rect=b.getBoundingClientRect();
                return rect.left>=r.left-1 && rect.right<=r.right+1;
            })
    }"""),'预设编辑操作超出栏宽'
    original=content(before[0]).input_value()
    _activate(button,touch)
    rows.nth(len(before)).wait_for()
    after=ids()
    assert after[:1]==before[:1] and after[1] not in before and after[2:]==before[1:], '副本没有紧跟原条目'
    assert rows.nth(1).locator('[role=switch]').first.get_attribute('aria-checked')=='false', '副本未保留禁用状态'
    copied=content(after[1])
    assert original and copied.input_value()==original, '副本正文不一致'
    copied.fill('仅更新测试副本')
    tab.screenshot(path=photo('-copy'))
    if not content(before[0]).count():
        _activate(rows.first.locator('.st-ps-row-title').first,touch)
    assert content(before[0]).input_value()==original, '编辑副本改变了原文'
    assert tab.locator('button[data-manage-save]:visible').first.is_enabled(), '复制后不能保存'


def check_tavern_controls(tab,page):
    selector={'history':'#chat>#show_more_messages','floor-edit':'textarea.edit_textarea',
        'delete-bar':'#dialogue_del_mes_cancel','chat-tools':'#current_chat_tools_panel',
        'commands':'.autoComplete-wrap>.autoComplete'}[page]
    el=tab.locator(selector).first
    assert el.is_visible() and el.evaluate("""e=>{
      const r=e.getBoundingClientRect(),s=getComputedStyle(e);
      return r.y+r.height>0 && r.y<innerHeight && r.width<=innerWidth+1 && lab.paperSurface(e)
        && s.textShadow==='none' && s.color!=='rgba(0, 0, 0, 0)' }"""),'酒馆控件缺少纸张或越界 '+selector
    if page=='history':
        assert '326 楼' in el.inner_text()
        el.hover()
        assert el.evaluate("""e=>{const s=getComputedStyle(e);return s.filter==='none' &&
             lab.paperFrame(e) && s.backgroundColor!=='rgb(23, 23, 23)' &&
             e.scrollWidth<=e.clientWidth+1}"""),'历史加载条仍有色块或字被裁掉'
        el.click()
        assert tab.locator('#chat>.mes').first.get_attribute('mesid')=='298','宿主点击事件失效'
    if page=='floor-edit':
        assert tab.locator('#chat').evaluate("e=>e.scrollWidth-e.clientWidth<=1"),'编辑时姓名被挤出屏幕'
        wrapped=tab.evaluate("document.body.classList.contains('stn-mes-layout')")
        for command,button in [('done','save'),('cancel','cancel')]:
            native=tab.locator('#chat .mes_edit_buttons .mes_edit_'+command).first
            custom=tab.locator('#chat .stn-edit-bar .stn-edit-'+button).first
            assert custom.is_visible()==wrapped and native.is_visible()!=wrapped, '楼层编辑按钮缺失或重复 '+command
            (custom if wrapped else native).click()
        assert tab.evaluate('lab.editClicks')==['done','cancel'],'楼层编辑事件丢失或重复'
    if page in ('chat-tools','delete-bar'):
        assert el.evaluate("""e=>{
          const form=document.querySelector('#nonQRFormItems');
          const desk=document.body.classList.contains('stn-paper-desktop');
          const art=desk?-43:lab.ready()?parseFloat(getComputedStyle(form,'::after').top):0;
          return e.getBoundingClientRect().bottom<form.getBoundingClientRect().top+art+2
            && e.scrollWidth<=e.clientWidth+1}"""),'底部控件溢出或被芙芙挡住'


def check_filter_scroll(tab, dialog):
    rail=dialog.locator('[aria-label=角色分类]')
    old=rail.evaluate("""e=>{const prev=e.style.maxWidth;e.style.maxWidth='240px';return prev}""")
    box=rail.bounding_box()
    x,y=box['x']+box['width']*.78,box['y']+box['height']/2
    def reset():
        rail.evaluate("e=>e.scrollLeft=0")
    reset()
    if tab.evaluate('navigator.maxTouchPoints'):
        session=tab.context.new_cdp_session(tab)
        for step in range(7):
            session.send('Input.dispatchTouchEvent',dict(type='touchMove' if step else 'touchStart',
                touchPoints=[dict(x=x-step*18,y=y)]))
            tab.wait_for_timeout(18)
        session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        session.detach()
        tab.wait_for_timeout(350)
    else:
        tab.mouse.move(x,y)
        tab.mouse.wheel(0,90)
        tab.wait_for_function("document.querySelector('.stm-fate-filter-row[aria-label=角色分类]').scrollLeft>0")
        reset()
        tab.mouse.down()
        tab.mouse.move(x-100,y,steps=8)
        tab.mouse.up()
    assert rail.evaluate('e=>e.scrollLeft>0 && e.firstElementChild.classList.contains("active")'), '分组没有横滑或误选'
    rail.evaluate("(e,w)=>{e.style.maxWidth=w;e.scrollLeft=0}",old)


def check_draw(tab,page,transitions):
    if page in ('gacha','solo'):
        dialog=tab.locator('.stm-fate-dialog')
        assert dialog.is_visible() and '204 张入池' in dialog.inner_text(),'卡池数量或模式异常'
        assert dialog.evaluate("""el=>{
          const controls=el.querySelectorAll('.stm-modal-title b,.stm-count-pill,.stm-modal-head-right button,.stm-fate-foot button');
          const b=el.getBoundingClientRect();
          return b.x>=0&&b.right<=innerWidth+1&&b.y>=-1&&b.bottom<=innerHeight+1&&el.scrollWidth<=el.clientWidth+1&&
            [...controls].every(e=>{const r=e.getBoundingClientRect();
              if(!r.width||r.x<b.x||r.right>b.right)return false;
              if(!e.matches('b,.stm-count-pill'))return e.scrollWidth<=e.clientWidth+1;
              if(r.height>=31)return false;
              if(e.scrollWidth<=e.clientWidth+1)return true;
              // For an overhanging underline, check the actual glyph bounds.
              if(!e.matches('b')||getComputedStyle(e,'::after').backgroundImage==='none')return false;
              const range=new Range();range.selectNodeContents(e);
              const text=range.getBoundingClientRect();
              return text.left>=r.left-1&&text.right<=r.right+1&&text.height<=r.height+1;
            })}"""),'选卡标题换行、按钮或卡池越界'
        images=dialog.locator('.stm-fate-trio-card')
        if page=='solo':
            assert dialog.locator('.stm-fate-solo-card').is_visible()
            return
        assert images.count()==3,'三连没有重置'
        if not transitions:
            return
        check_filter_scroll(tab,dialog)
        images.last.click()
        assert images.last.get_attribute('aria-pressed')=='true'
        dialog.locator('.stm-fate-foot button').first.click()
        dialog.locator('[aria-label=聊天进度] button').nth(1).click()
        tab.wait_for_timeout(610)
        assert '6 张入池' in dialog.inner_text() and images.locator('.stm-fate-new-badge').count()==3,'旧的发牌结果覆盖了筛选'
        dialog.locator('[aria-label=角色分类] button').nth(1).click()
        tab.wait_for_timeout(130)
        assert images.count()==1,'分组和进度未联动'
        dialog.locator('.stm-anim-pill').click()
        dialog.locator('[aria-label=角色分类] button').first.click()
        assert dialog.locator('.stm-anim-pill svg').is_visible()
    if page in ('pairing','rules'):
        assert tab.locator('.stm-card-hero-acts').evaluate("""e=>e.scrollWidth<=e.clientWidth+1&&
            !e.querySelector('.fa-ellipsis')&&e.closest('.stm-card-hero').querySelector('.stm-card-hero-top .fa-ellipsis')!==null"""),'角色操作换行错位'
        assert tab.locator('.stm-insp-rules').evaluate("""e=>{
          const b=e.getBoundingClientRect(),heads=[...e.querySelectorAll('.stn-fold-head')];
          return heads.length>=3&&heads.every(n=>{const r=n.getBoundingClientRect();
            return r.x-b.x>=8&&b.right-r.right>=8&&n.scrollWidth<=n.clientWidth+1})}"""),'配套组内侧没有留白'
        if page=='rules' and transitions:
            tab.locator('.stm-insp-rules .stn-fold-head.can').first.click()
            tab.locator('.stm-insp-rules .stn-fold-body').first.wait_for()
            tab.locator('button.stn-back').first.click()
            tab.locator('.stm-fate-dialog').wait_for()


def check_workbench(tab,page,w):
    managed=tab.locator('.st-ps-flat-manage').first
    assert managed.is_visible(),'工作台未加载'
    if page!='world-select':
        assert managed.locator('.st-ps-tokens').first.evaluate("""e=>{
           if (document.documentElement.dataset.stnControls !== 'shared') return lab.paperSurface(e) && lab.paperFrame(e);
           const footer=e.querySelector('[data-stn-part=stats-footer]');
           if (!footer || !footer.offsetHeight || !e.matches('[data-stn-part=stats]')) return false;
           // A theme may separate the figures with artwork instead of a top border.
           const ref=document.createElement('div');
           e.append(ref);
           try {
             ref.style.background='var(--stn-ui-stats,var(--page-paper))';
             const actual=getComputedStyle(e), expected=getComputedStyle(ref);
             if(actual.backgroundColor!==expected.backgroundColor || actual.backgroundImage!==expected.backgroundImage)return false;
             ref.style.background='var(--stn-ui-stats-divider,none)';
             const art=getComputedStyle(ref).backgroundImage, painted=getComputedStyle(footer);
             return art==='none' ? lab.paperFrame(e)||parseFloat(painted.borderTopWidth)>0 :
               painted.backgroundImage===art && parseFloat(painted.paddingTop)>0;
           } finally {ref.remove()}
        }"""),'统计面板底纸或分隔图未接入主题'
    if w<900:
        assert managed.evaluate("""e=>{
           const a=e.querySelector('.st-ps-flat-toolbar'),b=e.querySelector('.st-ps-mobile-list-card');
           const t=a.getBoundingClientRect(),l=b.getBoundingClientRect();
           return Math.abs(t.bottom-l.y)<1&&Math.abs(t.x-l.x)<1&&Math.abs(t.right-l.right)<1&&
             getComputedStyle(a).borderImageWidth.endsWith(' 0')&&getComputedStyle(b).borderImageWidth.startsWith('0 ')}"""),'排序栏和条目没有连成一个框'
    row=managed.locator('.st-ps-group-card:not(.is-desktop-selected)>.st-ps-group-head,.st-ps-row:not(.is-desktop-selected)>.st-ps-row-head').first
    if page=='order-menu':
        assert tab.locator('.st-ps-flat-popover').last.evaluate("e=>lab.paperSurface(e)")
        return
    if page in ('presets','worlds'):
        tab.mouse.move(0,0)
        tab.wait_for_timeout(180)
        before=row.evaluate("e=>getComputedStyle(e).backgroundColor")
        row.hover()
        tab.wait_for_timeout(180)
        assert row.evaluate("""(e,before)=>{
            const paper=document.createElement('i');
            paper.style.cssText='display:none;background-color:var(--page-base)!important';
            e.append(paper);
            const base=getComputedStyle(paper).backgroundColor;
            paper.remove();
            return ['rgba(0, 0, 0, 0)',base].includes(before)&&getComputedStyle(e).backgroundColor===before;
        }""",before),'指向分组或条目时整行亮起'
    if page=='world-select':
        assert managed.locator('.st-ps-row.is-checked').count()==1
    if page=='preset-group':
        assert managed.locator('.st-ps-group-card.is-open .st-ps-row-head:visible').count()>=2
    if page=='world-entry':
        if managed.locator('.st-ps-manage-right').count():
            assert managed.locator('.st-ps-row.is-desktop-selected').count()==1
            assert managed.locator('.st-ps-manage-right textarea:visible').count(),'横屏详情没有载入'
        else:
            assert managed.locator('.is-expanded textarea:visible').count(),'未在条目下方展开编辑区'
            assert managed.locator('.is-wb-3col:visible').first.evaluate('''row=>{
                const order=row.querySelector('[aria-label=Order]').getBoundingClientRect();
                const title=row.firstElementChild.getBoundingClientRect();
                const editor=row.closest('.st-ps-inline-editor').getBoundingClientRect();
                return editor.right-order.right>=8 && Math.abs((editor.right-order.right)-(title.left-editor.left))<2;
            }'''),'世界书 Order 与标题留白不对称'
    if page not in ('world-select','presets'):
        assert managed.locator('.st-ps-tk-row[data-sub]').first.evaluate("""e=>{
          const s=getComputedStyle(e);return s.backgroundImage==='none'&&s.backgroundColor==='rgba(0, 0, 0, 0)'}"""),'Token 数字背后仍有块状底色'


def check_memory(tab,page,review):
    assert tab.locator('.stm-mem-root').first.is_visible()
    expected={'mem-wizard','mem-save-as','mem-budget','mem-clock','mem-algorithm','mem-placement','mem-position','mem-jump','mem-dream','mem-exclude','mem-preview','mem-recall',
              'mem-guide','mem-model','mem-filter','mem-find','mem-inject','mem-prompts'}
    if page in expected:
        dialogs=tab.locator('dialog[open]')
        assert dialogs.count()>=(2 if page in ('mem-inject','mem-save-as') else 1), '星忆弹窗没有打开'
        assert dialogs.last.evaluate("""e=>{const r=e.getBoundingClientRect();return r.x>=-1&&r.right<=innerWidth+1&&
          e.scrollWidth<=e.clientWidth+1&&lab.paperSurface(e)}"""),'星忆窗口横向溢出或没有纸底'
    assert tab.locator('.stm-mem-root').first.evaluate("""e=>[...e.querySelectorAll(
        '.stm-mem-row,.mem-jump-row,.mem-person-results button,.mem-window>header,.mem-model-row,.mem-list-row')].every(r=>{
          const s=getComputedStyle(r);return parseFloat(s.borderTopWidth)<=1&&parseFloat(s.borderBottomWidth)<=1})"""),'记忆列表分隔线过粗'
    unwanted=[r['surface'] for r in review if 'mem-' in r['surface'] and 'switch' not in r['surface']]
    assert not unwanted,'星忆仍有重色填充 '+repr(unwanted[:5])


def check_child(tab,page):
    if page=='usage':
        assert tab.locator('.stm-current-tabs button[aria-selected=true]').first.evaluate("""e=>{
            const mark=getComputedStyle(e,'::after');return mark.content==='none'&&getComputedStyle(e).backgroundImage!=='none'}"""),'用量页签有重复横线'
    if page=='persona-menu':
        tabs=tab.locator('.stn-menu-scope .stn-tabs')
        tabs.locator('button').last.click()
        assert tabs.evaluate("""e=>{
          const selected=e.querySelector('[aria-selected=true]');
          if(!selected||getComputedStyle(e).backgroundImage!=='none')return false;
          if(document.documentElement.dataset.stnControls!=='shared')return lab.paperFrame(selected);
          const probe=document.createElement('span');
          probe.style.background='var(--page-tab-mark)';
          e.appendChild(probe);
          try{
            const mark=getComputedStyle(probe).backgroundImage;
            return mark!=='none' && getComputedStyle(selected).backgroundImage===mark &&
              [...e.querySelectorAll('button[aria-selected=false]')].every(b=>getComputedStyle(b).backgroundImage==='none');
          }finally{probe.remove()}
        }"""),'选择器选中标记与主题不一致'
    if page=='dependencies':
        assert tab.locator('.stm-current-rules').first.evaluate("e=>getComputedStyle(e).backgroundImage==='none'&&e.querySelectorAll('.stn-fold').length>=3")
    if page in ('card-world','remarks'):
        control='.stn-book-diff' if page=='card-world' else '.stn-card-sub .stn-pre'
        assert tab.locator(control).first.evaluate("""e=>{
            if (document.documentElement.dataset.stnControls!=='shared')return lab.paperFrame(e);
            const role=e.dataset.stnFrame;
            if(role!=='focus'&&role!=='card')return false;
            const probe=document.createElement('div');
            probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;border:var(--stn-ui-card-border,0)';
            const base='var(--stn-ui-card-frame,var(--page-outline))';
            probe.style.borderImage=role==='focus'?'var(--stn-ui-focus-frame,'+base+')':base;
            e.append(probe);
            try {
              const actual=getComputedStyle(e),expected=getComputedStyle(probe);
              return actual.borderImageSource===expected.borderImageSource &&
                     actual.borderImageWidth===expected.borderImageWidth &&
                     actual.borderTopWidth===expected.borderTopWidth;
            } finally {probe.remove()}
        }"""),'小卡片未使用主题指定的外框'

def check_palette(tab):
    # Switch in a single mounted panel to catch persisting brushes or stale state.
    seen=tab.evaluate("""async()=>{
      const before=document.documentElement.dataset.stnTone;
      const results=[];
      for(const key of ['light','warm','peach','pomegranate','sage','sakura','lilac','seasalt','frost','moonmist','dark','twilight']){
        lab.setPaper(key);
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const el=document.querySelector('.stm-mem-seg [aria-selected=true]');
        const s=getComputedStyle(el),control=getComputedStyle(document.querySelector('.mem-primary,.mem-main-action button'));
        results.push({key,ink:s.color,active:s.backgroundColor,mark:s.backgroundImage!=='none',
          frame:control.borderImageSource!=='none',page:s.getPropertyValue('--page-ink').trim()});
      }
      lab.setPaper(before);
      return results;
    }""")
    assert len({r['ink'] for r in seen})==12 and len({r['page'] for r in seen})==12,'连续切换没有使用当前配色'
    assert all(r['mark'] and r['frame'] and r['active']=='rgba(0, 0, 0, 0)' for r in seen),'切换后选中态丢失或出现实色'
    return seen


def check_pressed(tab,page,photo):
    # Check a real pointer down without invoking a command or making a selection.
    target={
        'memory':'.stm-mem-seg button:nth-child(2)','mem-config':'.mem-interval button:first-child',
        'mem-manage':'.mem-management .mem-list-row:first-of-type','mem-jump':'.mem-jump-tabs button',
        'mem-people':'.stm-mem-chip.is-char:not(.is-active)','mem-thread':'.stm-mem-mseg button',
        'mem-focus':'.stm-mem-leaf-head','mem-knowing':'.stm-mem-form .stm-mem-mseg button',
        'mem-model':'.mem-model-row','mem-position':'.mem-window .mem-action',
        'voice':'.sp-v-seg button,[aria-label=星声配置步骤] button','gacha':'.stm-mini-seg button','rail':'.sp-rail button[data-entry=regex]',
        'drawer':'.stm-gtab-mod-chip:not(.active):not(:disabled)','left':'.stn-recent-row',
        'export-format':'#export_format_popup .export_format','options':'#options .options-content a','extensions':'#extensionsMenu .extension_container>div',
        'scripts':'.stm-sheet-dock-host button,.stm-scope-tabs button','regex':'.stm-rsp-scope-seg button',
    }.get(page)
    if not target:
        return None
    el=tab.locator(target).first
    el.evaluate("e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})")
    el.hover()
    tab.evaluate('''()=>{
        window.blockLabActivation=e=>{e.preventDefault();e.stopImmediatePropagation()};
        window.addEventListener('click',window.blockLabActivation,true);
    }''')
    def read_state():
        return el.evaluate("""e=>{
          const style=getComputedStyle(e),cs=getComputedStyle(document.body);
          const ctx=document.createElement('canvas').getContext('2d');
          function pixel(color){
            ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return ctx.getImageData(0,0,1,1).data;
          }
          const base=pixel(cs.getPropertyValue('--page-base')),color=pixel(style.backgroundColor);
          return {active:e.matches(':active'),diff:Math.max(...[0,1,2].map(i=>Math.abs(base[i]-color[i])))*color[3]/255,
             tap:style.webkitTapHighlightColor,shadow:style.boxShadow,background:style.backgroundColor};
        }""")
    tab.mouse.down()
    try:
        tab.wait_for_timeout(170)
        status=read_state()
        if photo:
            tab.screenshot(path=photo('-pressed'))
    finally:
        tab.mouse.up()
        tab.evaluate("window.removeEventListener('click',window.blockLabActivation,true)")
    tab.wait_for_timeout(170)
    released=read_state()
    if photo:
        tab.screenshot(path=photo('-released'))
    assert status['active'] and status['diff']<13 and status['tap']=='rgba(0, 0, 0, 0)', '按下时出现重色 '+repr((target,status))
    assert not released['active'] and released['diff']<13,'松手后残留重色 '+repr((target,released))
    return {**status,'released':released}
