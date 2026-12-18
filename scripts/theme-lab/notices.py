"""Exercise the second notification DOM without requiring a running tavern."""
from pathlib import Path

ROOT='https://preview.invalid/'
CSS='css/luker-toast.css'
SCRIPTS=('scripts/luker-toast.js','scripts/luker-toast-layout.js')
MESSAGES=[
    ['info','预设与世界书缝合管理','已整组停用该分组'],
    ['warning','请检查设置','请先选择一个模型。'],
    ['success','已保存','自定义样式已更新'],
    ['error','连接失败','请稍后重试。网络恢复后，可以重新发起连接。'],
]


def luker_files(public):
    # Only the explicitly selected, local host files are served. Their
    # implementation is not copied into the plugin or the preview gallery.
    if not public:
        return {}
    return {ROOT+name:(public/name).read_text('utf8') for name in (CSS,*SCRIPTS)}


def show_deck(tab,files,preview):
    if not files:
        tab.evaluate(Path(__file__).with_name('toast-deck.js').read_text('utf8').replace('export default ', '', 1),MESSAGES)
        tab.wait_for_function('document.querySelectorAll(".luker-toast-surface").length===4')
        return 'fixture'
    # A pointer left over a previous dialog across navigation can expand
    # the new deck on mouseenter before the collapsed state is measured.
    tab.mouse.move(0,0)
    tab.evaluate("""async ([css,messages])=>{
      const style=document.createElement('style');
      style.textContent=css;
      document.querySelector('link[href="/dist/style.css"]').before(style);
      window.labNotices=await import('/scripts/luker-toast.js');
      toastr.options={closeButton:true,showDuration:0,hideDuration:0,timeOut:60000,positionClass:'toast-top-center'};
      for(const [type,title,message] of messages)
        toastr[type](message,title,type==='error'?{timeOut:0}:{});
    }""",[files[ROOT+CSS],MESSAGES])
    badge=tab.locator('.luker-toast-stack-badge')
    badge.wait_for()
    tab.locator('.luker-toast-stack-badge[aria-expanded=false]').wait_for()
    tab.wait_for_timeout(300)
    behind=tab.locator('#toast-container>.toast[data-toast-behind=true]')
    assert behind.count()==3,'Luker 通知未进入四张折叠状态'
    assert behind.evaluate_all("""rows=>rows.every(e=>
      ['none','normal'].includes(getComputedStyle(e,'::after').content))"""),'堆叠后的通知仍显示多份装饰'
    tab.screenshot(path=preview)
    badge.evaluate('e=>e.click()')
    tab.wait_for_function('!document.querySelector("#toast-container>[data-toast-behind=true]")')
    tab.wait_for_timeout(320)
    return 'luker-local'


def check_deck(tab,mini,modal):
    tab.locator('.luker-toast-minimize-button').first.click()
    capsule=tab.locator('.luker-toast-minimized')
    capsule.wait_for()
    assert capsule.evaluate("e=>['none','normal'].includes(getComputedStyle(e,'::after').content)")
    tab.wait_for_timeout(300)
    tab.screenshot(path=mini)
    tab.evaluate("""()=>{
      toastr.remove();
      const dialog=document.createElement('dialog');
      dialog.id='lab-native-dialog';
      dialog.textContent='通知测试';
      document.body.append(dialog);dialog.showModal();
    }""")
    tab.wait_for_timeout(120)
    tab.evaluate("""()=>{toastr.info('这条通知没有标题，测试多行长消息。abc1234567890ABCDEFGHIJKLMNOPQRST。',null,{timeOut:0})}""")
    note=tab.locator('#lab-native-dialog #toast-container>.toast')
    note.wait_for()
    tab.wait_for_timeout(300)
    assert not tab.locator('dialog[data-stn-notice-art]').count()
    assert note.locator('.toast-message').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    if tab.evaluate('lab.ready()'):
        assert note.evaluate("""e=>{
          const art=getComputedStyle(e,'::after');
          const y=e.getBoundingClientRect().top+parseFloat(art.top)+parseFloat(art.height);
          return art.backgroundImage!=='none' && e.querySelector('.toast-message').getBoundingClientRect().top>=y+3.9;
        }"""),'无标题通知遮住正文'
    tab.screenshot(path=modal)
    tab.evaluate("""()=>{
      document.querySelector('#lab-native-dialog').close();
      labNotices.syncToastContainerForDialogs();
    }""")
    note=tab.locator('body>#toast-container>.toast')
    note.wait_for()
    tab.wait_for_timeout(260)
    pin=note.locator('.luker-toast-surface').bounding_box()
    tab.mouse.move(pin['x']+15,pin['y']+25)
    tab.mouse.down()
    tab.mouse.move(pin['x']+42,pin['y']+100,steps=6)
    tab.mouse.up()
    assert note.get_attribute('data-toast-state')=='detached','通知没有拖出'
    note.locator('.toast-close-button').click()
    note.wait_for(state='detached')
