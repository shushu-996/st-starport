"""Desktop-only checks on synthetic messages. No live account or generation."""
from controls import check_inks


def default_desktop_menu(tab):
    return min(24,max(20,14+tab.viewport_size['width']/320))


def check_desktop(tab, transitions, photo):
    original=tab.viewport_size
    def measure():
        state=tab.evaluate("""()=>{
          const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect();
          const left=q('.stn-left')?.getBoundingClientRect() ?? {width:0,right:0},mid=box('#sheld'),right=box('.stn-dock'),foot=box('.stm-current-bottom nav');
          const overflow=['.stn-left','#sheld','#chat','#send_form','.stn-nav','.stn-dock','.stm-current-bottom nav']
            .filter(s=>q(s) && q(s).scrollWidth>q(s).clientWidth+2);
          const rows=[...document.querySelectorAll('#chat>.mes')];
          const slip=getComputedStyle(q('.stm-current-bottom nav'),'::before');
          const illustrated=getComputedStyle(document.documentElement).getPropertyValue('--stn-desktop-turns').trim()==='on';
          const stationery=illustrated
            ? slip.backgroundImage!=='none' && getComputedStyle(q('#nonQRFormItems'),'::after').backgroundImage!=='none'
            : slip.maskImage!=='none' && getComputedStyle(q('#send_form')).borderImageSource!=='none';
          // An overlay dock reserves space inside the scrollable panel. Measure the
          // lowest control at the scroll limit without moving the current view.
          const pane=q('.stn-dock>.stn-body');
          const remaining=Math.max(0,pane.scrollHeight-pane.clientHeight-pane.scrollTop);
          const controls=[...pane.querySelectorAll('button,input,select,textarea,a[href]')].filter(e=>e.offsetHeight);
          const last=controls.length ? Math.max(...controls.map(e=>e.getBoundingClientRect().bottom))-remaining : null;
          const dockClear=illustrated ? last!==null && last<=foot.top+1 &&
            pane.getBoundingClientRect().bottom-parseFloat(getComputedStyle(pane).paddingBottom)<=foot.top+1
            : pane.getBoundingClientRect().bottom<=foot.top+1;
          return {overflow,stationery,illustrated,last,dockClear,left:left.width,mid:mid.width,right:right.width,
            clear:mid.left>=left.right-1 && mid.right<=right.left+1 && foot.bottom<=innerHeight+1 &&
              dockClear && box('#send_form').bottom<=innerHeight+1,
            fields:rows.map(row=>row.querySelectorAll('[data-paper-field]').length),
            avatars:rows.every(row=>row.querySelector(illustrated?':scope>.mes_block>.ch_name>.mesAvatarWrapper .avatar':':scope>.mesAvatarWrapper .avatar')),
            paper:['.stn-dock','.stn-nav'].every(s=>lab.paperSurface(q(s))) && (left.width?lab.paperSurface(q('.stn-left')):document.body.classList.contains('stn-shell-lcollapsed'))};
        }""")
        assert not state['overflow'] and state['clear'] and state['mid']>=235, repr(state)
        fields=[2,3,2,3,2] if state['illustrated'] else [3]*5
        assert state['avatars'] and state['paper'] and state['stationery'] and state['fields']==fields, repr(state)
        return state
    result=measure()
    if not transitions:
        return result
    tab.evaluate("""()=>{
        const row=document.createElement('div');
        row.className='stn-gen';row.dataset.s='done';
        row.innerHTML='<i class="stn-gen-bird fa-solid fa-compass"></i><span>写完了 · 1 分 9 秒 · 5,619 字 · 8,091 tokens</span>';
        document.querySelector('#chat').append(row);
        row.scrollIntoView({block:'end'});
    }""")
    assert tab.evaluate("""()=>getComputedStyle(document.querySelector('#chat>.stn-gen')).color===
        getComputedStyle(document.querySelector('#chat')).color"""), '生成状态颜色未跟随纸面正文'
    for pose in ['happy','fail','wait','typing']:
        tab.locator('#send_form').evaluate('(e,p)=>e.dataset.pose=p',pose)
        tab.screenshot(path=photo('-pose-'+pose))
    tab.evaluate("""()=>{document.querySelector('#chat>.stn-gen').remove();
        delete document.querySelector('#send_form').dataset.pose}""")
    result['inks']=check_inks(tab,'left')
    start=tab.evaluate('document.documentElement.dataset.stnTone')
    for ink in ['warm','twilight','seasalt',start]:
        tab.evaluate('ink=>lab.setPaper(ink)',ink)
        tab.wait_for_timeout(240)
        if ink!=start:
            tab.screenshot(path=photo('-'+ink))
    field=tab.locator('#send_textarea')
    cat="e=>getComputedStyle(e,'::before').backgroundImage"
    form=tab.locator('#send_form')
    idle=form.evaluate(cat)
    field.fill('明天出发')
    assert form.get_attribute('data-pose')=='typing' and form.evaluate(cat)!=idle
    tab.screenshot(path=photo('-typing'))
    handle=tab.locator('.stn-resize-handle').first.bounding_box()
    tab.mouse.move(handle['x']+5,handle['y']+90)
    tab.mouse.down()
    tab.mouse.move(original['width']-360,handle['y']+90,steps=9)
    tab.mouse.up()
    tab.wait_for_timeout(150)
    assert abs(measure()['right']-360)<=1
    tab.screenshot(path=photo('-dock'))
    tab.get_by_role('button',name='收起侧栏').click()
    tab.locator('.stn-left').wait_for(state='hidden')
    assert measure()['left']==0
    tab.screenshot(path=photo('-collapsed'))
    tab.locator('button[title=展开侧栏]').click()
    tab.locator('.stn-left').wait_for()
    tab.evaluate('lab.installThemeStudioRuntime()')
    def check_sizes(body, menu):
        tab.wait_for_function('''([body,menu])=>{
          const px=s=>getComputedStyle(document.querySelector(s)).fontSize;
          return px('#chat .mes_text')===body+'px' && Math.abs(parseFloat(px('.stm-current-label'))-menu)<.01;
        }''',arg=[body,menu])
    tab.evaluate('lab.updateStudioTypo({fontSize:21,menuFontSize:22})')
    check_sizes(21,22)
    tab.set_viewport_size({'width':850,'height':820})
    tab.wait_for_function("document.body.matches('.stn-compact:not(.stn-paper-desktop)') && lab.ready()")
    assert tab.locator('.stn-nav-phone').count()==1
    tab.wait_for_function("getComputedStyle(document.querySelector('#chat .mes_text')).fontSize==='17px'")
    tab.evaluate('lab.updateStudioTypo({fontSize:16,menuFontSize:18})')
    tab.wait_for_function("getComputedStyle(document.querySelector('#chat .mes_text')).fontSize==='16px'")
    tab.set_viewport_size(original)
    tab.wait_for_function("document.body.matches('.stn-paper-desktop:not(.stn-compact)')")
    check_sizes(21,22)
    tab.evaluate('lab.resetStudioTypo()')
    check_sizes(20,default_desktop_menu(tab))
    tab.wait_for_timeout(200)
    measure()
    assert field.input_value()=='明天出发'
    tab.evaluate('lab.togglePaper(false)')
    assert not tab.locator('.stn-paper-desktop,.stn-companion-motion,[data-paper-field]').count()
    assert tab.locator('#chat>.mes .timestamp').count()==5
    tab.evaluate('lab.togglePaper(true)')
    tab.wait_for_function('lab.ready()')
    tab.evaluate('lab.refresh()')
    assert field.input_value()=='明天出发' and tab.locator('.stn-companion-motion').count()==1
    measure()
    return result


