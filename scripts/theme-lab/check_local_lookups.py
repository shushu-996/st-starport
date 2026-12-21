"""Exercise the release bundle on two offline hosts with a 600-card library."""
from playwright.sync_api import sync_playwright
from check_native_shell import setup_page, start

WORLD_MODULE = """
export const world_names = Array.from({length:5}, (_,i) => 'Global'+i);
export const selected_world_info = [...world_names];
export const world_info = {charLore:[]};
export const loadWorldInfo = async () => ({entries:{}});
"""

SETUP = """() => {
  const c = window.c = SillyTavern.getContext();
  c.extensionSettings.starmap_tools.shellEnabled = true;
  const template = c.characters[0];
  window.handlers = {};
  window.resetReads = () => { window.reads = {body:0, name:0, avatar:0}; };
  resetReads();
  c.characters = Array.from({length:600}, (_,i) => {
    const data = {extensions:{world: i === 1 ? 'Global0' : ''}, character_version:'1'};
    return {...template,
      get name() { if (i !== c.characterId) reads.name++; return i === 3 ? 'Card2' : 'Card'+i; },
      get avatar() { if (i !== c.characterId) reads.avatar++; return i+'.png'; },
      get data() { if (i !== c.characterId) reads.body++; return data; },
    };
  });
  c.characterId = 0;
  c.eventSource.on = (ev, fn) => (handlers[ev] ??= []).push(fn);
  c.eventSource.makeFirst = (ev, fn) => (handlers[ev] ??= []).unshift(fn);
  c.saveChat = async () => {};
  c.setExtensionPrompt = () => {};
  window.emitHost = async (ev,...args) => { for (const fn of handlers[ev] || []) await fn(...args); };
}"""


def check(browser, host):
    page, errors = setup_page(browser, host, 390)
    page.route('**/scripts/world-info.js',
               lambda r: r.fulfill(content_type='text/javascript', body=WORLD_MODULE))
    page.evaluate(SETUP)
    start(page)
    page.wait_for_function('handlers.CHAT_LOADED?.length > 0')
    page.evaluate("""async () => {
      c.extensionSettings.baibai_image = {enabled:true};
      c.chatMetadata.baibai_image_char_tags = [
        {name:'Card2',tag:'1girl, brown hair'}, {name:'Card7',tag:'1girl, black hair'}
      ];
      c.characterId = 2;
      c.chatId = 'next';
      resetReads();
      await emitHost('CHAT_CHANGED', c.chatId);
      await emitHost('CHAT_LOADED',{detail:{id:2,character:c.characters[2]}});
    }""")
    page.wait_for_timeout(700)
    assert page.evaluate('Object.keys(c.extensionSettings.starmap_tools.charAppearances)') == ['2.png']
    page.evaluate("StarNavTools.openPanel('card')")
    page.wait_for_selector('.stm-current-home')
    page.locator('.stm-current-home .stm-current-line').filter(has_text='世界书').first.click()
    page.wait_for_function("document.querySelector('.stm-current-rules')?.textContent.includes('Card1')")
    page.wait_for_timeout(200)
    counts = page.evaluate('reads')
    assert counts['body'] == 0 and counts['name'] == 0 and counts['avatar'] < 10, counts
    page.evaluate("""async () => {
      const char = c.characters[1];
      char.data.extensions.world = 'Global1';
      await emitHost('CHARACTER_EDITED', {detail:{id:1,character:char}});
    }""")
    page.wait_for_function("""() => {
      const text = document.querySelector('.stm-current-rules')?.textContent || '';
      return text.indexOf('Card1') > text.indexOf('Global1') && text.includes('Global1');
    }""")
    page.evaluate('resetReads()')
    for tab, label in [('models', '模型与 API'), ('worlds', '世界书工作台')]:
        page.evaluate('tab => StarNavTools.openGlobal(tab)', tab)
        page.wait_for_selector('[role="tablist"][aria-label="'+label+'"]')
        page.wait_for_timeout(200)
        counts = page.evaluate('reads')
        assert counts['body'] == 0 and counts['avatar'] < 10, (tab, counts)
    page.evaluate("StarNavTools.openGlobal('personas')")
    page.wait_for_selector('#stm_pw_wardrobe_modal')
    page.wait_for_timeout(500)
    page.evaluate("""async () => {
      resetReads();
      c.chat.push({is_user:true, name:c.name1, mes:'消息'});
      await emitHost('MESSAGE_SENT', 1);
      await emitHost('GENERATION_ENDED');
    }""")
    page.wait_for_timeout(300)
    assert page.evaluate('reads.body') == 0
    assert not errors, errors
    print(host, 'cached owner lookup, reassignment, API, worldbook and same-name isolation OK')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for flavor in ('trt','luker'):
            check(browser, flavor)
        browser.close()
