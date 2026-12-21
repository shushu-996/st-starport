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
  window.cardReads = window.otherCardReads = window.cardWrites = 0;
  const data = first.data;
  c.characters = Array.from({length:600}, (_,i) => ({
    ...first, name:'角色'+i, avatar:i+'.png', date_last_chat: Date.now()-1000*i,
    get data() {
      cardReads++;
      const currentCard = c.characters[c.characterId];
      if (currentCard && this !== currentCard) otherCardReads++;
      return data;
    },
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
    assert card_reads < 100, f'{card_reads} card reads during one chat load'
    other_card_reads = page.evaluate('otherCardReads')
    assert other_card_reads == 0, f'{other_card_reads} reads of other cards during one chat load'
    if host == 'luker':
        # JSON-only dedicated bindings must survive the optimization.
        bindings_json = page.evaluate('''async () => {
          const c = hostContext;
          const people = [{name:'专属甲',avatar:'a.png',description:'甲'},
                          {name:'专属乙',avatar:'b.png',description:'乙'}];
          const card = c.characters[c.characterId];
          const other = c.characters[c.characterId === 0 ? 1 : 0];
          other.name = card.name;
          other.json_data = JSON.stringify({data:{extensions:{luker:{dedicated_personas:[
            {avatar:'other.png', name:'同名卡专属', description:'另一张卡'}
          ]}}}});
          c.powerUserSettings.personas['soft.png'] = '衣柜候选';
          c.powerUserSettings.personas['native.png'] = '原生绑定';
          c.powerUserSettings.persona_descriptions['native.png'] = {connections:[{type:'character',id:card.avatar}]};
          c.extensionSettings['st-persona-wardrobe'].profiles['soft.png'] = {boundCharacters:[card.name]};
          card.json_data = JSON.stringify({data:{extensions:{luker:{dedicated_personas:people}}}});
          c.chatId = '存档二';
          c.chatMetadata = {};
          await emitHost('CHAT_CHANGED', c.chatId);
          return card.json_data;
        }''')
        picker = page.locator('#st_pw_chat_picker_modal')
        picker.wait_for(state='visible')
        assert all(name in picker.inner_text() for name in ('专属甲', '专属乙', '衣柜候选', '原生绑定'))
        assert '同名卡专属' not in picker.inner_text()
        other_card_reads = page.evaluate('otherCardReads')
        assert other_card_reads == 0, f'{other_card_reads} reads of other cards while opening the Luker picker'
        picker.get_by_text('专属乙', exact=True).click()
        page.wait_for_function("hostContext.chatMetadata.persona === 'b.png'")
        assert page.evaluate('cardWrites') == 0
        assert page.evaluate('hostContext.characters[hostContext.characterId].json_data') == bindings_json
        page.evaluate('''async () => {
          const c = hostContext;
          // Use a different archive ID so prompt deduplication cannot mask a missing lock check.
          c.chatId = '已锁定存档';
          c.chatMetadata = {persona: c.chatMetadata.persona};
          await emitHost('CHAT_CHANGED', c.chatId);
          await emitHost('CHAT_LOADED', {detail:{id:c.characterId,character:c.characters[c.characterId]}});
        }''')
        page.wait_for_timeout(200)
        assert not picker.is_visible()
        assert page.evaluate("hostContext.chatMetadata.persona === 'b.png'")
        page.evaluate('''async () => {
          const c = hostContext;
          c.chat.push({is_user:true, name:'专属乙', force_avatar:'User Avatars/b.png', mes:'你好'});
          await emitHost('MESSAGE_SENT', 1);
          await emitHost('GENERATION_ENDED');
        }''')
        assert page.evaluate('''() => {
          const c = hostContext;
          const key = c.characters[c.characterId].avatar+'::'+c.chatId;
          return c.extensionSettings['st-persona-wardrobe'].profiles['b.png'].usageStats.chats[key].userMsgs === 1;
        }''')
        assert page.evaluate('otherCardReads') == 0
        page.evaluate('''async () => {
          const c = hostContext;
          c.chat.pop();
          c.chatMetadata = {};
          c.chatId = '另一档';
          await emitHost('CHAT_CHANGED', c.chatId);
        }''')
        picker.wait_for(state='visible')
        picker.locator('[data-picker-tab="all"]').click()
        assert '同名卡专属' in picker.inner_text()
        picker.locator('[data-picker-tab="char_bound"]').click()
        assert '同名卡专属' not in picker.inner_text()
        picker.get_by_text('专属甲', exact=True).click()
        page.wait_for_function("hostContext.chatMetadata.persona === 'a.png'")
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