def check_shell_menus(tab, photo):
    popup=tab.locator('body > .stn-action-pop')
    def show(button):
        button.click()
        popup.wait_for()
        assert popup.evaluate("""el=>{
            const r=el.getBoundingClientRect();
            return r.left>=7 && r.right<=innerWidth-7 && r.top>=7 && r.bottom<=innerHeight-7 &&
              el.scrollWidth<=el.clientWidth+1;
        }"""), '桌面操作菜单越界'
    def close():
        tab.keyboard.press('Escape')
        popup.wait_for(state='detached')
    show(tab.locator('.stn-foot-more > button'))
    assert popup.locator('[role=menuitem]').evaluate_all("""rows=>rows.length>=6 &&
        new Set(rows.map(e=>getComputedStyle(e).fontSize)).size===1 &&
        rows.every(e=>getComputedStyle(e).borderTopWidth==='0px')"""), '更多菜单按钮与链接不一致'
    tab.screenshot(path=photo('-more'))
    close()
    show(tab.locator('.stn-home-new > button'))
    close()
    show(tab.locator('.stn-hcard-act-more').nth(1))
    last=popup.locator('button.danger')
    last.scroll_into_view_if_needed()
    assert last.evaluate("""e=>{const b=e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}"""), '卡片菜单末项被截断'
    tab.screenshot(path=photo('-card-menu'))
    popup.get_by_text('归入分类',exact=False).click()
    popup.locator('.stn-tag-new input').wait_for()
    tab.screenshot(path=photo('-folder-menu'))
    close()


