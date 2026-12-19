"""Offline shop exercise. Both the public package and the user's account are synthetic."""
import gzip, hashlib, json


def install_store(tab, host='luker'):
    tab.evaluate('''()=>{
      const open=indexedDB.open.bind(indexedDB);
      window.rollbackReads=0;
      indexedDB.open=(name,...args)=>{
        if(name==='StarportThemeRollback')window.rollbackReads++;
        return open(name,...args);
      };
    }''')
    name = '纸上旅行 · 轻量版'
    old, new = 'body{--lab:old}', 'body{--lab:new}'
    blob = gzip.compress(json.dumps(dict(format='starport-css-1', template=new, assets={})).encode())
    sha = lambda b: hashlib.sha256(b).hexdigest()
    row = dict(variant='轻量版', file='demo/mini.stheme', bytes=len(blob), installed=100,
               sha256=sha(blob), cssSha256=sha(new.encode()), previous=[sha(old.encode())],
               version='1.1', changelog='更新插画和纸纹')
    catalogue = [dict(id='demo', name='纸上旅行', requiresThreeColumns=False, previews=[], variants=[row])]
    if host=='buttons':
        catalogue[0].update(name='芙芙的手账',requiresThreeColumns=True,
            variants=[row,dict(row,variant='清晰版',file='demo/full.stheme')])
        name='芙芙的手账 · 清晰版'
        old=new
        tab.evaluate('name=>SillyTavern.getContext().powerUserSettings.theme=name',name)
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
    if host == 'luker' and not tab.locator('#custom-style').text_content():
        # The host keeps its own old document even after a verified server save.
        # Exercising its setter would create a multi-MB, unsaved account draft.
        tab.evaluate("""([name,old])=>{
          const c=SillyTavern.getContext(),power=c.powerUserSettings;
          power.theme=name;
          power.theme_source='user';
          c.themes.getActive=()=>({name:power.theme,source:power.theme_source});
          window.shopCache={old,writes:0};
          Object.defineProperty(power,'custom_css',{configurable:true,get:()=>old,set:()=>{
            window.shopCache.writes++;throw new DOMException('quota','QuotaExceededError');
          }});
          document.querySelector('#custom-style').textContent=old;
        }""",[name,old])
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
    assert tab.evaluate('window.rollbackReads===0'), '商店打开时不应读取回退库'
    opt=tab.locator('.stm-shop-backup input')
    assert not opt.is_visible() and '备份' not in tab.locator('.stm-shop').inner_text()
    tab.locator('.stm-shop-options summary').click()
    assert not opt.is_checked()
    opt.check()
    button('↑ 更新').click()
    button('回退到').wait_for()
    cached=tab.evaluate('!!window.shopCache')
    if cached:
        tab.wait_for_function("getComputedStyle(document.body).getPropertyValue('--lab')==='new'")
        tab.evaluate("document.querySelector('#custom-style').textContent=shopCache.old")
        tab.wait_for_function("getComputedStyle(document.body).getPropertyValue('--lab')==='new'")
    button('回退到').click()
    button('↑ 更新').wait_for()
    if cached:
        assert tab.evaluate("getComputedStyle(document.body).getPropertyValue('--lab')==='old'")
    opt.uncheck()
    button('↑ 更新').click()
    tab.locator('.stm-shop [role=status]').filter(has_text='已更新「').wait_for()
    assert not button('↑ 更新').count() and not tab.locator('.stm-shop-dot').count()
    if cached:
        assert tab.evaluate("shopCache.writes===0 && getComputedStyle(document.body).getPropertyValue('--lab')==='new'")
        button('使用中').wait_for()


