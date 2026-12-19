"""Exercise real Starport controls in the disposable theme lab."""

def fufu_default(tab):
    # Compare to the package, independently of the computed font of the UI.
    return tab.evaluate("""() => {
      const css=document.getElementById('custom-style').textContent;
      if(css.includes('font-family:FufuCloudASoft'))return 'FufuCloudInk';
      if(css.includes('FufuCloud') || css.includes('data:font/') || !css.includes('var(--stn-ui-family,system-ui,sans-serif)'))
        throw Error('不完整的字体配置');
      return 'system-ui';
    }""")

def check_shortcuts(tab, left):
    dialog=tab.locator('dialog.ff-choices[open]')
    assert dialog.count()==1 and not dialog.locator('.ff-inks,.ff-header-options').count()
    assert not dialog.get_by_text('居中页眉').count()
    def click(name):
        dialog.get_by_role('button',name=name,exact=True).click()
    def excluded(name):
        assert not dialog.get_by_label('添加'+name,exact=True).count(),name+' 已占用仍可添加'
    def zone(index):
        dialog.locator('.ff-zones button').nth(index).click()
    before=tab.evaluate('document.documentElement.dataset.stnTone')
    if left:
        assert not tab.locator('.ff-mini-strip [data-side-art=API]').count()
        zone(1)
        excluded('API')
        zone(0)
        click('收起API')
        zone(1)
        click('添加API')
        zone(0)
        dialog.locator('input').fill('api')
        excluded('API')
        click('恢复默认')
        assert not dialog.locator('[aria-label=收起API]').count()
        click('保存')
        assert tab.locator('.ff-mini-strip [data-side-art=API]').count()==1
        assert not tab.locator('.ff-personal-grid [data-side-art=API]').count()
        tab.locator('[aria-label=自选左栏]').click()
        zone(1)
        click('收起API')
        zone(0)
        click('添加API')
        click('上移API')
        click('保存')
        assert tab.locator('.ff-personal-grid [data-side-art=API]').count()==1
        assert not tab.locator('.ff-mini-strip [data-side-art=API]').count()
    else:
        excluded('本卡')
        click('添加模型')
        excluded('模型')
        click('取消')
        assert not tab.locator('.stm-current-bottom nav [data-side-art=模型]').count()
    assert before==tab.evaluate('document.documentElement.dataset.stnTone')


def check_large_menu(tab):
    title=tab.locator('.stm-current-home>.stm-current-section:has(>button)').first
    try:
        for value in [16,20,24]:
            tab.evaluate('n=>lab.updateStudioTypo({fontSize:16,menuFontSize:n})',value)
            tab.wait_for_timeout(100)
            assert title.evaluate("""(e,value)=>{
                const b=e.querySelector('b'), a=e.querySelector('button');
                return parseFloat(getComputedStyle(b).fontSize)===value &&
                    (b.getBoundingClientRect().bottom<=a.getBoundingClientRect().top ||
                     (!lab.ready() && b.getBoundingClientRect().right<=a.getBoundingClientRect().left));
            }""",value),'对话设置压住全部设置 '+str(value)
            assert tab.locator('[data-pick-key=用户人设] .stn-pick-k').first.evaluate("""e=>{
              const s=getComputedStyle(e);
              return e.getBoundingClientRect().height<parseFloat(s.fontSize)*1.6 && e.scrollWidth<=e.clientWidth+1;
            }"""),'我的人设被挤到第二行'
    finally:
        tab.evaluate('lab.resetStudioTypo()')


def check_header(tab):
    label=tab.locator('.stm-masthead-btn[data-stn-hub=chat]')
    assert label.evaluate("""e=>{
      const ico=getComputedStyle(e,'::before'),b=e.querySelector('b'),s=getComputedStyle(b);
      const probe=document.createElement('span');
      probe.style.cssText='position:absolute;visibility:hidden;font-size:var(--page-menu,16px)!important';
      e.append(probe);
      const menuSize=getComputedStyle(probe).fontSize;
      probe.remove();
      return ico.display!=='none' && ico.backgroundImage!=='none' && parseFloat(ico.width)>=22 &&
       s.fontSize===menuSize && b.scrollWidth<=b.clientWidth+1 &&
       e.scrollWidth<=e.clientWidth+1 && e.getBoundingClientRect().right<=e.closest('h2').getBoundingClientRect().right+1;
    }"""),'当前对话标题图标、字号或可用宽度不正确'


def check_mvu(tab):
    assert tab.locator('.stm-api-v5-mvu-connection b').first.inner_text()=='默认'
    assert tab.locator('.stm-api-v5-mvu-connection .stm-api-v5-plug').evaluate("""e=>{
      const s=getComputedStyle(e);
      return s.backgroundImage!=='none' && s.backgroundColor==='rgba(0, 0, 0, 0)' && s.borderRadius==='0px';
    }"""),'MVU 插头仍为圆底'
    assert tab.evaluate("""async expected=>{
      await document.fonts.ready;
      const b=document.querySelector('.stm-api-v5-mvu-connection b');
      const f=getComputedStyle(b).fontFamily;
      const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      function ink(weight){
        ctx.clearRect(0,0,60,60); ctx.font=weight+' 36px '+f; ctx.fillText('默',3,42);
        return ctx.getImageData(0,0,60,60).data.reduce((a,c,i)=>a+(i%4===3?c:0),0);
      }
      return f.split(',')[0]===expected && ink(400)>0 &&
        (expected==='system-ui' ? ink(700)>0 : ink(700)>ink(400)*1.3);
    }""",fufu_default(tab)),'默字加粗丢失填色'


def check_segment(tab):
    mark=tab.locator('.stm-rsp-scope-seg button.on').filter(has_text='思维链').first
    assert mark.evaluate("""e=>{
      const text=document.createRange();text.selectNodeContents(e);
      const t=text.getBoundingClientRect(),b=e.getBoundingClientRect(),s=getComputedStyle(e);
      return Math.abs((t.left+t.right-b.left-b.right)/2)<1.5 && s.backgroundImage!=='none'
       && s.backgroundPositionX==='50%';
    }"""),'思维链标签偏离选中笔触'


def check_picker_gestures(tab,anchor):
    dialog=tab.locator('dialog.stn-choice-dialog[open]')
    anchor.evaluate("e=>e.scrollIntoView({behavior:'instant',block:'center'})")
    session=tab.context.new_cdp_session(tab)
    try:
        box=anchor.bounding_box()
        x=box['x']+box['width']/2
        y=box['y']+box['height']/2
        room=anchor.evaluate("""e=>{
          for(let p=e.parentElement;p;p=p.parentElement){
            if(p.scrollHeight>p.clientHeight && ['scroll','auto'].includes(getComputedStyle(p).overflowY))
              return p.scrollHeight-p.clientHeight-p.scrollTop;
          }
          return 0;
        }""")
        for kind,dy in [('touchStart',0),('touchMove',20),('touchMove',45),('touchMove',80),('touchEnd',None)]:
            points=[] if dy is None else [dict(x=x,y=y-dy,id=1)]
            session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=points))
            tab.wait_for_timeout(36)
        tab.wait_for_timeout(350)
        assert not dialog.count(),'滑动错误地打开了选择列表'
        if room>35:
            assert anchor.bounding_box()['y']<box['y']-8,'从下拉起手时无法滚动'
    finally:
        session.detach()
    anchor.evaluate("e=>e.scrollIntoView({behavior:'instant',block:'center'})")
    for i in range(4):
        anchor.tap()
        tab.wait_for_timeout(125)
        assert dialog.count()==1
        if i%2==0:
            tab.touchscreen.tap(8,12)
        else:
            dialog.locator('button[aria-label=关闭]').tap()
        assert not dialog.count()