def check_desktop_shelf(tab, photo):
    grid=tab.locator('.stn-home-grid').first
    count=grid.locator('.stn-hcard').count()
    def check_captions():
        assert grid.locator('.stn-hcard-text').evaluate_all("""items=>items.slice(0,8).every(el=>{
            const css=getComputedStyle(el),cat=getComputedStyle(el,'::after'),box=el.getBoundingClientRect();
            const center=(box.left+parseFloat(css.paddingLeft)+box.right-parseFloat(css.paddingRight))/2;
            const edge=el.closest('.stn-hcard').getBoundingClientRect().bottom;
            const sleeping=cat.content!=='none' && el.closest('.stn-hcard').matches(':nth-child(4n+1)');
            const drop=sleeping ? parseFloat(cat.height)*.30 : 0;
            const paws=box.bottom-parseFloat(cat.bottom)+(sleeping ? parseFloat(cat.translate.split(' ')[1])*parseFloat(cat.height)/100 : 0)-drop;
            return (!sleeping || (parseFloat(cat.width)>=Math.min(box.width*.45,142)-1 && drop<parseFloat(getComputedStyle(el.closest('.stn-home-grid')).rowGap))) &&
                (cat.content==='none'||Math.abs(paws-edge)<=1.5) &&
                [...el.children].filter(child=>child.offsetWidth).every(child=>{
                    const r=child.getBoundingClientRect();
                    return Math.abs((r.left+r.right)/2-center)<1 && getComputedStyle(child).textAlign==='center';
                });
        })"""), '角色卡文字偏离可用区域中心或芙芙未贴底'
    check_captions()
    check_shell_menus(tab,photo)
    def name_size():
        return grid.locator('.stn-hcard-name').first.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')
    assert abs(name_size()-default_desktop_menu(tab))<.01
    assert count and grid.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    tab.get_by_role('button', name='列表视图').click()
    tab.locator('.stn-home-grid.list').first.wait_for()
    assert abs(name_size()-default_desktop_menu(tab))<.01
    tab.locator('.stn-hcard-act-more').first.click()
    tab.locator('body > .stn-hcard-menu .danger').scroll_into_view_if_needed()
    tab.keyboard.press('Escape')
    assert grid.locator('.stn-hcard').count()==count and grid.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    tab.screenshot(path=photo('-list'))
    tab.get_by_role('button', name='画廊视图').click()
    tab.locator('.stn-home-grid:not(.list)').first.wait_for()
    def measure():
        return tab.evaluate("""()=>{
          const q=s=>document.querySelector(s), px=s=>parseFloat(getComputedStyle(q(s)).fontSize);
          const clipped=[...document.querySelectorAll('.stm-ext-mini-pill span,.stn-left-foot .stn-foot-btn,.stm-topbar-tile-lbl,.stm-master-shelf-main .stm-left-nav-label')]
            .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);
          return {name:px('.stn-hcard-name'), date:px('.stn-hcard-meta.added'), ribbon:px('.stm-ext-mini-pill span'),
            foot:px('.stn-left-foot .stn-foot-btn'), clipped, overflow:q('.stn-home-gallery').scrollWidth-q('.stn-home-gallery').clientWidth};
        }""")
    samples=[]
    for n in [16,24]:
        tab.evaluate('n=>lab.updateStudioTypo({fontSize:17,menuFontSize:n})',n)
        tab.wait_for_timeout(250)
        sizes=measure()
        check_captions()
        assert sizes['name']==n and not sizes['clipped'] and sizes['overflow']<=2, sizes
        samples.append(sizes)
    assert samples[1]['date']>samples[0]['date'], samples
    if tab.viewport_size['width']>=1920:
        assert all(samples[1][k]>samples[0][k] for k in ('ribbon','foot')), samples
    tab.screenshot(path=photo('-large'))
    tab.evaluate('lab.resetStudioTypo()')
    tab.wait_for_timeout(160)
    toggle=tab.locator('.stn-home-manage')
    toggle.click()
    grid.locator('.stn-hcard-hit').first.click()
    assert grid.locator('.stn-hcard.selected').count()==1
    assert grid.locator('.stn-hcard-check').evaluate_all("""es=>es.length>0 && es.every(e=>
        getComputedStyle(e).borderRadius!=='50%' && getComputedStyle(e.closest('.stn-hcard').querySelector('img')).filter==='none')""")
    check_captions()
    for selector in ['.stm-folder-assign-btn','.stn-tag-btn']:
        tab.locator(selector).click()
        tab.locator('body > .stn-tag-menu .stn-tag-new input').wait_for()
        tab.keyboard.press('Escape')
    tab.screenshot(path=photo('-multi'))
    toggle.click()
    assert not grid.locator('.stn-hcard.selected').count()


