"""Fixture navigation. All actions run against a local synthetic context."""
from pathlib import Path
from checks import set_size

HERE=Path(__file__).resolve().parent
MODULES = 'looks regex models cards writer illust voice notebook wishes settings backup scripts plugins memory personas presets worlds'.split()
DRAW = ['gacha','solo','pairing','rules']
SAVES = ['saves','save-menu','backups','merge']
MEMORY = ('mem-empty mem-start mem-people mem-find mem-knowing mem-tree mem-jump mem-focus mem-thread '
          'mem-manage mem-dream mem-exclude mem-config mem-model mem-advanced mem-prompts mem-filter '
          'mem-position mem-preview mem-inject mem-recall mem-guide mem-wizard mem-placement mem-dock '
          'mem-save-as mem-budget mem-clock mem-algorithm mem-repair mem-search').split()
STUDIO={'plugin-translate':'plugins','plugin-workbench':'plugins','plugin-settings':'plugins','plugin-detail':'plugins','api-remember':'models','api-same':'models','api-current':'models','api-pick':'models','api-menu':'models','api-edit':'models','api-batch':'models','api-new':'models','api-mvu':'models','thought':'looks','thought-library':'looks','thought-select':'looks',
        'voice-system':'voice','voice-model':'voice','paint-library':'illust','paint-model':'illust','voice-library':'voice','voice-options':'voice','paint-connect':'illust','paint-director':'illust',
        'font-library':'looks','typography':'looks','custom-css':'looks','theme-controls':'looks','theme-layout':'looks','scripts-list':'scripts','persona-filter':'personas','regex-filter':'regex','regex-presets':'regex','regex-cards':'regex'}
WORKBENCH = {'preset-group':'presets','world-entry':'worlds','order-menu':'worlds','world-select':'worlds'}
CHILD = ['find','dependencies','remarks','card-world','persona-menu','usage','rotation']
NATIVE_CHAT = ['history','floor-edit','delete-bar','chat-tools','commands']
CHAT = [*NATIVE_CHAT,'desktop','paragraph-editor','export-format','chat','chat-title','compass','rail','rail-edit','options','extensions','typing','waiting','reading','reasoning','thinking','host-dialog','catalog','native-preset','native-card',*SAVES]
EXTRA = ['writer-solo','shop-update','shop-buttons','shop-native','toast-stack','toast-deck','left-choices','right-choices','shelf','left','recent','right','toast','drawer',*CHAT,*DRAW,*CHILD,*WORKBENCH,*MEMORY,*STUDIO]