def check_single_picker(tab,anchor,touch,preview=None,*,layout=False):
    # In addition to the browser default, simulate an app that starts a
    # second picker on press, click, keyboard activation or restored focus.
    anchor.evaluate("""field=>{
      window.hostPickerEvents=[];
      window.pickerAudit=new AbortController();
      for(const event of ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click','keydown','focus','focusin']){
        document.addEventListener(event,e=>{
          if(e.target===field)hostPickerEvents.push(event);
        },{capture:true,signal:pickerAudit.signal});
      }
      window.pickerChanges=[];
      for(const type of ['input','change'])field.addEventListener(type,()=>pickerChanges.push(type),{signal:pickerAudit.signal});
    }""")
    dialog=tab.locator('dialog.stn-choice-dialog[open]')
    initial=anchor.input_value()
    def verify():
        assert dialog.count()==1 and dialog.locator('[role=listbox]').count()==1
        assert anchor.evaluate("e=>!CSS.supports('selector(:open)') || !e.matches(':open')"),'浏览器列表也打开了'
        assert tab.evaluate('hostPickerEvents')==[],repr(tab.evaluate('hostPickerEvents'))
    def activate(element):
        element.evaluate("e=>e.scrollIntoView({block:'center'})")
        if touch:
            element.tap()
        else:
            element.click()
        verify()
    try:
        activate(anchor)
        if preview:
            tab.screenshot(path=preview)
        dialog.get_by_role('button',name='关闭',exact=True).click()
        assert not dialog.count() and anchor.input_value()==initial
        anchor.press('ArrowDown')
        verify()
        tab.keyboard.press('Escape')
        assert not dialog.count() and anchor.input_value()==initial
        if layout:
            activate(tab.locator('label.stn-frow .stn-frow-k').filter(has_text='聊天顶栏排版'))
            dialog.get_by_role('option',name='姓名日期同行').click()
            assert not dialog.count() and anchor.input_value()=='row'
            assert tab.evaluate('pickerChanges')==['input','change']
            activate(anchor)
            dialog.get_by_role('option',name='居中双行').click()
            assert not dialog.count() and anchor.input_value()=='center'
            assert tab.evaluate('pickerChanges')==['input','change']*2
        assert tab.evaluate('hostPickerEvents')==[],repr(tab.evaluate('hostPickerEvents'))
    finally:
        tab.evaluate('pickerAudit.abort()')


def check_marks(tab):
    # Force press, lingering hover and release on selected controls, including those
    # below the fold, without activating commands or changing the data.
    nodes=tab.evaluate("""()=>{
      const list=Array.from(document.querySelectorAll('button:is(.active,.on,.is-active,[aria-pressed=true],[aria-selected=true],[aria-current=page],[data-stn-action=choice][aria-expanded=true])')).filter(e=>
        !e.matches(':disabled,[role=switch]') && e.getClientRects().length && !e.closest('#chat,.mes_text'));
      list.forEach((e,i)=>e.dataset.labProbe=String(i));
      window.markState=()=>list.map(e=>{
        const s=getComputedStyle(e);
        const layer=p=>{
          const a=getComputedStyle(e,p);
          return !['none','normal'].includes(a.content) && a.display!=='none' &&
            a.visibility==='visible' && a.opacity!=='0' && a.backgroundImage!=='none';
        };
        const extraLine=['::before','::after'].some(p=>{
          const a=getComputedStyle(e,p);
          return !['none','normal'].includes(a.content) && a.display!=='none' &&
            a.visibility==='visible' && a.opacity!=='0' && parseFloat(a.height)>0 &&
            parseFloat(a.height)<=6 && parseFloat(a.width)>10 && a.backgroundColor!=='rgba(0, 0, 0, 0)';
        });
        return {parent:e.parentElement.className,cls:e.className,txt:e.innerText.trim().slice(0,24),extraLine,
          tab:e.matches('[role=tab],.stm-pill,.stm-ft-tabs>button,.stm-rsp-scope-seg>button,[data-stn-part=segments]>button'),
          position:s.backgroundPositionX,
          image:s.backgroundImage!=='none',before:layer('::before'),after:layer('::after'),color:s.backgroundColor};
      });
      return markState();
    }""")
    if not nodes:
        return []
    session=tab.context.new_cdp_session(tab)
    try:
        session.send('DOM.enable')
        session.send('CSS.enable')
        root=session.send('DOM.getDocument',{'depth':0})['root']['nodeId']
        ids=session.send('DOM.querySelectorAll',{'nodeId':root,'selector':'[data-lab-probe]'})['nodeIds']
        assert len(ids)==len(nodes)
        for item in nodes:
            if item['tab']:
                layers=sum(item[k] for k in ('image','before','after'))
                if layers!=1 or item['extraLine']:
                    raise AssertionError('选中标识缺失或重复 '+str(item))
        for phase in [['hover','active'],['hover'],[]]:
            for node in ids:
                session.send('CSS.forcePseudoState',{'nodeId':node,'forcedPseudoClasses':phase})
            current=tab.evaluate('new Promise(resolve=>requestAnimationFrame(()=>resolve(markState())))')
            for before,after in zip(nodes,current):
                if before['image'] and not after['image']:
                    raise AssertionError('选中图层丢失 '+str((phase,before)))
                if before['tab'] and any(before[key]!=after[key] for key in ('image','before','after','extraLine','position')):
                    raise AssertionError('按下、停留或松手后选中标识换层或偏移 '+str((phase,before)))
                if before['tab'] and before['color']=='rgba(0, 0, 0, 0)' and after['color']!=before['color']:
                    raise AssertionError('选中项底色异常 '+str((phase,after)))
        return nodes
    finally:
        session.detach()
        tab.evaluate("document.querySelectorAll('[data-lab-probe]').forEach(e=>delete e.dataset.labProbe);delete window.markState")


