"""Offline shell activation and update checks using simulated host saves."""
from check_native_shell import setup_page, start, MANIFEST
from playwright.sync_api import sync_playwright

def check(b,host,before,accept,fail=False):
 t,err=setup_page(b,host,390)
 t.route('**/api/extensions/version',lambda r:r.fulfill(json={'isGitRepo':True,'isUpToDate':False,'remoteCommitHash':'aaa1111'}))
 t.route('**/api/extensions/update',lambda r:r.fulfill(json={'isUpToDate':False}))
 t.evaluate("""([before,accept,fail])=>{
   const c=SillyTavern.getContext(), s=c.extensionSettings.starmap_tools;
   s.shellEnabled=before;
   sessionStorage.setItem('saved',String(before));
   sessionStorage.setItem('saves','0');
   window.snap=()=>[s.shellEnabled,document.body.classList.contains('stn-shell'),document.getElementById('stn_shell_switch').checked];
   c.saveSettingsDebounced=()=>{};
   c.saveSettings=async (_,options)=>{
     sessionStorage.saves=String(Number(sessionStorage.saves)+1);
     await new Promise(resolve=>setTimeout(resolve,75));
     if(fail)return false;
     sessionStorage.saved=String(s.shellEnabled);
     options?.onSaved?.();return {ok:true};
   };
   c.Popup={show:{confirm:async (heading,text,o)=>{
      if(o.okButton==='立即更新')return false;
      if(o.okButton==='立即刷新'){
        sessionStorage.seen=JSON.stringify(snap());
        return accept;
      }
      return false;
   }}};
   window.toastr.warning=()=>{sessionStorage.warned='yes'};
 }""",[before,accept,fail])
 start(t)
 if before:t.evaluate("document.querySelector('#stn_shell_switch').click()")
 assert t.evaluate('snap()')==[False]*3
 t.evaluate("document.querySelector('#stn_check_update').click()")
 t.wait_for_function("!document.querySelector('#stn_update_row').hidden && !document.querySelector('#stn_check_update').disabled")
 assert t.evaluate('snap()')==[False]*3
 t.evaluate("document.querySelector('#stn_update_now').click()")
 t.wait_for_function('!!sessionStorage.seen')
 t.wait_for_timeout(290)
 result=t.evaluate("()=>[sessionStorage.saved,sessionStorage.saves,sessionStorage.seen,!!window.StarNavTools,sessionStorage.warned]")
 print(MANIFEST['version'],host,'initial',before,'reload',accept,'fail',fail,result,err,flush=True)
 assert not err
 assert result[2]=='[false,false,false]'
 assert result[3]==(not accept or fail)
 if accept and not fail: assert result[0]=='false'
 if fail: assert result[4]=='yes'
 if not before: assert result[1]=='0'
 t.close()


with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 for host in ('trt','luker'):
  for enabled in (False,True,'false'):
   p,errors=setup_page(b,host,390)
   p.evaluate("""enabled=>{
     const c=SillyTavern.getContext(),s=c.extensionSettings.starmap_tools;
     s.shellEnabled=enabled;
     c.SlashCommandParser.addCommandObject=cmd=>{if(cmd.name==='stp')window.slash=cmd.callback};
     window.state=()=>[document.querySelector('#stn_shell_switch').checked,document.body.classList.contains('stn-shell'),document.querySelector('#stn_shell_activation')?.textContent||''];
   }""",enabled)
   start(p)
   def diagnosis(source):
    p.evaluate("StarNavTools.openGlobal('settings')")
    info=p.locator('.stn-shell-diagnostics')
    info.wait_for(state='visible')
    assert not info.evaluate('e=>e.open')
    info.locator('summary').click()
    assert source in info.inner_text(),info.inner_text()
    info.locator('summary').click()
   old=p.evaluate('state()')
   assert old[:2]==[enabled is True]*2
   assert p.locator('#stm_settings #stn_shell_activation').count()==0
   if enabled is True:diagnosis('启动时')
   if enabled is False:
    p.evaluate('StarNavTools.setShellEnabled(new Event("click"))')
    assert p.evaluate('state()')==[False,False,'']
    for action,source in [("document.querySelector('#stn_shell_switch').click()","扩展设置"),("document.querySelector('#stm_shell_button').click()","魔法棒菜单"),("slash({},'shell')","斜杠命令"),("StarNavTools.setShellEnabled(true)","外部接口")]:
     p.evaluate(action)
     assert p.evaluate('state()')[:2]==[True,True]
     p.evaluate('StarNavTools.setShellEnabled(false)')
     assert p.evaluate('state()')[:2]==[False,False]
     diagnosis(source)
    label=p.get_by_text('三栏界面',exact=True).locator('visible=true').first
    label.click(timeout=3800)
    diagnosis('星港常规设置')
    print(host,'5 activation paths, collapsed diagnosis OK',flush=True)
   assert not errors,errors
   p.close()
  for before, accept, fail in [(False,False,False),(False,True,False),(True,True,False),(True,True,True)]:
   check(b,host,before,accept,fail)
 b.close()
