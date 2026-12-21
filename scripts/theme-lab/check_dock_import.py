"""Offline dock regression — opening the picker must not import anything."""
from playwright.sync_api import expect, sync_playwright
from check_native_shell import setup_page, start


def check(browser, host, width):
    page, errors = setup_page(browser, host, width)
    start(page)
    page.evaluate("StarNavTools.openGlobal('worlds')")
    dock = page.locator('.stn-dock')
    header = dock.locator('.stn-dock-titlebar')
    icon = header.get_by_role('button', name='导入文件', exact=True)
    tabs = dock.locator('.stn-dock-subtabs')
    track = tabs.locator('.stm-gtabs-track')
    expect(icon).to_be_visible()
    expect(track).to_be_visible()
    assert not icon.inner_text().strip()
    assert not tabs.locator('[data-stn-intent=import]').count()
    assert header.evaluate("""h => {
      const rect = el => el.getBoundingClientRect();
      const all = [...h.querySelectorAll('button')].map(rect);
      return h.scrollWidth <= h.clientWidth+1 && all.length === 5 &&
        all[1].left-all[0].right <= 8 && all[1].width >= 28 &&
        all.every((b,i) => b.left >= rect(h).left && b.right <= rect(h).right+1 &&
          (!i || b.left >= all[i-1].right-1));
    }""")
    page.wait_for_timeout(350)
    assert track.evaluate('e=>e.scrollLeft') == 0
    if host == 'trt':
        icon.tap() if width < 600 else icon.click()
    else:
        icon.press('Enter')
    dialog = page.get_by_role('dialog',name='导入文件',exact=True)
    expect(dialog.get_by_role('button',name='选择文件',exact=True)).to_be_visible()
    if host == 'trt':
        assert page.evaluate('__TAURITAVERN_HANDLE_BACK__() && hostBack === 0')
    else:
        dialog.get_by_role('button',name='关闭',exact=True).click()
    expect(dialog).to_have_count(0)
    expect(icon).to_be_visible()
    expect(tabs.locator('.stm-gtab-item.active')).to_have_text('世界书')
    if width >= 390:
        initial = icon.bounding_box()
        track.locator('[role=tab]').nth(3).click()
        page.wait_for_timeout(400)
        assert track.evaluate('e => e.scrollLeft') == 0
        page.evaluate("StarNavTools.openGlobal('looks')")
        page.wait_for_function("""() => {
          const row = document.querySelector('.stn-dock-subtabs .stm-gtabs-track');
          return row.lastElementChild.getBoundingClientRect().right <= row.getBoundingClientRect().right + 1;
        }""")
        assert icon.bounding_box() == initial
    if width == 1280:
        page.evaluate("""() => {
          const dataTransfer = new DataTransfer();
          dataTransfer.items.add(new File(['{"entries":{}}'], 'test.json', {type:'application/json'}));
          for (const type of ['dragenter','dragover','drop']) {
            document.querySelector('.stn-dock-global').dispatchEvent(
              new DragEvent(type, {dataTransfer, bubbles:true, cancelable:true}));
          }
        }""")
        confirm = page.get_by_role('dialog',name='导入',exact=True)
        expect(confirm).to_be_visible()
        confirm.get_by_role('button',name='取消',exact=True).first.click()
        expect(confirm).to_have_count(0)
    all_tabs = tabs.locator('.stm-gtab-all-btn')
    all_tabs.click()
    expect(all_tabs).to_have_attribute('aria-expanded','true')
    assert not errors, errors
    print(host, width, 'header, import, return, active tab and all modules OK', flush=True)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for host in ('trt','luker'):
            for width in (320,390,1280):
                check(browser,host,width)
        browser.close()