def check_layout_tabs(tab,touch,photo):
    preview=photo('-classic')
    def switch(button):
        button.evaluate("e=>e.scrollIntoView({block:'center'})")
        if touch:
            button.tap()
        else:
            button.click()
        # Inspect before touching anything else. Touch Chrome leaves :hover
        # on the activated button after the finger leaves the screen.
        assert button.evaluate("""async e=>{
          const hasMark=node=>getComputedStyle(node).backgroundImage!=='none';
          const correct=()=>{
            const siblings=Array.from(e.parentElement.querySelectorAll(':scope>button'));
            return e.getAttribute('aria-pressed')==='true' && hasMark(e) &&
              siblings.filter(hasMark).length===1 && getComputedStyle(e).backgroundPositionX==='50%';
          };
          if(!correct())return false;
          await new Promise(requestAnimationFrame);
          return correct();
        }"""),'点击后选中笔触消失或重复 '+button.inner_text()
    group=tab.locator('.stm-portrait-library .stm-folder-pills button')
    switch(group.nth(1))
    assert tab.locator('.stm-portrait-library .stm-portrait-tiles button').count()==6
    tab.screenshot(path=preview)
    switch(group.first)
    switch(group.nth(1))
    if not touch:
        tab.mouse.move(1,1)
    tab.wait_for_timeout(220)
    fufu=tab.evaluate('lab.ready()')
    assert group.count()==2
    assert group.evaluate_all("""es=>es.every((e,i)=>
      e.getAttribute('aria-pressed')===String(i===1) && (getComputedStyle(e).backgroundImage!=='none')===(i===1))"""),'切换完成后笔触丢失或残留'
    switch(group.first)
    switches=tab.locator('.stm-portrait-switch .stm-folder-pills')
    assert switches.count()==2,'角色和楼层切换组未完整加载'
    for group in switches.all():
        switch(group.locator('button').nth(1))
        switch(group.locator('button').first)
    assert tab.get_by_role('checkbox',name='暂停头像款式').count()==1
    toggle=tab.get_by_role('checkbox',name='始终使用小头像')
    toggle.check()
    library=tab.locator('.stm-portrait-library')
    tiles=library.locator('.stm-portrait-tiles button')
    assert switches.count()==1 and tiles.count()==5
    exclusive=library.get_by_role('button',name='芙芙的拍立得',exact=True)
    if fufu:
        assert exclusive.get_attribute('aria-pressed')=='true'
        tab.locator('.stm-portrait-row small').filter(has_text='使用中 · 芙芙的拍立得').wait_for()
        assert tab.locator('.stm-portraits .stn-btn-primary').is_disabled()
    def choose(name,selector,slug):
        choice=tiles.filter(has_text=name)
        choice.click()
        sample=tab.locator('.stm-portrait-sample '+selector)
        sample.wait_for()
        assert choice.get_attribute('aria-pressed')=='true'
        assert tiles.locator('.stm-small-thumbnail').count()==tiles.count()
        library.evaluate("e=>e.scrollIntoView({block:'center'})")
        tab.screenshot(path=photo('-small-'+slug))
        tab.locator('.stm-portraits').get_by_role('button',name='应用款式').click()
        tab.locator('.stm-portrait-row small').filter(has_text='使用中 · '+name).wait_for()
    choose('港口来信','main.short','series')
    switch(library.locator('.stm-folder-pills button').nth(1))
    assert tiles.count()==6
    choose('拍立得手账贴','[data-stm-small-avatar]','classic')
    toggle.uncheck()
    assert switches.count()==2 and library.get_by_text('跟随当前主题').evaluate("e=>e.classList.contains('active')")
    toggle.check()
    assert tiles.filter(has_text='拍立得手账贴').get_attribute('aria-pressed')=='true'
    if fufu:
        assert exclusive.get_attribute('aria-pressed')=='false'
    toggle.uncheck()
    if fufu:
        exclusive.click()
        tab.locator('.stm-portrait-sample [data-stm-small-avatar]').wait_for()
        assert exclusive.get_attribute('aria-pressed')=='true'
        assert tab.locator('.stm-portrait-sample [part=portrait-avatar]').evaluate('''a=>{
          const wrap=a.parentElement;
          return a.offsetWidth===54 && a.offsetHeight===54 &&
            getComputedStyle(a.querySelector('img')).borderRadius==='2px' &&
            ['::before','::after'].every(p=>getComputedStyle(wrap,p).backgroundImage!=='none');
        }'''),'拍立得预览与消息样式不符'
        tab.locator('.stm-portraits').get_by_role('button',name='应用款式').click()
        tab.locator('.stm-portrait-row small').filter(has_text='使用中 · 芙芙的拍立得').wait_for()
        assert toggle.is_checked()
        library.evaluate("e=>e.scrollIntoView({block:'center'})")
        tab.screenshot(path=photo('-small-fufu'))
        tab.evaluate('lab.togglePaper(false)')
        exclusive.wait_for(state='detached')
        assert not toggle.is_checked()
        tab.evaluate('lab.togglePaper(true)')
        exclusive.wait_for()
        assert exclusive.get_attribute('aria-pressed')=='true'
        toggle.uncheck()
    else:
        assert not exclusive.count()
    for title in ['思维链','头像选择和设置']:
        switch(tab.locator('.stm-rsp-scope-seg button').filter(has_text=title).first)


def check_picker(tab, paper, touch):
    dialog=tab.locator('dialog.stn-choice-dialog[open]')
    anchor=tab.locator('select[aria-label=搭配头像]')
    assert dialog.count()==1 and dialog.get_by_role('listbox').is_visible()
    assert dialog.locator('.stn-menu-opt.cur').inner_text().strip()=='星月同港'
    if paper:
        assert dialog.locator('.stn-menu').evaluate("e=>lab.paperSurface(e)"),'列表缺少纸纹'
    anchor.evaluate("""e=>{window.notices=[];for(const t of ['input','change'])e.addEventListener(t,()=>notices.push(t))}""")
    assert dialog.locator('input').get_attribute('autocomplete')=='off'
    dialog.locator('input').fill('黑胶')
    dialog.get_by_role('option',name='黑胶夜曲').click()
    assert anchor.input_value()=='vinyl' and tab.evaluate('notices')==['input','change']
    assert anchor.evaluate("e=>e===document.activeElement")
    if touch:
        anchor.tap()
    else:
        anchor.click()
    dialog.locator('.stn-menu-opt.cur').click()
    assert tab.evaluate('notices')==['input','change']
    anchor.press('Enter')
    dialog.locator('input').fill('不存在的款式')
    assert dialog.get_by_role('status').is_visible()
    tab.keyboard.press('Escape')
    assert not dialog.count() and anchor.input_value()=='vinyl'
    anchor.press('Space')
    tab.keyboard.press('ArrowDown')
    tab.keyboard.press('Enter')
    assert anchor.input_value()=='premiere'
    assert tab.evaluate('notices')==['input','change']*2
    check_single_picker(tab,anchor,touch)
    # A parent dialog stays open. A grouped option can be disabled by its
    # group, have the same value as a neighbour, or arrive after opening.
    tab.evaluate("""()=>{
      const d=document.createElement('dialog');d.id='lab-host';d.className='stn-scope';
      d.innerHTML='<label>类型<select><option>一</option><optgroup disabled label="暂停"><option>二</option></optgroup><option hidden>三</option></select></label>';
      document.body.append(d);d.showModal();
    }""")
    nested=tab.locator('#lab-host select')
    nested.click()
    assert dialog.get_by_role('option',name='二').is_disabled() and dialog.get_by_role('option').count()==2
    nested.evaluate("e=>e.add(new Option('四','一'))")
    dialog.get_by_role('option',name='四').click()
    assert nested.evaluate('e=>e.selectedIndex')==3
    assert tab.locator('#lab-host[open]').count()==1
    nested.press('Enter')
    tab.keyboard.press('Escape')
    assert tab.locator('#lab-host[open]').count()==1 and not dialog.count()
    tab.evaluate("document.querySelector('#lab-host').remove()")
    # Closing the owner or shrinking the list must not leave a hidden
    # filter, stale overlay, or an unreachable result.
    tab.evaluate("""()=>{
      const d=document.createElement('dialog');d.id='lab-choices';d.className='stn-scope';
      const s=document.createElement('select');
      for(let i=0;i<12;i++)s.add(new Option('第'+i+'项'));
      d.append(s);document.body.append(d);d.showModal();s.click();
    }""")
    dialog.locator('input').fill('第11项')
    tab.locator('#lab-choices select').evaluate('e=>e.length=2')
    dialog.get_by_role('status').wait_for()
    dialog.locator('input').fill('')
    assert dialog.get_by_role('option').count()==2
    tab.evaluate("document.querySelector('#lab-choices').close()")
    dialog.wait_for(state='detached')
    tab.evaluate("document.querySelector('#lab-choices').remove()")
    # Preserve intentionally native lists and third-party controls.
    assert tab.evaluate("""()=>{
      const d=document.createElement('div');document.body.append(d);
      d.innerHTML='<select><option>A</option></select><div class="stn-scope"><select multiple><option>B</option></select><select size=3><option>C</option></select><select data-stn-native><option>D</option></select><select class="select2-hidden-accessible"><option>E</option></select><div class="stm-plugin-slot"><select><option>F</option></select></div><div class="mes_text"><select><option>G</option></select></div><div data-stn-native><select><option>H</option></select></div></div>';
      for(const s of d.querySelectorAll('select')) s.click();
      d.remove();return !document.querySelector('.stn-choice-dialog');
    }""")


