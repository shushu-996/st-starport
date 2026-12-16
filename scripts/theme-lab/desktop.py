"""Desktop-only checks on synthetic messages. No live account or generation."""
from controls import check_inks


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
          const stationery=slip.maskImage!=='none' && getComputedStyle(q('#send_form')).borderImageSource!=='none';
          return {overflow,stationery,left:left.width,mid:mid.width,right:right.width,
            clear:mid.left>=left.right-1 && mid.right<=right.left+1 && foot.bottom<=innerHeight+1 &&
              box('.stn-dock>.stn-body').bottom<=foot.top+1 && box('#send_form').bottom<=innerHeight+1,
            fields:rows.map(row=>row.querySelectorAll('[data-paper-field]').length),
            avatars:rows.every(row=>row.querySelector(':scope>.mesAvatarWrapper .avatar')),
            paper:['.stn-dock','.stn-nav'].every(s=>lab.paperSurface(q(s))) && (left.width?lab.paperSurface(q('.stn-left')):document.body.classList.contains('stn-shell-lcollapsed'))};
        }""")
        assert not state['overflow'] and state['clear'] and state['mid']>=235, repr(state)
        assert state['avatars'] and state['paper'] and state['stationery'] and state['fields']==[3]*5, repr(state)
        return state
    result=measure()
    if not transitions:
        return result
    result['inks']=check_inks(tab,'left')
    start=tab.evaluate('document.documentElement.dataset.fufuPaper')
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
          return px('#chat .mes_text')===body+'px' && px('.stm-current-label')===menu+'px';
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
    check_sizes(20,20)
    tab.wait_for_timeout(200)
    measure()
    assert field.input_value()=='明天出发'
    tab.evaluate('lab.toggleFufu(false)')
    assert not tab.locator('.stn-paper-desktop,.stm-fufu-zzz,[data-paper-field]').count()
    assert tab.locator('#chat>.mes .timestamp').count()==5
    tab.evaluate('lab.toggleFufu(true)')
    tab.wait_for_function('lab.ready()')
    tab.evaluate('lab.refresh()')
    assert field.input_value()=='明天出发' and tab.locator('.stm-fufu-zzz').count()==1
    measure()
    return result


def check_desktop_shelf(tab, photo):
    grid=tab.locator('.stn-home-grid').first
    count=grid.locator('.stn-hcard').count()
    def name_size():
        return grid.locator('.stn-hcard-name').first.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')
    assert name_size()==20
    assert count and grid.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    tab.get_by_role('button', name='列表视图').click()
    tab.locator('.stn-home-grid.list').first.wait_for()
    assert name_size()==20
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
    tab.screenshot(path=photo('-multi'))
    toggle.click()
    assert not grid.locator('.stn-hcard.selected').count()


def check_workspace(tab, page, paper, transitions, photo):
    """Measure the same desktop components under host and paper styles."""
    state=tab.evaluate("""()=>{
      const q=s=>document.querySelector(s), box=s=>q(s)?.getBoundingClientRect();
      const out={};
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
          const top=strip.getBoundingClientRect().top+parseFloat(slip.top);
          const bottom=top+parseFloat(slip.height);
          out.insets=icons.map(i=>{
            const text=i.nextElementSibling.getBoundingClientRect();
            return [Math.round(text.top-top),Math.round(bottom-text.bottom)];
          });
          out.letter=slip.maskImage!=='none' && getComputedStyle(q('.stn-left-foot')).backgroundImage.includes('image/webp');
        }
      }
      if(q('.stm-home-head')){
        const gap=(a,b)=>box(a).top>box(b).bottom-2?0:box(a).left-box(b).right;
        out.actions=gap('.stn-home-actions','.stm-home-quick-tabs');
        out.tools=gap('.stn-home-tools','.stm-home-search');
        out.header=box('.stn-home-gallery').top;
        out.art=['.stm-home-head','.stm-home-title-row h1'].some(s=>{
          const layers=getComputedStyle(q(s),'::after').backgroundImage;
          const frame=getComputedStyle(q(s)).getPropertyValue('--draw-banner').trim();
          return (layers.match(/url[(]/g)||[]).length===4 && frame.includes('base64,') &&
            atob(frame.split('base64,')[1].split(')')[0].replaceAll('"','')).includes('ff-grid');
        });
        out.sticker=Math.max(0,...[...document.querySelectorAll('.stn-hcard-text')].slice(0,8)
          .map(e=>parseFloat(getComputedStyle(e,'::after').width)||0));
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
            assert all(min(a,b)>=6 and abs(a-b)<=2 for a,b in state['insets']), state
        if tab.viewport_size['width']>=2400:
            assert state['left']>=360, state
    if page=='shelf':
        assert state['header']<1 and max(state['tools'],state['actions'])<40, state
        if paper:
            assert state['art'] and state['sticker']>=60, state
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
