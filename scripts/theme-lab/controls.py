"""Exercise real Starport controls in the disposable theme lab."""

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
    before=tab.evaluate('document.documentElement.dataset.fufuPaper')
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
    assert before==tab.evaluate('document.documentElement.dataset.fufuPaper')


def check_header(tab):
    label=tab.locator('.stm-masthead-btn[data-stn-hub=chat]')
    assert label.evaluate("""e=>{
      const ico=getComputedStyle(e,'::before'),b=e.querySelector('b'),s=getComputedStyle(b);
      return ico.display!=='none' && ico.backgroundImage!=='none' && parseFloat(ico.width)>=22 &&
       s.fontSize==='16px' && b.scrollWidth<=b.clientWidth+1 &&
       e.scrollWidth<=e.clientWidth+1 && e.getBoundingClientRect().right<=e.closest('h2').getBoundingClientRect().right+1;
    }"""),'当前对话标题图标、字号或可用宽度不正确'


def check_mvu(tab):
    assert tab.locator('.stm-api-v5-mvu-connection b').first.inner_text()=='默认'
    assert tab.locator('.stm-api-v5-mvu-connection .stm-api-v5-plug').evaluate("""e=>{
      const s=getComputedStyle(e);
      return s.backgroundImage!=='none' && s.backgroundColor==='rgba(0, 0, 0, 0)' && s.borderRadius==='0px';
    }"""),'MVU 插头仍为圆底'
    assert tab.evaluate("""async()=>{
      await document.fonts.ready;
      const b=document.querySelector('.stm-api-v5-mvu-connection b');
      const f=getComputedStyle(b).fontFamily;
      const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      function ink(weight){
        ctx.clearRect(0,0,60,60); ctx.font=weight+' 36px '+f; ctx.fillText('默',3,42);
        return ctx.getImageData(0,0,60,60).data.reduce((a,c,i)=>a+(i%4===3?c:0),0);
      }
      return f.includes('FufuCloudInk') && ink(700)>ink(400)*1.3;
    }"""),'默字加粗丢失填色'


def check_segment(tab):
    mark=tab.locator('.stm-rsp-scope-seg button.on').filter(has_text='思维链').first
    assert mark.evaluate("""e=>{
      const text=document.createRange();text.selectNodeContents(e);
      const t=text.getBoundingClientRect(),b=e.getBoundingClientRect(),s=getComputedStyle(e);
      return Math.abs((t.left+t.right-b.left-b.right)/2)<1.5 && s.backgroundImage!=='none'
       && s.backgroundPositionX==='50%';
    }"""),'思维链标签偏离选中笔触'


def check_picker(tab, paper, touch):
    dialog=tab.locator('dialog.stn-choice-dialog[open]')
    anchor=tab.locator('select[aria-label=搭配头像]')
    assert dialog.count()==1 and dialog.get_by_role('listbox').is_visible()
    assert dialog.locator('.stn-menu-opt.cur').inner_text().strip()=='星月同港'
    if paper:
        assert dialog.locator('.stn-menu').evaluate("e=>getComputedStyle(e).backgroundImage!=='none'"),'列表缺少纸纹'
    anchor.evaluate("""e=>{window.notices=[];for(const t of ['input','change'])e.addEventListener(t,()=>notices.push(t))}""")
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
    # Preserve intentionally native lists and third-party controls.
    assert tab.evaluate("""()=>{
      const d=document.createElement('div');document.body.append(d);
      d.innerHTML='<select><option>A</option></select><div class="stn-scope"><select multiple><option>B</option></select><select size=3><option>C</option></select><select data-stn-native><option>D</option></select><select class="select2-hidden-accessible"><option>E</option></select></div>';
      for(const s of d.querySelectorAll('select')) s.click();
      d.remove();return !document.querySelector('.stn-choice-dialog');
    }""")


def check_selects(tab):
    # Open every rendered, ordinary single-select with the actual shared
    # picker. Do not change the host field. Controls behind another dialog
    # can be present in the DOM but are inert and cannot be clicked.
    fields=tab.locator('select:visible:not(:disabled,[multiple],[data-stn-native],.select2-hidden-accessible,[aria-hidden=true])')
    total=0
    for field in fields.element_handles():
        if not field.evaluate("""e=>e.options.length && e.size<=1 && !e.closest('[inert]') &&
            (!document.querySelector('dialog:modal') || e.closest('dialog:modal'))"""):
            continue
        initial=field.evaluate('e=>e.selectedIndex')
        field.evaluate("e=>e.click()")
        dialog=tab.locator('dialog.stn-choice-dialog[open]')
        assert dialog.count()==1, '仍使用宿主下拉 '+field.evaluate("e=>e.id||e.className||e.parentElement.className")
        assert dialog.locator('.stn-menu').evaluate("""e=>{
          const b=e.getBoundingClientRect();
          return b.width>0 && b.top>=-1 && b.bottom<=innerHeight+1 && getComputedStyle(e).backgroundImage!=='none';
        }"""),'选择器位置或纸面错误'
        tab.keyboard.press('Escape')
        assert not dialog.count() and field.evaluate('e=>e.selectedIndex')==initial
        total+=1
    return total


def check_inks(tab,page):
    target={'left':'.stm-brand','shelf':'.stn-hcard-name','right':'.stm-current-name b','chat':'.stn-nav-name'}[page]
    rows=tab.locator(target).first.evaluate("""async e=>{
      const before=document.documentElement.dataset.fufuPaper, colors=[];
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
    field = box.locator('textarea')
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


def check_toast_cats(tab):
    notices = tab.locator('#toast-container > .toast')
    ids = notices.evaluate_all("""items=>items.map((node,i)=>{
      const art=getComputedStyle(node,'::after');
      if(art.backgroundImage==='none'||art.pointerEvents!=='none')throw Error('通知装饰缺失或挡住点击');
      if(i && node.getBoundingClientRect().top-items[i-1].getBoundingClientRect().bottom<parseFloat(art.height)-3)
        throw Error('通知装饰重叠');
      return node.dataset.ffNotice;
    })""")
    assert set(ids)=={'wait','peek','flower','scope'}
    tab.evaluate("document.getElementById('toast-container').remove()")
    tab.evaluate("hostPortal('toast')")
    assert notices.first.get_attribute('data-ff-notice')=='wait'
    tab.evaluate("""()=>{
      const parent=document.getElementById('toast-container');
      parent.prepend(parent.firstElementChild.cloneNode(true));
    }""")
    assert notices.evaluate_all('ns=>ns.map(n=>n.dataset.ffNotice)')==['peek','wait']
    assert not tab.locator('dialog [data-ff-notice]').count()