def check_selects(tab,touch):
    # Open every rendered, ordinary single-select with the actual shared
    # picker. Do not change the host field. Controls behind another dialog
    # can be present in the DOM but are inert and cannot be clicked.
    fields=tab.locator('select:visible:not(:disabled,[multiple],[data-stn-native],.select2-hidden-accessible,[aria-hidden=true])')
    total=physical=0
    for field in fields.element_handles():
        if not field.evaluate("""e=>e.options.length && e.size<=1 && !e.closest('[inert]') &&
            (!document.querySelector('dialog:modal') || e.closest('dialog:modal'))"""):
            continue
        initial=field.evaluate('e=>e.selectedIndex')
        assert field.evaluate("""e=>{
           let leaked=false;
           const hit=()=>{leaked=true};
           document.addEventListener('pointerdown',hit,true);
           const uncancelled=e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0}));
           document.removeEventListener('pointerdown',hit,true);
           return !leaked && !uncancelled;
        }"""),'宿主提前收到下拉按压动作'
        point=field.evaluate("""e=>{
          const center=()=>{
            const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
            return document.elementFromPoint(x,y)===e?[x,y]:null;
          };
          const visible=center();
          if(visible)return visible;
          const parents=[];
          for(let p=e.parentElement;p;p=p.parentElement)parents.push([p,p.scrollTop,p.scrollLeft]);
          e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
          lab.restoreFieldScroll=()=>parents.forEach(([p,top,left])=>p.scrollTo({top,left,behavior:'instant'}));
          return center();
        }""")
        if point:
            physical+=1
            if touch:
                tab.touchscreen.tap(*point)
            else:
                tab.mouse.click(*point)
        else:
            # Record separately when no point is exposed even after scrolling.
            field.evaluate('e=>e.click()')
        dialog=tab.locator('dialog.stn-choice-dialog[open]')
        assert field.evaluate("e=>!CSS.supports('selector(:open)') || !e.matches(':open')"),'浏览器与星港同时展开'
        assert dialog.count()==1, '仍使用宿主下拉 '+field.evaluate("e=>e.id||e.className||e.parentElement.className")
        assert dialog.locator('.stn-menu').evaluate("""e=>{
          const b=e.getBoundingClientRect();
          return b.width>0 && b.top>=-1 && b.bottom<=innerHeight+1 && lab.paperSurface(e);
        }"""),'选择器位置或纸面错误'
        tab.keyboard.press('Escape')
        assert not dialog.count() and field.evaluate('e=>e.selectedIndex')==initial
        tab.evaluate('lab.restoreFieldScroll?.();delete lab.restoreFieldScroll')
        total+=1
    return total,physical


def check_inks(tab,page):
    target={'left':'.stm-brand','shelf':'.stn-hcard-name','right':'.stm-current-name b','chat':'.stn-nav-name'}[page]
    rows=tab.locator(target).first.evaluate("""async e=>{
      const before=document.documentElement.dataset.stnTone, colors=[];
      const ctx=document.createElement('canvas').getContext('2d');
      try {
        for(const id of ['warm','sage','sakura','peach','pomegranate','light','seasalt','frost','moonmist','lilac','dark','twilight']){
          lab.setPaper(id);
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const style=getComputedStyle(e);
          ctx.fillStyle=style.color;
          const actual=ctx.fillStyle;
          ctx.fillStyle=style.getPropertyValue('--ff-paper-ink').trim();
          if(e.closest('.stn-nav-phone')){
            const edge=getComputedStyle(e.closest('.stn-nav-phone'),'::after').backgroundImage;
            const probe=document.createElement('div');
            probe.style.backgroundImage='linear-gradient(color-mix(in srgb,'+ctx.fillStyle+' 17%,transparent),color-mix(in srgb,'+ctx.fillStyle+' 7%,transparent) 55%,transparent)';
            document.body.append(probe);
            const expected=getComputedStyle(probe).backgroundImage;
            probe.remove();
            if(edge!==expected)throw Error(id+' 撕纸边颜色异常 '+edge);
          }
          colors.push([id,actual,ctx.fillStyle]);
        }
      }finally{lab.setPaper(before)}
      return colors;
    }""")
    mismatch=[row for row in rows if row[1]!=row[2]]
    assert not mismatch,'图稿配色覆盖文字 '+repr((page,mismatch))
    return len(rows)


def check_css_editor(tab):
    box = tab.locator('.stm-extra-css')
    field = box.get_by_role('textbox',name='自定义 CSS',exact=True)
    box.get_by_role('button',name='全屏编辑',exact=True).click()
    dialog=box.get_by_role('dialog',name='全屏编辑自定义 CSS')
    dialog.get_by_role('textbox',name='全屏样式源码').fill('/* full */')
    dialog.get_by_role('button',name='取色',exact=True).click()
    assert dialog.locator('input[type=range]').is_visible()
    dialog.get_by_role('button',name='返回',exact=True).click()
    assert field.input_value()=='/* full */'
    def click(name):
        box.get_by_role('button', name=name, exact=True).click()
    def active(expected):
        tab.wait_for_function("v=>getComputedStyle(document.body).getPropertyValue('--lab-extra').trim()===v", arg=expected)
    before = tab.locator('#custom-style').text_content()
    css = 'body { --lab-extra: yes; }'
    field.fill(css)
    click('保存并应用')
    active('yes')
    assert tab.locator('#custom-style').text_content() == before
    click('暂停')
    active('')
    click('启用')
    active('yes')
    tab.evaluate('lab.lookOn.value=true')
    active('')
    tab.evaluate('lab.lookOn.value=false')
    active('yes')
    if not field.is_visible():
        box.locator('summary').click()
    field.fill('/* draft */')
    click('撤销修改')
    assert field.input_value() == css
    field.fill('')
    click('保存并应用')
    active('')