def exercise_native_store(tab):
    """Plain ST picker, private theme list and upload endpoint. No live accounts."""
    name='海岛日记 · 轻量版'
    css='body{--lab:classic}'
    blob=gzip.compress(json.dumps(dict(format='starport-css-1',template=css,assets={})).encode())
    sha=lambda b: hashlib.sha256(b).hexdigest()
    pack=dict(variant='轻量版',file='demo/mini.stheme',bytes=len(blob),installed=100,
              sha256=sha(blob),cssSha256=sha(css.encode()),version='1')
    tab.route('**/catalog.json?*',lambda r:r.fulfill(json=[dict(id='demo',name='海岛日记',requiresThreeColumns=True,previews=[],variants=[pack])]))
    tab.route('**/mini.stheme?*',lambda r:r.fulfill(body=blob))
    tab.evaluate("""async()=>{
      const c=SillyTavern.getContext(),power=c.powerUserSettings,files={},state={};
      delete c.themes;
      delete c.POPUP_TYPE;
      c.Popup={util:{popups:[]},show:{confirm:async()=>true}};
      c.accountStorage={getItem:k=>state[k],setItem:(k,v)=>state[k]=v};
      const data=window.classic={docs:[{name:'默认',custom_css:''},{name:'春',custom_css:'p{}'},{name:'夏',custom_css:'b{}'}],unexpected:[]};
      const base=window.fetch;
      window.fetch=async(url,init)=>{
        if(typeof url!=='string'||!url.startsWith('/'))return base(url,init);
        if(url==='/api/settings/get')return Response.json({themes:data.docs,settings:JSON.stringify({accountStorage:state})});
        if(url==='/api/files/upload'){
          const {name,data:raw}=JSON.parse(init.body);
          files[name]=new TextDecoder().decode(Uint8Array.from(atob(raw),ch=>ch.charCodeAt(0)));
          return Response.json({path:'/user/files/'+name});
        }
        if(url.startsWith('/user/files/'))return new Response(files[url.split('/').pop()]);
        if(url==='/api/themes/save'){data.docs.push(JSON.parse(init.body));return new Response('OK')}
        data.unexpected.push(url);return new Response('',{status:404});
      };
      const node=(tag,id)=>{const n=document.createElement(tag);n.id=id;n.hidden=true;document.body.append(n);return n};
      const sel=node('select','themes'),file=node('input','ui_preset_import_file'),del=node('button','ui-preset-delete-button');
      for(const t of data.docs)sel.add(new Option(t.name,t.name));
      sel.onchange=()=>{power.theme=sel.value;power.custom_css=data.docs.find(t=>t.name===sel.value).custom_css};
      sel.onchange();
      file.type='file';
      file.onchange=async()=>{
        const theme=JSON.parse(await file.files[0].text());
        data.docs.push(theme);power.theme=theme.name;
        sel.add(new Option(theme.name,theme.name));file.value='';
      };
      window.jQuery=el=>({triggerHandler:()=>el.onchange()});
      del.onclick=()=>{
        const dlg=document.createElement('dialog'),p={dlg};
        dlg.innerHTML='<span data-i18n="Are you sure you want to delete the theme?"></span>';
        c.Popup.util.popups.push(p);document.body.append(dlg);
        setTimeout(()=>{
          p.result=data.cancel?0:1;
          if(p.result){data.docs=data.docs.filter(t=>t.name!==sel.value);sel.remove(sel.selectedIndex);sel.onchange()}
          dlg.remove();
        },100);
      };
      await lab.classicShop();
    }""")
    tab.locator('.stm-shop-title').click()
    shop=tab.locator('.stm-shop')
    assert '使用前请先开启星港三栏界面' in shop.inner_text()
    shop.get_by_role('button',name='下载',exact=True).click()
    shop.get_by_role('button',name='启用',exact=True).wait_for()
    assert tab.evaluate('SillyTavern.getContext().powerUserSettings.theme')=='默认'
    shop.get_by_role('button',name='启用',exact=True).click()
    shop.locator('[role=status]').filter(has_text='已选中').wait_for()
    assert tab.evaluate('SillyTavern.getContext().powerUserSettings.custom_css')==css
    assert not tab.locator('body.stn-shell').count()
    assert tab.evaluate("async()=>{classic.cancel=true;return lab.trash('theme',['春'])}")==0
    assert tab.evaluate("async()=>{classic.cancel=false;return lab.trash('theme',['春'])}")==1
    tab.locator('.stn-theme-undo-action').evaluate('el=>el.click()')
    tab.wait_for_function("classic.docs.some(t=>t.name==='春')")
    tab.wait_for_timeout(140)
    assert tab.evaluate("lab.trashOrganizedThemes(['春','夏'],()=>{})")==2
    tab.wait_for_function("async()=>(await lab.listThemeBackups()).length===2")
    restored=tab.evaluate("""async()=>{
      const record=(await lab.listThemeBackups())[0];
      return (await lab.restoreThemeBackup(await lab.readThemeBackup(record.file))).restored;
    }""")
    assert restored==['春','夏']
    assert tab.evaluate('SillyTavern.getContext().powerUserSettings.theme')==name
    assert tab.evaluate('classic.unexpected')==[]
