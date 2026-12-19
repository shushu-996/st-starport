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
