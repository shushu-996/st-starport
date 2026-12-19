"""Offline regression for a test paper opting into illustrated desktop messages.

Run from the repository root with python -B scripts/theme-lab/check_desktop_turns.py.
"""
from pathlib import Path
from types import SimpleNamespace

from playwright.sync_api import sync_playwright

from check import offline_fixture, show_scene


def check_turns(tab):
    tab.wait_for_function("document.querySelectorAll('#chat .ch_name>.mesAvatarWrapper').length===5")
    assert tab.locator('#chat>.mes').evaluate_all("""rows=>rows.every(row=>{
        const avatar=row.querySelector('.ch_name>.mesAvatarWrapper');
        return row.querySelectorAll('.mesAvatarWrapper').length===1 &&
            getComputedStyle(avatar,'::after').content!=='none' &&
            row.offsetHeight>=row.querySelector('.mes_block').offsetHeight-1 &&
            (row.getAttribute('is_user')==='true'
              ? row.querySelector('.stn-turn-sky')
              : row.querySelector('.stn-mes-actions[data-reply-tools]>.mes_buttons .mes_edit'));
    })""")
    assert tab.evaluate("""()=>['#chat','#send_form','#nonQRFormItems','.stn-nav','.stn-dock']
        .every(s=>{const e=document.querySelector(s);return !e||e.scrollWidth<=e.clientWidth+2})""")


def check_artwork(tab):
    # The masked drawing should meet the actual scrollport, including after
    # the native empty checkbox column and either side panel have been laid out.
    tab.wait_for_function("""() => {
        const chat = document.querySelector('#chat');
        const left = chat.getBoundingClientRect().left + chat.clientLeft;
        return [...chat.querySelectorAll('.stn-turn-sky')].every(sky => {
            const r = sky.getBoundingClientRect();
            return Math.abs(r.left-left)<1 && Math.abs(r.width-chat.clientWidth)<1
                && getComputedStyle(sky).backgroundSize==='100% auto';
        });
    }""")
    sky = tab.locator('.stn-turn-sky').first
    sky.evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
    tab.wait_for_function("document.querySelector('#chat .stn-turn-sky[data-at-top]')")
    assert tab.locator('.stn-nav').first.evaluate("n=>getComputedStyle(n).backgroundImage==='none'")
    assert tab.locator('.stn-dock').first.evaluate("""n=>{
        const s=getComputedStyle(n,'::before');
        return s.backgroundPositionY==='0%' && s.backgroundSize.endsWith(' 100%') && s.top==='0px';
    }""")
    assert tab.locator('#nonQRFormItems').evaluate("""n=>{
        const [star,stroke]=getComputedStyle(n,'::after').backgroundSize.split(', ');
        const [w,h]=star.split(' ');
        return w===h && parseFloat(w)>=10 && stroke==='100% 100%';
    }""")


def check_status(tab):
    # The default fixture has the live row disabled. Exercise the real control,
    # including long cost/time reports and the no-status fallback.
    tab.evaluate('lab.setBirdOn(true)')
    row=tab.locator('#chat>.stn-gen[data-s=done]')
    row.wait_for()
    assert row.evaluate("""n=>{
        const old=n.lastElementChild.textContent;
        n.lastElementChild.textContent='写完了 · 3 分 57 秒 · 5,963 字 · 9,656 tokens';
        const text=n.lastElementChild.getBoundingClientRect();
        const box=n.getBoundingClientRect(), boat=getComputedStyle(n,'::after');
        const artLeft=box.right-parseFloat(boat.width);
        const messageEnd=getComputedStyle(n.previousElementSibling.querySelector('.mes_block'),'::after');
        const ok=boat.backgroundImage!=='none' && boat.backgroundSize==='100% auto' &&
            parseFloat(boat.height)>0 && artLeft>text.right && artLeft-text.right<=16 &&
            messageEnd.content==='none' && n.scrollWidth<=n.clientWidth+1;
        n.lastElementChild.textContent=old;
        return ok;
    }""")
    tab.evaluate('lab.setBirdOn(false)')
    assert not row.count()
    assert tab.locator('#chat>.last_mes>.mes_block').evaluate(
        "b=>getComputedStyle(b,'::after').backgroundImage!=='none'")


def main():
    args = SimpleNamespace(dist=Path('dist'), theme=Path('test-themes/starletters/mini.stheme'),
                           icons_public=None, luker_public=None, ink='warm', host='luker',
                           dpr=1, portraits=None, fufu=False)
    theme, route, mount, _ = offline_fixture(args)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        tab = browser.new_page()
        tab.route('**/*', route)
        tab.set_default_timeout(8000)
        for width in (1024, 1440, 2560):
            tab.set_viewport_size(dict(width=width, height=900))
            mount(tab, 'desktop', theme)
            show_scene(tab, 'desktop', 'luker')
            tab.evaluate("document.documentElement.style.setProperty('--sheldWidth','50vw')")
            tab.locator('.stn-dock').wait_for()
            check_turns(tab)
            check_artwork(tab)
            check_status(tab)
            field = tab.locator('#send_textarea')
            field.fill('海上的信。\n写给你。')
            assert field.evaluate("""e=>e.scrollHeight<=e.clientHeight+1&&getComputedStyle(e).outlineStyle==='none'
                &&getComputedStyle(e.parentElement,'::after').backgroundImage!=='none'""")
            tab.evaluate("lab.togglePaper(false)")
            tab.wait_for_function("document.querySelectorAll('#chat>.mes>.mesAvatarWrapper').length===5")
            assert not tab.locator('.stn-turn-sky,.stn-mes-actions').count()
            tab.evaluate("lab.togglePaper(true)")
            check_turns(tab)
            assert field.input_value() == '海上的信。\n写给你。'
            print(width, 'OK')
        browser.close()


if __name__ == '__main__':
    main()