def check_toast_cats(tab,deck):
    notices = tab.locator('#toast-container > .toast')
    metrics = notices.evaluate_all('''async items=>Promise.all(items.map(async(node,i)=>{
      const art=getComputedStyle(node,'::after'), rect=node.getBoundingClientRect();
      const top=rect.top+node.clientTop+parseFloat(art.top);
      const w=parseFloat(art.width), h=parseFloat(art.height);
      if(art.backgroundImage==='none'||art.pointerEvents!=='none')throw Error('通知装饰缺失或挡住点击');
      if(i && top<items[i-1].getBoundingClientRect().bottom+2)throw Error('通知装饰重叠');
      const first=node.querySelector('.toast-title,.toast-message').getBoundingClientRect();
      const surface=node.querySelector('.luker-toast-surface') || node;
      const paper=surface.getBoundingClientRect(), gap=first.top-(top+h);
      if(!(gap>=3.9 && gap<=8))throw Error('插画到首行的间隙异常 '+node.dataset.stnNoticeArt+' '+gap);
      const buttons=node.querySelectorAll('.toast-close-button,.luker-toast-minimize-button');
      const icon=node.querySelector('.luker-toast-icon');
      for(const e of [...buttons,icon].filter(Boolean)){
        const b=e.getBoundingClientRect();
        if(b.width<16||Math.abs(b.top-first.top)>5||b.left<paper.left||b.right>paper.right)
          throw Error('通知图标、关闭或最小化未跟随首行');
      }
      if(surface!==node){
        const pad=getComputedStyle(surface);
        const total=parseFloat(pad.paddingTop)+parseFloat(pad.paddingBottom);
        if(total!==30 || parseFloat(pad.paddingBottom)<8)throw Error('切换插画改变了通知堆叠高度或底部过窄');
      }
      // Check visible pixels, not just the transparent asset rectangle.
      const im=new Image();
      im.src=art.backgroundImage.slice(5,-2);
      await im.decode();
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d'),k=Math.min(w/im.width,h/im.height);
      ctx.drawImage(im,(w-k*im.width)/2,h-k*im.height,k*im.width,k*im.height);
      const edge=Math.round(paper.top-top);
      const coverage=ctx.getImageData(0,edge+2,w,1).data.filter((alpha,n)=>n%4===3&&alpha>128).length;
      if(!Number.isFinite(edge)||edge<8||edge>h-6||coverage<14)throw Error('爪子未贴住纸边 '+node.dataset.stnNoticeArt+' '+coverage);
      return {pose:node.dataset.stnNoticeArt,coverage,clearance:gap,inset:first.top-paper.top};
    }))''')
    assert len(metrics)==4 and {m['pose'] for m in metrics}=={'wait','peek','flower','scope'}
    if deck:
        return metrics
    tab.evaluate("document.getElementById('toast-container').remove()")
    tab.evaluate("hostPortal('toast')")
    assert notices.first.get_attribute('data-stn-notice-art')=='wait'
    tab.evaluate("""()=>{
      const parent=document.getElementById('toast-container');
      parent.prepend(parent.firstElementChild.cloneNode(true));
    }""")
    assert notices.evaluate_all('ns=>ns.map(n=>n.dataset.stnNoticeArt)')==['peek','wait']
    tab.evaluate('''()=>{
      document.getElementById('toast-container').remove();
      const dlg=document.createElement('dialog');dlg.id='lab-notice-modal';
      document.body.append(dlg);dlg.showModal();
    }''')
    tab.wait_for_timeout(60)
    tab.evaluate('''()=>{
      const box=document.createElement('div');box.id='toast-container';
      box.innerHTML='<div class="toast toast-warning"><div class="toast-message">测试</div></div>';
      document.querySelector('#lab-notice-modal').append(box);
    }''')
    tab.locator('#lab-notice-modal .toast[data-stn-notice-art=flower]').wait_for(state='attached')
    assert not tab.locator('dialog[data-stn-notice-art]').count()
    tab.evaluate("document.querySelector('#lab-notice-modal').remove()")
    return metrics


def check_suggestions(tab,page,touch,preview):
    control=tab.locator('.stn-suggested-input').first
    entry=control.locator('input')
    button=control.locator('button')
    assert entry.evaluate("e=>!e.list && e.autocomplete==='off'")
    sample='gpt-image-1' if page=='paint-model' else 'tts-1-hd'
    custom='local.example/voice-or-image'
    entry.fill(custom)
    entry.press('Tab')
    assert entry.input_value()==custom
    if touch:
        button.tap()
    else:
        button.click()
    dialog=tab.locator('.stn-choice-dialog[open]')
    assert dialog.count()==1
    dialog.locator('input').fill(sample)
    tab.screenshot(path=preview)
    dialog.get_by_role('option',name=sample,exact=True).click()
    assert not dialog.count() and entry.input_value()==sample
    entry.press('ArrowDown')
    assert dialog.count()==1
    tab.keyboard.press('Escape')
    assert not dialog.count() and entry.input_value()==sample
    entry.fill(custom)
    entry.press('Tab')
    assert entry.input_value()==custom