def check_desktop_menu(tab, page):
    # Sample real labels after a settings change, including panels with their own CSS.
    selectors = {
        'shelf': ['.stn-hcard-name','.stm-home-quick-tabs button','.stm-home-search input','.stn-home-actions .stn-home-btn','.stm-ext-mini-pill span'],
        'desktop': ['#chat .ch_name .name_text','#chat .stn-mes-meta [data-paper-field]','.stm-current-label','.stn-nav-name'],
        'looks': ['.stm-look-hero-name','.stm-look-hero-jumps button','.stm-folder-title','.stm-folder-cnt'],
        'world-entry': ['.st-ps-ed-field label','.st-ps-order-chip','.st-ps-desktop-ed-textarea','.st-ps-tk-foot button'],
        'presets': ['.st-ps-ed-section-label','.st-ps-desktop-ed-textarea','.st-ps-flat-btn'],
        'personas': ['.st-pw-active-status','.st-pw-filter-pill','.st-pw-detail-name strong'],
        'models': ['.stm-api-v5-filters select','.stm-api-v5-model-line span'],
        'regex': ['.stm-rsp-scope-badge','.stm-rsp-grp-trigger'],
        'writer': ['.stm-xz-card-title'],
        'illust': ['.stm-studio-segbar button'],
        'voice': ['.stm-studio-segbar button'],
        'notebook': ['.stm-nb-top-acts button','.stm-nb-scope-strip button'],
        'memory': ['.mem-cover h2'],
        'settings': ['.stn-field .stn-select'],
        'scripts': ['.stm-rsp-card-title strong','.stm-rsp-count-pill'],
        'cards': ['.stm-table-head-acts .stm-ghost-pill'],
    }.get(page)
    if not selectors:
        return
    tab.evaluate("lab.installThemeStudioRuntime()")
    def check_dividers():
        if page!='shelf':
            return
        assert tab.locator('.stm-home-head .stm-group-track > button + button').evaluate_all("""buttons=>
            buttons.length>0 && buttons.every(button=>{
                const left=button.previousElementSibling.getBoundingClientRect().right;
                const right=button.getBoundingClientRect().left;
                const line=getComputedStyle(button,'::before');
                const center=right+parseFloat(line.left)+parseFloat(line.borderLeftWidth)/2;
                return center>left && center<right && Math.abs(center-(left+right)/2)<1;
            })"""), '书架分类分隔线未居中或压住计数'
    check_dividers()
    samples = []
    try:
        for n in [16,24,32]:
            tab.evaluate('n=>lab.updateStudioTypo({menuFontSize:n})',n)
            tab.wait_for_timeout(190)
            check_dividers()
            sizes = tab.evaluate("""selectors=>selectors.map(s=>{
                const e=[...document.querySelectorAll(s)].find(el=>el.getClientRects().length);
                return e ? parseFloat(getComputedStyle(e).fontSize) : 0;
            })""",selectors)
            samples.append(sizes)
        for selector, values in zip(selectors,zip(*samples)):
            assert 0 < values[0] < values[1] < values[2], (page,selector,values)
        return dict(zip(selectors,zip(*samples)))
    finally:
        tab.evaluate('lab.resetStudioTypo()')
        tab.wait_for_timeout(180)