def memory_scene(tab,page):
    def click_text(text,root='.stm-mem-root'):
        tab.locator(root).get_by_text(text,exact=True).last.click()
    def section(i):
        tab.locator('[aria-label=星忆工作台] button').nth(i).click()
    def dimension(i):
        tab.locator('.stm-mem-seg [role=tab]').nth(i).click()
    if page=='mem-dock':
        tab.evaluate("lab.openPanel('memory')")
        tab.locator('.stm-mem-root.is-chat-dock').first.wait_for()
        return
    tab.locator('.stm-mem-root').first.wait_for()
    if page=='mem-wizard':
        tab.locator('button.mem-begin').filter(has_text='新手指南').click()
        tab.locator('.mem-wizard').first.wait_for()
        return
    if page in ('mem-start','mem-empty'):
        return
    manage={'mem-repair':'重修总结','mem-search':'搜索当前档案','mem-dream':'睡眠整理','mem-exclude':'排除记忆楼层'}
    advanced={'mem-prompts':'提示词管理','mem-filter':'正文清洗与过滤','mem-save-as':'正文清洗与过滤',
              'mem-clock':'故事时间戳','mem-budget':'省流与注入设置','mem-algorithm':'记忆召回'}
    if page=='mem-manage' or page in manage:
        section(1)
        if page in manage:
            click_text(manage[page])
    elif page in advanced or page in ('mem-config','mem-model','mem-advanced','mem-position','mem-inject','mem-placement'):
        section(2)
        if page=='mem-model':
            tab.locator('.mem-options .mem-model').first.click()
        if page=='mem-advanced' or page in advanced:
            tab.locator('.mem-adv-caption').first.click()
            if page=='mem-advanced':
                tab.locator('.mem-advanced').first.evaluate("e=>e.scrollIntoView({block:'start'})")
            else:
                click_text(advanced[page])
                if page=='mem-save-as':
                    click_text('另存为方案','dialog[open]')
        if page in ('mem-position','mem-inject','mem-placement'):
            click_text('模块发送与位置')
            if page=='mem-inject':
                click_text('本轮注入预览','dialog[open]')
            if page=='mem-placement':
                tab.locator('[aria-label=自定义各模块位置]').first.evaluate('e=>e.click()')
                tab.locator('.mem-position-btn').first.click()
                tab.locator('.mem-position-list').first.wait_for()
    elif page in ('mem-people','mem-find'):
        dimension(1)
        if page=='mem-find':
            tab.get_by_label('查找人物',exact=True).first.click()
    elif page=='mem-knowing':
        tab.get_by_label('新增知情记录',exact=True).first.click()
    elif page in ('mem-tree','mem-jump','mem-focus'):
        dimension(2)
        if page!='mem-tree':
            click_text('快速定位')
        if page=='mem-focus':
            tab.locator('.mem-jump-row.is-floor').first.click()
            tab.locator('.mem-tree-highlight').first.wait_for()
    elif page=='mem-thread':
        dimension(3)
    elif page in ('mem-preview','mem-recall'):
        tab.locator('.mem-quick button').nth(0 if page=='mem-preview' else 1).click()
    elif page=='mem-guide':
        click_text('使用指南')