def check_fold(tab,busy):
    fold=tab.locator('#chat details.mes_reasoning_details').first
    assert fold.is_visible() and fold.locator('.stm-fold-text').is_visible()
    if busy:
        icon=fold.locator('summary')
        assert icon.evaluate("""e=>{
          const yarn=e.querySelector('.stn-thought-art'),disk=getComputedStyle(yarn,'::before');
          const prefix=document.documentElement.dataset.stnPaperId==='fufu'?'ff14':'stm';
          return disk.animationName===prefix+'YarnRoll' && disk.width===disk.height &&
            getComputedStyle(yarn,'::after').animationName===prefix+'YarnPull' &&
            !getComputedStyle(e,'::before').backgroundImage.includes('animateTransform');
        }"""),'收线动画没有使用固定比例的线圈'
        icon.evaluate("e=>e.scrollIntoView({block:'center'})")
        tab.wait_for_timeout(160)
        rect=icon.bounding_box()
        clip={'x':rect['x']+20,'y':rect['y']+rect['height']/2-12,'width':46,'height':24}
        frames=set()
        for _ in range(3):
            frames.add(tab.screenshot(clip=clip))
            tab.wait_for_timeout(330)
        assert len(frames)>1,'毛线球未滚动'
        # Replace a live tagged fold repeatedly, as happens during streaming.
        assert tab.evaluate('''async()=>{
          const host=document.querySelector('#chat .mes_text');
          const ticks=[];
          for(let i=0;i<9;i++){
            const node=document.createElement('details');
            node.className='custom-stn-think';node.dataset.stnMesid='34';
            node.innerHTML='<summary><span class="custom-stn-thought-head" data-stn-thought-state="thinking"></span></summary>';
            host.replaceChildren(node);
            await new Promise(requestAnimationFrame);
            const y=node.querySelector('.stn-thought-art');
            if(!y||y.offsetWidth!==35)return false;
            ticks.push(-parseFloat(y.style.getPropertyValue('--stn-thought-delay')));
            await new Promise(ok=>setTimeout(ok,40));
          }
          host.replaceChildren();
          return ticks.every((v,i)=>!i || (v-ticks[i-1]+2500)%2500>=30);
        }'''),'流式重建时毛球相位丢失'
        try:
            tab.emulate_media(reduced_motion='reduce')
            assert icon.evaluate("""e=>{
              const s=getComputedStyle(e,'::before');
              return !s.backgroundImage.includes('animateTransform') && s.animationName==='none' && s.backgroundImage!=='none';
            }"""),'减少动态效果时未显示静态毛线球'
        finally:
            tab.emulate_media(reduced_motion='no-preference')
    tab.evaluate("""()=>{
      const t=document.createElement('details');
      t.className='custom-stn-think';t.open=true;
      t.innerHTML='<summary><span class="custom-stn-thought-head"></span></summary><div class="custom-stn-think-body"><p>另一种折叠样式</p></div>';
      document.querySelector('#chat .mes_text').prepend(t);
    }""")
    sizes=tab.locator('#chat .stm-fold-text,#chat .mes_reasoning>p,#chat .custom-stn-think-body>p,#chat .mes_text')
    default_size=20 if tab.locator('body.stn-paper-desktop').count() else 17
    for body,menu in [(0,0),(16,21),(17.5,14),(24,16),(32,16),(0,0)]:
        tab.evaluate('([fontSize,menuFontSize])=>lab.updateStudioTypo({fontSize,menuFontSize})',[body,menu])
        tab.wait_for_timeout(90)
        actual=sizes.evaluate_all('els=>els.map(e=>parseFloat(getComputedStyle(e).fontSize))')
        assert len(actual)>=5 and set(actual)=={body or default_size},repr((body,menu,actual))
        assert fold.evaluate('e=>e.scrollWidth<=e.clientWidth+2'),'思维链超出纸面 '+str(body)
    if busy:
        return
    assert fold.locator('.mes_reasoning').is_visible()
    toggle=fold.locator('.mes_reasoning_header')
    toggle.click()
    fold.locator('.mes_reasoning').wait_for(state='hidden')
    toggle.click()
    fold.locator('.mes_reasoning').wait_for()
    tab.evaluate("""()=>{
      const text='<p>'+('码头的灯塔亮了，海风吹来。'.repeat(8))+'</p><p>另一段</p><ul><li>列表</li><li>第二条</li></ul><blockquote><p>引文</p></blockquote><p>末行</p>';
      for(const e of document.querySelectorAll('#chat :is(.mes_reasoning,.custom-stn-think-body)'))e.innerHTML=text;
      const stream=document.createElement('div');
      stream.className='TH-streaming';stream.innerHTML='<div><p>正在回复</p></div>';
      document.querySelector('#chat .mes_text').after(stream);
    }""")
    for size,scope,font in [(17.5,'chat','sample'),(23.5,'all','sample'),(32,'chat','')]:
        tab.evaluate("""([fontSize,scope,font])=>{
          lab.sampleFonts(font);lab.updateStudioTypo({scope,fontSize,lineHeight:1.65,paraGap:.9});
        }""",[size,scope,font])
        tab.wait_for_timeout(180)
        tab.evaluate('document.fonts.ready')
        result=tab.evaluate("""()=>{
          const family=e=>getComputedStyle(e).fontFamily.split(',')[0];
          const groups=document.querySelectorAll('#chat :is(.mes_reasoning,.custom-stn-think-body)');
          const aligned=Array.from(groups,el=>{
            const s=getComputedStyle(el),step=parseFloat(s.lineHeight);
            const top=el.getBoundingClientRect().top+parseFloat(s.borderTopWidth)+parseFloat(s.paddingTop);
            const onLine=v=>Math.abs(v-Math.round(v/step)*step)<.15;
            return s.backgroundImage.startsWith('repeating-linear-gradient') && s.backgroundImage.endsWith(step+'px)')
             && [...el.querySelectorAll('p,li,blockquote')].every(n=>{
               const r=n.getBoundingClientRect();
               return onLine(r.y-top)&&onLine(r.height)&&r.height>=step-.1;
             });
          });
          const chat=[...document.querySelectorAll('#chat .mes_text,#send_textarea,#chat .TH-streaming p,#chat .mes_reasoning p,#chat .custom-stn-think-body p')];
          return {aligned,chat:[...new Set(chat.map(family))],ui:family(document.querySelector('.stn-nav-name'))};
        }""")
        assert result['aligned']==[True,True],repr((size,result))
        default=fufu_default(tab)
        assert result['chat']==['Sample' if font else default],repr((size,result))
        assert result['ui']==('Sample' if font and scope=='all' else default),repr((size,result))


