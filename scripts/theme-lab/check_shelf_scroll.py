"""Exercise the public shelf on a simulated phone without using a live account."""
from playwright.sync_api import sync_playwright

from check_native_shell import setup_page, start
from check_shelf_open import SETUP

PREPARE = """view => {
  const c = window.hostContext, thumb = c.getThumbnailUrl;
  c.getThumbnailUrl = (kind, name) => kind === 'avatar'
    ? '/thumbnail?type=avatar&file=' + encodeURIComponent(name) : thumb(kind, name);
  localStorage.setItem('stn-shell-char-view', view);
  const initial = new MutationObserver(() => {
    const cards = document.querySelectorAll('.stn-hcard');
    if (!cards.length) return;
    window.firstCount = cards.length;
    window.firstCard = cards[0];
    initial.disconnect();
  });
  initial.observe(document.body, { childList:true, subtree:true });
  window.manifestReads = 0;
  const originalFetch = window.fetch;
  window.fetch = (...args) => {
    if (String(args[0]).endsWith('/manifest.json')) manifestReads++;
    return originalFetch(...args);
  };
  window.sharpInView = () => Array.from(document.querySelectorAll('.stn-hcard-img')).some(img => {
    const rect = img.getBoundingClientRect();
    return rect.top > 0 && rect.bottom < innerHeight && img.naturalWidth && img.currentSrc.startsWith('blob:');
  });
}"""

SCROLL = """async () => {
  const shelf = document.querySelector('.stn-home-gallery');
  const first = shelf.querySelector('.stn-hcard');
  const height = shelf.scrollHeight;
  const changes = [];
  const observer = new MutationObserver(records => {
    for (const record of records) if (record.target.matches('.stn-hcard-img')) changes.push(record.target.src);
  });
  observer.observe(shelf, {subtree:true,attributes:true,attributeFilter:['srcset']});
  for (let step = 1; step <= 80; step++) {
    shelf.scrollTop = step * 40;
    await new Promise(requestAnimationFrame);
    if (height !== shelf.scrollHeight) throw Error('unstable shelf height');
  }
  observer.disconnect();
  if (!first.isConnected || shelf.scrollTop < 3150) throw Error('shelf unexpectedly reset');
  return changes;
}"""


def check(browser, host, view, width=390):
    page, errors = setup_page(browser, host, width)
    page.evaluate(SETUP)
    page.evaluate(PREPARE, view)
    start(page)
    page.wait_for_function('sharpInView()')
    assert page.evaluate('manifestReads') == 0
    assert page.evaluate('firstCount') == (12 if width == 390 and view == 'grid' else 60)
    assert page.locator('.stn-hcard').count() == 60
    assert page.evaluate("firstCard === document.querySelector('.stn-hcard')")
    changes = page.evaluate(SCROLL)
    assert not changes, changes
    page.wait_for_function('sharpInView()')
    page.evaluate("""() => {
      const shelf = document.querySelector('.stn-home-gallery');
      shelf.scrollTop = shelf.scrollHeight;
    }""")
    page.wait_for_function("document.querySelectorAll('.stn-hcard').length >= 120")
    assert page.evaluate("firstCard === document.querySelector('.stn-hcard')")
    if view == 'grid' and width == 390:
        page.evaluate("document.querySelector('.stn-home-gallery').scrollTop = 3700")
        page.wait_for_function('sharpInView()')
        page.evaluate("StarNavTools.setShellEnabled(false)")
        page.wait_for_selector('.stn-home-gallery', state='detached')
        page.evaluate("StarNavTools.setShellEnabled(true)")
        page.wait_for_function("document.querySelector('.stn-home-gallery')?.scrollTop === 3700")
    assert not errors, errors
    print(host, view, width, 'stable rows, idle upgrade, paging OK')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for host in ('luker', 'trt'):
            for view in ('grid', 'list'):
                check(browser, host, view)
        check(browser, 'luker', 'grid', 1280)
        browser.close()