def studio_scene(tab,page):
    if page=='voice-system':
        tab.locator('.stm-voice-audition button, .stm-voice-studio.is-narrow').first.wait_for()
        return
    if page in ('voice-model','paint-model'):
        if page=='paint-model':
            tab.get_by_role('tab').filter(has_text='画风').first.click()
            tab.locator('.stm-scene-settings>summary').first.click()
            tab.locator('.stm-route-row select').first.select_option('openai')
        else:
            reveal=tab.locator('.sp-v-connection button.sp-v-summary[aria-expanded=false]')
            if reveal.count():
                reveal.first.click()
            if not tab.locator('.stn-suggested-input').count():
                tab.locator('.stm-voice-studio button').filter(has_text='OpenAI 兼容接口').first.click()
        tab.locator('.stn-suggested-input').first.evaluate("e=>e.scrollIntoView({block:'center'})")
    elif page=='paint-library':
        tab.get_by_role('tab').filter(has_text='画风').first.click()
        if tab.locator('.ms-library').count():
            tab.locator('.ms-library').first.click()
            tab.get_by_role('button',name='画风库选项').click()
            tab.locator('select[aria-label=来源与标签] option[value="tag:海边"]').wait_for(state='attached')
        else:
            tab.locator('.stm-folder-chip').filter(has_text='海边').click()
        tab.locator('[aria-label=画风库显示样式]').first.wait_for()
    elif page=='font-library':
        tab.evaluate('lab.sampleFonts()')
        tab.get_by_role('tab',name='样式调整',exact=True).click()
        tab.get_by_role('tab',name='字体排版',exact=True).click()
        if not tab.locator('[data-studio-fold=fonts][open]').count():
            tab.locator('[data-studio-fold=fonts] > summary').click()
        tab.locator('.stm-font-library').evaluate("e=>e.closest('section').scrollIntoView({block:'start'})")
    elif page=='typography':
        tab.get_by_role('tab',name='样式调整',exact=True).click()
        tab.get_by_role('tab',name='字体排版',exact=True).click()
        for key in ('type','layout'):
            if not tab.locator(f'[data-studio-fold={key}][open]').count():
                tab.locator(f'[data-studio-fold={key}] > summary').click()
        tab.get_by_role('button',name='正文加粗：关').click()
        tab.get_by_role('button',name='正文加粗：开').wait_for()
        tab.locator('.stm-reading-grid').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    elif page=='custom-css':
        tab.get_by_role('tab',name='样式调整',exact=True).click()
        if not tab.locator('.stm-extra-css[open]').count():
            tab.locator('.stm-extra-css summary').click()
        tab.locator('.stm-extra-css textarea[aria-label="自定义 CSS"]').fill('#chat .mes_text p {\n  line-height: 1.8 !important;\n}')
    elif page=='api-mvu':
        tab.get_by_role('tab',name='MVU 副 API',exact=True).click()
        tab.locator('.stm-api-v5-mvu-connection').wait_for()
    elif page.startswith('thought'):
        tab.get_by_role('tab',name='布局设置',exact=True).click()
        btn=tab.locator('.stm-rsp-scope-seg button').filter(has_text='思维链').first
        btn.click()
        btn.evaluate("e=>e.scrollIntoView({block:'start'})")
        if tab.evaluate('lab.ready()'):
            assert tab.locator('.stm-ft-row select').first.input_value()==tab.evaluate('document.documentElement.dataset.stnTone')
        else:
            tab.locator('.stm-ft-row select').first.select_option('warm')
        tab.locator('select[aria-label=搭配头像]').select_option('celestial')
        if page=='thought-library':
            jump=tab.locator('.stm-ft-jump')
            if jump.is_visible():
                jump.click()
            else:
                tab.locator('.stm-ft-library').evaluate("e=>e.scrollIntoView({block:'start'})")
        if page=='thought-select':
            tab.locator('select[aria-label=搭配头像]').click()
    elif page=='plugin-translate':
        tab.get_by_text('其他设置',exact=True).first.click()
        tab.get_by_role('button',name='聊天翻译',exact=True).click()
        slot=tab.locator('.stm-plugin-slot')
        slot.locator('#translation_auto_mode').wait_for()
        assert not slot.locator('.inline-drawer-header:visible').count()
        assert slot.evaluate('''e=>{
          const mode=e.querySelector('#translation_auto_mode'), label=e.querySelector('[for=translation_provider]');
          return mode.getBoundingClientRect().bottom<=label.getBoundingClientRect().top && e.scrollWidth<=e.clientWidth+1;
        }''')
        slot.locator('#translation_provider').click()
        picker=tab.locator('dialog.stn-choice-dialog[open]')
        picker.get_by_text('DeepL',exact=True).click()
        slot.locator('#translate_key_button').wait_for()
        assert tab.evaluate('window.demoProviderChanges===1')
        assert slot.locator('#deepl_api_endpoint').is_visible()
        slot.locator('#translation_provider').click()
        picker.get_by_text('Google',exact=True).click()
        assert tab.evaluate('window.demoProviderChanges===2')
        assert not slot.locator('#translate_key_button').is_visible()
    elif page in ('plugin-settings','plugin-detail','plugin-workbench'):
        assert not tab.get_by_role('tab', name='扩展功能设置').count()
        assert not tab.locator('.stm-ext-settings-host').count()
        if page=='plugin-detail':
            tab.get_by_role('button',name='搜索已安装扩展').click()
            tab.locator('.stm-rsp-plugins-page .stm-rsp-search-box input').fill('表情')
            tab.get_by_role('button',name='角色表情',exact=True).wait_for()
            assert not tab.get_by_role('button',name='图像生成',exact=True).count()
        else:
            tab.get_by_text('其他设置',exact=True).first.click()
        heading=tab.locator('.stm-rsp-plugins-page .stm-acc-heading').first
        assert heading.evaluate("e=>getComputedStyle(e).backgroundImage==='none'"), '折叠标题不应绘制选中标记'
        if page!='plugin-detail':
            inspector=tab.get_by_role('button',name='请求查看器',exact=True)
            wb=tab.get_by_role('button',name='文本转语音',exact=False)
            if tab.evaluate('window.demoLuker'):
                assert inspector.count()==1 and wb.count()==1
                inspector.click()
                assert tab.evaluate('window.demoInspector===1')
                if page=='plugin-workbench':
                    wb.click()
                    tab.wait_for_function('window.demoWorkbench===1')
                    return
            else:
                assert inspector.count()==0 and wb.count()==0
        panel=tab.get_by_role('button',name='角色表情',exact=True)
        panel.click()
        slot=tab.locator('.stm-plugin-slot')
        slot.locator('#demo-expression').click()
        assert tab.evaluate("window.demoDelegated===1")
        assert not slot.locator('.inline-drawer-header:visible').count()
        if page=='plugin-settings':
            tab.keyboard.press('Escape')
            slot.wait_for(state='detached')
            assert tab.locator('#demo-native > #extensions_settings #demo-expression:checked').count()==1
            assert not tab.locator('.stm-rsp-plugins-page .inline-drawer').count()
            assert tab.locator('.stm-rsp-plugins-page .stn-navrow').filter(has_text='星港').count()==0
            tab.locator('.stm-rsp-plugins-page .stm-rsp-row-main').first.click()
            tab.locator('.stm-plugin-slot #demo-self').wait_for()
            tab.locator('.stm-rsp-modal .stn-dialog-bar button').first.click()
            slot.wait_for(state='detached')
            assert tab.locator('#demo-native > #extensions_settings2 #demo-self').count()==1
    elif page in ('api-current', 'api-same'):
        if page=='api-same':
            tab.evaluate("SillyTavern.getContext().chatCompletionSettings.openai_model='示例模型 1'")
            tab.get_by_role('tab',name='模型绑定',exact=True).click()
            tab.get_by_role('tab',name='API 连接',exact=True).click()
        tab.locator('.stm-api-v5-live [aria-haspopup=menu]').click()
        menu=tab.locator('[role=menu]').filter(has_text='另存副本').last
        menu.wait_for()
        assert menu.get_by_text('保存为默认模型',exact=True).count()==int(page=='api-current')
        assert menu.locator('button.primary').count()==0
    elif page=='api-remember':
        tab.evaluate("""()=>{
          const c=SillyTavern.getContext(), cm=c.extensionSettings.connectionManager;
          const select=document.createElement('select');
          select.id='model_openai_select';select.hidden=true;document.body.append(select);
          c.SlashCommandParser={commands:{profile:{callback:(_,name)=>{
            const p=cm.profiles.find(x=>x.name===name);
            cm.selectedProfile=p.id;c.chatCompletionSettings.openai_model=p.model;
            return name;
          }}}};
        }""")
        tab.locator('.stm-api-v5-model-line').first.click()
        picker=tab.locator('.stm-api-v5-dialog')
        picker.locator('input').first.fill('google/gemini-4-carbon')
        picker.get_by_text('使用模型',exact=True).click()
        picker.wait_for(state='hidden')
        rows=tab.locator('.stm-api-v5-row-button')
        rows.nth(1).click()
        tab.locator('.stm-api-v5-model-line b').get_by_text('示例模型 2',exact=True).wait_for()
        rows.first.click()
        tab.locator('.stm-api-v5-model-line b').get_by_text('google/gemini-4-carbon',exact=True).wait_for()
        assert tab.evaluate("SillyTavern.getContext().extensionSettings.connectionManager.profiles[0].model")=='示例模型 1'
        tab.locator('.stm-api-v5-live [aria-haspopup=menu]').click()
        tab.get_by_role('menuitem',name='保存为默认模型').wait_for()
    elif page=='api-pick':
        tab.locator('.stm-api-v5-model-line').first.click()
    elif page in ('api-menu','api-edit'):
        tab.locator('.stm-api-v5-row .stm-api-v5-icon-button').first.click()
        if page=='api-edit':
            tab.get_by_text('编辑 API 配置',exact=True).click()
    elif page=='api-new':
        tab.locator('.stm-api-v5-library-head .primary').click()
    elif page=='api-batch':
        tab.locator('.stm-api-v5-library-head [aria-pressed]').first.click()
        tab.locator('.stm-api-v5-row:not(.is-current) .stm-api-v5-row-button').first.click()
    elif page in ('regex-presets','regex-cards'):
        label='预设正则' if page=='regex-presets' else '角色卡正则'
        tab.get_by_role('tab',name=label).click()
        tab.locator('.stn-navrow + .stn-navrow').first.wait_for()
    elif page=='regex-filter':
        tab.locator('.stm-rsp-grp-trigger').first.click()
    elif page=='persona-filter':
        tab.locator('.st-pw-filter-trigger:visible').first.click()
        tab.locator('.st-pw-filter-menu[open] .st-pw-filter-card').first.wait_for()
    elif page in ('theme-controls','theme-layout'):
        tab.get_by_role('tab',name='布局设置' if page=='theme-layout' else '样式调整',exact=True).click()
    elif page=='scripts-list':
        tab.locator('.stm-scope-tabs button:visible').nth(1).click()
    elif page in ('paint-connect','paint-director'):
        # Desktop and mobile order the first three studio tabs differently.
        label='导演模型' if page=='paint-director' else '接口'
        tab.get_by_role('tab').filter(has_text=label).first.click()
    else:
        i={'voice-library':1,'voice-options':3}[page]
        tab.locator('.stm-sheet-dock-host button:visible, .stn-sheet-body .stm-studio-segbar button:visible').nth(i).click()