def check_workspace(tab, page, paper, transitions, photo):
    """Measure the same desktop components under host and paper styles."""
    state=tab.evaluate("""()=>{
      const q=s=>document.querySelector(s), box=s=>q(s)?.getBoundingClientRect();
      const out={illustrated:getComputedStyle(document.documentElement).getPropertyValue('--stn-desktop-turns').trim()==='on'};
      if(q('.stn-left')){
        const brand=q('.stn-left-brand .stm-brand>span'),r=new Range();
        r.selectNodeContents(brand);
        const icons=[...document.querySelectorAll('.stm-ext-mini-pill:not([data-side-id]) i')];
        out.actionsInRow=icons.filter(i=>Math.abs(i.parentElement.getBoundingClientRect().top-icons[0].parentElement.getBoundingClientRect().top)<1).length;
        out.clipped=icons.map(i=>i.nextElementSibling).filter(s=>s.scrollWidth>s.clientWidth+1).map(s=>s.textContent);
        out.left=box('.stn-left').width;
        out.brandLines=r.getClientRects().length;
        out.version=box('.stm-shell-ver')?.width||0;
        out.drawn=icons.filter(e=>e.offsetWidth && getComputedStyle(e).backgroundImage!=='none').length;
        if(document.body.classList.contains('stn-paper-desktop')){
          const strip=q('.stm-ext-pill-strip'), slip=getComputedStyle(strip,'::before');
          const top=strip.getBoundingClientRect().top+(out.illustrated?0:parseFloat(slip.top));
          const bottom=top+(out.illustrated?strip.clientHeight:parseFloat(slip.height));
          out.insets=icons.map(i=>{
            const text=i.nextElementSibling.getBoundingClientRect(), icon=i.getBoundingClientRect();
            return [Math.round(Math.min(icon.top,text.top)-top),Math.round(bottom-Math.max(icon.bottom,text.bottom))];
          });
          out.letter=out.illustrated
            ? ['', '::before'].some(p=>getComputedStyle(q('.stm-left-head'),p).backgroundImage.includes('url('))
            : slip.maskImage!=='none' && getComputedStyle(q('.stn-left-foot')).backgroundImage.includes('image/webp');
        }
      }
      if(q('.stm-home-head')){
        const gap=(a,b)=>box(a).top>box(b).bottom-2?0:box(a).left-box(b).right;
        out.actions=gap('.stn-home-actions','.stm-home-quick-tabs');
        out.tools=gap('.stn-home-tools','.stm-home-search');
        out.header=box('.stn-home-gallery').top;
        const edge=getComputedStyle(q('.stm-home-head'),'::before'),cat=getComputedStyle(q('.stm-home-title-row h1'),'::before');
        const bookmark=getComputedStyle(q('.stm-home-head'),'::after');
        out.art=edge.backgroundImage.split("image/webp").length===(q('.stm-home-head').clientWidth<1200?2:6) &&
          [cat,bookmark].every(s=>s.backgroundImage.includes('image/webp')&&s.pointerEvents==='none');
        out.rows=box('.stm-home-quick-tabs').top>=box('.stm-home-title-row h1').bottom-1 &&
          box('.stm-home-toolbar').top>=box('.stm-home-quick-tabs').bottom-1 &&
          (out.illustrated
            ? box('.stn-home-actions').top>=box('.stm-home-title-row h1').bottom-1 &&
              box('.stn-home-actions').bottom<=box('.stm-home-quick-tabs').top+1
            : box('.stn-home-actions').left>=box('.stm-home-title-row h1').right-1);
        if(out.illustrated){
          out.art=[edge,bookmark].every(s=>s.backgroundImage!=='none'&&s.pointerEvents==='none');
          out.binding=[...document.querySelectorAll('.stn-hcard')].slice(0,8)
            .filter(e=>getComputedStyle(e,'::after').backgroundImage!=='none').length;
        }else{
          out.sticker=Math.max(0,...[...document.querySelectorAll('.stn-hcard-text')].slice(0,8)
            .map(e=>parseFloat(getComputedStyle(e,'::after').width)||0));
        }
      }
      if(q('.stm-atlas-rail')){
        out.sheet=box('.stn-sheet').width;
        out.railFont=parseFloat(getComputedStyle(q('.stm-atlas-rail button')).fontSize);
        out.focus=[...document.querySelectorAll('.stn-sheet-body [data-stn-part=search]')].filter(e=>e.offsetWidth>501).map(e=>[e.className,e.offsetWidth]);
      }
      if(q('.stm-scope-tabs'))out.scope=box('.stm-scope-tabs').width;
      return out;
    }""")
    if 'left' in state:
        assert state['brandLines']==1 and state['version']>30, state
        assert state['actionsInRow']==5 and not state['clipped'], state
        if paper:
            assert state['drawn']==5 and state['letter'], state
            if state['illustrated']:
                assert all(min(a,b)>=-1 for a,b in state['insets']), state
            else:
                assert all(min(a,b)>=6 and abs(a-b)<=2 for a,b in state['insets']), state
        if tab.viewport_size['width']>=2400:
            assert state['left']>=360, state
    if page=='shelf':
        assert state['header']<1 and state['tools']<50, state
        if not paper:
            assert state['actions']<40, state
        if paper:
            assert state['rows'], state
            assert state['art'] and (state['binding']==8 if state['illustrated'] else state['sticker']>=60), state
    if 'sheet' in state and tab.viewport_size['width']>=1920:
        assert state['sheet']>1400 and state['railFont']>=14, state
    if 'scope' in state:
        assert state['scope']<620, state
    if page in ('regex-cards','regex-presets','scripts-list'):
        assert not state.get('focus'), state
    if page=='cards' and tab.locator('.stn-ct-scroll').count():
        table=tab.locator('.stn-ct-scroll').first
        state['table']=table.evaluate("""el=>{
          const cells=[...el.querySelectorAll('thead th,tbody tr:not(.current):nth-child(-n+4) td:is(:first-child,:last-child)')];
          return {pinned:cells.every(e=>lab.paperSurface(e)),count:cells.length,
            x:el.scrollWidth-el.clientWidth,y:el.scrollHeight-el.clientHeight,rank:!!el.querySelector('.stn-ct-messages')};
        }""")
        t=state['table']
        assert t['count']>8 and t['rank'] and (not paper or t['pinned']), state
        if transitions:
            table.evaluate("e=>e.scrollTo(e.scrollWidth/2,260)")
            tab.wait_for_timeout(140)
            assert table.evaluate("""e=>{
              const header=e.querySelector('thead'),rect=e.getBoundingClientRect(),last=header.querySelector('th:last-child');
              return Math.abs(header.getBoundingClientRect().top-rect.top)<2 &&
               Math.abs(header.querySelector('th').getBoundingClientRect().left-rect.left)<2 &&
               Math.abs(last.getBoundingClientRect().right-rect.left-e.clientWidth)<2;
            }"""),state
            tab.screenshot(path=photo('-scroll'))
            table.evaluate('e=>e.scrollTo(0,0)')
    return state


