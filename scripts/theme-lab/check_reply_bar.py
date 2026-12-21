"""Offline regression for native and shell quick replies. Only mock buttons run."""
from playwright.sync_api import expect, sync_playwright
from check_native_shell import setup_page, start

SETUP = """configured => {
  const c = SillyTavern.getContext(), s = c.extensionSettings.starmap_tools;
  if (configured) s.composer = {
    enabled:true, mobile:true, keys:[{label:'括号',before:'(',after:')'}],
    favorites:[],hiddenGroups:[],order:[],closeAfter:true
  };
  window.qrRuns = [];
  window.quickReplyApi = {
    settings:{config:{setList:[{isVisible:true,set:{name:'日常',qrList:[{label:'对话测试'}]}}]}},
    executeQuickReply:(set,name)=>qrRuns.push([set,name])
  };
  window.TavernHelper = {getAllEnabledScriptButtons:()=>({a:[{button_id:'demo',button_name:'脚本测试'}]})};
  const oldEmit = c.eventSource.emit?.bind(c.eventSource);
  c.eventSource.emit = (name,...args) => name==='demo' ? qrRuns.push(name) : oldEmit?.(name,...args);
  window.makeReplyBars = () => {
    const form = document.querySelector('#send_form');
    form.querySelectorAll('#qr--bar').forEach(el => el.remove());
    form.insertAdjacentHTML('afterbegin',
      '<div id="qr--bar" class="flex-container"><div class="qr--buttons"><button class="qr--button">对话测试</button></div></div>'+
      '<div id="qr--bar" class="TH--qr--bar flex-container"><div class="qr--buttons"><button class="menu_button">脚本测试</button></div></div>');
  };
  makeReplyBars();
}"""


def check(browser, host, configured):
    page, errors = setup_page(browser, host, 390)
    page.evaluate(SETUP, configured)
    start(page)
    entry = page.locator('#stn-composer-entry')
    dialog = page.get_by_role('dialog', name='输入与快捷回复')
    def bars(visible):
        assert page.evaluate("""() => Array.from(document.querySelectorAll('#send_form #qr--bar'),
            el => getComputedStyle(el).display !== 'none')""") == [visible, visible]
    def click(label):
        dialog.get_by_role('button', name=label, exact=True).click()
    for shell in (False, True, False):
        page.evaluate('on => StarNavTools.setShellEnabled(on)', shell)
        expect(entry).to_have_count(int(configured or shell))
        bars(not (configured or shell))
        page.evaluate('makeReplyBars()')
        bars(not (configured or shell))
        if configured:
            expect(page.locator('#stn-composer-bar button')).to_have_text('括号')
            entry.click()
            expect(dialog.locator('.stn-composer-grid>div')).to_have_count(2)
            bars(False)
            click('关闭')
            bars(False)
    if configured:
        for label in ('对话测试', '脚本测试'):
            entry.click()
            click('全部展开')
            click(label)
            expect(dialog).to_have_count(0)
            bars(False)
        assert page.evaluate('qrRuns') == [['日常','对话测试'],'demo']
        entry.click()
        click('设置')
        for show in (True, False):
            dialog.get_by_text('在输入框上方显示快捷回复', exact=True).click()
            bars(show)
            click('关闭')
            bars(show)
            entry.click()
            click('设置')
        dialog.get_by_text('启用输入与快捷回复', exact=True).click()
        click('关闭')
        expect(entry).to_have_count(0)
        bars(True)
    assert not errors, errors
    print(host, 'configured', configured, 'reply bar OK')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for host in ('trt','luker'):
            for configured in (True, False):
                check(browser, host, configured)
        browser.close()
