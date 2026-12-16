"""Offline shop exercise. Both the public package and the user's account are synthetic."""
import gzip, hashlib, json


def install_store(tab, host='luker'):
    name = '纸上旅行 · 轻量版'
    old, new = 'body{--lab:old}', 'body{--lab:new}'
    blob = gzip.compress(json.dumps(dict(format='starport-css-1', template=new, assets={})).encode())
    sha = lambda b: hashlib.sha256(b).hexdigest()
    row = dict(variant='轻量版', file='demo/mini.stheme', bytes=len(blob), installed=100,
               sha256=sha(blob), cssSha256=sha(new.encode()), previous=[sha(old.encode())],
               version='1.1', changelog='更新插画和纸纹')
    catalogue = [dict(id='demo', name='纸上旅行', requiresThreeColumns=False, previews=[], variants=[row])]
    data = dict(name=name, custom_css=old, font_scale=1.25)
    tab.route('**/catalog.json?*', lambda r: r.fulfill(json=catalogue))
    tab.route('**/mini.stheme?*', lambda r: r.fulfill(body=blob))
    tab.route('**/api/bootstrap/metadata', lambda r: r.fulfill(json=dict(account='lab')))
    tab.route('**/api/themes/list?*', lambda r: r.fulfill(json=dict(user=[name], builtin=[])))
    tab.route('**/api/themes/get?*', lambda r: r.fulfill(json=data))
    def save(r):
        payload = r.request.post_data_json
        assert payload['font_scale']==1.25 and payload['name']==name
        data.update(payload)
        r.fulfill(json={'ok':True})
    tab.route('**/api/themes/save',save)
    tab.evaluate("""name=>{
      const c=SillyTavern.getContext();
      c.accountStorage={};
      c.themes={list:()=>[{name,source:'user'}],getActive:()=>null,delete:()=>{throw Error('unexpected delete')}};
      c.Popup={show:{confirm:async()=>true}};
    }""",name)
    if host == 'trt':
        active = tab.evaluate("""name=>{
          window.__TAURITAVERN__={abiVersion:2};
          const c=SillyTavern.getContext();
          delete c.themes;
          const active=c.powerUserSettings.theme;
          const select=document.createElement('select');
          select.id='themes';
          select.hidden=true;
          select.add(new Option(active,active));
          select.add(new Option(name,name));
          document.body.append(select);
          return active;
        }""", name)
        settings = json.dumps(dict(extension_settings={}, power_user=dict(theme=active)))
        tab.route('**/api/settings/get', lambda r: r.fulfill(json=dict(
            enable_accounts=False, settings=settings, themes=[dict(name=active), data],
            tauritavern_settings_revision=dict(hash_algorithm='lab', settings_hash='same'))))


def show_store(tab):
    tab.locator('.stm-shop-dot').wait_for()
    tab.locator('.stm-shop-dot').click()
    tab.locator('.stm-shop-title').click()
    tab.locator('.stm-shop-version summary').click()


def exercise_store(tab):
    def button(name):
        return tab.locator('.stm-shop').get_by_role('button',name=name)
    opt=tab.locator('.stm-shop-backup input')
    assert not opt.is_visible() and '备份' not in tab.locator('.stm-shop').inner_text()
    tab.locator('.stm-shop-options summary').click()
    assert not opt.is_checked()
    opt.check()
    button('↑ 更新').click()
    button('回退到').click()
    button('↑ 更新').wait_for()
    opt.uncheck()
    button('↑ 更新').click()
    tab.locator('.stm-shop [role=status]').filter(has_text='已更新「').wait_for()
    assert not button('↑ 更新').count() and not tab.locator('.stm-shop-dot').count()