def check_writer(tab, photo, paper):
    """Open an offline draft. Never generate or write a card to the host."""
    root=tab.locator('.stm-xz-root')
    def snap(key):
        tab.wait_for_timeout(140)
        tab.screenshot(path=photo('-'+key))
        over=root.evaluate("""el=>[el,...el.querySelectorAll('.stm-xz-col,.stm-xz-card,.stm-xz-modal,.stm-xz-topbar,.stm-xz-entry-row')]
            .filter(n=>n.clientWidth && n.scrollWidth>n.clientWidth+3).map(n=>[n.className,n.scrollWidth-n.clientWidth])""")
        assert not over, (key,over)
    if root.locator('.stm-xz-launch').count():
        root.get_by_text('从酒馆角色库挑卡',exact=True).click()
        popup=root.locator('.stm-xz-modal')
        popup.locator('input').fill('林')
        if paper:
            assert popup.evaluate("e=>lab.paperSurface(e)")
        snap('picker')
        tab.keyboard.press('Escape')
        popup.wait_for(state='hidden')
        root.get_by_text('新手带飞 · 四步聊出新卡',exact=True).click()
    stage=root.locator('.stm-xz-stage-head')
    if root.locator('[aria-label=星撰工作区视图]').count():
        root.locator('[aria-label=星撰工作区视图] [role=tab]').first.click()
    stage.wait_for()
    narrow=root.evaluate("e=>e.classList.contains('is-narrow')")
    snap('chat')
    if narrow:
        stage.locator('.stm-xz-setup-row').first.click()
    modes=stage.locator('[aria-label=星仔引导模式] button')
    for i in [1,0]:
        modes.nth(i).click()
        if paper:
            assert modes.nth(i).evaluate("e=>e.ariaPressed==='true' && getComputedStyle(e).backgroundImage!=='none'")
    stage.get_by_text('写作条目',exact=False).first.click()
    entries=root.locator('.stm-xz-entries-drawer')
    entries.locator('[role=tab]').nth(1).click()
    entries.locator('[role=tab]').first.click()
    switch=entries.locator('[role=switch]').first
    before=switch.get_attribute('aria-checked')
    switch.click()
    assert before!=switch.get_attribute('aria-checked')
    switch.click()
    snap('entries')
    entries.locator('[role=tab]').last.click()
    entries.get_by_text('新建自定义条目',exact=False).first.click()
    field=entries.locator('select[aria-label=生效机制]')
    field.scroll_into_view_if_needed()
    snap('custom')
    field.click()
    menu=tab.locator('dialog.stn-choice-dialog[open]')
    menu.get_by_role('option').last.click()
    assert field.input_value()=='guardrail' and not menu.count()
    if paper:
        tab.evaluate('lab.updateStudioTypo({menuFontSize:24})')
        snap('large')
        tab.evaluate('lab.resetStudioTypo()')

    entries.get_by_text('收起',exact=True).first.click()
    tabs=tab.locator('[aria-label=星撰模块切换]' if narrow else '[aria-label=星撰工作区视图]')
    if narrow:
        tabs.get_by_text('目录',exact=True).click()
        snap('directory')
    else:
        tabs.get_by_text('表单精修',exact=True).click()
    root.get_by_text('人物设定',exact=True).first.click()
    snap('editor')
    tabs.get_by_text('体检',exact=False).first.click()
    snap('inspect')