def check_reading_numbers(tab,preview):
    # Pointer events cover mouse and touch. Other controls must leave the
    # panel opaque, including the inline color spectrum and hex fields.
    assert tab.evaluate("""()=>{
      const root=document.documentElement, peeking=()=>root.classList.contains('stm-slider-peeking');
      const inputs=document.querySelectorAll('.stm-studio-stack input:is([type=range],[type=color],.stm-color-code)');
      const size=document.querySelector('[aria-label=正文字号滑杆]');
      const fire=(el,type,id=1)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:id,isPrimary:true,pointerType:'touch'}));
      if(!size||inputs.length<10||document.querySelectorAll('.stm-studio-stack .stm-color-code').length!==3)return false;
      for(const input of inputs){
        fire(input,'pointerdown');
        const during=peeking();
        fire(window,'pointerup');
        if(during!==(input===size)||peeking())return false;
      }
      for(const type of ['pointercancel','lostpointercapture','blur','pagehide']){
        fire(size,'pointerdown');
        fire(window,'pointerup',2);
        if(!peeking())return false;
        fire(window,type);
        if(peeking())return false;
      }
      return true;
    }"""),'仅正文字号滑杆可以透出聊天，松手、取消或失焦必须恢复'
    fields=tab.locator('.stm-reading-number:not([aria-label="菜单字号"])')
    assert fields.count()==4
    for field,text in zip(fields.all(),['32.25','2.75','2.35','4.5']):
        field.fill(text)
        field.press('Enter')
        assert field.input_value()==text
    tab.wait_for_function("""async()=>{
      const db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('StarNavStudioDB');req.onsuccess=()=>resolve(req.result);req.onerror=reject;
      });
      try{
        const saved=await new Promise((resolve,reject)=>{
          const req=db.transaction('kv').objectStore('kv').get('stm_studio_typo_v1');
          req.onsuccess=()=>resolve(req.result);req.onerror=reject;
        });
        return (document.body.classList.contains('stn-compact')?saved?.fontSize:saved?.desktopFontSize)===32.25&&saved.lineHeight===2.75&&saved.paraGap===2.35&&saved.letterSpacing===4.5;
      }finally{db.close()}
    }""")
    tab.locator('.stm-reading-grid').evaluate("e=>e.scrollIntoView({block:'center'})")
    tab.wait_for_timeout(220)
    tab.screenshot(path=preview)
    font=fields.first
    menu=tab.locator('.stm-reading-number[aria-label=菜单字号]')
    if tab.evaluate('lab.paper()'):
        assert menu.count()==1
        def size(px):
            tab.wait_for_function("""size=>{
              const node=document.querySelector('.stm-reading-grid').closest('.stn-card-section').querySelector('.stn-card-section-title');
              return getComputedStyle(node).fontSize===size;
            }""",arg=px)
        size('32px' if tab.locator('body.stn-paper-desktop').count() else '24px')
        for field,value,wanted in [(font,'17.5','17.5px'),(menu,'19.5','19.5px'),(font,'16','19.5px'),(menu,'','16px')]:
            field.fill(value)
            field.press('Enter')
            size(wanted)
        assert menu.get_attribute('placeholder')=='跟随正文'
    else:
        assert not menu.count()
    font.fill('68.5')
    font.press('Tab')
    assert font.input_value()=='68.5'
    font.fill('18')
    font.press('Escape')
    assert font.input_value()=='68.5'
    font.fill('999')
    assert font.get_attribute('aria-invalid')=='true'
    font.press('Tab')
    assert font.input_value()=='68.5'
    font.fill('')
    font.press('Enter')
    assert tab.evaluate('lab.currentTypography.value.fontSize===0 && lab.studioTypo.value.paraGap===2.35')
    fields.last.fill('-0.75')
    fields.last.press('Enter')
    assert tab.evaluate('lab.studioTypo.value.letterSpacing===-0.75')
    tab.locator('.stm-reading-grid input[type=range]').first.evaluate("e=>{e.value=27.5;e.dispatchEvent(new Event('input',{bubbles:true}))}")
    assert font.input_value()=='27.5'


def check_font_cards(tab,photo):
    cards=tab.locator('.stm-font-list .stm-font-row')
    assert cards.count()==3
    panel=tab.locator('.stm-font-library')
    assert cards.evaluate_all("""rows=>{
        const boxes=rows.map(e=>e.getBoundingClientRect());
        return boxes.every(b=>Math.abs(b.height-boxes[0].height)<1 && Math.abs(b.width-boxes[0].width)<1)
    }"""),'字体库默认、本地、网络三行大小不一'
    panel.get_by_role('button',name='网络字体',exact=True).click()
    assert panel.get_by_role('button',name='添加并启用').is_disabled()
    tab.screenshot(path=photo('-font-form'))
    panel.get_by_role('button',name='取消').click()
    for index in [0,1,2,0]:
        card=cards.nth(index)
        if not card.evaluate("e=>e.classList.contains('is-active')"):
            card.locator('.stm-font-select').click()
        assert cards.evaluate_all("""(nodes,index)=>nodes.every((node,i)=>{
          const s=getComputedStyle(node);
          const test=document.createElement('div');
          test.style.borderImage=i===index?'var(--page-focus-outline)':'var(--page-outline)';
          test.style.background=i===index?'var(--page-wash)':'var(--page-paper)';
          node.append(test);
          const expected=getComputedStyle(test);
          const ok=lab.paperFrame(node)&&s.borderImageSource===expected.borderImageSource&&
              s.backgroundColor===expected.backgroundColor&&s.backgroundImage===expected.backgroundImage;
          test.remove();
          return ok && node.classList.contains('is-active')===(i===index);
        })""",index),'字体卡片没有跟随纸面和选中描边'
    panel.locator('.stm-font-cloud button').first.click()
    assert cards.count()==4 and cards.nth(1).locator('.stm-font-select').get_attribute('aria-pressed')=='true'
    assert panel.locator('.stm-font-cloud button').count()==2, '已添加的云字体在列表中重复出现'
    cards.nth(1).locator('.stm-font-delete').click()
    assert cards.count()==3 and cards.first.locator('.stm-font-select').get_attribute('aria-pressed')=='true'
    panel.locator('.stm-font-scope button').last.click()
    assert panel.locator('.stm-font-scope button[aria-pressed=true]').inner_text()=='全局界面'
    tab.evaluate('lab.updateStudioTypo({menuFontSize:24})')
    cards.nth(1).locator('.stm-font-name').evaluate("e=>e.textContent='星港手写字体 · 试阅版 ExtraLongFontName2026'")
    tab.wait_for_timeout(100)
    assert panel.evaluate('''e=>[e,...e.querySelectorAll('.stm-font-row,.stm-font-pair,button')].every(n=>n.scrollWidth<=n.clientWidth+1)'''),'大字号下字体库横向溢出'
    tab.screenshot(path=photo('-font-large'))


def check_paper_checkboxes(tab,preview):
    boxes=tab.locator('.stm-flat-card .stn-check-row input.stn-cb')
    assert boxes.count()>=2
    first=boxes.first
    assert first.is_checked()
    first.press('Space')
    assert not first.is_checked()
    assert first.evaluate("e=>getComputedStyle(e).outlineStyle!=='none'")
    assert boxes.evaluate_all("""nodes=>nodes.slice(0,2).every((n,i)=>{
      const box=getComputedStyle(n,'::before'),tick=getComputedStyle(n,'::after');
      return (box.backgroundImage!=='none'||parseFloat(box.borderTopWidth)>0) && tick.backgroundImage!=='none' && tick.opacity===String(i)
        && lab.paperSurface(n) && n.getBoundingClientRect().width>=18;
    })""")
    first.blur()
    tab.screenshot(path=preview)
    first.locator('..').click()
    assert first.is_checked()
    assert first.evaluate("""e=>{
      e.indeterminate=true;
      const s=getComputedStyle(e,'::after'),ok=s.opacity==='1'&&s.maskImage==='none';
      e.indeterminate=false;
      return ok;
    }""")