def show_scene(tab,page,host):
    scene={'writer-solo':'writer','desktop':'right','recent':'left','toast-stack':'presets','toast-deck':'presets','drawer':'regex','compass':'rail','rail-edit':'rail','rail':'rail','toast':'presets'}.get(page,'chat' if page in CHAT else page)
    if page in ('left-choices','right-choices'):
        scene=page.split('-')[0]
    if page in WORKBENCH:
        scene=WORKBENCH[page]
    if page in MEMORY:
        scene='right' if page=='mem-dock' else 'memory'
    if page in STUDIO:
        scene=STUDIO[page]
    if page in DRAW:
        scene='gacha'
    if page in CHILD:
        scene='right'
    if page in SAVES:
        tab.evaluate((HERE/'host-windows.js').read_text('utf8'),host)
        tab.evaluate('lab.showHost()')
    if page in ('native-preset','native-card'):
        tab.evaluate("""()=>{
          hostDrawers();lab.showHost();
          // Snapshot elements are inert. Only enable the single selects in
          // these two disposable drawers to test host event ownership.
          document.querySelectorAll('#top-settings-holder select:not([multiple])').forEach(e=>e.inert=false);
        }""")
    if page in ('plugin-translate','plugin-settings','plugin-detail','plugin-workbench'):
        tab.evaluate("""luker=>{
          const host=document.createElement('div'); host.id='demo-native'; host.hidden=true;
          const drawer=(name,body)=>`<div class="inline-drawer"><div class="inline-drawer-header inline-drawer-toggle"
            style="background:linear-gradient(black,white)"><b>${name}</b></div><div class="inline-drawer-content" style="display:none">${body}</div></div>`;
          host.innerHTML=`<div id="extensions_settings"><div id="expressions_container" class="extension_container">
            ${drawer('角色表情','<label><input type="checkbox" id="demo-expression">启用角色表情</label>')}</div>
            ${drawer('图像生成','选择生成方式')}</div><div id="extensions_settings2"><div id="stm_settings">
            ${drawer('星港','<label id="demo-self">星港设置</label>')}</div></div>`;
          const tr=document.createElement('div');
          tr.className='extension_container';tr.id='translation_container';
          tr.innerHTML=`<div class="translation_settings">${drawer('聊天翻译',`
            ${luker?'<div class="luker-bsum is-active" style="border:1px solid gray"><div class="luker-bsum-rows"><div class="luker-bsum-row"><span class="luker-bsum-role">自动模式</span><div class="luker-bsum-text">仅保留手动翻译按钮和 /translate。</div></div><div class="luker-bsum-row"><span class="luker-bsum-role">提供者</span><div class="luker-bsum-text">通过 <button class="luker-bsum-tok">Google</button> 进行翻译。</div></div></div></div>':''}
            <label class="checkbox_label" for="translation_auto_mode">自动模式</label>
            <select id="translation_auto_mode"><option>没有任何</option><option>翻译回复</option></select>
            <label for="translation_provider">提供者</label>
            <div class="flex-container flexnowrap gap5px">
              <select id="translation_provider" class="text_pole flex2"><option>Google</option><option>DeepL</option></select>
              <select id="deepl_api_endpoint" style="display:none"><option>Free</option></select>
              <div class="menu_button" id="translate_key_button" style="display:none">密钥</div>
            </div>
            <label for="translation_target_language">目标语言</label>
            <select id="translation_target_language"><option>Chinese (Simplified)</option><option>English</option></select>
            <div id="translation_clear" class="menu_button"><i class="fa-solid fa-trash-can"></i>清空设置</div>
          `)}</div>`;
          tr.querySelector('.inline-drawer-header').insertAdjacentHTML('beforeend','<div class="inline-drawer-icon fa-solid fa-circle-chevron-down" role="button"></div>');
          tr.querySelector('#translation_provider').onchange=e=>{
            window.demoProviderChanges=(window.demoProviderChanges||0)+1;
            for(const el of tr.querySelectorAll('#deepl_api_endpoint,#translate_key_button'))el.style.display=e.target.value==='DeepL'?'':'none';
          };
          host.querySelector('#extensions_settings2').append(tr);
          document.body.append(host);
          window.demoLuker=luker;
          window.demoInspector=window.demoWorkbench=window.demoDelegated=0;
          if(luker){
            host.insertAdjacentHTML('beforeend','<div id="account_controls"><div id="request_inspector_button">Inspector</div></div>');
            host.querySelector('#extensions_settings').insertAdjacentHTML('beforeend',
              '<div class="lns-root-entry"><div class="lns-entry"><b class="lns-title">文本转语音</b><div role="button" class="lns-open-wb">Open in Workbench</div></div></div>');
            host.querySelector('#request_inspector_button').onclick=()=>window.demoInspector++;
            host.querySelector('.lns-open-wb').onclick=()=>window.demoWorkbench++;
          }
          document.addEventListener('click',e=>{if(e.target.id==='demo-expression')window.demoDelegated++});
        }""", host=='luker')
    tab.evaluate('([m,p])=>lab.show(m,p)',[scene,page])
    tab.wait_for_timeout(400)
    if page in ('left-choices','right-choices') and tab.evaluate('lab.shortcuts()'):
        tab.locator('.ff-personalize:visible').first.click()
        tab.locator('dialog.ff-choices[open]').wait_for()
    if page=='recent':
        tab.locator('.stm-left-mode-pills [role=tab]').first.click()
        tab.locator('.stn-recent-item .stn-recent-row').first.wait_for()
    if page=='toast-stack':
        tab.evaluate('''()=>{
          hostPortal('toast');
          const container=document.getElementById('toast-container');
          for(const tone of ['success','warning','error']){
            const item=container.firstElementChild.cloneNode(true);
            item.className='toast toast-'+tone;
            item.querySelector('.toast-title').textContent={success:'已保存',warning:'请检查设置',error:'连接失败'}[tone];
            item.querySelector('.toast-message').textContent={success:'自定义样式已更新',warning:'尚未选择模型',error:'请稍后重试'}[tone];
            container.append(item);
          }
        }''')
    if page in ('options','extensions','toast'):
        tab.evaluate('m=>hostPortal(m)',page)
    if page in MEMORY:
        memory_scene(tab,page)
    if page in STUDIO:
        studio_scene(tab,page)
    if page=='export-format':
        tab.evaluate("""()=>{
          const pane=document.createElement('div');
          pane.id='export_format_popup';
          pane.className='list-group';
          pane.innerHTML='<div class="export_format list-group-item" data-format="png">PNG</div><div class="export_format list-group-item" data-format="json">JSON</div>';
          pane.style.cssText='display:block;position:fixed;inset:24% 12% auto auto;margin:0;width:148px;padding:6px;z-index:99999';
          document.body.append(pane);
        }""")
    if page=='host-dialog':
        tab.evaluate((HERE/'host-dialog.js').read_text('utf8'))
    if page in NATIVE_CHAT:
        tab.evaluate((HERE/'chat-controls.js').read_text('utf8'),page)
    if page in CHILD:
        if page=='usage':
            tab.evaluate("lab.openPanel('flow')")
        else:
            child={'dependencies':'rules','card-world':'worlds','persona-menu':'pick'}.get(page,page)
            tab.evaluate('p=>lab.openCurrent(p)',dict(id=child,field='用户人设'))
    if page in WORKBENCH:
        if page=='preset-group':
            tab.locator('.st-ps-group-head .st-ps-group-title').first.click()
            tab.locator('.st-ps-group-body .st-ps-row').first.wait_for()
        if page=='world-entry':
            tab.locator('.st-ps-row:not(.is-desktop-selected)>.st-ps-row-head .st-ps-row-title').first.click()
        if page=='order-menu':
            tab.locator('[aria-controls="st-ps-manage-popover-order"]').first.click()
            tab.locator('.st-ps-flat-popover').last.wait_for()
        if page=='world-select':
            tab.locator('[data-action="toggle-manage-organize"]').first.click()
            tab.locator('.st-ps-row .st-ps-cb').first.click()
    if page in DRAW:
        tab.get_by_role('button',name='今日选卡').first.click()
        tab.locator('.stm-fate-trio-card').first.wait_for()
        if page=='solo':
            tab.locator('.stm-mini-seg button').last.click()
        if page in ['pairing','rules']:
            tab.get_by_role('button',name='本卡配套').click()
            tab.locator('.stm-card-inspector').wait_for()
            if page=='rules':
                tab.locator('.stm-insp-rules').scroll_into_view_if_needed()
    if page in ('rail','rail-edit'):
        tab.locator('.sp-pin').click()
        if page=='rail-edit':
            tab.locator('.sp-edit').click()
        else:
            tab.locator('[data-entry=hub]').first.hover()
    if page in ('native-preset','native-card'):
        sel='#left-nav-panel' if page=='native-preset' else '#right-nav-panel'
        tab.locator(sel).evaluate("e=>{e.classList.add('openDrawer');e.style.display='block'}")
    if page in SAVES:
        tab.locator('.stm-save-pill:visible,.stn-nav-save:visible').first.click()
        tab.locator('#select_chat_popup').wait_for()
        if page=='save-menu':
            tab.locator('.stn-chat-more').first.click()
        elif page=='backups':
            tab.locator('#select_chat_popup button.menu_button').first.click()
        elif page=='merge':
            tab.locator('#merge_chats_button').click()
    if page=='catalog':
        tab.locator('.stn-nav-phone [aria-label="楼层剧情目录"]').click()
        tab.locator('.stm-catalog-sheet').wait_for()
    if page in ('reasoning','thinking'):
        tab.evaluate("""busy=>{
          const f=document.querySelector('#chat .mes_reasoning_details');
          f.closest('.mes').classList.add('reasoning');
          f.dataset.hasContent='true';f.dataset.state=busy?'thinking':'done';
          f.dataset.duration='249.9';
          f.querySelector('.mes_reasoning').innerHTML='<p>码头、灯塔，还有一封写在潮汐表背面的信。</p>';
          f.open=!busy;
          lab.installThoughtLook();
          f.scrollIntoView({block:'center'});
        }""",page=='thinking')
        tab.wait_for_timeout(250)
    if page in ('typing','waiting','reading'):
        tab.locator('#chat .mes_text').first.evaluate("e=>e.textContent=e.textContent.repeat(24)")
        if page=='typing':
            tab.locator('#send_textarea').fill('好呀，明天见！')
        if page=='waiting':
            tab.evaluate("document.querySelector('#send_form').dataset.pose='wait'")
        if page=='reading':
            tab.evaluate('lab.readingControls()')
            set_size(tab,21.5)
        tab.locator('#chat').evaluate('e=>e.scrollTop=e.scrollHeight*(e.clientHeight<470 ? 1 : .56)')
    if page=='drawer':
        tab.locator('button[aria-haspopup=dialog][aria-label*=全部模块]').first.click()