def check_portraits(tab,photo):
    tab.evaluate('lab.installThemeStudioRuntime()')
    def dimensions(patch):
        tab.evaluate('p=>lab.updateStudioBigAvatar(p)',patch)
        tab.wait_for_function('''()=>[...document.querySelectorAll('#chat .mesAvatarWrapper .avatar')].every(e=>
          e.getAnimations().every(a=>!(a instanceof CSSTransition) || a.playState==='finished'))''')
        return tab.locator('#chat>.mes .mesAvatarWrapper .avatar').evaluate_all(
            'es=>es.map(n=>[n.offsetWidth,n.offsetHeight])')
    def snap(key):
        tab.locator('#chat>.mes').last.evaluate("e=>e.scrollIntoView({block:'center'})")
        tab.wait_for_timeout(120)
        tab.screenshot(path=photo('-'+key))
    orig=dimensions({'mode':'off','alwaysSmall':False})
    assert orig and all(w>=110 for w,h in orig[-2:]) and all(w<100 for w,h in orig[:-2]), orig
    selected=dimensions({'mode':'top-left','size':100})
    snap('custom')
    small=dimensions({'alwaysSmall':True,'smallMode':'off'})
    snap('small')
    for mode in ['top-left','top-center','polaroid','side-portrait','poster','banner']:
        dims=dimensions({'smallMode':mode})
        assert len(dims)==len(orig) and all(0<w and 0<h<=110 for w,h in dims), (mode,dims)
        assert tab.locator('#chat>.mes[data-stm-small-avatar] .ch_name>.mesAvatarWrapper').count()==len(orig)
        snap(mode)
    for mode in ['celestial','letter','issue','premiere','vinyl']:
        dimensions({'smallMode':mode})
        tab.wait_for_function('''()=> {
          const floors=[...document.querySelectorAll('#chat>.mes')].slice(-2);
          return floors.every(m=>m.querySelector(':scope > .stm-portrait[data-size=small]')?.shadowRoot?.querySelector('main.short'));
        }''',timeout=4000)
        assert not tab.locator('#chat>.mes>.stm-portrait[data-size=large],#chat>.mes .mesAvatarWrapper:visible').count(),mode
        snap(mode)
    restored=dimensions({'alwaysSmall':False})
    if tab.evaluate('lab.ready()'):
        dims=dimensions({'fufuPortrait':'photo'})
        assert dims==[[54,54]]*len(orig),dims
        assert tab.locator('#chat>.mes .ch_name>.mesAvatarWrapper').evaluate_all('''els=>els.every(e=>
          getComputedStyle(e,'::before').backgroundImage!=='none' && getComputedStyle(e,'::after').backgroundImage!=='none')''')
        snap('fufu-photo')
        tab.evaluate('lab.togglePaper(false)')
        native=dimensions({})
        assert native==selected, (native,selected,tab.evaluate('lab.pauseAvatars.value'))
        assert not tab.locator('html[data-stn-theme-portrait],#stn-paper-images,.stn-companion-trigger').count()
        tab.evaluate('lab.togglePaper(true)')
        tab.wait_for_function('lab.ready()')
        assert dimensions({})==dims
    default=dimensions({'mode':'off','paperPortrait':None})
    tab.evaluate('lab.refresh()')
    assert all(w<=48 and h<=48 for w,h in small),small
    assert selected==restored and selected[-1]==[100,100], (selected,restored)
    assert default==orig, (default,orig)
    tab.evaluate("""()=>{
        const pet=lab.pet(),round={};
        document.querySelector('#send_textarea').value='';
        pet.enterChat();pet.start(round);pet.end(round,false);pet.received(round);
    }""")
    tab.wait_for_timeout(1750)
    assert tab.locator('#send_form').get_attribute('data-pose')=='happy'
    snap('happy')
    tab.evaluate("lab.pet().enterChat()")
    assert tab.locator('#send_form').get_attribute('data-pose') is None