def check_host_dialog(tab,touch,preview):
    popup=tab.locator('dialog#lab-tavern[open]')
    assert popup.evaluate("""e=>{
      const b=e.getBoundingClientRect();
      return lab.paperSurface(e) && !e.dataset.stnNoticeArt && b.left>=-1 && b.right<=innerWidth+1 &&
        e.scrollWidth<=e.clientWidth+1 && e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
    }"""),'酒馆原生弹窗未使用纸面或被遮住'
    if not preview:
        return
    boxes=popup.get_by_role('checkbox')
    assert boxes.last.is_disabled() and boxes.first.is_checked()
    boxes.first.press('Space')
    assert not boxes.first.is_checked()
    assert boxes.first.evaluate("""e=>getComputedStyle(e).outlineStyle!=='none' &&
        (getComputedStyle(e,'::before').backgroundImage!=='none'||parseFloat(getComputedStyle(e,'::before').borderTopWidth)>0) && getComputedStyle(e,'::after').opacity==='0'""")
    boxes.first.locator('..').click()
    assert boxes.first.is_checked()
    field=popup.locator('select')
    check_single_picker(tab,field,touch,preview)
    assert popup.is_visible() and field.input_value()=='10'
    modal=tab.locator('dialog.stn-choice-dialog[open]')
    label=popup.locator('label[for=lab-native-list]')
    if touch:
        label.tap()
    else:
        label.click()
    assert modal.count()==1 and modal.locator('.stn-menu').evaluate('e=>lab.paperSurface(e)')
    search=modal.get_by_role('searchbox')
    assert search.evaluate("e=>!e.list && e.autocomplete==='off'")
    search.fill('120')
    modal.get_by_role('option',name='120 条',exact=True).click()
    assert not modal.count() and field.input_value()=='120' and field.evaluate('e=>e===document.activeElement')
    popup.get_by_role('button',name='取消').click()
    assert not popup.count() and not modal.count(),'取消后还留有选择器或父弹窗'


def check_appearance_folds(tab, photo):
    page = tab.locator('.stm-looks-subpage')
    def switch(name):
        page.get_by_role('tab', name=name, exact=True).click()
    def opened():
        return page.locator('details[data-studio-fold][open]').evaluate_all('els=>els.map(e=>e.dataset.studioFold)')
    def toggle(key):
        page.locator(f'[data-studio-fold="{key}"] > summary').click()
    def all_folds(want):
        action = page.get_by_role('button', name='全部展开' if want else '全部收起', exact=True)
        if tab.evaluate("matchMedia('(pointer:coarse)').matches"):
            action.tap()
        else:
            action.click()
        assert action.evaluate('''button=>{
            const s=getComputedStyle(button);
            return s.backgroundColor==='rgba(0, 0, 0, 0)' && s.backgroundImage==='none' && s.boxShadow==='none';
        }'''), '折叠操作不应留下色块'
        assert len(opened()) == (page.locator('details[data-studio-fold]').count() if want else 0)
    all_folds(False)
    toggle('ink')
    toggle('accent')
    assert opened()==['ink','accent']
    toggle('ink')
    assert opened()==['accent']
    switch('字体排版')
    all_folds(False)
    tab.screenshot(path=photo('-folds'))
    toggle('type')
    toggle('fonts')
    page.get_by_role('button',name='网络字体',exact=True).click()
    draft=page.locator('.stm-font-web input[type=url]')
    draft.fill('https://example.invalid/draft')
    toggle('fonts')
    assert opened()==['type']
    toggle('fonts')
    assert draft.input_value()=='https://example.invalid/draft'
    switch('调色')
    assert opened()==['accent']
    all_folds(True)
    all_folds(False)
    for name in ['材质效果','背景与换图']:
        switch(name)
        all_folds(True)
        all_folds(False)
    switch('字体排版')
    assert opened()==['type','fonts']
    all_folds(False)
    switch('调色')


def check_composer(tab, photo):
    # Offline fixtures only. Do not execute a real reply or send a message.
    tab.evaluate('''()=>{
      const sets=[['日常对话','继续','换个话题','回到上一幕'],['场景','时间推进','查看状态']];
      window.quickReplyApi={settings:{config:{setList:sets.map(([name,...labels])=>({
        isVisible:true,set:{name,qrList:labels.map(label=>({label}))}
      }))}},executeQuickReply:()=>{throw Error('不应执行回复')}};
    }''')
    entry=tab.locator('#stn-composer-entry')
    entry.click()
    dialog=tab.get_by_role('dialog',name='输入与快捷回复')
    tabs=dialog.locator('[data-stn-part=segments]').first
    assert tabs.get_by_role('button').count()==3
    assert dialog.get_by_role('button',name='发图片').count()==1
    if tab.evaluate('lab.paper()'):
        assert tabs.locator('button.on').evaluate('e=>getComputedStyle(e).backgroundImage!=="none"')
        assert tabs.locator('button:not(.on)').evaluate_all("es=>es.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)')")
    def action(label):
        dialog.get_by_role('button', name=label, exact=True).click()
    def opened():
        return dialog.locator('details[open] > summary .stn-card-section-title').all_text_contents()
    def group(label):
        return dialog.locator('details > summary').filter(has_text=label)
    action('全部收起')
    assert opened()==[]
    action('全部展开')
    assert opened()==['日常对话','场景']
    group('场景').click()
    assert opened()==['日常对话']
    action('收藏继续')
    dialog.get_by_role('button',name='取消收藏继续',exact=True).wait_for()
    tab.screenshot(path=photo('-qr'))
    action('关闭')
    entry.click()
    dialog.locator('details').first.wait_for()
    assert opened()==['日常对话'], '重新打开后分组开合状态改变'
    field=dialog.get_by_placeholder('搜索回复或分组')
    field.fill('时间推进')
    dialog.get_by_role('button',name='时间推进',exact=True).wait_for()
    assert opened()==['场景']
    action('全部收起')
    field.fill('')
    assert opened()==['日常对话']
    action('全部收起')
    action('收藏')
    assert dialog.locator('.stn-composer-grid>div').count()==1 and opened()==['日常对话']
    action('收藏')
    assert opened()==[], '退出收藏后应恢复原来的分组状态'
    group('场景').press('Enter')
    assert opened()==['场景']
    dialog.get_by_role('button',name='输入助手',exact=True).click()
    dialog.get_by_role('button',name='新增短语',exact=True).wait_for()
    tab.screenshot(path=photo('-input'))
    dialog.get_by_role('button',name='设置',exact=True).click()
    dialog.get_by_role('button',name='输入框左侧',exact=True).click()
    assert tab.locator('#leftSendForm #stn-composer-entry').count()==1
    dialog.get_by_role('button',name='输入框右侧',exact=True).click()
    assert tab.locator('#rightSendForm #stn-composer-entry').count()==1
    tab.screenshot(path=photo('-qr-settings'))
    dialog.get_by_role('button',name='关闭',exact=True).click()
    if tab.evaluate('lab.paper() && !!lab.pet()'):
        device='手机端' if tab.viewport_size['width']<=1000 else '电脑端'
        def toggle_symbols():
            tab.locator('#stn-composer-entry').click()
            action('设置')
            dialog.get_by_text(device+'在输入框上方显示符号栏',exact=True).click()
            action('关闭')
        toggle_symbols()
        tab.evaluate('lab.pet().start({})')
        assert tab.get_by_role('button',name='戳醒芙芙').evaluate('''cat=>{
          const buttons=[...document.querySelectorAll('#stn-composer-bar button')];
          const left=cat.getBoundingClientRect().left;
          return buttons.length>0 && buttons.every(b=>b.getBoundingClientRect().right<=left)
            && buttons[0].offsetTop>=buttons.at(-1).offsetTop;
        }'''),'输入助手符号栏遮挡芙芙或换行方向错误'
        tab.screenshot(path=photo('-symbol-bar'))
        tab.evaluate('lab.pet().enterChat()')
        toggle_symbols()
    tab.evaluate('delete window.quickReplyApi')
