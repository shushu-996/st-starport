"""Exercise the public bundle against a one-message chat and a large mobile shelf."""
from playwright.sync_api import sync_playwright
from check_native_shell import setup_page, start

SETUP = """() => {
  const c = window.hostContext = SillyTavern.getContext();
  const first = c.characters[0];
  delete first.data.character_book;
  delete first.data.extensions.world;
  c.characterId = undefined;
  c.extensionSettings.starmap_tools.shellEnabled = true;
  window.cardReads = window.cardWrites = 0;
  const data = first.data;
  c.characters = Array.from({length:600}, (_,i) => ({
    ...first, name:'角色'+i, avatar:i+'.png', date_last_chat: Date.now()-1000*i,
    get data() { cardReads++; return data; },
    json_data:JSON.stringify({data:{description:'测试'.repeat(200),extensions:{}}}),
  }));
  c.chat = c.chat.slice(0,1);
  const handlers = window.handlers = {};
  window.emitHost = async (ev,...args) => {
    for (const fn of handlers[ev] ?? []) await fn(...args);
  };
  c.eventSource.on = (ev, fn) => (handlers[ev] ??= []).push(fn);
  c.eventSource.makeFirst = (ev, fn) => (handlers[ev] ??= []).unshift(fn);
  c.setExtensionPrompt = () => {};
  c.saveChat = async () => {};
  window.reads = 0;
  SillyTavern.getContext = () => { reads++; return c; };
  window.opened = [];
  c.selectCharacterById = async id => {
    opened.push(c.characters[id].name);
    const proceed = await new Promise(resolve => { window.releaseSelection = resolve; });
    if (!proceed) return;
    c.characterId = id;
    await emitHost('CHAT_CHANGED', c.chatId);
    await new Promise(resolve => setTimeout(resolve, 20));
    await emitHost('MESSAGE_RECEIVED', 0, 'first_message');
    await emitHost('CHARACTER_MESSAGE_RENDERED', 0, 'first_message');
    await new Promise(resolve => setTimeout(resolve, 20));
    await emitHost('CHAT_LOADED', {detail:{id,character:c.characters[id]}});
    window.openReads = cardReads;
    window.finished = true;
  };
}"""


def check(browser, host):
    page, errors = setup_page(browser, host, 390)
    page.evaluate(SETUP)
    start(page)
    page.wait_for_selector('.stn-hcard-hit')
    # Wait for the lazy wardrobe event subscriptions before opening a chat.
    page.wait_for_function("handlers.CHAT_LOADED?.length && hostContext.extensionSettings['st-persona-wardrobe']")
    page.evaluate("document.querySelector('.stn-hcard-hit').click()")
    page.wait_for_function("opened.length === 1")
    page.evaluate("releaseSelection(false)")
    page.wait_for_function("!document.querySelector('main[aria-busy]')")
    result = page.evaluate("""() => {
      const [a,b] = document.querySelectorAll('.stn-hcard-hit');
      const expected = a.title;
      hostContext.characters.reverse();
      opened.length = 0;
      reads = cardReads = 0;
      a.click();
      b.click();
      return [expected, a.getAttribute('aria-busy')];
    }""")
    page.wait_for_function("opened.length > 0")
    assert result == ['和「' + page.evaluate('opened[0]') + '」聊天', 'true'], result
    assert page.evaluate('opened.length') == 1
    page.evaluate('releaseSelection(true)')
    page.wait_for_function('window.finished === true')
    page.wait_for_selector('.stn-home-gallery', state='detached')
    reads = page.evaluate('reads')
    assert reads < 500, f'{reads} context reads suggest another pass over all 600 characters'
    assert not page.evaluate("document.body.classList.contains('stn-home')")
    card_reads = page.evaluate('openReads')
    assert card_reads < 800, f'{card_reads} card reads during one chat load'
    if host == 'luker':
        # JSON-only dedicated bindings must survive the optimization.
        page.evaluate('''async () => {
          const c = hostContext;
          const people = [{name:'专属甲',avatar:'a.png',description:'甲'},
                          {name:'专属乙',avatar:'b.png',description:'乙'}];
          const card = c.characters[c.characterId];
          card.json_data = JSON.stringify({data:{extensions:{luker:{dedicated_personas:people}}}});
          c.chatId = '存档二';
          await emitHost('CHAT_CHANGED', c.chatId);
        }''')
        picker = page.locator('#st_pw_chat_picker_modal')
        picker.wait_for(state='visible')
        assert all(name in picker.inner_text() for name in ('专属甲', '专属乙'))
        assert page.evaluate('cardWrites') == 0
    assert not errors, errors
    print(host, 'cancel, retry, reorder, double tap, shelf cleanup OK, context reads', reads, 'card reads', card_reads)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        for host in ['trt', 'luker']:
            check(browser, host)
        browser.close()
