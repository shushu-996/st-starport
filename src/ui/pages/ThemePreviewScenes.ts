import type {StTheme} from '../../look/look';
/**
 * Static, inert subset of Luker public/index.html and TauriTavern v2.5.1 src/index.html
 * (message_template, character_template, ai-config-button, send_form). Their shared
 * style.css geometry is reproduced only for these nodes. No host markup is copied
 * at runtime; text, portraits and values are local examples, never fetched data.
 */
const icons: Record<string,string> = {
  sliders:'M3 6h5m4 0h9M3 12h10m4 0h4M3 18h2m4 0h12M8 4v4M17 10v4M7 16v4',
  plug:'M9 2v6m6-6v6M5 8h14v3a7 7 0 0 1-14 0ZM12 18v4',
  font:'M3 21L12 3l9 18M7 14h10',book:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  image:'M3 4h18v16H3ZM3 17l6-7 4 5 3-3 5 5M16 8h1',cube:'M12 2 2 8v9l10 5 10-5V8ZM2 8l10 5 10-5M12 13v9',
  smile:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 14q4 5 8 0M9 9v1m6-1v1',
  card:'M2 4h20v16H2ZM14 9h4m-4 5h4M5 15q3-4 6 0M9 10a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
  menu:'M3 5h18M3 12h18M3 19h18',send:'M3 3l19 9-19 9 4-9-4-9M7 12h15',edit:'M15 5l4 4M4 20l5-1L21 7l-4-4L5 15Z',
  down:'M7 10l5 5 5-5',import:'M5 16v4h14v-4M12 3v12m-5-5 5 5 5-5',export:'M5 16v4h14v-4M12 15V3M7 8l5-5 5 5',
  add:'M5 12h14M12 5v14',delete:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
  save:'M3 3h14l4 4v14H3ZM8 3v6h8V3M8 21v-7h8v7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
};
const icon=(k:string,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
function avatar(id:number) {
  const c=['#7996a7','#bc9185','#839882','#bca579','#977e9d','#608796'][id%6];
  const hair=['#202d3a','#5b3a36','#493a35','#433c3c','#373047','#1d333e'][id%6];
  const silhouette=id%2?'M10 51Q8 7 29 7Q53 6 49 53L39 48L42 29Q31 20 32 15Q29 22 19 29L22 47Z':'M17 33Q4 8 27 8L24 4Q50 7 43 33L35 19L36 27L29 19Q27 25 18 29Z';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><rect width="60" height="60" fill="${c}"/><circle cx="45" cy="14" r="13" fill="#fbe7bd" opacity=".68"/><path d="M9 66Q12 43 29 43Q50 43 54 65" fill="${hair}"/><path d="M24 34v11l7 9 5-10v-9" fill="#e6b899"/><ellipse cx="30" cy="28" rx="13" ry="15.5" fill="#ffe0bf"/><path d="${silhouette}" fill="${hair}"/><path d="M23 29h3M34 29h3" stroke="#3c2724" stroke-width="1.6" stroke-linecap="round"/><path d="M28 36q2 2 5 0" stroke="#bd7d63" fill="none"/></svg>`;
  return `<div class="avatar"><img alt="" src="data:image/svg+xml,${encodeURIComponent(svg)}"></div>`;
}
const samples = [
  ['他把装着橘子汽水的纸袋搁在长椅上，抬头看了看海面。','等灯塔再亮一次，就闭上眼睛。'],
  ['','为什么呀？你不会又把冰汽水往我脸上贴吧。'],
  ['他笑了，从背后伸出手，掌心躺着一枚小小的白色贝壳。','这次不捉弄你。听听看，里面有没有潮声？'],
  ['','好像真的有。'],
  ['晚风吹过，纸袋轻轻响了一声。','那就把这片海也带回家吧。'],
  ['','好呀。那你呢？'],
  ['远处的灯塔又亮了。','我的那一枚，等你下次来的时候给我。'],
];
function chat(trt:boolean) {
  return `<div id="sheld"><div id="sheldheader" class="fa-solid fa-grip drag-grabber"></div><div id="chat">${samples.map(([a,b],i)=>{
    const user=i%2===1,name=user?'你':'江屿';
    return `<div class="mes${i===samples.length-1?' last_mes':''}" mesid="${i}" ch_name="${name}" is_user="${user}" is_system="false">
      <div class="for_checkbox" hidden></div><input class="del_checkbox" type="checkbox" hidden disabled><div class="mesAvatarWrapper">${avatar(i%2)}<div class="mesIDDisplay">#${i}</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div>
      <div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="${trt?'mes_header_info ':''}flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">${name}</span><small class="timestamp">20:${16+i}</small></div></div>
      <div class="mes_buttons"><span class="mes_button extraMesButtonsHint">···</span><span class="mes_button mes_edit">${icon('edit',15)}</span></div></div>
      <div class="mes_text">${a?'<p><em>'+a+'</em></p>':''}<p>${user?b:'<q>'+b+'</q>'}</p></div></div></div>`;
  }).join('')}</div>
  <div id="form_sheld"><div id="send_form"><div id="nonQRFormItems"><div id="leftSendForm" class="alignContentCenter"><div id="options_button" class="fa-solid fa-bars interactable">${icon('menu',22)}</div></div><textarea id="send_textarea" class="mdHotkeys" readonly placeholder="输入消息，或输入 /? 获取帮助" rows="1"></textarea><div id="rightSendForm" class="alignContentCenter"><div id="send_but" class="fa-solid fa-paper-plane interactable">${icon('send',22)}</div></div></div></div></div></div>`;
}
const tool=(id:string,k:string)=>`<div id="${id}" class="menu_button menu_button_icon">${icon(k,16)}</div>`;
function preset(trt:boolean) {
  const range=(id:string,title:string,value:number,max:number)=>`<div class="range-block"><div class="range-block-title">${title}</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="${id}" min="0" max="${max}" value="${value}" step="0.01" disabled></div><div class="range-block-counter"><input type="number" data-for="${id}" value="${value}" readonly></div></div></div>`;
  return `<div id="left-nav-panel" class="drawer-content fillLeft openDrawer">
    <div id="left-nav-panelheader" class="drag-grabber">⠿</div><div class="scrollableInner">
    <div id="ai_response_configuration" class="flex-container flexNoGap"><div id="respective-presets-block">
    <div id="openai_api-presets"><div><div class="margin0 title_restorable standoutHeader"><strong><span id="chat_completion_presets_label">聊天补全预设</span></strong><div class="flex-container preset_manager_header_actions">${trt?tool('bind_preset_to_connection','plug'):''}${tool('import_oai_preset','import')}${tool('export_oai_preset','export')}${tool('delete_oai_preset','delete')}</div></div>
    <div class="flex-container flexNoGap preset_manager_select_row"><select id="settings_preset_openai" class="flex1 text_pole" data-preset-manager-for="openai" disabled><option>夏日来信</option></select><div class="flex-container preset_manager_select_actions">${tool('update_oai_preset','save')}${tool('rename_oai_preset','edit')}${tool('new_oai_preset','add')}</div></div></div></div></div></div>
    <div id="range_block_openai"><label class="checkbox_label"><input type="checkbox" checked disabled>解锁上下文长度</label>
    ${range('openai_max_context','上下文长度（词元）',8192,16384)}
    <div class="range-block"><div class="range-block-title">最大回复长度（词元）</div><div class="wide100p"><input id="openai_max_tokens" type="number" class="text_pole" value="2048" readonly></div></div>
    <div class="range-block"><div class="range-block-title">每次生成多个候选回复</div><input id="n_openai" type="number" class="text_pole" value="1" readonly></div>
    <div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>生成参数</b>${icon('down')}</div><div class="inline-drawer-content">
    <label class="checkbox_label"><input id="stream_toggle" type="checkbox" checked disabled>流式传输</label>
    ${range('temp_openai','温度',0.85,2)}${range('freq_pen_openai','频率惩罚',0,2)}${range('pres_pen_openai','存在惩罚',0,2)}${range('top_p_openai','Top P',0.95,1)}</div></div></div>
    <div id="completion_prompt_manager"><div class="completion_prompt_manager_header"><b>提示词</b></div><ul id="completion_prompt_manager_list">${['主提示词','世界书（前）','角色描述','聊天记录'].map(n=>'<li class="completion_prompt_manager_prompt">⠿　'+n+'</li>').join('')}</ul></div>
    </div></div>`;
}
function characters(trt:boolean) {
  return `<nav id="right-nav-panel" class="drawer-content openDrawer fillRight"><div id="right-nav-panelheader" class="drag-grabber">⠿</div>
  <div id="CharListButtonAndHotSwaps" class="flex-container"><div id="rm_button_characters" class="right_menu_button">${icon('menu')}</div><div id="HotSwapWrapper"><div class="hotswap avatars_inline">${avatar(0)+avatar(1)+avatar(3)}</div></div></div>
  <div id="rm_PinAndTabs"><div id="rm_characters_block" class="right_menu"><div id="charListFixedTop"><div id="rm_button_bar">${tool('rm_button_create','person')}${tool('character_import_button','import')}${tool('external_import_button','export')}${tool('rm_button_group_chats','add')}<select id="character_sort_order" class="text_pole flex1 textarea_compact" disabled><option>最近聊天</option></select><div id="rm_button_search" class="right_menu_button">${icon('search')}</div></div>
  <div id="form_character_search_form"><input type="search" id="character_search_bar" class="text_pole textarea_compact width100p" placeholder="搜索…" readonly></div><div class="rm_tag_controls"><div class="tags rm_tag_filter"><span class="tag">收藏</span><span class="tag">群聊</span><span class="tag">日常</span></div></div></div>
  <div id="rm_print_characters_pagination">${tool('charListGridToggle','card')}${tool('bulkEditButton','edit')}<small>‹　1　›</small></div>
  <div id="rm_print_characters_block" class="flexFlowColumn">${['江屿','夏禾','南枝','明川','小满','林岚'].map((n,i)=>`<div class="${trt?'tt-control-shell interactable ':''}character_select entity_block flex-container wide100p alignitemsflexstart" chid="${i}">${avatar(i)}<div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">${n}</span><small class="ch_additional_info character_version">v1.${i}</small></div><div class="ch_description">${['迟到的夏日来信','雨天的咖啡馆','花店开门之前','山间邮局','阳光下的小镇书屋','最后一班夜航船'][i]}</div><div class="tags tags_inline"><span class="tag">${['海边','旧友','花店','旅行','日常','夜航'][i]}</span></div></div></div>`).join('')}</div></div></div></nav>`;
}
export function sampleMarkup(tab:number,trt:boolean) {
  const ids=['ai-config-button','sys-settings-button','advanced-formatting-button','WI-SP-button','user-settings-button','backgrounds-button','extensions-settings-button','persona-management-button','rightNavHolder'];
  const classes=['sliders','plug-circle-exclamation','font','book-atlas','user-cog','panorama','cubes','face-smile','address-card'];
  const iconIds=['leftNavDrawerIcon','API-status-top','','WIDrawerIcon','','','','','rightNavDrawerIcon'];
  const bar = ['sliders','plug','font','book','person','image','cube','smile','card'].map((k,i)=>{
    const panel=tab===1&&i===0?preset(trt):tab===2&&i===8?characters(trt):'';
    return `<div id="${ids[i]}" class="drawer"><div class="drawer-toggle drawer-header"><div ${iconIds[i]?'id="'+iconIds[i]+'"':''} class="drawer-icon fa-solid fa-${classes[i]} fa-fw ${panel?'openIcon':'closedIcon'}">${icon(k,19)}</div></div>${panel}</div>`;
  }).join('');
  return '<div id="bg1"></div><div id="top-bar"></div><div id="top-settings-holder">'+bar+'</div>'+(tab===0?chat(trt):'');
}

// Shared geometry taken from both hosts' style.css. No live DOM, scripts, stylesheets,
// remote resources, user records or runtime extension controls inside the sample.
export const base = `
*{box-sizing:border-box}html,body{height:100%;margin:0}html{background:#707780}body{isolation:isolate;display:flex;flex-direction:column;overflow:hidden;color:var(--SmartThemeBodyColor);font:var(--mainFontSize)/1.5 system-ui,sans-serif;background:linear-gradient(150deg,#697d8a,#4d595e);--avatar-base-height:50px;--avatar-base-width:50px;--mes-right-spacing:30px}
#top-settings-holder,.flex-container,#nonQRFormItems,#rm_button_bar,#rm_print_characters_pagination,.title_restorable,.inline-drawer-header,.range-block-range-and-counter,.hotswap,.mes_buttons,.tags{display:flex;align-items:center;gap:6px}
#bg1,#top-bar{position:absolute;inset:0;z-index:-1}#top-bar{height:41px}
.no-timestamps .timestamp,.no-mesIDDisplay .mesIDDisplay,.hideChatAvatars .mesAvatarWrapper{display:none}
.noShadows #chat{text-shadow:none}
#top-settings-holder{flex:none;justify-content:space-around;min-height:41px;gap:0;border-bottom:1px solid var(--SmartThemeBorderColor);background:var(--SmartThemeBlurTintColor)}
svg{vertical-align:middle}.drawer-icon{opacity:.8}.openIcon{color:var(--SmartThemeQuoteColor);opacity:1}.flex1,.range-block-range{flex:1;min-width:0}
#sheld,#chat{display:flex;flex-direction:column;flex:1;min-height:0}
#chat{overflow-x:hidden;overflow-y:auto;background-color:var(--SmartThemeChatTintColor);text-shadow:0 0 var(--preview-shadow,0px) var(--SmartThemeShadowColor)}
.mes{display:flex;align-items:flex-start;padding:10px 10px 0;width:100%;color:var(--SmartThemeBodyColor);position:relative;flex:none}
.mes+.mes{border-top:1px solid var(--SmartThemeBorderColor)}
.mes_block{padding-left:10px;width:100%;overflow-x:hidden;overflow-y:clip}
.mes_text{font-weight:500;line-height:calc(var(--mainFontSize) + .5rem);max-width:100%;overflow-wrap:anywhere;padding:5px var(--mes-right-spacing) 5px 0}
.mes_text p{margin:0 0 10px}.mes_text p:last-child{margin-bottom:0}
.mes_text em{color:var(--SmartThemeEmColor)}.mes_text q{color:var(--SmartThemeQuoteColor);quotes:'「' '」'}.mes_text u{color:var(--SmartThemeUnderlineColor)}
.avatar{width:var(--avatar-base-width);height:var(--avatar-base-height);border-radius:var(--avatar-base-border-radius-round);flex:none}
.avatar img{width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block}.mesIDDisplay,.timestamp,.character_version{font-size:.76em;font-weight:400;opacity:.65}.mesIDDisplay{text-align:center}
.ch_name{font-weight:bold}.mes_block .ch_name{max-width:100%;min-height:22px;align-items:flex-start}.mes_buttons{opacity:.62;gap:12px}.alignItemsBaseline{align-items:baseline}
.bubblechat .mes{border-radius:10px;margin:4px 6px;width:calc(100% - 12px);border:1px solid var(--SmartThemeBorderColor)}
.bubblechat .mes[is_user="true"]{background:var(--SmartThemeUserMesBlurTintColor)}.bubblechat .mes[is_user="false"]{background:var(--SmartThemeBotMesBlurTintColor)}
.documentstyle .mesAvatarWrapper,.documentstyle .mes_block .ch_name{display:none}.documentstyle .mes{border:0}
#form_sheld{white-space:nowrap;width:100%;margin:1px auto 0}#send_form{display:flex;align-items:center;width:100%;border:1px solid var(--SmartThemeBorderColor);border-radius:0 0 10px 10px;background-color:var(--SmartThemeBlurTintColor)}
#nonQRFormItems{width:100%;padding:6px 12px;min-height:48px}#send_textarea{flex:1;min-width:0;background:none;border:0;color:inherit;resize:none;font:inherit;padding:5px 8px}
::placeholder{color:inherit;opacity:.65}.drawer-content{position:absolute;inset:41px 0 0;padding:8px 12px 25px;overflow:auto;background-color:var(--SmartThemeBlurTintColor)}
.drag-grabber{text-align:center;opacity:.53;line-height:14px}.menu_button,.text_pole,.range-block-counter input,.inline-drawer-header,.tag{background:rgba(0,0,0,.16);border:1px solid var(--SmartThemeBorderColor);border-radius:5px;font:inherit;color:inherit;padding:5px 8px}
.menu_button{display:flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0}.text_pole,.range-block-counter input{width:100%;min-width:0;opacity:1;-webkit-text-fill-color:currentColor}
.title_restorable,.inline-drawer-header{justify-content:space-between;margin:8px 0}.standoutHeader{font-size:1.08em}#respective-presets-block,#openai_api-presets{width:100%}
.range-block{margin:9px 0;text-align:center}.range-block-title{margin-bottom:4px}.range-block-counter input{max-width:84px;text-align:center}.range-block-range input{width:100%}.checkbox_label{display:flex;gap:6px;margin-top:12px}input{accent-color:var(--SmartThemeQuoteColor)}
.hotswap{margin:5px;justify-content:space-evenly}#HotSwapWrapper{flex:1}.hotswap .avatar{width:38px;height:38px}
#rm_button_bar,#form_character_search_form,#rm_print_characters_pagination{margin:8px 0}#rm_print_characters_pagination small{margin-left:auto}
.character_select{display:flex;flex-direction:row;align-items:center;gap:10px;padding:5px;border-radius:10px;margin-bottom:1px}
.character_select_container{display:block;flex:1}.character_name_block{display:flex;align-items:baseline;gap:5px;margin-bottom:6px}.character_name_block .ch_name{flex:1}
.ch_description{opacity:.85;font-size:.88em}.tags{flex-wrap:wrap}.tag{font-size:.76em;line-height:1.45;padding:1px 6px;margin:3px 0}
#completion_prompt_manager_list{padding:0;list-style:none}li{padding:7px;border-bottom:1px solid var(--SmartThemeBorderColor)}
`;

export function previewDocument(t: StTheme, css: string, tab:number, trt:boolean) {
  const mode = [
    t.chat_display===1?'bubblechat':t.chat_display===2?'documentstyle':'',
    t.avatar_style===1?'big-avatars':t.avatar_style===2?'square-avatars':t.avatar_style===3?'rounded-avatars':'',
    t.noShadows && 'noShadows',t.hideChatAvatars_enabled && 'hideChatAvatars',
    t.timestamps_enabled===false && 'no-timestamps',t.mesIDDisplay_enabled===false && 'no-mesIDDisplay',
    t.fast_ui_mode && 'no-blur',
  ].filter(Boolean).join(' ');
  const markup = sampleMarkup(tab,trt).replace('id="send_form"', t.compact_input_area?'id="send_form" class="compact"':'id="send_form"');
  const portrait = t.avatar_style===1?'body{--avatar-base-height:75px}':'';
  const shadow = typeof t.shadow_width==='number' && Number.isFinite(t.shadow_width)?Math.min(6, Math.max(0,t.shadow_width)):0;
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'none'; connect-src 'none'; font-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${base}${portrait}body{--preview-shadow:${shadow}px}${css.replaceAll('<','\\3c ')}</style><body class="${mode}">${markup}</body></html>`;
}
