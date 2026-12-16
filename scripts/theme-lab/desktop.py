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
          return {overflow,left:left.width,mid:mid.width,right:right.width,
            clear:mid.left>=left.right-1 && mid.right<=right.left+1 && foot.bottom<=innerHeight+1 &&
              box('.stn-dock>.stn-body').bottom<=foot.top+1 && box('#send_form').bottom<=innerHeight+1,
            fields:rows.map(row=>row.querySelectorAll('[data-paper-field]').length),
            avatars:rows.every(row=>row.querySelector(':scope>.mesAvatarWrapper .avatar')),
            paper:['.stn-dock','.stn-nav'].every(s=>lab.paperSurface(q(s))) && (left.width?lab.paperSurface(q('.stn-left')):document.body.classList.contains('stn-shell-lcollapsed'))};
        }""")
        assert not state['overflow'] and state['clear'] and state['mid']>=235, repr(state)
        assert state['avatars'] and state['paper'] and state['fields']==[3]*5, repr(state)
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
    tab.set_viewport_size({'width':850,'height':820})
    tab.wait_for_function("document.body.matches('.stn-compact:not(.stn-paper-desktop)') && lab.ready()")
    assert tab.locator('.stn-nav-phone').count()==1
    tab.set_viewport_size(original)
    tab.wait_for_function("document.body.matches('.stn-paper-desktop:not(.stn-compact)')")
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
    assert count and grid.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    tab.get_by_role('button', name='列表视图').click()
    tab.locator('.stn-home-grid.list').first.wait_for()
    assert grid.locator('.stn-hcard').count()==count and grid.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    tab.screenshot(path=photo('-list'))
    tab.get_by_role('button', name='画廊视图').click()
    tab.locator('.stn-home-grid:not(.list)').first.wait_for()
    toggle=tab.locator('.stn-home-manage')
    toggle.click()
    grid.locator('.stn-hcard-hit').first.click()
    assert grid.locator('.stn-hcard.selected').count()==1
    assert grid.locator('.stn-hcard-check').evaluate_all("""es=>es.length>0 && es.every(e=>
        getComputedStyle(e).borderRadius!=='50%' && getComputedStyle(e.closest('.stn-hcard').querySelector('img')).filter==='none')""")
    tab.screenshot(path=photo('-multi'))
    toggle.click()
    assert not grid.locator('.stn-hcard.selected').count()
