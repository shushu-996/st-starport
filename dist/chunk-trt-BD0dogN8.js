const r=`<body class="__MODE__">\r
<div id="bg1"></div>\r
<div id="top-bar"></div>\r
<div id="top-settings-holder">\r
<div id="ai-config-button" class="drawer"><div class="drawer-toggle drawer-header">\r
<div id="leftNavDrawerIcon" class="drawer-icon fa-solid fa-sliders fa-fw __LEFT__Icon"></div></div>\r
<div id="left-nav-panel" class="drawer-content fillLeft __LEFT__Drawer" role="region">\r
<div id="left-nav-panelheader" class="fa-solid fa-grip drag-grabber"></div>\r
<div id="lm_button_panel_pin_div" class="tt-control-shell"><input type="checkbox" id="lm_button_panel_pin" class="sr-only" aria-label="Lock AI response configuration panel" inert="" autocomplete="off"><label class="panel_pin_label not_focusable" inert=""><div class="unchecked fa-solid fa-unlock right_menu_button"></div><div class="checked fa-solid fa-lock right_menu_button"></div></label></div>\r
<div id="labModeWarning" class="redWarningBG textAlignCenter displayNone">疯狂实验室模式开启</div><a class="topRightInset" inert=""><span class="note-link-span fa-solid fa-circle-question"></span></a><div class="scrollableInner"><div class="flex-container flexNoGap" id="ai_response_configuration" style="display:flex">\r
<div id="respective-presets-block" class="width100p">\r
<div id="openai_api-presets" style="display:flex"><div><div class="margin0 title_restorable standoutHeader"><strong><span id="chat_completion_presets_label">对话补全预设</span></strong><div class="flex-container gap3px"><label class="margin0 menu_button menu_button_icon not_focusable tt-control-shell" inert=""><input id="bind_preset_to_connection" type="checkbox" class="sr-only" aria-label="Bind presets to API connections" inert="" autocomplete="off"><i class="fa-fw fa-solid fa-link toggleOn"></i><i class="fa-fw fa-solid fa-link-slash toggleOff"></i></label>\r
<div id="import_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-import"></i></div>\r
<div id="export_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-export"></i></div>\r
<div id="delete_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-trash-can"></i></div></div></div><div class="flex-container flexNoGap"><select id="settings_preset_openai" class="flex1 text_pole" inert=""><option>夏日来信</option></select><div class="flex-container marginLeft5 gap3px">\r
<div id="update_oai_preset" class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-save"></i></div><div class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-pencil"></i></div>\r
<div id="new_oai_preset" class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-circle-plus"></i></div></div></div></div></div></div>\r
<div id="respective-ranges-and-temps" class="width100p">\r
<div id="range_block_openai" style="display:block"><div class="range-block"><label class="checkbox_label" inert=""><input id="oai_max_context_unlocked" type="checkbox" checked inert="" autocomplete="off"><span>解锁上下文长度</span></label><div class="toggle-description justifyLeft" id="oai_max_context_unlocked_description"><span>AI可见的最大上下文长度</span></div></div><div class="range-block"><div class="range-block-title"><span id="openai_max_context_label">上下文长度（以词符数计）</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="openai_max_context" value="8192" max="16384" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="openai_max_context_counter" value="8192" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="openai_max_tokens_label">最大回复长度（以词符数计）</span></div><div class="wide100p"><input type="number" id="openai_max_tokens" class="text_pole" value="2048" inert="" autocomplete="off"></div></div><div class="range-block"><div class="range-block-title"><span id="n_openai_label">每次生成多个备选回复</span></div><div class="wide100p"><input type="number" id="n_openai" class="text_pole" value="1" inert="" autocomplete="off"></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="stream_toggle" type="checkbox" checked inert="" autocomplete="off"><span>流式传输</span></label><div class="toggle-description justifyLeft" id="stream_toggle_description"><span>随着回复的生成，逐词逐句地显示结果。</span><br><span>当此选项关闭时，回复将在完成后一次性显示。</span></div></div><div class="range-block"><div class="range-block-title"><span id="temp_openai_label">温度</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="temp_openai" value="0.85" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="temp_counter_openai" value="0.85" inert="" autocomplete="off"></div></div><small id="temp_openai_description" class="range-input-description">控制词符选择的随机性。</small></div><div class="range-block"><div class="range-block-title"><span id="freq_pen_openai_label">频率惩罚</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="freq_pen_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="freq_pen_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="pres_pen_openai_label">存在惩罚</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="pres_pen_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="pres_pen_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="top_k_openai_label">Top K</span><i class="fa-solid fa-circle-info opacity50p" id="top_k_openai_description"></i></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_k_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_k_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="top_p_openai_label">Top P</span><i class="fa-solid fa-circle-info opacity50p" id="top_p_openai_description"></i></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_p_openai" value="0.95" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_p_counter_openai" value="0.95" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="repetition_penalty_openai_label">重复惩罚</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="repetition_penalty_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="repetition_penalty_counter_openai" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="min_p_openai_label">Min P</span><i class="fa-solid fa-circle-info opacity50p" id="min_p_openai_description"></i></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="min_p_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="min_p_counter_openai" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="top_a_openai_label">Top A</span><i class="fa-solid fa-circle-info opacity50p" id="top_a_openai_description"></i></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_a_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_a_counter_openai" inert="" autocomplete="off"></div></div></div><div class="inline-drawer m-t-1 wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b><span id="quick_prompts_label">快速提示词编辑</span></b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content" style="display:block"><div class="range-block m-t-1"><div class="justifyLeft"><span id="main_prompt_quick_edit_textarea_label">主要</span></div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="main_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="justifyLeft"><span id="nsfw_prompt_quick_edit_textarea_label">辅助的</span></div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="nsfw_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="justifyLeft"><span id="jailbreak_prompt_quick_edit_textarea_label">后续历史指令</span></div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="jailbreak_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div></div></div><div class="inline-drawer wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b><span id="utility_prompts_label">实用提示词</span></b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="impersonation_prompt_textarea_label">AI帮答提示词</span>\r
<div id="impersonation_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="impersonation_prompt_textarea_description">用于AI帮答功能的提示词</div><div class="wide100p"><textarea id="impersonation_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="wi_format_textarea_label">世界信息格式模板</span>\r
<div id="wi_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="wi_format_textarea_description"><span>在插入提示词之前包裹激活的世界信息条目。</span><span>使用</span><code>{0}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="wi_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="scenario_format_textarea_label">场景格式模板</span>\r
<div id="scenario_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="scenario_format_textarea_description"><span>使用</span><code>{{scenario}}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="scenario_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="personality_format_textarea_label">角色设定格式模板</span>\r
<div id="personality_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="personality_format_textarea_description"><span>使用</span><code>{{personality}}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="personality_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="group_nudge_prompt_textarea_label">群聊推进提示词模板</span>\r
<div id="group_nudge_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="group_nudge_prompt_textarea_description"><span>在群聊记录的末尾发送，以强制特定角色回复。</span></div><div class="wide100p"><textarea id="group_nudge_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="newchat_prompt_textarea_label">新聊天</span>\r
<div id="newchat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="newchat_prompt_textarea_description"><span>设置在聊天历史的开头，表示新的聊天即将开始。</span></div><div class="wide100p"><textarea id="newchat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="newgroupchat_prompt_textarea_label">新群聊</span>\r
<div id="newgroupchat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="newgroupchat_prompt_textarea_description"><span>设置在聊天记录的开头，表示新的群聊即将开始。</span></div><div class="wide100p"><textarea id="newgroupchat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="newexamplechat_prompt_textarea_label">新示例聊天</span>\r
<div id="newexamplechat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="newexamplechat_prompt_textarea_description"><span>设置在对话示例的开头，以表明新的示例聊天即将开始。</span></div><div class="wide100p"><textarea id="newexamplechat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="continue_nudge_prompt_textarea_label">继续推进</span>\r
<div id="continue_nudge_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="continue_nudge_prompt_textarea_description"><span>当按下继续按钮时在聊天记录的末尾设置。</span></div><div class="wide100p"><textarea id="continue_nudge_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title justifyLeft"><span id="send_if_empty_textarea_label">替换空消息</span></div><div class="toggle-description justifyLeft" id="send_if_empty_textarea_description"><span>当文本框为空时，发送此文本而不是空白。</span></div><div class="wide100p"><textarea id="send_if_empty_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div></div></div><div class="range-block"><div class="range-block-title justifyLeft"><span id="seed_openai_label">种子</span></div><div class="toggle-description justifyLeft" id="seed_openai_description">设置此值以得到确定性结果。使用 -1 表示随机种子。</div><div class="wide100p"><input type="number" id="seed_openai" class="text_pole" inert="" autocomplete="off"></div></div></div></div>\r
<div id="advanced-ai-config-block" class="width100p">\r
<div id="openai_settings" style="display:block"><div class=""><div class="inline-drawer wide100p flexFlowColumn"><div class="inline-drawer-toggle inline-drawer-header"><div class="flex-container alignItemsCenter"><b><span id="character_names_label">角色名称行为</span></b><span class="opacity50p fa-solid fa-circle-info"></span><small class="flexBasis100p">(<span id="character_names_display"></span>)</small></div><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_none" inert="" autocomplete="off"><span>不导入</span><small class="flexBasis100p">不添加角色名称前缀。在群聊中可能导致错误行为，谨慎勾选。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_default" inert="" autocomplete="off"><span>默认</span><small class="flexBasis100p">群聊和过去的角色除外。否则，请确保在提示词中提供了姓名。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_completion" inert="" autocomplete="off"><span>补全对象</span><small class="flexBasis100p">适用限制：仅限拉丁字母数字和下划线。不适用于所有补全源，尤其是：Claude、MistralAI、Google。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_content" inert="" autocomplete="off"><span>消息内容</span><small class="flexBasis100p">在消息内容中添加角色名称。</small></label><input type="hidden" id="names_behavior" class="displayNone" inert="" autocomplete="off"></div></div><div class="inline-drawer wide100p flexFlowColumn marginBot10"><div class="inline-drawer-toggle inline-drawer-header"><div class="flex-container alignItemsCenter"><b><span id="continue_postfix_label">继续后缀</span></b><span class="opacity50p fa-solid fa-circle-info"></span><small class="flexBasis100p">(<span id="continue_postfix_display"></span>)</small></div><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_none" inert="" autocomplete="off"><span>不导入</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_space" inert="" autocomplete="off"><span>空格</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_newline" inert="" autocomplete="off"><span>换行</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_double_newline" inert="" autocomplete="off"><span>双换行</span></label><input type="hidden" id="continue_postfix" class="displayNone" inert="" autocomplete="off"></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="continue_prefill" type="checkbox" inert="" autocomplete="off"><span>继续预填充</span></label><div class="toggle-description justifyLeft" id="continue_prefill_description"><span>继续发送的是作为助手角色的最后一条消息，而不是带有指示的系统消息。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="squash_system_messages" type="checkbox" inert="" autocomplete="off"><span>压缩系统消息</span></label><div class="toggle-description justifyLeft" id="squash_system_messages_description"><span>将连续的系统消息合并为一条（不包括示例对话），可能会提高一些模型的连贯性。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="use_sysprompt" type="checkbox" inert="" autocomplete="off"><span><span>使用系统提示词</span></span></label><div class="toggle-description justifyLeft marginBot5" id="use_sysprompt_description"><span>为支持的模型发送系统提示词。如果禁用，则用户消息将添加到提示词的开头。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="claude_fast_mode" type="checkbox" inert="" autocomplete="off"><span><span>快速模式</span></span></label><div class="toggle-description justifyLeft marginBot5" id="claude_fast_mode_description"><span>快速模式通常按较高费率计费。部分模型可能仍以标准速度运行，并按标准费率计费。</span></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_enable_web_search" type="checkbox" inert="" autocomplete="off"><span>启用联网搜索</span></label><div class="flexBasis100p toggle-description justifyLeft" id="openai_enable_web_search_description"><span>使用后端提供的联网搜索功能。</span><b>收费，每个提示词会多收 $0.02。</b></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_function_calling" type="checkbox" inert="" autocomplete="off"><span>启用函数调用</span>\r
<div id="openai_function_calling_supported"><i class="icon-supported fa-solid fa-circle-check"></i><i class="icon-unsupported fa-solid fa-circle-exclamation"></i></div></label><div class="flexBasis100p toggle-description justifyLeft" id="openai_function_calling_description"><span>允许使用</span><a inert="">功能工具</a>。<span>可以被各种扩展利用来提供附加功能。</span><strong>当提示词后处理没有选择工具时不支持。</strong></div>\r
<div id="tool_call_recurse_limit_block" class="range-block wide100p"><div class="range-block-title"><small><span id="tool_call_recurse_limit_label">工具调用递归限制</span></small><div class="fa-solid fa-circle-info opacity50p margin5" id="tool_call_recurse_limit_description"></div></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="tool_call_recurse_limit" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="tool_call_recurse_limit_counter" inert="" autocomplete="off"></div></div><label class="checkbox_label flexWrap widthFreeExpand marginTop10" inert=""><input id="strip_old_tool_calls" type="checkbox" inert="" autocomplete="off"><span>剥离旧函数调用结果</span><div class="fa-solid fa-circle-info opacity50p margin5" id="strip_old_tool_calls_description"></div></label></div></div><div class="range-block"><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert="">交错思维</label><select id="tool_reasoning_mode" inert=""><option>已禁用</option><option>自上一条用户消息起</option><option>活动工具链</option></select></div></div><div class="toggle-description justifyLeft" id="tool_reasoning_mode_description"><span>发送前面助手轮次的推理并附在工具调用请求中，以维持交错思维上下文。</span></div>\r
<div id="openrouter_interleaved_thinking_disabled_hint" class="toggle-description justifyLeft" style="display:none;"><em>启用“请求思维链”以使用交错思维。</em></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_media_inlining" type="checkbox" inert="" autocomplete="off"><span>发送内联媒体</span><div class="flex-container">\r
<div id="openai_image_inlining_supported"><i class="icon-supported fa-solid fa-image"></i><i class="icon-unsupported fa-solid fa-image"></i></div>\r
<div id="openai_video_inlining_supported"><i class="icon-supported fa-solid fa-film"></i><i class="icon-unsupported fa-solid fa-film"></i></div>\r
<div id="openai_audio_inlining_supported"><i class="icon-supported fa-solid fa-music"></i><i class="icon-unsupported fa-solid fa-music"></i></div></div></label>\r
<div id="image_inlining_hint" class="flexBasis100p toggle-description justifyLeft"><span>如果模型支持，就可以在提示词中发送媒体文件。</span><strong>视频必须在 20MB 以下且时长不超过1分钟。</strong><strong>音频必须小于 20 MB。</strong></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert="">图片画质</label><select id="openai_inline_image_quality" inert=""><option>自动</option><option>低</option><option>高</option></select></div></div></div>\r
<div id="request_images_block" class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="openai_request_images" type="checkbox" inert="" autocomplete="off"><span><span>请求返回图片</span><i class="opacity50p fa-solid fa-circle-info"></i></span></label><div class="toggle-description justifyLeft marginBot5" id="openai_request_images_description"><span>允许模型返回图片附件。</span><em>与以下功能不兼容：函数调用、联网搜索、系统提示词。</em></div>\r
<div id="request_images_settings" class="flex-container wide100p textAlignCenter"><div class="flex1"><label inert=""><small>分辨率</small></label><select id="request_image_resolution" class="text_pole" inert=""><option>自动</option><option>1K</option><option>2K</option><option>4K</option></select></div><div class="flex1"><label inert=""><small>长宽比</small></label><select id="request_image_aspect_ratio" class="text_pole" inert=""><option>自动</option><option>1:1</option><option>9:16</option><option>16:9</option><option>3:4</option><option>4:3</option><option>3:2</option><option>2:3</option><option>5:4</option><option>4:5</option><option>21:9</option></select></div></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="openai_show_thoughts" type="checkbox" inert="" autocomplete="off"><span>请求思维链</span></label><div class="toggle-description justifyLeft marginBot5" id="openai_show_thoughts_description"><span>允许模型返回其思维过程。</span><strong>此设置只影响思维链是否可见。</strong></div></div>\r
<div id="openai_reasoning_effort_block" class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert=""><span id="openai_reasoning_effort_label">推理强度</span><a class="opacity50p fa-solid fa-circle-question" id="openai_reasoning_effort_docs" aria-label="Docs" inert=""></a></label><select id="openai_reasoning_effort" inert=""><option>自动</option><option>极低</option><option>低</option><option>中</option><option>高</option><option>极高</option><option>最高</option></select><div class="toggle-description justifyLeft marginBot5">推理强度按高、极高、最高依次递增。各提供商适配器会将项目档位映射到上游最接近的受支持值。自动不会发送推理强度参数。</div><div class="toggle-description justifyLeft marginBot5">DeepSeek V4 选项：自动不会发送推理强度字段；极低和低会请求 low 推理强度；中等到极高会请求 high 推理强度；最高会请求 max 推理强度。</div><div class="toggle-description justifyLeft marginBot5">Z.AI GLM-5.3 及之后的模型始终开启思考：极低和低会请求 low 推理强度；中等到极高会请求 high 推理强度；最高会请求 max 推理强度。GLM-5.2 接受完整的推理强度列表。</div><strong class="toggle-description justifyLeft marginBot5">\r
                                                Request model reasoning = Off with Reasoning Effort = Minimum disables reasoning entirely on models that support that, but can cause errors with some models.\r
                                            </strong><div class="toggle-description justifyLeft marginBot5">Claude 选项：旧式思维链会将推理强度映射为词符预算。自适应思维链会在模型支持时保留极高和最高档位。自动使用模型默认值；Claude 5 模型默认启用思维链。</div><div class="toggle-description justifyLeft marginBot5"><span>Gemini 3 及以后的模型使用推理强度等级。模型不支持的选项会改用它支持的等级，例如极低改为低、最高改为高。自动使用模型默认值。</span><br><span>将最大回复空间的一部分分配给思维链（仅 2.5 Flash / 2.5 Pro 模型）（极低：0/128词符，低：10%，中：25%，高：50%，最高：24576/32768词符），最低1024词符。选择“自动”会让模型自己决定。</span></div></div></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert=""><span>长度</span></label><select id="openai_verbosity" inert=""><option>自动</option><option>低</option><option>中</option><option>高</option></select><div class="toggle-description justifyLeft marginBot5">限制模型回复的长度。</div><strong class="toggle-description justifyLeft marginBot5">\r
                                                On Opus 4.6 / Sonnet 4.6, a non-automatic Reasoning Effort takes precedence over Verbosity.\r
                                            </strong></div></div><div class="range-block"><div class="wide100p"><div class="flex-container alignItemsCenter"><span id="claude_assistant_prefill_text">AI预填</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><textarea id="claude_assistant_prefill" class="text_pole textarea_compact autoSetHeight" placeholder="以如下内容开始Claude的回答..." inert="" autocomplete="off"></textarea><div class="flex-container alignItemsCenter"><span id="claude_assistant_impersonation_text">AI帮答预填</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><textarea id="claude_assistant_impersonation" class="text_pole textarea_compact autoSetHeight" placeholder="以如下内容开始Claude的回答..." inert="" autocomplete="off"></textarea></div>\r
<div id="claude_function_prefill_warning"><i class="fa-solid fa-circle-info"></i><span>Prefills won't work when function calling is enabled and any tools are registered.</span></div></div></div><div class="range-block m-t-1">\r
<div id="logit_bias_openai" class="range-block-title openai_restorable"><span id="openai_logit_bias_preset_label">Logit 偏置</span></div><div class="toggle-description justifyLeft" id="openai_logit_bias_preset_description"><span>有助于禁止或加强某些单词的使用</span><span>确认使用以下工具进行词符解析</span><a inert="">分词器</a>。</div><div class="openai_logit_bias_preset_form"><select id="openai_logit_bias_preset" inert=""></select><i id="openai_logit_bias_new_preset" class="menu_button fa-solid fa-plus"></i><i id="openai_logit_bias_import_preset" class="menu_button fa-solid fa-file-import"></i><i id="openai_logit_bias_export_preset" class="menu_button fa-solid fa-file-export"></i><i id="openai_logit_bias_delete_preset" class="menu_button fa-solid fa-trash-can"></i></div><div class="inline-drawer wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b><span id="openai_logit_bias_label">查看/编辑偏置预设</span></b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content">\r
<div id="openai_logit_bias_new_entry" class="menu_button wide100p flex-container justifyCenter">添加偏置条目</div><div class="openai_logit_bias_list"></div><div class="m-t-1"><small><i class="fa-solid fa-lightbulb"></i><span>大多数词符都有一个前导空格。</span></small></div></div></div></div><div class="range-block m-b-1">\r
<div id="completion_prompt_manager"></div></div></div></div></div></div></div></div>\r
<div id="sys-settings-button" class="drawer"><div class="drawer-toggle drawer-header">\r
<div id="API-status-top" class="drawer-icon fa-solid fa-plug-circle-exclamation fa-fw closedIcon"></div></div></div>\r
<div id="advanced-formatting-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-font fa-fw closedIcon"></div></div></div>\r
<div id="WI-SP-button" class="drawer"><div class="drawer-toggle drawer-header">\r
<div id="WIDrawerIcon" class="drawer-icon fa-solid fa-book-atlas fa-fw closedIcon "></div></div></div>\r
<div id="user-settings-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-user-cog fa-fw closedIcon"></div></div></div>\r
<div id="backgrounds-button" class="drawer">\r
<div id="backgrounds-drawer-toggle" class="drawer-toggle drawer-header"><div class="drawer-icon fa-solid fa-panorama fa-fw closedIcon"></div></div></div>\r
<div id="extensions-settings-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-cubes fa-fw closedIcon"></div></div></div>\r
<div id="persona-management-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-face-smile fa-fw closedIcon"></div></div></div>\r
<div id="rightNavHolder" class="drawer">\r
<div id="unimportantYes" class="drawer-toggle drawer-header">\r
<div id="rightNavDrawerIcon" class="drawer-icon fa-solid fa-address-card fa-fw __RIGHT__Icon"></div></div><nav id="right-nav-panel" class="drawer-content __RIGHT__Drawer fillRight">\r
<div id="right-nav-panelheader" class="fa-solid fa-grip drag-grabber"></div>\r
<div id="CharListButtonAndHotSwaps" class="flex-container flexnowrap"><div class="flexFlowColumn flex-container">\r
<div id="rm_button_panel_pin_div" class="alignitemsflexstart tt-control-shell"><input type="checkbox" id="rm_button_panel_pin" class="sr-only" aria-label="Lock character panel" inert="" autocomplete="off"><label class="panel_pin_label not_focusable" inert=""><div class="fa-solid unchecked fa-unlock right_menu_button"></div><div class="fa-solid checked fa-lock right_menu_button"></div></label></div><button class="right_menu_button fa-solid fa-list-ul" id="rm_button_characters" type="button" inert=""></button></div>\r
<div id="HotSwapWrapper" class="alignitemscenter flex-container margin0auto wide100p"><div class="hotswap avatars_inline scroll-reset-container expander"></div></div></div>\r
<div id="rm_PinAndTabs">\r
<div id="right-nav-panel-tabs" class="">\r
<div id="rm_button_selected_ch" class="tt-control-shell interactable"><button type="button" class="sr-only" hidden inert=""></button><h2 id="selected_character_label"></h2></div>\r
<div id="result_info" class="flex-container" style="display: none;">\r
<div id="result_info_text"><div><strong id="result_info_total_tokens"><span>正在计算...</span></strong><span>用户设定词符数</span></div><div><small>\r
                                        (<span id="result_info_permanent_tokens"></span><span>恒定的</span>)\r
                                    </small></div></div><a id="chartokenwarning" class="right_menu_button fa-solid fa-triangle-exclamation" inert=""></a><i class="fa-solid fa-ranking-star right_menu_button rm_stats_button"></i><button id="hideCharPanelAvatarButton" class="fa-solid fa-eye right_menu_button" type="button" inert=""></button></div></div></div><div class="scrollableInner">\r
<div id="rm_characters_block" class="right_menu" style="display:flex">\r
<div id="charListFixedTop">\r
<div id="rm_button_bar"><button id="rm_button_create" class="menu_button fa-solid fa-user-plus" type="button" inert=""></button>\r
<div id="character_import_button" class="menu_button fa-solid fa-file-import"></div>\r
<div id="external_import_button" class="menu_button fa-solid fa-cloud-arrow-down"></div><button id="rm_button_group_chats" class="menu_button fa-solid fa-users-gear" type="button" inert=""></button>\r
<div id="rm_buttons_container"></div><select id="character_sort_order" class="flex1 text_pole textarea_compact" inert=""><option hidden>搜索</option><option>搜索</option><option>Z-A</option><option>最新</option><option>最旧</option><option>收藏夹</option><option selected>最近</option><option>最多聊天</option><option>最少聊天</option><option>最多词符</option><option>最少词符</option><option>随机</option></select><button type="button" id="rm_button_search" class="right_menu_button fa-fw fa-solid fa-search" inert=""></button></div>\r
<div id="form_character_search_form"><input id="character_search_bar" aria-label="Search characters" class="text_pole textarea_compact width100p" type="search" placeholder="搜索…" inert="" autocomplete="off"></div><div class="rm_tag_controls"><div class="tags rm_tag_filter"></div><div class="tags rm_tag_bogus_drilldown"></div></div></div>\r
<div id="rm_print_characters_pagination"><button type="button" id="charListGridToggle" class="fa-solid fa-table-cells-large menu_button" inert=""></button><button type="button" id="bulkEditButton" aria-label="Bulk edit characters" class="fa-solid fa-edit menu_button bulkEditButton" inert=""></button><button type="button" id="bulkMoreButton" class="fa-solid fa-ellipsis menu_button bulkEditOptionElement" style="display: none;" inert=""></button>\r
<div id="bulkSelectedCount" role="status" class="bulkEditOptionElement paginationjs-nav"><span></span><span class="sr-only"></span></div><button type="button" id="bulkSelectAllButton" class="fa-solid fa-check-double menu_button bulkEditOptionElement bulkSelectAllButton" style="display: none;" inert=""></button><button type="button" id="bulkDeleteButton" class="fa-solid fa-trash menu_button bulkEditOptionElement bulkDeleteButton" style="display: none;" inert=""></button></div>\r
<div id="rm_print_characters_block" class="flexFlowColumn" role="list"><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="0"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">江屿</span><small class="ch_additional_info character_version">v1.0</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">迟到的夏日来信</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">海边</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="1"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">夏禾</span><small class="ch_additional_info character_version">v1.1</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">雨天的咖啡馆</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">旧友</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="2"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">南枝</span><small class="ch_additional_info character_version">v1.2</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">花店开门之前</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">花店</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="3"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">明川</span><small class="ch_additional_info character_version">v1.3</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">山间邮局</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">旅行</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="4"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">小满</span><small class="ch_additional_info character_version">v1.4</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">阳光下的小镇书屋</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">日常</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="5"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">林岚</span><small class="ch_additional_info character_version">v1.5</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">最后一班夜航船</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">夜航</span></span></div></div></div></div></div></div></nav></div></div>\r
<div id="sheld">\r
<div id="sheldheader" class="fa-solid fa-grip drag-grabber"></div>\r
<div id="chat">\r
<div class="mes" role="group" mesid="0" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#0</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:16</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p><em>他把装着橘子汽水的纸袋搁在长椅上，抬头看了看海面。</em></p><p><q>等灯塔再亮一次，就闭上眼睛。</q></p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" role="group" mesid="1" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#1</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:17</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p>为什么呀？你不会又把冰汽水往我脸上贴吧。</p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" role="group" mesid="2" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#2</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:18</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p><em>他笑了，从背后伸出手，掌心躺着一枚小小的白色贝壳。</em></p><p><q>这次不捉弄你。听听看，里面有没有潮声？</q></p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" role="group" mesid="3" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#3</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:19</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p>好像真的有。</p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" role="group" mesid="4" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#4</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:20</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p><em>晚风吹过，纸袋轻轻响了一声。</em></p><p><q>那就把这片海也带回家吧。</q></p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" role="group" mesid="5" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#5</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:21</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p>好呀。那你呢？</p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" role="group" mesid="6" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#6</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:22</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p><em>远处的灯塔又亮了。</em></p><p><q>我的那一枚，等你下次来的时候给我。</q></p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div></div>\r
<div id="form_sheld">\r
<div id="dialogue_del_mes">\r
<div id="dialogue_del_mes_ok" class="menu_button">删除</div>\r
<div id="dialogue_del_mes_cancel" class="menu_button">取消</div></div>\r
<div id="send_form" class="__INPUT__"><span id="chat_generation_status" class="sr-only" role="status"></span>\r
<div id="file_form" class="wide100p displayNone"><div class="file_attached"><i class="fa-solid fa-file-alt"></i><span class="file_name">File Name</span><span class="file_size">File Size</span><button id="file_form_reset" type="reset" class="menu_button" inert=""><i class="fa fa-times"></i></button></div></div>\r
<div id="nonQRFormItems">\r
<div id="leftSendForm" class="alignContentCenter">\r
<div id="options_button" class="fa-solid fa-bars interactable"></div><div id="extensionsMenuButton" class="fa-solid fa-wand-magic-sparkles interactable"></div></div><textarea id="send_textarea" class="mdHotkeys" aria-label="Chat message" placeholder="输入想发送的消息，或输入 /? 获取帮助" inert="" autocomplete="off"></textarea>\r
<div id="rightSendForm" class="alignContentCenter">\r
<div id="stscript_continue" class="stscript_btn stscript_continue"><i class="fa-solid fa-play"></i></div>\r
<div id="stscript_pause" class="stscript_btn stscript_pause"><i class="fa-solid fa-pause"></i></div>\r
<div id="stscript_stop" class="stscript_btn stscript_stop"><i class="fa-solid fa-stop"></i></div>\r
<div id="mes_stop" class="mes_stop interactable"><i class="fa-solid fa-circle-stop"></i></div>\r
<div id="mes_impersonate" class="fa-solid fa-user-secret interactable displayNone"></div>\r
<div id="mes_continue" class="fa-fw fa-solid fa-arrow-right interactable displayNone"></div>\r
<div id="send_but" class="fa-solid fa-paper-plane interactable"></div></div></div></div></div></div>\r
</body>\r
`,e=`/* Local native preview only, derived from TauriTavern 2.5.1. AGPL-3.0; see NOTICE.md and LICENSE. */\r
\r
/* css/fontawesome.min.css */\r
/*!\r
 * Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com\r
 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)\r
 * Copyright 2024 Fonticons, Inc.\r
 */\r
.fa{font-family:var(--fa-style-family,"StarPort Symbols");font-weight:var(--fa-style,900)}.fa,.fa-brands,.fa-regular,.fa-solid,.fab,.far,.fas{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;display:var(--fa-display,inline-block);font-style:normal;font-variant:normal;line-height:1;text-rendering:auto}.fa-brands:before,.fa-regular:before,.fa-solid:before,.fa:before,.fab:before,.far:before,.fas:before{content:var(--fa)}.fa-classic,.fa-regular,.fa-solid,.far,.fas{font-family:"StarPort Symbols"}.fa-brands,.fab{font-family:"Font Awesome 6 Brands"}.fa-1x{font-size:1em}.fa-2x{font-size:2em}.fa-3x{font-size:3em}.fa-4x{font-size:4em}.fa-5x{font-size:5em}.fa-6x{font-size:6em}.fa-7x{font-size:7em}.fa-8x{font-size:8em}.fa-9x{font-size:9em}.fa-10x{font-size:10em}.fa-2xs{font-size:.625em;line-height:.1em;vertical-align:.225em}.fa-xs{font-size:.75em;line-height:.08333em;vertical-align:.125em}.fa-sm{font-size:.875em;line-height:.07143em;vertical-align:.05357em}.fa-lg{font-size:1.25em;line-height:.05em;vertical-align:-.075em}.fa-xl{font-size:1.5em;line-height:.04167em;vertical-align:-.125em}.fa-2xl{font-size:2em;line-height:.03125em;vertical-align:-.1875em}.fa-fw{text-align:center;width:1.25em}.fa-ul{list-style-type:none;margin-left:var(--fa-li-margin,2.5em);padding-left:0}.fa-ul>li{position:relative}.fa-li{left:calc(var(--fa-li-width, 2em)*-1);position:absolute;text-align:center;width:var(--fa-li-width,2em);line-height:inherit}.fa-border{border-radius:var(--fa-border-radius,.1em);border:var(--fa-border-width,.08em) var(--fa-border-style,solid) var(--fa-border-color,#eee);padding:var(--fa-border-padding,.2em .25em .15em)}.fa-pull-left{float:left;margin-right:var(--fa-pull-margin,.3em)}.fa-pull-right{float:right;margin-left:var(--fa-pull-margin,.3em)}.fa-beat{animation-name:fa-beat;animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,ease-in-out)}.fa-bounce{animation-name:fa-bounce;animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,cubic-bezier(.28,.84,.42,1))}.fa-fade{animation-name:fa-fade;animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1))}.fa-beat-fade,.fa-fade{animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s)}.fa-beat-fade{animation-name:fa-beat-fade;animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1))}.fa-flip{animation-name:fa-flip;animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,ease-in-out)}.fa-shake{animation-name:fa-shake;animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,linear)}.fa-shake,.fa-spin{animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal)}.fa-spin{animation-name:fa-spin;animation-duration:var(--fa-animation-duration,2s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,linear)}.fa-spin-reverse{--fa-animation-direction:reverse}.fa-pulse,.fa-spin-pulse{animation-name:fa-spin;animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,steps(8))}@media (prefers-reduced-motion:reduce){.fa-beat,.fa-beat-fade,.fa-bounce,.fa-fade,.fa-flip,.fa-pulse,.fa-shake,.fa-spin,.fa-spin-pulse{animation-delay:-1ms;animation-duration:1ms;animation-iteration-count:1;transition-delay:0s;transition-duration:0s}}@keyframes fa-beat{0%,90%{transform:scale(1)}45%{transform:scale(var(--fa-beat-scale,1.25))}}@keyframes fa-bounce{0%{transform:scale(1) translateY(0)}10%{transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0)}30%{transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em))}50%{transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0)}57%{transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em))}64%{transform:scale(1) translateY(0)}to{transform:scale(1) translateY(0)}}@keyframes fa-fade{50%{opacity:var(--fa-fade-opacity,.4)}}@keyframes fa-beat-fade{0%,to{opacity:var(--fa-beat-fade-opacity,.4);transform:scale(1)}50%{opacity:1;transform:scale(var(--fa-beat-fade-scale,1.125))}}@keyframes fa-flip{50%{transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg))}}@keyframes fa-shake{0%{transform:rotate(-15deg)}4%{transform:rotate(15deg)}8%,24%{transform:rotate(-18deg)}12%,28%{transform:rotate(18deg)}16%{transform:rotate(-22deg)}20%{transform:rotate(22deg)}32%{transform:rotate(-12deg)}36%{transform:rotate(12deg)}40%,to{transform:rotate(0deg)}}@keyframes fa-spin{0%{transform:rotate(0deg)}to{transform:rotate(1turn)}}.fa-rotate-90{transform:rotate(90deg)}.fa-rotate-180{transform:rotate(180deg)}.fa-rotate-270{transform:rotate(270deg)}.fa-flip-horizontal{transform:scaleX(-1)}.fa-flip-vertical{transform:scaleY(-1)}.fa-flip-both,.fa-flip-horizontal.fa-flip-vertical{transform:scale(-1)}.fa-rotate-by{transform:rotate(var(--fa-rotate-angle,0))}.fa-stack{display:inline-block;height:2em;line-height:2em;position:relative;vertical-align:middle;width:2.5em}.fa-stack-1x,.fa-stack-2x{left:0;position:absolute;text-align:center;width:100%;z-index:var(--fa-stack-z-index,auto)}.fa-stack-1x{line-height:inherit}.fa-stack-2x{font-size:2em}.fa-inverse{color:var(--fa-inverse,#fff)}\r
\r
.fa-0{--fa:"\\30"}.fa-trash-alt,.fa-trash-can{--fa:"\\f2ed"}.fa-file-alt,.fa-file-lines,.fa-file-text{--fa:"\\f15c"}.fa-flag-checkered{--fa:"\\f11e"}.fa-pencil,.fa-pencil-alt{--fa:"\\f303"}.fa-bars,.fa-navicon{--fa:"\\f0c9"}.fa-film{--fa:"\\f008"}.fa-lightbulb{--fa:"\\f0eb"}.fa-circle-exclamation,.fa-exclamation-circle{--fa:"\\f06a"}.fa-chevron-circle-down,.fa-circle-chevron-down{--fa:"\\f13a"}.fa-flag{--fa:"\\f024"}.fa-ghost{--fa:"\\f6e2"}.fa-paint-brush,.fa-paintbrush{--fa:"\\f1fc"}.fa-lock{--fa:"\\f023"}.fa-edit,.fa-pen-to-square{--fa:"\\f044"}.fa-eye-slash{--fa:"\\f070"}.fa-chevron-up{--fa:"\\f077"}.fa-bookmark{--fa:"\\f02e"}.fa-bullhorn{--fa:"\\f0a1"}.fa-expand-arrows-alt,.fa-maximize{--fa:"\\f31e"}.fa-unlock{--fa:"\\f09c"}.fa-image{--fa:"\\f03e"}.fa-compress-arrows-alt,.fa-minimize{--fa:"\\f78c"}.fa-check-circle,.fa-circle-check{--fa:"\\f058"}.fa-circle-stop,.fa-stop-circle{--fa:"\\f28d"}.fa-arrow-right-to-file,.fa-file-import{--fa:"\\f56f"}.fa-pause{--fa:"\\f04c"}.fa-address-card,.fa-contact-card,.fa-vcard{--fa:"\\f2bb"}.fa-cloud-arrow-down,.fa-cloud-download,.fa-cloud-download-alt{--fa:"\\f0ed"}.fa-atlas,.fa-book-atlas{--fa:"\\f558"}.fa-language{--fa:"\\f1ab"}.fa-arrow-right{--fa:"\\f061"}.fa-poll-h,.fa-square-poll-horizontal{--fa:"\\f682"}.fa-circle-question,.fa-question-circle{--fa:"\\f059"}.fa-code-branch{--fa:"\\f126"}.fa-panorama{--fa:"\\e209"}.fa-eye{--fa:"\\f06e"}.fa-floppy-disk,.fa-save{--fa:"\\f0c7"}.fa-user-cog,.fa-user-gear{--fa:"\\f4fe"}.fa-trash{--fa:"\\f1f8"}.fa-cubes{--fa:"\\f1b3"}.fa-user-secret{--fa:"\\f21b"}.fa-table-cells-large,.fa-th-large{--fa:"\\f009"}.fa-paperclip{--fa:"\\f0c6"}.fa-circle-info,.fa-info-circle{--fa:"\\f05a"}.fa-check-double{--fa:"\\f560"}.fa-sliders,.fa-sliders-h{--fa:"\\f1de"}.fa-stop{--fa:"\\f04d"}.fa-ellipsis,.fa-ellipsis-h{--fa:"\\f141"}.fa-chain,.fa-link{--fa:"\\f0c1"}.fa-play{--fa:"\\f04b"}.fa-font{--fa:"\\f031"}.fa-magnifying-glass,.fa-search{--fa:"\\f002"}.fa-chevron-down{--fa:"\\f078"}.fa-list-dots,.fa-list-ul{--fa:"\\f0ca"}.fa-ranking-star{--fa:"\\e561"}.fa-copy{--fa:"\\f0c5"}.fa-grip,.fa-grip-horizontal{--fa:"\\f58d"}.fa-add,.fa-plus{--fa:"\\2b"}.fa-close,.fa-multiply,.fa-remove,.fa-times,.fa-xmark{--fa:"\\f00d"}.fa-photo-film,.fa-photo-video{--fa:"\\f87c"}.fa-chevron-left{--fa:"\\f053"}.fa-chevron-right{--fa:"\\f054"}.fa-face-smile,.fa-smile{--fa:"\\f118"}.fa-clock-rotate-left,.fa-history{--fa:"\\f1da"}.fa-arrow-right-from-file,.fa-file-export{--fa:"\\f56e"}.fa-music{--fa:"\\f001"}.fa-plug-circle-exclamation{--fa:"\\e55d"}.fa-chain-broken,.fa-chain-slash,.fa-link-slash,.fa-unlink{--fa:"\\f127"}.fa-file-circle-plus{--fa:"\\e494"}.fa-user-plus{--fa:"\\f234"}.fa-check{--fa:"\\f00c"}.fa-exclamation-triangle,.fa-triangle-exclamation,.fa-warning{--fa:"\\f071"}.fa-paper-plane{--fa:"\\f1d8"}.fa-users-cog,.fa-users-gear{--fa:"\\f509"}\r
.fa-sr-only,.fa-sr-only-focusable:not(:focus),.sr-only,.sr-only-focusable:not(:focus){position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}\r
\r
/* css/solid.min.css */\r
/*!\r
 * Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com\r
 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)\r
 * Copyright 2024 Fonticons, Inc.\r
 */\r
:host,:root{--fa-style-family-classic:"StarPort Symbols";--fa-font-solid:normal 900 1em/1 "StarPort Symbols"}.fa-solid,.fas{font-weight:900}\r
\r
/* style.css */\r
@charset "UTF-8";\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
:root {\r
    interpolate-size: allow-keywords;\r
    --doc-height: 100vh;\r
    --transparent: rgba(0, 0, 0, 0);\r
\r
    --black30a: rgba(0, 0, 0, 0.3);\r
    --black50a: rgba(0, 0, 0, 0.5);\r
    --black60a: rgba(0, 0, 0, 0.6);\r
    --black70a: rgba(0, 0, 0, 0.7);\r
    --black90a: rgba(0, 0, 0, 0.9);\r
    --black100: rgba(0, 0, 0, 1);\r
\r
    --white20a: rgba(255, 255, 255, 0.2);\r
    --white30a: rgba(255, 255, 255, 0.3);\r
    --white50a: rgba(255, 255, 255, 0.5);\r
    --white60a: rgba(255, 255, 255, 0.6);\r
    --white70a: rgba(255, 255, 255, 0.7);\r
    --white100: rgba(255, 255, 255, 1);\r
\r
    --grey10: rgb(25, 25, 25);\r
    --grey30: rgb(75, 75, 75);\r
    --grey50: rgb(125, 125, 125);\r
    --grey5020a: rgba(125, 125, 125, 0.2);\r
    --grey5050a: rgba(125, 125, 125, 0.5);\r
    --grey70: rgb(175, 175, 175);\r
    --grey75: rgb(190, 190, 190);\r
\r
    --grey30a: rgba(50, 50, 50, 0.3);\r
    --grey7070a: rgba(175, 175, 175, 0.7);\r
\r
    --fullred: rgba(255, 0, 0, 1);\r
    --crimson70a: rgba(100, 0, 0, 0.7);\r
    --crimson-hover: rgba(150, 50, 50, 0.5);\r
    --okGreen70a: rgba(0, 100, 0, 0.7);\r
    --cobalt30a: rgba(100, 100, 255, 0.3);\r
    --greyCAIbg: rgb(36, 36, 37);\r
    --ivory: rgb(220, 220, 210);\r
    --golden: rgb(248, 211, 0);\r
    --warning: rgba(255, 0, 0, 0.9);\r
    --active: rgb(88, 182, 0);\r
    --preferred: rgb(244, 67, 54);\r
\r
    --interactable-outline-color: var(--white100);\r
    --interactable-outline-color-faint: var(--white20a);\r
\r
    --reasoning-body-color: var(--SmartThemeEmColor);\r
    --reasoning-em-color: color-mix(in srgb, var(--SmartThemeEmColor) 67%, var(--SmartThemeBlurTintColor) 33%);\r
    --reasoning-saturation: 0.5;\r
\r
\r
\r
    --SmartThemeBodyColor: rgb(220, 220, 210);\r
    --SmartThemeEmColor: rgb(145, 145, 145);\r
    --SmartThemeUnderlineColor: rgb(188, 231, 207);\r
    --SmartThemeQuoteColor: rgb(225, 138, 36);\r
\r
    --SmartThemeBlurTintColor: rgba(23, 23, 23, 1);\r
    --SmartThemeChatTintColor: rgba(23, 23, 23, 1);\r
    --SmartThemeUserMesBlurTintColor: rgba(0, 0, 0, 0.3);\r
    --SmartThemeBotMesBlurTintColor: rgba(60, 60, 60, 0.3);\r
    --SmartThemeBlurStrength: calc(var(--blurStrength) * 1px);\r
    --SmartThemeShadowColor: rgba(0, 0, 0, 0.5);\r
    --SmartThemeBorderColor: rgba(0, 0, 0, 0.5);\r
    --SmartThemeCheckboxBgColorR: 220;\r
    --SmartThemeCheckboxBgColorG: 220;\r
    --SmartThemeCheckboxBgColorB: 210;\r
    --SmartThemeCheckboxTickColorValue: calc(((((var(--SmartThemeCheckboxBgColorR) * 299) + (var(--SmartThemeCheckboxBgColorG) * 587) + (var(--SmartThemeCheckboxBgColorB) * 114)) / 1000) - 128) * -1000);\r
    --SmartThemeCheckboxTickColor: rgb(var(--SmartThemeCheckboxTickColorValue),\r
            var(--SmartThemeCheckboxTickColorValue),\r
            var(--SmartThemeCheckboxTickColorValue));\r
\r
\r
    --sheldWidth: 50vw;\r
\r
\r
    --fontScale: 1;\r
    --mainFontSize: calc(var(--fontScale) * 15px);\r
    --mainFontFamily: "Noto Sans", sans-serif;\r
    --monoFontFamily: 'Noto Sans Mono', 'Courier New', Consolas, monospace;\r
\r
\r
    --blurStrength: 10;\r
\r
\r
    --shadowWidth: 2;\r
\r
\r
    --bottomFormBlockPadding: calc(var(--mainFontSize) / 2.5);\r
    --bottomFormIconSize: calc(var(--mainFontSize) * 1.9);\r
    --bottomFormBlockSize: calc(var(--bottomFormIconSize) + var(--bottomFormBlockPadding));\r
\r
\r
    --topBarIconSize: calc(var(--mainFontSize) * 2);\r
    --topBarBlockSize: calc(var(--topBarIconSize) + var(--topBarBlockPadding));\r
    --topBarBlockPadding: calc(var(--mainFontSize) / 3);\r
    --top-settings-holder-max-z-index: 4005;\r
\r
\r
    --tt-drawer-hidden-clip: inset(0 0 100% 0);\r
    --tt-drawer-hidden-translate: none;\r
    --tt-drawer-easing: ease-in-out;\r
\r
\r
    --tt-inset-top: env(safe-area-inset-top, 0px);\r
    --tt-inset-right: env(safe-area-inset-right, 0px);\r
    --tt-inset-left: env(safe-area-inset-left, 0px);\r
    --tt-inset-bottom: env(safe-area-inset-bottom, 0px);\r
    --tt-viewport-bottom-inset: var(--tt-inset-bottom);\r
\r
\r
    --tool-cool-color-picker-btn-bg: transparent;\r
    --tool-cool-color-picker-btn-border-color: transparent;\r
\r
    --mes-right-spacing: 30px;\r
\r
    --avatar-base-height: 50px;\r
    --avatar-base-width: 50px;\r
    --avatar-base-border-radius: 2px;\r
    --avatar-base-border-radius-round: 50%;\r
    --avatar-base-border-radius-rounded: 10px;\r
    --inline-avatar-small-factor: 0.6;\r
\r
    --animation-duration: 125ms;\r
    --animation-duration-2x: calc(var(--animation-duration) * 2);\r
    --animation-duration-3x: calc(var(--animation-duration) * 3);\r
    --animation-duration-slow: var(--animation-duration-3x);\r
}\r
\r
* {\r
    box-sizing: border-box;\r
    -webkit-font-smoothing: antialiased;\r
    -webkit-tap-highlight-color: transparent;\r
    -moz-osx-font-smoothing: grayscale;\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
}\r
\r
@supports (height: 100dvh) {\r
    :root { --doc-height: 100dvh; }\r
}\r
\r
html {\r
\r
    -webkit-backface-visibility: hidden;\r
}\r
\r
body {\r
    margin: 0;\r
    padding: 0;\r
    width: 100%;\r
    height: 100vh;\r
    height: 100dvh;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    background-repeat: no-repeat;\r
    background-attachment: fixed;\r
    background-size: cover;\r
    font-family: var(--mainFontFamily);\r
    font-size: var(--mainFontSize);\r
    color: var(--SmartThemeBodyColor);\r
    overflow: hidden;\r
    color-scheme: only light;\r
}\r
\r
::-webkit-scrollbar {\r
    width: 0.7rem;\r
    scrollbar-gutter: stable;\r
}\r
\r
::-webkit-scrollbar-track {\r
    cursor: default;\r
}\r
\r
::-webkit-scrollbar-track:hover {\r
\r
    background-color: rgba(126, 126, 126, 0.2);\r
}\r
\r
::-webkit-scrollbar-thumb {\r
    cursor: grab;\r
}\r
\r
::-webkit-scrollbar-thumb:active {\r
    cursor: grabbing;\r
}\r
\r
.scrollY {\r
    overflow-y: auto !important;\r
}\r
\r
::-webkit-scrollbar-thumb:vertical {\r
    background-color: var(--grey7070a);\r
    box-shadow: inset 0 0 0 1px var(--black50a);\r
    border-radius: 10px;\r
    background-clip: content-box;\r
    border: 2px solid transparent;\r
    min-height: 40px;\r
}\r
\r
body.movingUI ::-webkit-scrollbar-thumb:vertical {\r
    border-top: 20px solid transparent;\r
}\r
\r
::-webkit-scrollbar-thumb:horizontal {\r
    background-color: var(--grey7070a);\r
    box-shadow: inset 0 0 0 1px var(--black50a);\r
    border-radius: 10px;\r
    background-clip: content-box;\r
    border: 2px solid transparent;\r
    min-width: 40px;\r
}\r
\r
::-webkit-scrollbar-corner {\r
    background-color: transparent;\r
}\r
\r
table.responsiveTable {\r
    width: 100%;\r
    margin: 10px 0;\r
}\r
\r
.responsiveTable tr {\r
    display: flex;\r
}\r
\r
.responsiveTable,\r
.responsiveTable th,\r
.responsiveTable td {\r
    flex: 1;\r
    border: 1px solid;\r
    border-collapse: collapse;\r
    word-break: break-all;\r
    padding: 5px;\r
}\r
\r
.hidden,\r
.hiddenByScroll {\r
    visibility: hidden !important;\r
}\r
\r
.animated {\r
    -webkit-animation-duration: var(--animation-duration, 3s) !important;\r
    animation-duration: var(--animation-duration, 3s) !important;\r
    -webkit-animation-fill-mode: both !important;\r
    animation-fill-mode: both !important;\r
    box-shadow: inset 0 0 5px var(--SmartThemeQuoteColor);\r
}\r
\r
.flash {\r
    animation-name: flash;\r
}\r
\r
.has_hover_label .label_icon {\r
    transition: opacity var(--animation-duration) ease, max-width var(--animation-duration) ease;\r
}\r
\r
.has_hover_label .label {\r
    transition: opacity var(--animation-duration-slow) ease, max-width var(--animation-duration-slow) ease;\r
\r
    margin-left: -5px;\r
}\r
\r
.has_hover_label .label_icon,\r
.has_hover_label .label {\r
    transition-delay: var(--animation-duration-slow);\r
}\r
\r
.has_hover_label.fast .label_icon,\r
.has_hover_label.fast .label {\r
    transition-delay: var(--animation-duration);\r
}\r
\r
.has_hover_label .label_icon,\r
.has_hover_label:hover .label {\r
    opacity: 1;\r
    max-width: 100px;\r
}\r
\r
.has_hover_label:hover .label_icon,\r
.has_hover_label .label {\r
    opacity: 0;\r
    max-width: 0;\r
    overflow: hidden;\r
}\r
\r
\r
\r
.interactable {\r
    border-radius: 5px;\r
}\r
\r
\r
.interactable:focus-visible {\r
    outline: 1px solid var(--interactable-outline-color);\r
}\r
\r
\r
.tag.interactable:focus-visible {\r
    outline-offset: -1px;\r
}\r
\r
\r
select:focus-visible,\r
input:focus-visible,\r
textarea:focus-visible {\r
    outline: 1px solid var(--interactable-outline-color-faint);\r
}\r
\r
input[type='checkbox']:focus-visible {\r
    outline: 1px solid var(--interactable-outline-color);\r
}\r
\r
\r
.dragover {\r
    filter: brightness(1.1) saturate(1.0);\r
    outline: 3px dashed var(--SmartThemeBorderColor);\r
    animation: pulse 0.5s infinite alternate;\r
}\r
\r
.dragover.no_animation {\r
    animation: none;\r
}\r
\r
.tokenItemizingSubclass {\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
    color: var(--SmartThemeEmColor);\r
}\r
\r
.tokenItemizingMaintext {\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
}\r
\r
.tokenGraph {\r
    border-radius: 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    max-height: 100%;\r
    overflow: hidden;\r
}\r
\r
.fa-solid::before,\r
.fa-regular::before {\r
    vertical-align: middle;\r
    text-align: center;\r
}\r
\r
.fa-lock.right_menu_button,\r
.fa-unlock.right_menu_button {\r
    padding: 2px 4px;\r
}\r
\r
.text_muted {\r
    font-size: calc(var(--mainFontSize) - 0.2em);\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.7;\r
}\r
\r
.mes[is_system="true"][ch_name="SillyTavern System"] .mes_text br {\r
    display: none;\r
}\r
\r
.mes[is_system="true"] .avatar {\r
    opacity: 0.9;\r
    filter: grayscale(25%);\r
}\r
\r
.mes_text table,\r
.mes_reasoning table {\r
    border-spacing: 0;\r
    border-collapse: collapse;\r
    margin-bottom: 10px;\r
}\r
\r
.mes_text td,\r
.mes_text th,\r
.mes_reasoning td,\r
.mes_reasoning th {\r
    border: 1px solid;\r
    border-collapse: collapse;\r
    padding: 0.25em;\r
}\r
\r
.mes_text p,\r
.mes_reasoning p {\r
    margin-top: 0;\r
    margin-bottom: 10px;\r
}\r
\r
.mes_text p:last-child,\r
.mes_reasoning p:last-child {\r
    margin-bottom: 0;\r
}\r
\r
.mes_text li tt,\r
.mes_reasoning li tt {\r
    display: inline-block;\r
}\r
\r
.mes_text ol,\r
.mes_text ul,\r
.mes_reasoning ol,\r
.mes_reasoning ul {\r
    margin-top: 5px;\r
    margin-bottom: 5px;\r
}\r
\r
.mes_text br,\r
.mes_bias br,\r
.mes_reasoning br {\r
    content: ' ';\r
}\r
\r
.mes_bias {\r
    display: block;\r
    font-size: calc(var(--mainFontSize) - 0.1rem);\r
    font-weight: 500;\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
.mes_reasoning {\r
    display: block;\r
    border-left: 2px solid var(--reasoning-body-color);\r
    border-radius: 2px;\r
    padding: 5px;\r
    padding-left: 14px;\r
    margin-bottom: 0.5em;\r
    overflow-y: auto;\r
    color: hsl(from var(--reasoning-body-color) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_reasoning_details {\r
    margin-right: var(--mes-right-spacing);\r
}\r
\r
.mes_reasoning_details .mes_reasoning_summary {\r
    list-style: none;\r
    margin-right: calc(var(--mes-right-spacing) * -1);\r
}\r
\r
.mes_reasoning_details summary::-webkit-details-marker {\r
    display: none;\r
}\r
\r
.mes_reasoning *:last-child {\r
    margin-bottom: 0;\r
}\r
\r
.mes_reasoning_header_block {\r
    flex-grow: 1;\r
}\r
\r
.mes_reasoning_header {\r
    cursor: pointer;\r
    position: relative;\r
    user-select: none;\r
    margin: 0.5em 2px;\r
    padding: 7px 14px;\r
    padding-right: calc(0.7em + 14px);\r
    border-radius: 5px;\r
    background-color: var(--grey30);\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    align-items: baseline;\r
}\r
\r
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_header {\r
    cursor: default;\r
}\r
\r
\r
.mes_reasoning_header>.icon-svg {\r
    display: none;\r
}\r
\r
@supports not selector(:has(*)) {\r
    .mes_reasoning_details {\r
        display: none !important;\r
    }\r
}\r
\r
.mes_bias:empty,\r
.mes:not(.reasoning) .mes_reasoning_details,\r
.mes_reasoning_details:not([open]) .mes_reasoning_actions,\r
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning,\r
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning_header,\r
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning_actions .mes_button:not(.edit_button),\r
.mes_reasoning_details:not(:has(.reasoning_edit_textarea)) .mes_reasoning_actions .edit_button,\r
.mes_block:has(.edit_textarea):has(.reasoning_edit_textarea) .mes_reasoning_actions,\r
.mes.reasoning:has(.mes_reasoning_details[data-has-content="true"]) .mes_edit_add_reasoning,\r
.mes:has(.mes_reasoning_details .reasoning_edit_textarea) .mes_edit_add_reasoning,\r
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_arrow,\r
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning,\r
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_copy {\r
    display: none;\r
}\r
\r
.mes[data-reasoning-state="hidden"] .mes_edit_add_reasoning {\r
    background-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 33%, var(--SmartThemeBlurTintColor) 66%);\r
}\r
\r
\r
#chat:not([data-show-hidden-reasoning="true"]) .mes_reasoning_details:not([data-has-content="true"]):not(:has(.reasoning_edit_textarea)) {\r
    display: none;\r
}\r
\r
.mes_reasoning_details .mes_reasoning_arrow {\r
    position: absolute;\r
    top: 50%;\r
    right: 7px;\r
    transform: translateY(-50%);\r
    font-size: calc(var(--mainFontSize) * 0.7);\r
    width: calc(var(--mainFontSize) * 0.7);\r
    height: calc(var(--mainFontSize) * 0.7);\r
}\r
\r
.mes_reasoning_details:not([open]) .mes_reasoning_arrow {\r
    transform: translateY(-50%) rotate(180deg);\r
}\r
\r
.mes_reasoning_summary>span {\r
    margin-left: 0.5em;\r
}\r
\r
.mes_text i,\r
.mes_text em {\r
    color: var(--SmartThemeEmColor);\r
}\r
\r
.mes_reasoning i,\r
.mes_reasoning em {\r
    color: hsl(from var(--reasoning-em-color) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_text q i,\r
.mes_text q em {\r
    color: inherit;\r
}\r
\r
.mes_reasoning q i,\r
.mes_reasoning q em {\r
    color: hsl(from var(--SmartThemeQuoteColor) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_text u {\r
    color: var(--SmartThemeUnderlineColor);\r
}\r
\r
.mes_reasoning u {\r
    color: hsl(from var(--SmartThemeUnderlineColor) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_text q {\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
.mes_reasoning q {\r
    color: hsl(from var(--SmartThemeQuoteColor) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_text font[color] em,\r
.mes_text font[color] i,\r
.mes_text font[color] u,\r
.mes_text font[color] q,\r
.mes_reasoning font[color] em,\r
.mes_reasoning font[color] i,\r
.mes_reasoning font[color] u,\r
.mes_reasoning font[color] q {\r
    color: inherit;\r
}\r
\r
.mes_text rp {\r
    display: block;\r
}\r
\r
.mes_text blockquote,\r
.mes_reasoning blockquote {\r
    border-left: 3px solid var(--SmartThemeQuoteColor);\r
    padding-left: 10px;\r
    background-color: var(--black30a);\r
    margin: 0;\r
}\r
\r
.mes_text strong em,\r
.mes_text strong,\r
.mes_text h2,\r
.mes_text h1,\r
.mes_reasoning strong em,\r
.mes_reasoning strong,\r
.mes_reasoning h2,\r
.mes_reasoning h1 {\r
    font-weight: bold;\r
}\r
\r
.mes_text pre code,\r
.mes_reasoning pre code,\r
:where(.mes_tool_calls) pre code {\r
    position: relative;\r
    display: block;\r
    overflow-x: auto;\r
    padding: 1em;\r
}\r
\r
.mes_text img:not(.mes_img),\r
.mes_reasoning img:not(.mes_img) {\r
    max-width: 100%;\r
    max-height: var(--doc-height);\r
}\r
\r
.mes_reasoning_details[data-state="thinking"] .mes_reasoning .text_segment,\r
.mes_text .text_segment {\r
    animation-name: fade-in;\r
    animation-timing-function: ease-in-out;\r
\r
    animation-duration: 300ms;\r
}\r
\r
.mes .mes_timer,\r
.mes .mesIDDisplay,\r
.mes .tokenCounterDisplay {\r
    cursor: default;\r
    opacity: 0.7;\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    font-weight: 600;\r
    text-align: center;\r
}\r
\r
.mes_translate,\r
.sd_message_gen,\r
.mes_ghost,\r
.mes_narrate {\r
    display: none;\r
}\r
\r
.mes[is_system="true"] .mes_hide {\r
    display: none;\r
}\r
\r
.mes[is_system="false"] .mes_unhide {\r
    display: none;\r
}\r
\r
.mes[is_system="true"] .mes_ghost {\r
    display: flex;\r
}\r
\r
.mes .mes_media_gallery,\r
.mes .mes_media_list {\r
    display: none;\r
}\r
\r
.mes[data-media-display="gallery"] .mes_media_gallery,\r
.mes[data-media-display="list"] .mes_media_list {\r
    display: flex;\r
}\r
\r
small {\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.7;\r
}\r
\r
.mes.smallSysMes {\r
    padding: 5px !important;\r
    font-size: calc(var(--mainFontSize)* 0.9);\r
    text-align: center;\r
}\r
\r
.mes.smallSysMes pre {\r
    text-align: initial;\r
    word-break: break-all;\r
    margin-top: 5px;\r
}\r
\r
.mes.smallSysMes summary {\r
    cursor: pointer;\r
}\r
\r
.mes.smallSysMes .mes_text p:last-child {\r
    margin: 0;\r
}\r
\r
.mes.smallSysMes .mes_text {\r
    padding: 0 !important;\r
    text-align: center;\r
}\r
\r
.mes.smallSysMes .mes_block {\r
    margin-right: unset !important;\r
}\r
\r
.mes.smallSysMes:not(:has(.edit_textarea)) .ch_name {\r
    display: none;\r
}\r
\r
.mes.smallSysMes[data-message-role="tool"]:not(:has(.edit_textarea)) .ch_name {\r
    display: flex;\r
    position: absolute;\r
    inset-block-start: 5px;\r
    inset-inline-end: 5px;\r
    min-height: 0;\r
    z-index: 1;\r
}\r
\r
.mes.smallSysMes[data-message-role="tool"]:not(:has(.edit_textarea)) .ch_name > .mes_header_info {\r
    display: none;\r
}\r
\r
.mes.smallSysMes[data-message-role="tool"] .mes_buttons > :not(.mes_edit) {\r
    display: none;\r
}\r
\r
.mes.smallSysMes[data-message-role="tool"] .mes_text > details > summary {\r
    padding-inline-end: 2em;\r
}\r
\r
.mes.smallSysMes .mesAvatarWrapper {\r
    display: none;\r
    height: unset;\r
    min-height: unset;\r
}\r
\r
.mes_tool_calls {\r
    margin-bottom: 0.75em;\r
    padding-bottom: 0.5em;\r
    border-bottom: 1px solid var(--SmartThemeBorderColor);\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
.mes_tool_calls summary,\r
.mes.toolCall summary {\r
    cursor: pointer;\r
}\r
\r
.toolInvocationList,\r
.toolInvocation {\r
    display: grid;\r
    gap: 5px;\r
    margin-top: 8px;\r
    text-align: left;\r
}\r
\r
.toolInvocation + .toolInvocation {\r
    padding-top: 10px;\r
    border-top: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
.toolInvocationLabel {\r
    opacity: 0.7;\r
}\r
\r
.toolInvocation pre {\r
    margin: 0;\r
}\r
\r
code {\r
    font-family: var(--monoFontFamily);\r
    white-space: pre-wrap;\r
\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    background-color: var(--black70a);\r
    padding: 0 3px;\r
\r
    line-height: var(--mainFontSize);\r
    color: var(--white70a);\r
}\r
\r
kbd {\r
    display: inline-block;\r
    padding: 2px 4px;\r
    font-family: var(--monoFontFamily);\r
    white-space: nowrap;\r
\r
    background-color: rgba(255, 255, 255, 0.9);\r
    color: #333;\r
    border: 1px solid #b4b4b4;\r
    border-radius: 3px;\r
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.2), 0 2px 0 0 rgba(255, 255, 255, 0.7) inset;\r
    font-size: 90%;\r
    line-height: 1;\r
}\r
\r
samp {\r
    display: block;\r
    font-family: var(--monoFontFamily);\r
    white-space: pre-wrap;\r
    text-align: start;\r
    justify-content: left;\r
}\r
\r
hr {\r
    background-image: linear-gradient(90deg, var(--transparent), var(--SmartThemeBodyColor), var(--transparent));\r
    margin: 5px 0;\r
    height: 1px;\r
    min-height: 1px;\r
    border: 0;\r
    opacity: 0.2;\r
}\r
\r
#version_display {\r
    padding: 5px;\r
    opacity: 0.8;\r
}\r
\r
\r
\r
#top-bar {\r
    width: var(--sheldWidth);\r
    margin: 0 auto;\r
    left: 0;\r
    right: 0;\r
    display: inline-block;\r
    height: var(--bottomFormBlockSize);\r
    position: absolute;\r
\r
    box-shadow: 0 2px 20px 0 var(--black70a);\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    background-color: var(--SmartThemeBlurTintColor);\r
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    z-index: 3005;\r
}\r
\r
#sheld {\r
    display: flex;\r
    flex-direction: column;\r
\r
    height: calc(100vh - var(--topBarBlockSize) - 1px);\r
    height: calc(100dvh - var(--topBarBlockSize) - 1px);\r
    max-height: calc(100dvh - var(--topBarBlockSize) - 1px);\r
    overflow-x: hidden;\r
\r
    position: absolute;\r
    left: calc((100vw - var(--sheldWidth))/2);\r
    left: calc((100dvw - var(--sheldWidth))/2);\r
    top: var(--topBarBlockSize);\r
    margin: 0 auto;\r
    left: 0;\r
    right: 0;\r
    z-index: 30;\r
    min-height: 100px;\r
    min-width: 100px;\r
    width: var(--sheldWidth);\r
}\r
\r
.drag-grabber {\r
    position: absolute;\r
\r
    margin: 0px 5px;\r
    color: var(--SmartThemeBodyColor);\r
    z-index: 2000;\r
    text-align: center;\r
\r
    vertical-align: middle;\r
    right: 0px;\r
    top: 0px;\r
    opacity: 0.5;\r
    cursor: grab;\r
\r
    cursor: -moz-grab;\r
    cursor: -webkit-grab;\r
    display: none;\r
    filter: drop-shadow(0px 0px 0px black);\r
    transition: all var(--animation-duration-2x);\r
    font-size: calc(var(--mainFontSize)*1.3);\r
}\r
\r
.drag-grabber:hover {\r
    opacity: 1;\r
}\r
\r
body .panelControlBar {\r
    position: absolute;\r
    right: 5px;\r
    top: 5px;\r
    z-index: 2000;\r
    min-width: 55px;\r
    justify-content: flex-end;\r
    gap: 0px;\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.zoomed_avatar .panelControlBar {\r
    opacity: 0;\r
}\r
\r
.zoomed_avatar:hover .panelControlBar {\r
    opacity: 1;\r
}\r
\r
.panelControlBar .drag-grabber {\r
    position: unset;\r
}\r
\r
#sheldheader:active {\r
    cursor: grabbing;\r
    cursor: -moz-grabbing;\r
    cursor: -webkit-grabbing;\r
}\r
\r
.pull-tab {\r
    height: 10px;\r
    width: 10px;\r
    background-color: var(--SmartThemeEmColor);\r
    position: absolute;\r
    bottom: 0px;\r
    right: 0px;\r
    pointer-events: none;\r
    z-index: 2001;\r
}\r
\r
#chat {\r
    max-height: calc(100vh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));\r
    overflow-x: hidden;\r
    padding-bottom: 0;\r
    overflow-y: scroll;\r
    display: flex;\r
    bottom: 10px;\r
\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    background-color: var(--SmartThemeChatTintColor);\r
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
    flex-direction: column;\r
    z-index: 30;\r
    flex-grow: 1;\r
}\r
\r
#form_sheld {\r
    white-space: nowrap;\r
    width: 100%;\r
    margin: 1px auto 0 auto;\r
    z-index: 30;\r
}\r
\r
\r
#chat[data-tt-text-focus]:focus-within ~ #form_sheld {\r
    display: none;\r
}\r
\r
\r
@media only screen and (min-width: 1024px) and (-webkit-min-device-pixel-ratio: 2) and (pointer: fine) {\r
    #form_sheld {\r
        margin-bottom: 4px;\r
    }\r
}\r
\r
#send_form {\r
    display: flex;\r
    flex-wrap: wrap;\r
    align-items: center;\r
    width: 100%;\r
    margin: 0 auto 0 auto;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 0 0 10px 10px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
}\r
\r
\r
\r
#nonQRFormItems {\r
    padding: 0;\r
    border: 0;\r
    position: relative;\r
    background-position: center;\r
    display: flex;\r
    flex-direction: row;\r
    column-gap: 5px;\r
    font-size: var(--bottomFormIconSize);\r
    order: 25;\r
    width: 100%;\r
}\r
\r
#leftSendForm,\r
#rightSendForm {\r
    display: flex;\r
    flex-wrap: wrap;\r
}\r
\r
#leftSendForm {\r
    order: 1;\r
    padding-left: 2px;\r
\r
}\r
\r
#rightSendForm {\r
    order: 3;\r
    padding-right: 2px;\r
}\r
\r
#rightSendForm>div:not(.mes_stop),\r
#leftSendForm>div {\r
    width: var(--bottomFormBlockSize);\r
    height: var(--bottomFormBlockSize);\r
    margin: 0;\r
    border: none;\r
    cursor: pointer;\r
    opacity: 0.7;\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
#rightSendForm>div:hover,\r
#leftSendForm>div:hover {\r
    opacity: 1;\r
    filter: brightness(1.2);\r
}\r
\r
#send_but {\r
    order: 2;\r
}\r
\r
#mes_continue {\r
    order: 1;\r
}\r
\r
#mes_impersonate {\r
    order: 1;\r
}\r
\r
#send_form .mes_stop {\r
    display: none;\r
    order: 2;\r
    padding-right: 2px;\r
    place-self: center;\r
    cursor: pointer;\r
    transition: var(--animation-duration-2x);\r
    opacity: 0.7;\r
}\r
\r
\r
#form_sheld.isExecutingCommandsFromChatInput {\r
\r
    #send_but,\r
    #mes_continue {\r
        visibility: hidden;\r
        width: 0;\r
        height: 0;\r
        opacity: 0;\r
    }\r
\r
    #rightSendForm>div:not(.mes_send).stscript_btn {\r
\r
        &.stscript_pause,\r
        &.stscript_stop {\r
            display: flex;\r
        }\r
    }\r
\r
    &.script_paused {\r
        #rightSendForm>div:not(.mes_send).stscript_btn {\r
            &.stscript_pause {\r
                display: none;\r
            }\r
\r
            &.stscript_continue {\r
                display: flex;\r
            }\r
        }\r
    }\r
}\r
\r
@supports not selector(&) {\r
    .stscript_btn {\r
        display: none;\r
    }\r
}\r
\r
#rightSendForm>div:not(.mes_send) {\r
    &.stscript_btn {\r
        padding-right: 2px;\r
        place-self: center;\r
        cursor: pointer;\r
        transition: var(--animation-duration-2x);\r
        opacity: 1;\r
        display: none;\r
\r
        &.stscript_pause>.fa-solid {\r
            background-color: rgb(146, 190, 252);\r
        }\r
\r
        &.stscript_continue>.fa-solid {\r
            background-color: rgb(146, 190, 252);\r
        }\r
\r
        &.stscript_stop>.fa-solid {\r
            background-color: rgb(215, 136, 114);\r
        }\r
\r
        >.fa-solid {\r
            --toastInfoColor: #2F96B4;\r
            --progColor: rgba(0, 128, 0, 0.839);\r
            border-radius: 35%;\r
            border: 0 solid var(--progColor);\r
            aspect-ratio: 1 / 1;\r
            display: flex;\r
            color: rgb(24 24 24);\r
            font-size: 0.5em;\r
            height: var(--bottomFormIconSize);\r
            justify-content: center;\r
            align-items: center;\r
            box-shadow:\r
                0 0 0 var(--progColor),\r
                0 0 0 var(--progColor);\r
        }\r
    }\r
}\r
\r
#options_button {\r
    width: var(--bottomFormBlockSize);\r
    height: var(--bottomFormBlockSize);\r
    font-size: var(--bottomFormIconSize);\r
    margin: 0;\r
    border: none;\r
    position: relative;\r
    opacity: 0.7;\r
    cursor: pointer;\r
    z-index: 2001;\r
    margin-left: 10px;\r
    padding: 0;\r
    transition: var(--animation-duration-2x);\r
    display: flex;\r
    align-items: center;\r
    order: 2;\r
}\r
\r
.font-family-reset {\r
    font-family: var(--mainFontFamily);\r
    font-size: var(--mainFontSize);\r
    font-weight: 400;\r
}\r
\r
#options,\r
#extensionsMenu,\r
.popup .popper-modal {\r
    display: flex;\r
    z-index: 29999;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);\r
    flex-flow: column;\r
    border-radius: 10px;\r
    padding: 2px;\r
}\r
\r
#extensionsMenu,\r
.options-content {\r
    padding: 2px;\r
}\r
\r
.options-content,\r
.list-group {\r
    overflow: hidden;\r
    display: block;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    z-index: 2000;\r
    font-size: calc(var(--mainFontSize) * 1.1);\r
}\r
\r
#extensionsMenu,\r
#options .options-content {\r
    max-height: calc(100vh - calc(2 * var(--bottomFormBlockSize) + 10px));\r
    max-height: calc(100dvh - calc(2 * var(--bottomFormBlockSize) + 10px));\r
    overflow-y: auto;\r
}\r
\r
.options-content i,\r
.extensionsMenuExtensionButton {\r
    height: 20px;\r
    width: 20px;\r
    font-size: calc(var(--mainFontSize) * 1.1);\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    pointer-events: none;\r
}\r
\r
.options-content hr {\r
    margin: 0;\r
    padding: 0;\r
    border-top: 1px solid var(--SmartThemeBorderColor);\r
    background: none;\r
}\r
\r
#extensionsMenuButton {\r
    order: 4;\r
    padding: 1px;\r
}\r
\r
.options-content a,\r
#extensionsMenu>.extension_container>div,\r
#extensionsMenu>div:not(.extension_container),\r
.list-group>div,\r
.list-group .list-group-item,\r
#sd_dropdown .list-group span {\r
    color: var(--SmartThemeBodyColor);\r
    padding: 5px 5px;\r
    padding-bottom: 5px;\r
    text-decoration: none;\r
    display: flex;\r
    column-gap: 10px;\r
    cursor: pointer;\r
    align-items: baseline;\r
}\r
\r
#extensionsMenu>.extension_container>div,\r
#extensionsMenu>div:not(.extension_container),\r
.options-content a,\r
.list-group-item {\r
    opacity: 0.5;\r
}\r
\r
#extensionsMenu>.extension_container>div:hover,\r
#extensionsMenu>div:not(.extension_container):hover,\r
.options-content a:hover,\r
.list-group-item:hover {\r
    opacity: 1;\r
}\r
\r
.options-content a div:first-child {\r
    min-width: 20px;\r
}\r
\r
.options-content span {\r
    vertical-align: middle;\r
}\r
\r
.auto_hide {\r
    content-visibility: auto;\r
}\r
\r
@supports (content-visibility: auto) and (contain-intrinsic-block-size: auto 200px) {\r
\r
    #chat > .mes {\r
        contain-intrinsic-block-size: auto 200px;\r
    }\r
\r
\r
    #chat > .mes:not([data-tt-chat-end]) {\r
        content-visibility: auto;\r
        flex-shrink: 0;\r
    }\r
}\r
\r
#chat[data-tt-chat-surface="bounded"] {\r
    overflow-anchor: none;\r
}\r
\r
#chat[data-tt-chat-surface="bounded"] > .mes {\r
    content-visibility: visible;\r
    contain-intrinsic-block-size: none;\r
    flex-shrink: 0;\r
}\r
\r
#chat[data-tt-chat-surface="bounded"] > tt-chat-spacer {\r
    display: block;\r
    width: 100%;\r
    min-height: 0;\r
    flex: 0 0 auto;\r
    pointer-events: none;\r
}\r
\r
#chat[data-tt-chat-surface="bounded"][data-tt-chat-bootstrap="true"] > .mes,\r
#chat[data-tt-chat-surface="bounded"][data-tt-chat-bootstrap="true"] > tt-chat-spacer {\r
    visibility: hidden;\r
}\r
\r
.mes {\r
    display: flex;\r
    align-items: flex-start;\r
    padding: 10px 10px 0 10px;\r
    margin-top: 0;\r
    width: 100%;\r
    color: var(--SmartThemeBodyColor);\r
    position: relative;\r
}\r
\r
#chat .mes.selected {\r
\r
    background-color: rgb(102, 0, 0);\r
}\r
\r
#chat .style-pins {\r
    visibility: hidden;\r
    position: fixed;\r
    left: -9999px;\r
    top: -9999px;\r
    width: 0;\r
    height: 0;\r
    opacity: 0;\r
    pointer-events: none;\r
}\r
\r
.mes q:before,\r
.mes q:after {\r
    content: '';\r
\r
}\r
\r
.last_mes {\r
    margin-bottom: 0 !important;\r
\r
}\r
\r
.last_mes:has(.mes_text:empty):has(.mes_reasoning_details) .mes_reasoning:not(:empty) {\r
    margin-bottom: var(--mes-right-spacing);\r
}\r
\r
\r
\r
.mes {\r
    --swipeCounterHeight: 15px;\r
    --swipeCounterMargin: 5px;\r
}\r
\r
\r
\r
.slide {\r
    animation: slide calc(var(--slide-mes-x-duration, var(--animation-duration, 125ms))) ease-in-out forwards;\r
    -webkit-animation: slide calc(var(--slide-mes-x-duration, var(--animation-duration, 125ms))) ease-in-out forwards;\r
    will-change: transform;\r
}\r
\r
.swipe_right,\r
.swipe_left {\r
    width: 25px;\r
    height: 25px;\r
    opacity: 0.3;\r
    align-items: center;\r
    justify-content: center;\r
    z-index: 9999;\r
    grid-row-start: 2;\r
    font-size: 20px;\r
    cursor: pointer;\r
    align-self: center;\r
    pointer-events: auto;\r
}\r
\r
.swipe_left {\r
    position: absolute;\r
    bottom: calc(var(--swipeCounterHeight) + var(--swipeCounterMargin));\r
    flex-flow: column;\r
}\r
\r
.swipeRightBlock {\r
    position: absolute;\r
    right: 0;\r
    bottom: 0;\r
    pointer-events: none;\r
}\r
\r
.swipe_picker_header {\r
    position: sticky;\r
    top: 0;\r
    z-index: 1;\r
}\r
\r
.swipe_picker_popup .popup-body,\r
.swipe_picker_popup .popup-content {\r
    display: flex;\r
    flex-direction: column;\r
    min-height: 0;\r
    overflow: hidden;\r
}\r
\r
.swipes-counter {\r
    opacity: 0.3;\r
    color: var(--SmartThemeBodyColor);\r
    font-size: 12px;\r
    padding: 0 5px;\r
    font-family: var(--mainFontFamily);\r
    font-weight: 400;\r
    align-self: center;\r
    min-width: 40px;\r
    display: flex;\r
    justify-content: center;\r
    margin-bottom: var(--swipeCounterMargin);\r
    height: var(--swipeCounterHeight);\r
    pointer-events: auto;\r
}\r
\r
\r
body.swipeAllMessages .mes:not(.last_mes) .swipes-counter {\r
\r
    opacity: 0.3;\r
    display: flex;\r
}\r
\r
.swipes-counter.swipe-picker-enabled {\r
    cursor: pointer;\r
}\r
\r
.swipes-counter.swipe-picker-enabled:hover,\r
.swipes-counter.swipe-picker-enabled:focus-visible,\r
body.swipeAllMessages .mes:not(.last_mes) .swipes-counter.swipe-picker-enabled:hover,\r
body.swipeAllMessages .mes:not(.last_mes) .swipes-counter.swipe-picker-enabled:focus-visible {\r
    opacity: 0.7;\r
}\r
\r
.swipe_left {\r
    right: auto;\r
    left: 20px;\r
}\r
\r
.swipe_right {\r
    right: 5px;\r
    align-self: center;\r
    display: flex;\r
}\r
\r
\r
.last_swipe :is(.swipes-counter, .swipe_right) {\r
    opacity: 0.7;\r
\r
\r
    transition-duration: calc(var(--animation-duration-2x) * 0.7/0.3);\r
}\r
\r
.fade :is(.swipes-counter, .swipe_left, .swipe_right) {\r
\r
\r
\r
    transition: opacity calc(var(--animation-duration) * 2) ease-in;\r
\r
\r
    @supports (transition-behavior: allow-discrete) {\r
        transition:\r
            opacity var(--animation-duration-2x) ease-in,\r
            display var(--animation-duration-2x) ease-in,\r
            visibility var(--animation-duration-2x) ease-in;\r
        transition-behavior: allow-discrete;\r
    }\r
}\r
\r
\r
body:not(.swipeAllMessages) .mes:not(.last_mes) :is(.swipe_left, .swipe_right, .swipes-counter),\r
\r
.mes:not(.swipes_visible) .swipe_left,\r
\r
.mes:not(.swipes_visible, .last_swipe) :is(.swipe_right),\r
\r
body.hideAllSwipeButtons :is(.swipe_left, .swipe_right),\r
.swipes-counter[hidden],\r
.swipe_right[hidden],\r
.swipe_left[hidden] {\r
\r
    opacity: 0 !important;\r
\r
    visibility: hidden;\r
\r
    interactivity: inert;\r
    pointer-events: none;\r
}\r
\r
.ui-settings {\r
    display: flex;\r
    flex-direction: column;\r
    flex-grow: 1;\r
}\r
\r
#avatars-style .range-block-range,\r
#chat-display .range-block-range,\r
#sheld-width .range-block-range {\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
.range-block-range-and-counter {\r
    flex: 1;\r
    flex-wrap: nowrap;\r
    display: flex;\r
}\r
\r
.change_name {\r
    display: flex;\r
    flex-direction: row;\r
    gap: 5px;\r
}\r
\r
.add_avatar {\r
    border: var(--avatar-base-border-radius) solid var(--SmartThemeBodyColor);\r
    margin: var(--avatar-base-border-radius);\r
    cursor: pointer;\r
    transition: filter var(--animation-duration) ease-in-out;\r
}\r
\r
.add_avatar:hover {\r
    filter: drop-shadow(0px 0px 5px var(--SmartThemeQuoteColor));\r
}\r
\r
.avatar {\r
    width: var(--avatar-base-width);\r
    height: var(--avatar-base-height);\r
    border-radius: var(--avatar-base-border-radius-round);\r
    border-style: none;\r
    flex: 1;\r
    transition: var(--animation-duration-2x);\r
}\r
\r
.last_mes .mesAvatarWrapper {\r
    padding-bottom: var(--avatar-base-height);\r
}\r
\r
.mes .avatar {\r
    cursor: pointer;\r
}\r
\r
.hotswap {\r
    margin: 5px;\r
    justify-content: space-evenly;\r
}\r
\r
#HotSwapWrapper {\r
    justify-content: space-evenly;\r
}\r
\r
.avatar.interactable {\r
    opacity: 0.6;\r
}\r
\r
.avatar.interactable:hover {\r
    opacity: 1;\r
    background-color: transparent !important;\r
    cursor: pointer;\r
}\r
\r
.avatar.avatar_collage img {\r
    width: 100%;\r
    height: 100%;\r
    object-fit: cover;\r
    object-position: center;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
.avatar img {\r
    width: var(--avatar-base-width);\r
    height: var(--avatar-base-height);\r
    object-fit: cover;\r
    object-position: center center;\r
    border-radius: var(--avatar-base-border-radius-round);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
\r
    box-shadow: 0 0 5px var(--black50a);\r
}\r
\r
.bogus_folder_select .avatar,\r
.character_select .avatar,\r
.avatars_inline .avatar {\r
    flex: unset;\r
}\r
\r
.avatars_inline {\r
    display: flex;\r
    gap: 5px;\r
    flex-wrap: wrap;\r
    overflow: hidden;\r
    max-height: calc(var(--avatar-base-height) + 2 * var(--avatar-base-border-radius));\r
}\r
\r
.bogus_folder_select .avatar {\r
    justify-content: center;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    color: var(--SmartThemeBodyColor);\r
    outline-style: solid;\r
    outline-width: 1px;\r
    outline-color: var(--SmartThemeBorderColor);\r
}\r
\r
.avatars_inline_small .avatar,\r
.avatars_inline_small .avatar img {\r
    width: calc(var(--avatar-base-width) * var(--inline-avatar-small-factor));\r
    height: calc(var(--avatar-base-height) * var(--inline-avatar-small-factor));\r
}\r
\r
.avatars_inline_small {\r
    height: calc(var(--avatar-base-height) * var(--inline-avatar-small-factor) + 2 * var(--avatar-base-border-radius));\r
}\r
\r
.bogus_folder_select:not(.folder_closed) .bogus_folder_avatars_block {\r
    opacity: 1 !important;\r
}\r
\r
.avatars_inline .avatar {\r
    margin: calc(var(--avatar-base-border-radius));\r
}\r
\r
.avatars_inline .avatar:last-of-type {\r
    margin-right: calc(var(--avatar-base-border-radius));\r
}\r
\r
.avatars_multiline {\r
    max-height: fit-content;\r
    height: inherit;\r
}\r
\r
.mes_block {\r
    padding-top: 0;\r
    padding-left: 10px;\r
    width: 100%;\r
    overflow-x: hidden;\r
    overflow-y: clip;\r
}\r
\r
.mes_text,\r
.mes_reasoning {\r
    font-weight: 500;\r
    line-height: calc(var(--mainFontSize) + .5rem);\r
    max-width: 100%;\r
    overflow-wrap: anywhere;\r
}\r
\r
.mes_text {\r
    padding-left: 0;\r
    padding-top: 5px;\r
    padding-bottom: 5px;\r
    padding-right: var(--mes-right-spacing);\r
}\r
\r
.mes_text hr {\r
    opacity: 0.4;\r
}\r
\r
.mes_text.inline_media:not(:has(.edit_textarea)) {\r
    display: none;\r
}\r
\r
br {\r
    display: block;\r
    margin: 2px 0;\r
}\r
\r
.tt-codemirror-editor[data-search-open] {\r
    min-height: 160px;\r
}\r
\r
textarea {\r
    width: 100%;\r
    resize: vertical;\r
    display: block;\r
    background-color: var(--black30a);\r
    outline: none;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    color: var(--SmartThemeBodyColor);\r
    font-size: var(--mainFontSize);\r
    font-family: var(--mainFontFamily);\r
    padding: 5px 10px;\r
    max-height: 90vh;\r
    max-height: 90dvh;\r
}\r
\r
textarea.autoSetHeight {\r
    max-height: 50vh;\r
    max-height: 50dvh;\r
    field-sizing: content;\r
}\r
\r
input,\r
select,\r
button {\r
    font-family: var(--mainFontFamily), sans-serif;\r
    font-size: var(--mainFontSize);\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
#send_textarea {\r
    min-height: calc(var(--bottomFormBlockSize) + 2px);\r
    height: calc(var(--bottomFormBlockSize) + 2px);\r
    max-height: 50vh;\r
    max-height: 50dvh;\r
    word-wrap: break-word;\r
    resize: vertical;\r
    display: block;\r
    background-color: rgba(255, 0, 0, 0);\r
    border: 0;\r
    box-shadow: none;\r
    padding: 6px;\r
    font-family: var(--mainFontFamily);\r
    line-height: calc(var(--mainFontSize) * 1.2);\r
    margin: 0;\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
    flex: 1;\r
    order: 3;\r
    field-sizing: content;\r
\r
    --progColor: rgb(146, 190, 252);\r
    --progFlashColor: rgb(215, 136, 114);\r
    --progSuccessColor: rgb(81, 163, 81);\r
    --progErrorColor: rgb(189, 54, 47);\r
    --progAbortedColor: rgb(215, 136, 114);\r
    --progWidth: 3px;\r
    --progWidthClip: calc(var(--progWidth) + 2px);\r
    --prog: 0%;\r
    --progDone: 0;\r
    border-top: var(--progWidth) solid var(--progColor);\r
    clip-path: polygon(0% calc(var(--progDone) * var(--progWidthClip)),\r
            var(--prog) calc(var(--progDone) * var(--progWidthClip)),\r
            var(--prog) var(--progWidthClip),\r
            100% var(--progWidthClip),\r
            100% 100%,\r
            0% 100%);\r
    transition: clip-path var(--animation-duration-2x);\r
}\r
\r
#send_textarea:placeholder-shown {\r
    overflow: hidden;\r
}\r
\r
#send_textarea:focus-visible {\r
\r
    outline: none;\r
}\r
\r
#send_form:has(#send_textarea:focus-visible) {\r
    border-color: var(--interactable-outline-color-faint);\r
    outline: 1px solid var(--interactable-outline-color-faint);\r
}\r
\r
#nonQRFormItems {\r
    --tt-chat-input-expand-hit-size: clamp(20px, calc(var(--bottomFormIconSize) * 0.68), 24px);\r
    --tt-chat-input-expand-mark-size: clamp(11px, calc(var(--bottomFormIconSize) * 0.42), 14px);\r
    --tt-chat-input-expand-stroke: clamp(1.5px, calc(var(--mainFontSize) * 0.11), 2px);\r
}\r
\r
#send_textarea.tt-chat-input--has-expand {\r
    padding-right: calc(var(--tt-chat-input-expand-hit-size) + 5px);\r
}\r
\r
.tt-chat-input-expand-corner {\r
    position: absolute;\r
    top: calc(var(--tt-chat-input-expand-top-offset, 0px) + max(4px, calc(var(--progWidth, 3px) + 3px)));\r
    right: calc(var(--tt-chat-input-expand-right-offset, 0px) + 6px);\r
    width: var(--tt-chat-input-expand-hit-size);\r
    height: var(--tt-chat-input-expand-hit-size);\r
    margin: 0;\r
    padding: 0;\r
    border: 0;\r
    color: var(--SmartThemeBodyColor);\r
    background: transparent;\r
    opacity: 0.52;\r
    cursor: pointer;\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    z-index: 1;\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
.tt-chat-input-expand-corner[hidden] {\r
    display: none;\r
}\r
\r
.tt-chat-input-expand-corner__mark {\r
    position: relative;\r
    width: var(--tt-chat-input-expand-mark-size);\r
    height: var(--tt-chat-input-expand-mark-size);\r
    pointer-events: none;\r
}\r
\r
.tt-chat-input-expand-corner__mark::before,\r
.tt-chat-input-expand-corner__mark::after {\r
    content: '';\r
    position: absolute;\r
    width: 42%;\r
    height: 42%;\r
    border-color: currentColor;\r
    border-style: solid;\r
    border-radius: 1px;\r
}\r
\r
.tt-chat-input-expand-corner__mark::before {\r
    top: 0;\r
    right: 0;\r
    border-width: var(--tt-chat-input-expand-stroke) var(--tt-chat-input-expand-stroke) 0 0;\r
}\r
\r
.tt-chat-input-expand-corner__mark::after {\r
    bottom: 0;\r
    left: 0;\r
    border-width: 0 0 var(--tt-chat-input-expand-stroke) var(--tt-chat-input-expand-stroke);\r
}\r
\r
.tt-chat-input-expand-corner:hover,\r
.tt-chat-input-expand-corner:focus-visible {\r
    opacity: 0.88;\r
    filter: brightness(1.2);\r
}\r
\r
.tt-chat-input-expand-corner:focus-visible {\r
    outline: 1px solid var(--interactable-outline-color-faint);\r
    outline-offset: -2px;\r
}\r
\r
.tt-chat-input-editor {\r
    --tt-chat-input-editor-margin: 16px;\r
    --tt-chat-input-editor-width: calc(100vw - var(--tt-chat-input-editor-margin) * 2);\r
    --tt-chat-input-editor-height: calc(var(--doc-height) - var(--tt-chat-input-editor-margin) * 2);\r
\r
    width: min(920px, var(--tt-chat-input-editor-width));\r
    width: min(920px, calc(100dvw - var(--tt-chat-input-editor-margin) * 2));\r
    height: min(720px, var(--tt-chat-input-editor-height));\r
    max-width: min(920px, var(--tt-chat-input-editor-width));\r
    max-width: min(920px, calc(100dvw - var(--tt-chat-input-editor-margin) * 2));\r
    max-height: min(720px, var(--tt-chat-input-editor-height));\r
    min-width: min(560px, var(--tt-chat-input-editor-width));\r
    min-height: min(320px, var(--tt-chat-input-editor-height));\r
    margin: auto;\r
    padding: 0;\r
    color: var(--SmartThemeBodyColor);\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 8px;\r
    box-shadow: 0 0 16px var(--black70a);\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));\r
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));\r
    overflow: hidden;\r
}\r
\r
.tt-chat-input-editor::backdrop {\r
    background-color: var(--black50a);\r
    backdrop-filter: blur(2px);\r
    -webkit-backdrop-filter: blur(2px);\r
}\r
\r
.tt-chat-input-editor__surface {\r
    height: 100%;\r
    min-height: 0;\r
    display: flex;\r
    flex-direction: column;\r
    overflow: hidden;\r
}\r
\r
.tt-chat-input-editor__header {\r
    flex: 0 0 auto;\r
    min-height: var(--bottomFormBlockSize);\r
    display: flex;\r
    align-items: center;\r
    justify-content: space-between;\r
    gap: 8px;\r
    padding: 4px 6px 4px 10px;\r
    border-bottom: 1px solid var(--SmartThemeBorderColor);\r
    background-color: var(--SmartThemeChatTintColor);\r
}\r
\r
.tt-chat-input-editor__title {\r
    min-width: 0;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
    font-weight: 600;\r
    opacity: 0.9;\r
}\r
\r
.tt-chat-input-editor__actions {\r
    flex: 0 0 auto;\r
    display: flex;\r
    align-items: center;\r
    gap: 6px;\r
}\r
\r
.tt-chat-input-editor__button.menu_button {\r
    margin: 0;\r
    min-width: var(--bottomFormBlockSize);\r
    height: var(--bottomFormBlockSize);\r
    padding: 0;\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
}\r
\r
.tt-chat-input-editor__button--send.menu_button {\r
    filter: brightness(1.08);\r
}\r
\r
.tt-chat-input-editor .tt-chat-input-editor__textarea {\r
    flex: 1 1 auto;\r
    min-height: 0;\r
    width: 100%;\r
    height: auto;\r
    margin: 0;\r
    padding: 12px;\r
    resize: none;\r
    border: 0;\r
    border-radius: 0;\r
    box-shadow: none;\r
    background-color: transparent;\r
    line-height: 1.35;\r
    overflow: auto;\r
    overscroll-behavior: contain;\r
    -webkit-overflow-scrolling: touch;\r
}\r
\r
.tt-chat-input-editor .tt-chat-input-editor__textarea:focus-visible {\r
    outline: none;\r
}\r
\r
@media screen and (max-width: 1000px) {\r
    .tt-chat-input-editor {\r
        min-width: 0;\r
        min-height: 0;\r
        margin: 0;\r
        border-radius: 0;\r
    }\r
\r
    .tt-chat-input-editor__header {\r
        min-height: calc(var(--bottomFormBlockSize) + 4px);\r
        padding: 4px 6px 4px 8px;\r
    }\r
\r
    .tt-chat-input-editor .tt-chat-input-editor__textarea {\r
        padding: 10px;\r
    }\r
}\r
\r
#form_sheld.isExecutingCommandsFromChatInput.script_paused #send_textarea {\r
    animation-name: script_progress_pulse;\r
    animation-duration: 1500ms;\r
    animation-timing-function: ease-in-out;\r
    animation-delay: 0s;\r
    animation-iteration-count: infinite;\r
}\r
\r
#form_sheld.script_success #send_textarea {\r
    border-top-color: var(--progSuccessColor);\r
}\r
\r
#form_sheld.script_error #send_textarea {\r
    border-top-color: var(--progErrorColor);\r
}\r
\r
#form_sheld.script_aborted #send_textarea {\r
    border-top-color: var(--progAbortedColor);\r
}\r
\r
.autoComplete-wrap {\r
    --targetOffset: 0;\r
    --direction: column;\r
    --leftOffset: 1vw;\r
    --rightOffset: 1vw;\r
    display: flex;\r
    flex-direction: var(--direction);\r
    position: absolute;\r
    left: var(--leftOffset);\r
    right: var(--rightOffset);\r
    z-index: 10000;\r
    pointer-events: none;\r
\r
    .autoComplete {\r
        pointer-events: all;\r
    }\r
\r
\r
    &.isFloating {\r
        --direction: row;\r
        left: 0;\r
        right: 0;\r
\r
        &:before {\r
            content: "";\r
            flex: 0 1 calc(var(--targetOffset) * 1px);\r
            display: block;\r
            pointer-events: none;\r
        }\r
\r
        .autoComplete {\r
            flex: 0 0 auto;\r
            width: 50vw;\r
        }\r
\r
\r
        &[data-macros-autocomplete-style="small"] .autoComplete {\r
            width: 33vw;\r
            max-width: 700px;\r
            min-width: 250px;\r
        }\r
\r
        &:after {\r
            content: "";\r
            flex: 1 1 0;\r
            display: block;\r
            pointer-events: none;\r
        }\r
    }\r
}\r
\r
.autoComplete-detailsWrap {\r
    --targetOffset: 0;\r
    --rightOffset: 1vw;\r
    --bottomOffset: 0;\r
    --leftOffset: 74vw;\r
    display: flex;\r
    flex-direction: column;\r
    position: absolute;\r
    top: 5vh;\r
    right: var(--rightOffset);\r
    bottom: var(--bottomOffset);\r
    left: var(--leftOffset);\r
    z-index: 10000;\r
    pointer-events: none;\r
\r
    &:before {\r
        content: "";\r
        flex: 0 1 calc(var(--targetOffset) * 1px - 5vh);\r
        display: block;\r
    }\r
\r
    .autoComplete-details {\r
        flex: 0 0 auto;\r
        max-height: 80vh;\r
        pointer-events: all;\r
    }\r
\r
    &:after {\r
        content: "";\r
        flex: 1 1 0;\r
        display: block;\r
    }\r
\r
    &.isFloating {\r
        flex-direction: row;\r
        left: 0;\r
        right: 0;\r
\r
        .autoComplete-details {\r
            max-height: unset;\r
            width: 25vw;\r
        }\r
\r
\r
        &[data-macros-autocomplete-style="small"] .autoComplete-details {\r
            width: 33vw;\r
            max-width: 700px;\r
            min-width: 250px;\r
        }\r
\r
        &[data-macros-autocomplete-style="small"] {\r
            &.left {\r
                &:before {\r
                    flex: 0 1 calc(var(--targetOffset) * 1px - 33vw);\r
                }\r
\r
                &:after {\r
                    flex: 1 0 auto;\r
                    max-width: 33vw;\r
                }\r
            }\r
\r
            &.right {\r
                &:before {\r
                    flex: 0 0 calc(var(--targetOffset) * 1px + 33vw);\r
                }\r
            }\r
\r
            &.full {\r
                .autoComplete-details {\r
                    max-width: 33vw;\r
                }\r
            }\r
        }\r
\r
        &.left {\r
            &:before {\r
                flex: 0 1 calc(var(--targetOffset) * 1px - 25vw);\r
            }\r
\r
            &:after {\r
                flex: 1 0 auto;\r
                max-width: 50vw;\r
            }\r
        }\r
\r
        &.right {\r
            &:before {\r
                flex: 0 0 calc(var(--targetOffset) * 1px + 50vw);\r
            }\r
        }\r
\r
        &.full {\r
            &:before {\r
                content: "";\r
                flex: 0 1 calc(var(--targetOffset) * 1px);\r
                display: block;\r
            }\r
\r
            .autoComplete-details {\r
                flex: 0 0 auto;\r
                max-width: 50vw;\r
                width: unset;\r
            }\r
\r
            &:after {\r
                content: "";\r
                flex: 1 1 0;\r
                display: block;\r
            }\r
        }\r
    }\r
}\r
\r
\r
body[data-stscript-style="dark"] {\r
    --ac-style-color-border: rgba(69 69 69 / 1);\r
    --ac-style-color-background: rgba(32 32 32 / 1);\r
    --ac-style-color-text: rgba(204 204 204 / 1);\r
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);\r
    --ac-style-color-matchedText: rgba(108 171 251 / 1);\r
    --ac-style-color-selectedBackground: rgba(32 57 92 / 1);\r
    --ac-style-color-selectedText: rgba(255 255 255 / 1);\r
    --ac-style-color-notSelectableBackground: rgb(65, 78, 95);\r
    --ac-style-color-notSelectableText: rgba(255 255 255 / 1);\r
    --ac-style-color-hoveredBackground: rgba(43 45 46 / 1);\r
    --ac-style-color-hoveredText: rgba(204 204 204 / 1);\r
    --ac-style-color-argName: rgba(171 209 239 / 1);\r
    --ac-style-color-type: rgba(131 199 177 / 1);\r
    --ac-style-color-cmd: rgba(219 219 173 / 1);\r
    --ac-style-color-symbol: rgba(115 156 211 / 1);\r
    --ac-style-color-string: rgba(190 146 122 / 1);\r
    --ac-style-color-number: rgba(188 205 170 / 1);\r
    --ac-style-color-variable: rgba(131 193 252 / 1);\r
    --ac-style-color-variableLanguage: rgba(98 160 251 / 1);\r
    --ac-style-color-punctuation: rgba(242 214 48 / 1);\r
    --ac-style-color-punctuationL1: rgba(195 118 210 / 1);\r
    --ac-style-color-punctuationL2: rgba(98 160 251 / 1);\r
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);\r
    --ac-style-color-comment: rgba(122 151 90 / 1);\r
    --ac-style-color-keyword: rgba(182 137 190 / 1);\r
}\r
\r
body[data-stscript-style="light"] {\r
    --ac-style-color-border: rgba(200 200 200 / 1);\r
    --ac-style-color-background: rgba(248 248 248 / 1);\r
    --ac-style-color-text: rgba(59 59 59 / 1);\r
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);\r
    --ac-style-color-matchedText: rgba(61 104 188 / 1);\r
    --ac-style-color-selectedBackground: rgba(232 232 232 / 1);\r
    --ac-style-color-selectedText: rgba(0 0 0 / 1);\r
    --ac-style-color-notSelectableBackground: rgba(232 232 232 / 1);\r
    --ac-style-color-notSelectableText: rgb(83, 83, 83);\r
    --ac-style-color-hoveredBackground: rgba(242 242 242 / 1);\r
    --ac-style-color-hoveredText: rgba(59 59 59 / 1);\r
    --ac-style-color-argName: rgba(16 24 125 / 1);\r
    --ac-style-color-type: rgba(80 127 152 / 1);\r
    --ac-style-color-cmd: rgba(113 94 43 / 1);\r
    --ac-style-color-symbol: rgba(36 37 249 / 1);\r
    --ac-style-color-string: rgba(139 31 24 / 1);\r
    --ac-style-color-number: rgba(76 132 91 / 1);\r
    --ac-style-color-variable: rgba(16 24 125 / 1);\r
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);\r
    --ac-style-color-comment: rgba(70 126 26 / 1);\r
    --ac-style-color-keyword: rgba(182 137 190 / 1);\r
}\r
\r
body[data-stscript-style="theme"] {\r
    --ac-style-color-border: var(--SmartThemeBorderColor);\r
    --ac-style-color-background: var(--SmartThemeBlurTintColor);\r
    --ac-style-color-text: var(--SmartThemeEmColor);\r
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);\r
    --ac-style-color-matchedText: var(--SmartThemeQuoteColor);\r
    --ac-style-color-selectedBackground: color-mix(in srgb, rgb(128 128 128) 75%, var(--SmartThemeChatTintColor));\r
    --ac-style-color-selectedText: var(--SmartThemeBodyColor);\r
    --ac-style-color-notSelectableBackground: color-mix(in srgb, rgb(128 128 128) 50%, var(--SmartThemeChatTintColor));\r
    --ac-style-color-notSelectableText: var(--SmartThemeBodyColor);\r
    --ac-style-color-hoveredBackground: color-mix(in srgb, rgb(128 128 128) 30%, var(--SmartThemeChatTintColor));\r
    --ac-style-color-hoveredText: var(--SmartThemeEmColor);\r
    --ac-style-color-argName: rgba(171 209 239 / 1);\r
    --ac-style-color-type: rgba(131 199 177 / 1);\r
    --ac-style-color-cmd: rgba(219 219 173 / 1);\r
    --ac-style-color-symbol: rgba(115 156 211 / 1);\r
    --ac-style-color-string: rgba(190 146 122 / 1);\r
    --ac-style-color-variable: rgba(131 193 252 / 1);\r
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);\r
    --ac-style-color-comment: rgba(122 151 90 / 1);\r
    --ac-style-color-keyword: rgba(182 137 190 / 1);\r
}\r
\r
body {\r
    --ac-font-scale: 0.8;\r
}\r
\r
.autoComplete,\r
.autoComplete-details {\r
    --ac-color-border: var(--ac-style-color-border, rgba(69 69 69 / 1));\r
    --ac-color-background: var(--ac-style-color-background, rgba(32 32 32 / 1));\r
    --ac-color-text: var(--ac-style-color-text, rgba(204 204 204 / 1));\r
    --ac-color-matchedBackground: var(--ac-style-color-matchedBackground, rgba(0 0 0 / 0));\r
    --ac-color-matchedText: var(--ac-style-color-matchedText, rgba(108 171 251 / 1));\r
    --ac-color-selectedBackground: var(--ac-style-color-selectedBackground, rgba(32 57 92 / 1));\r
    --ac-color-selectedText: var(--ac-style-color-selectedText, rgba(255 255 255 / 1));\r
    --ac-color-notSelectableBackground: var(--ac-style-color-notSelectableBackground, rgb(60, 73, 92));\r
    --ac-color-notSelectableText: var(--ac-style-color-notSelectableText, rgba(255 255 255 / 1));\r
    --ac-color-hoveredBackground: var(--ac-style-color-hoveredBackground, rgba(43 45 46 / 1));\r
    --ac-color-hoveredText: var(--ac-style-color-hoveredText, rgba(204 204 204 / 1));\r
    --ac-color-argName: var(--ac-style-color-argName, rgba(171 209 239 / 1));\r
    --ac-color-type: var(--ac-style-color-type, rgba(131 199 177 / 1));\r
    --ac-color-cmd: var(--ac-style-color-cmd, rgba(219 219 173 / 1));\r
    --ac-color-symbol: var(--ac-style-color-symbol, rgba(115 156 211 / 1));\r
    --ac-color-string: var(--ac-style-color-string, rgba(190 146 122 / 1));\r
    --ac-color-number: var(--ac-style-color-number, rgba(188 205 170 / 1));\r
    --ac-color-variable: var(--ac-style-color-variable, rgba(131 193 252 / 1));\r
    --ac-color-variableLanguage: var(--ac-style-color-variableLanguage, rgba(98 160 251 / 1));\r
    --ac-color-punctuation: var(--ac-style-color-punctuation, rgba(242 214 48 / 1));\r
    --ac-color-punctuationL1: var(--ac-style-color-punctuationL1, rgba(195 118 210 / 1));\r
    --ac-color-punctuationL2: var(--ac-style-color-punctuationL2, rgba(98 160 251 / 1));\r
    --ac-color-currentParenthesis: var(--ac-style-color-currentParenthesis, rgba(195 118 210 / 1));\r
    --ac-color-comment: var(--ac-style-color-comment, rgba(122 151 90 / 1));\r
    --ac-color-keyword: var(--ac-style-color-keyword, rgba(182 137 190 / 1));\r
\r
    font-size: calc(var(--ac-font-scale) * 1em);\r
\r
    --bottom: 50vh;\r
    background: var(--ac-color-background);\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    border: 1px solid var(--ac-color-border);\r
    border-radius: 3px;\r
    color: var(--ac-color-text);\r
    max-height: calc(95vh - var(--bottom));\r
    list-style: none;\r
    margin: 0px;\r
    overflow: auto;\r
    padding: 0px;\r
    padding-bottom: 1px;\r
    line-height: 1.2;\r
    text-align: left;\r
    z-index: 10000;\r
\r
    * {\r
        text-shadow: none;\r
    }\r
}\r
\r
body[data-stscript-style] .autoComplete [data-option-type] {\r
    &[data-option-type="enum"] .type {\r
        color: var(--ac-color-string);\r
    }\r
\r
    &[data-option-type="command"] .type {\r
        color: var(--ac-color-cmd);\r
    }\r
\r
    &[data-option-type="namedArgument"] .type {\r
        color: var(--ac-color-argName);\r
    }\r
\r
    &[data-option-type="variable"] .type {\r
        color: var(--ac-color-punctuationL1);\r
    }\r
\r
    &[data-option-type="qr"] .type {\r
        color: var(--ac-color-variable);\r
    }\r
\r
    &[data-option-type="macro"] .type {\r
        color: var(--ac-color-variableLanguage);\r
    }\r
\r
    &[data-option-type="number"] .type {\r
        color: var(--ac-color-number);\r
    }\r
\r
    &[data-option-type="name"] .type {\r
        color: var(--ac-color-type);\r
    }\r
}\r
\r
body[data-stscript-style] .hljs.language-stscript {\r
    * {\r
        text-shadow: none !important;\r
    }\r
\r
    text-shadow: none !important;\r
\r
    background-color: var(--ac-style-color-background);\r
    color: var(--ac-style-color-text);\r
\r
    .hljs-title.function_ {\r
        color: var(--ac-style-color-cmd);\r
    }\r
\r
    .hljs-title.function_.invoke__ {\r
        color: var(--ac-style-color-cmd);\r
    }\r
\r
    .hljs-string {\r
        color: var(--ac-style-color-string);\r
    }\r
\r
    .hljs-number {\r
        color: var(--ac-style-color-number);\r
    }\r
\r
    .hljs-variable {\r
        color: var(--ac-style-color-variable);\r
    }\r
\r
    .hljs-variable.language_ {\r
        color: var(--ac-style-color-variableLanguage);\r
    }\r
\r
    .hljs-property {\r
        color: var(--ac-style-color-argName);\r
    }\r
\r
    .hljs-punctuation {\r
        color: var(--ac-style-color-punctuation);\r
    }\r
\r
    .hljs-comment {\r
        color: var(--ac-style-color-comment);\r
    }\r
\r
    .hljs-abort {\r
        color: var(--ac-style-color-abort, #e38e23);\r
        font-weight: bold;\r
    }\r
\r
    .hljs-keyword {\r
        color: var(--ac-style-color-keyword);\r
        font-weight: bold;\r
    }\r
\r
    .hljs-pipe {\r
        color: var(--ac-style-color-punctuation);\r
    }\r
\r
    .hljs-pipebreak {\r
        color: var(--ac-style-color-type);\r
    }\r
\r
    .hljs-closure {\r
        >.hljs-punctuation {\r
            color: var(--ac-style-color-punctuation);\r
        }\r
\r
        .hljs-closure {\r
            >.hljs-punctuation {\r
                color: var(--ac-style-color-punctuationL1);\r
            }\r
\r
            .hljs-closure {\r
                >.hljs-punctuation {\r
                    color: var(--ac-style-color-punctuationL2);\r
                }\r
\r
                .hljs-closure {\r
                    >.hljs-punctuation {\r
                        color: var(--ac-style-color-punctuation);\r
                    }\r
\r
                    .hljs-closure {\r
                        >.hljs-punctuation {\r
                            color: var(--ac-style-color-punctuationL1);\r
                        }\r
\r
                        .hljs-closure {\r
                            >.hljs-punctuation {\r
                                color: var(--ac-style-color-punctuationL2);\r
                            }\r
                        }\r
                    }\r
                }\r
            }\r
        }\r
    }\r
}\r
\r
.autoComplete {\r
    padding-bottom: 1px;\r
    display: grid;\r
    grid-template-columns: 0fr auto minmax(50%, 1fr);\r
    align-items: center;\r
    max-height: calc(95vh - var(--bottom));\r
    container-type: inline-size;\r
\r
    >.item {\r
        cursor: pointer;\r
        padding: 3px;\r
        text-shadow: none;\r
        display: flex;\r
        gap: 0.5em;\r
        display: contents;\r
\r
        >.stopgap {\r
            opacity: 0.75;\r
            display: none;\r
        }\r
\r
        @container (max-width: 80em) {\r
            .specs {\r
                grid-column: 2 / 4;\r
            }\r
\r
            >.help {\r
                grid-column: 2 / 4;\r
                padding-left: 1em;\r
                opacity: 0.75;\r
                height: auto;\r
            }\r
\r
            >.stopgap {\r
                display: inline-block;\r
            }\r
        }\r
\r
        &.blank {\r
            display: block;\r
            grid-column: 1 / 4;\r
        }\r
\r
        &:hover>* {\r
            background-color: var(--ac-color-hoveredBackground);\r
            color: var(--ac-color-hoveredText);\r
        }\r
\r
        &.selected>* {\r
            background-color: var(--ac-color-selectedBackground);\r
            color: var(--ac-color-selectedText);\r
        }\r
\r
        &.selected.not-selectable>* {\r
            background-color: var(--ac-color-notSelectableBackground);\r
            color: var(--ac-color-notSelectableText);\r
        }\r
\r
        >* {\r
            height: 100%;\r
        }\r
\r
        >:not(:first-child) {\r
            padding-left: 0.5em;\r
        }\r
\r
        >.type {\r
            flex: 0 0 auto;\r
            display: inline-flex;\r
            justify-content: center;\r
            width: 2.25em;\r
            font-size: 0.8em;\r
            text-align: center;\r
\r
            white-space: nowrap;\r
            font-family: var(--monoFontFamily);\r
            line-height: calc(1.2em / 0.8);\r
\r
        }\r
\r
        >.specs {\r
            align-items: flex-start;\r
\r
            >.name {\r
                >.matched {\r
                    background-color: var(--ac-color-matchedBackground);\r
                    color: var(--ac-color-matchedText);\r
                    font-weight: bold;\r
                }\r
            }\r
\r
            >.body {\r
                flex-wrap: wrap;\r
                column-gap: 0.5em;\r
\r
                >.arguments {\r
                    display: contents;\r
                    height: 100%;\r
                }\r
            }\r
        }\r
\r
        >.help {\r
            height: 100%;\r
\r
            >.helpContent {\r
                text-overflow: ellipsis;\r
                overflow: hidden;\r
                font-size: 0.9em;\r
                white-space: nowrap;\r
                line-height: 1.2;\r
                max-height: 1.2em;\r
                display: block;\r
\r
                >* {\r
                    display: contents;\r
                }\r
            }\r
        }\r
    }\r
}\r
\r
.autoComplete-details {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 0.5em;\r
\r
    >.specs {\r
        cursor: default;\r
        flex-direction: column;\r
        padding: 0.25em 0.25em 0.5em 0.25em;\r
        border-bottom: 1px solid var(--ac-color-border);\r
\r
        >.head {\r
            display: flex;\r
            gap: 0.5em;\r
        }\r
\r
        >.head>.name,\r
        >.name {\r
            flex: 1 1 auto;\r
            font-weight: bold;\r
            color: var(--ac-color-text);\r
            cursor: help;\r
\r
            &:hover {\r
                text-decoration: 1px dotted underline;\r
            }\r
        }\r
\r
        >.head>.rawQuotes {\r
            padding: 0 0.5em;\r
            cursor: help;\r
\r
            &:hover {\r
                text-decoration: 1px dotted underline;\r
            }\r
        }\r
\r
        >.head>.source {\r
            padding: 0 0.5em;\r
            cursor: help;\r
            display: flex;\r
            align-items: center;\r
            gap: 0.5em;\r
\r
            &.isThirdParty.isExtension {\r
                color: #F89406;\r
            }\r
\r
            &.isCore {\r
                color: transparent;\r
\r
                &.isExtension {\r
                    color: #51A351;\r
                }\r
\r
                &:after {\r
                    content: '';\r
                    order: -1;\r
                    height: 14px;\r
                    aspect-ratio: 1 / 1;\r
                    background-image: ;\r
                    background-size: contain;\r
                    background-repeat: no-repeat;\r
                }\r
            }\r
\r
            &:hover {\r
                text-decoration: 1px dotted underline;\r
            }\r
        }\r
\r
        >.body {\r
            flex-direction: column;\r
            gap: 0.5em;\r
\r
            >.arguments {\r
                margin: 0;\r
                padding-left: 1.25em;\r
\r
                >.argumentItem::marker {\r
                    color: color-mix(in srgb, var(--ac-color-text), var(--ac-style-color-background));\r
                }\r
\r
                .argumentSpec {\r
                    display: flex;\r
                    gap: 0.5em;\r
\r
                    .argument-default {\r
                        &:before {\r
                            content: " = ";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        color: var(--ac-color-string);\r
                    }\r
                }\r
\r
                .argument {\r
                    cursor: help;\r
\r
                    &:hover:not(:has(.argument-name:hover, .argument-types:hover, .argument-enums:hover)) {\r
                        text-decoration: 1px dotted underline;\r
                    }\r
                }\r
\r
                .argument-name,\r
                .argument-types,\r
                .argument-enums,\r
                .argument-default {\r
                    cursor: help;\r
\r
                    &:hover {\r
                        text-decoration: 1px dotted underline;\r
                    }\r
                }\r
\r
                .argument.optional+.argument-description:before,\r
                .argumentSpec:has(.argument.optional)+.argument-description:before {\r
                    content: "(optional) ";\r
                    color: var(--ac-color-text);\r
                    opacity: 0.5;\r
                }\r
\r
                .argument-description {\r
                    margin-left: 0.5em;\r
                    font-family: var(--mainFontFamily);\r
                    font-size: 0.9em;\r
                }\r
            }\r
\r
            .returns {\r
                cursor: help;\r
\r
                &:hover {\r
                    text-decoration: 1px dotted underline;\r
                }\r
            }\r
        }\r
    }\r
\r
    >.help {\r
        padding: 0 0.5em 0.5em 0.5em;\r
\r
        div {\r
            margin-block-end: 1em;\r
        }\r
\r
        ul {\r
            margin: 0;\r
            padding-left: 1.5em;\r
        }\r
\r
        pre {\r
            margin: 0;\r
\r
            >code {\r
                display: block;\r
                padding: 1px;\r
                tab-size: 4;\r
            }\r
        }\r
    }\r
\r
    >.aliases {\r
        padding: 0 0.5em 0.5em 0.5em;\r
\r
        &:before {\r
            content: '(alias: ';\r
        }\r
\r
        >.alias {\r
            font-family: var(--monoFontFamily);\r
\r
            &+.alias:before {\r
                content: ', ';\r
            }\r
        }\r
\r
        &:after {\r
            content: ')';\r
        }\r
    }\r
}\r
\r
.autoComplete>.item,\r
.autoComplete-details {\r
    >.specs {\r
        display: flex;\r
        gap: 0.5em;\r
\r
        >.name {\r
            font-family: var(--monoFontFamily);\r
            white-space: nowrap;\r
\r
        }\r
\r
        >.body {\r
            display: flex;\r
\r
            >.arguments {\r
                font-family: var(--monoFontFamily);\r
\r
                .argument {\r
                    white-space: nowrap;\r
\r
                    &.namedArgument {\r
                        &:before {\r
                            content: "[";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &:after {\r
                            content: "]";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &.optional:after {\r
                            content: "]?";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        >.argument-name {\r
                            color: var(--ac-color-argName);\r
                        }\r
                    }\r
\r
                    &.unnamedArgument {\r
                        &:before {\r
                            content: "(";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &.multiple:before {\r
                            content: "...(";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &:after {\r
                            content: ")";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &.optional:after {\r
                            content: ")?";\r
                            color: var(--ac-color-text);\r
                        }\r
                    }\r
\r
                    >.argument-name+.argument-types:before {\r
                        content: "=";\r
                        color: var(--ac-color-text);\r
                    }\r
\r
                    >.argument-types {\r
                        color: var(--ac-color-type);\r
                        word-break: break-all;\r
                        white-space: break-spaces;\r
\r
                        >.argument-type+.argument-type:before {\r
                            content: "|";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        ;\r
                    }\r
\r
                    >.argument-types+.argument-enums,\r
                    >.argument-name+.argument-enums {\r
                        &:before {\r
                            content: "=";\r
                            color: var(--ac-color-text);\r
                        }\r
                    }\r
\r
                    >.argument-enums {\r
                        color: var(--ac-color-string);\r
                        word-break: break-all;\r
                        white-space: break-spaces;\r
\r
                        >.argument-enum+.argument-enum:before {\r
                            content: "|";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        ;\r
                    }\r
                }\r
            }\r
\r
            >.returns {\r
                font-family: var(--monoFontFamily);\r
                color: var(--ac-color-text);\r
\r
                &:before {\r
                    content: "=> ";\r
                    color: var(--ac-color-symbol);\r
                }\r
            }\r
        }\r
    }\r
}\r
\r
@media screen and (max-width: 1000px) {\r
    .autoComplete-wrap {\r
        left: 1vw;\r
        right: 1vw;\r
    }\r
\r
    .autoComplete-detailsWrap:not(.full) {\r
        left: 50vw;\r
    }\r
}\r
\r
.slashCommandBrowser {\r
    >.search {\r
        display: flex;\r
        gap: 1em;\r
        align-items: baseline;\r
        white-space: nowrap;\r
\r
        >.searchLabel {\r
            flex: 1 1 auto;\r
            display: flex;\r
            gap: 0.5em;\r
            align-items: baseline;\r
\r
            >.searchInput {\r
                flex: 1 1 auto;\r
            }\r
        }\r
\r
        >.searchOptions {\r
            display: flex;\r
            gap: 1em;\r
            align-items: baseline;\r
        }\r
    }\r
\r
    >.commandContainer {\r
        display: flex;\r
        align-items: flex-start;\r
        container-type: inline-size;\r
\r
        >.autoComplete {\r
            flex: 1 1 auto;\r
            max-height: unset;\r
\r
            >.isFiltered {\r
                display: none;\r
            }\r
\r
            .specs {\r
                grid-column: 2 / 4;\r
            }\r
\r
            .help {\r
                grid-column: 2 / 4;\r
                padding-left: 1em;\r
                opacity: 0.75;\r
            }\r
        }\r
\r
        >.autoComplete-detailsWrap {\r
            flex: 0 0 auto;\r
            align-self: stretch;\r
            width: 30%;\r
            position: static;\r
\r
            &:before {\r
                flex: 0 1 calc(var(--targetOffset) * 1px);\r
            }\r
\r
            >.autoComplete-details {\r
                max-height: 50vh;\r
            }\r
        }\r
\r
        @container (max-width: 1000px) {\r
            >.autoComplete-detailsWrap {\r
                width: 50%;\r
                max-width: unset;\r
                position: absolute;\r
                left: unset;\r
                right: 0;\r
                top: 0;\r
            }\r
        }\r
    }\r
}\r
\r
.editor_maximize {\r
    padding: 2px;\r
}\r
\r
#character_popup .editor_maximize {\r
    cursor: pointer;\r
    margin: 3px;\r
    opacity: 0.75;\r
    filter: grayscale(1);\r
    -webkit-transition: all var(--animation-duration-2x) ease-in-out;\r
    transition: all var(--animation-duration-2x) ease-in-out;\r
}\r
\r
#character_popup .editor_maximize:hover {\r
    opacity: 1;\r
}\r
\r
.text_pole::placeholder {\r
    color: var(--SmartThemeEmColor) !important;\r
    opacity: 0.7;\r
}\r
\r
textarea::placeholder {\r
    color: var(--SmartThemeEmColor) !important;\r
    opacity: 0.7;\r
}\r
\r
#send_textarea::placeholder {\r
    color: var(--SmartThemeEmColor) !important;\r
    text-align: center;\r
    white-space: nowrap;\r
}\r
\r
#creator_notes_spoiler {\r
    border: 0;\r
    font-size: calc(var(--mainFontSize)*.8);\r
    padding: 5px 0;\r
}\r
\r
#creator_notes_spoiler p:last-child {\r
    margin-bottom: 0;\r
}\r
\r
@media screen and (max-width: 1000px) {\r
    #form_create textarea {\r
        flex-grow: 1;\r
        min-height: 20dvh;\r
    }\r
}\r
\r
@media screen and (min-width: 1001px) {\r
    #description_textarea {\r
        height: 29vh;\r
        height: 29dvh;\r
    }\r
\r
    #firstmessage_textarea {\r
        resize: none;\r
        flex: 1;\r
    }\r
}\r
\r
#character_name_pole {\r
    margin-bottom: 0;\r
}\r
\r
#character_cross {\r
    position: absolute;\r
    right: 5px;\r
    top: 5px;\r
\r
    cursor: pointer;\r
    opacity: 0.6;\r
    font-size: 24px;\r
}\r
\r
\r
\r
.text_pole {\r
    background-color: var(--black30a);\r
    color: var(--SmartThemeBodyColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    font-family: var(--mainFontFamily);\r
    padding: 3px 5px;\r
    width: 100%;\r
    margin: 5px 0;\r
    height: fit-content;\r
}\r
\r
\r
.masked-secret {\r
    -webkit-text-security: disc;\r
}\r
\r
select.text_pole {\r
    padding-right: 20px;\r
}\r
\r
\r
.chat_injections_list:empty {\r
    width: 100%;\r
    height: 100%;\r
}\r
\r
.chat_injections_list:empty::before {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    content: "No injections";\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    opacity: 0.8;\r
    min-height: 3rem;\r
}\r
\r
.template_parameters_list code {\r
    cursor: pointer;\r
}\r
\r
h3 {\r
    margin: 10px 0;\r
}\r
\r
#top-bar h3 {\r
    margin: 0;\r
    padding: 10px 0;\r
}\r
\r
#top-bar h4 {\r
    margin: 0;\r
    padding: 5px 0;\r
}\r
\r
input[type="file"]:not(.sr-only) {\r
    display: none;\r
}\r
\r
#right-nav-panel-tabs {\r
    display: flex;\r
    align-items: center;\r
    gap: 5px;\r
    overflow: hidden;\r
    width: 100%;\r
}\r
\r
#rm_PinAndTabs {\r
    display: flex;\r
    align-items: center;\r
    flex-wrap: wrap;\r
    gap: 10px;\r
    padding-right: 5px;\r
}\r
\r
#chartokenwarning.menu_button {\r
    font-size: unset;\r
    height: fit-content;\r
    aspect-ratio: unset;\r
}\r
\r
\r
\r
\r
\r
.right_menu_button {\r
    display: block;\r
    cursor: pointer;\r
    text-align: center;\r
    margin-top: 0;\r
    padding: 1px;\r
    filter: brightness(75%);\r
    -webkit-transition: all var(--animation-duration-3x) ease-in-out;\r
    transition: all var(--animation-duration-3x) ease-in-out;\r
}\r
\r
.right_menu_button.active,\r
.right_menu_button:hover {\r
    filter: brightness(150%);\r
}\r
\r
#rm_button_characters,\r
#rm_button_panel_pin_div,\r
#lm_button_panel_pin_div,\r
#WI_button_panel_pin_div {\r
    font-size: 24px;\r
    display: inline;\r
    padding: 1px;\r
}\r
\r
#rm_button_panel_pin_div,\r
#lm_button_panel_pin_div,\r
#WI_button_panel_pin_div {\r
    opacity: 0.5;\r
    transition: var(--animation-duration-2x);\r
}\r
\r
#rm_button_panel_pin_div:hover,\r
#rm_button_panel_pin_div:has(:focus-visible),\r
#lm_button_panel_pin_div:hover,\r
#lm_button_panel_pin_div:has(:focus-visible),\r
#WI_button_panel_pin_div:hover,\r
#WI_button_panel_pin_div:has(:focus-visible) {\r
    opacity: 1;\r
}\r
\r
#lm_button_panel_pin_div {\r
    text-align: start;\r
}\r
\r
#rm_button_panel_pin:checked+.panel_pin_label,\r
#lm_button_panel_pin:checked+.panel_pin_label,\r
#WI_panel_pin:checked+.panel_pin_label {\r
    display: inline;\r
}\r
\r
#rm_button_panel_pin:checked+.panel_pin_label .checked,\r
#lm_button_panel_pin:checked+.panel_pin_label .checked,\r
#WI_panel_pin:checked+.panel_pin_label .checked {\r
    display: inline;\r
}\r
\r
#rm_button_panel_pin:checked+.panel_pin_label .unchecked,\r
#lm_button_panel_pin:checked+.panel_pin_label .unchecked,\r
#WI_panel_pin:checked+.panel_pin_label .unchecked {\r
    display: none;\r
}\r
\r
#rm_button_panel_pin:not(:checked)+.panel_pin_label .checked,\r
#lm_button_panel_pin:not(:checked)+.panel_pin_label .checked,\r
#WI_panel_pin:not(:checked)+.panel_pin_label .checked {\r
    display: none;\r
}\r
\r
#rm_button_panel_pin:not(:checked)+.panel_pin_label .unchecked,\r
#lm_button_panel_pin:not(:checked)+.panel_pin_label .unchecked,\r
#WI_panel_pin:not(:checked)+.panel_pin_label .unchecked {\r
    display: inline;\r
}\r
\r
#rm_button_selected_ch {\r
    flex: 1;\r
    overflow: hidden;\r
    opacity: 0.5;\r
    padding: 1px;\r
}\r
\r
#rm_button_selected_ch:hover {\r
    opacity: 1;\r
}\r
\r
#rm_button_selected_ch h2 {\r
    cursor: pointer;\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    text-align: left;\r
    white-space: nowrap;\r
    margin: 0;\r
    font-size: calc(var(--mainFontSize) * 1.25);\r
}\r
\r
#rm_button_selected_ch h2:empty {\r
    display: none;\r
}\r
\r
.selected-right-tab {\r
    filter: brightness(150%);\r
}\r
\r
#rm_print_characters_pagination {\r
    display: flex;\r
    flex-direction: row;\r
    gap: 5px;\r
    justify-content: center;\r
    align-items: center;\r
    flex-wrap: wrap;\r
    padding: 1px;\r
}\r
\r
#rm_print_characters_pagination .menu_button {\r
    margin: 0;\r
    padding: 4px 5px;\r
}\r
\r
#rm_print_characters_block .text_block {\r
    width: 100%;\r
    opacity: 0.5;\r
    margin: 0 auto 1px auto;\r
    padding: 5px;\r
}\r
\r
#rm_print_characters_block .empty_block {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 10px;\r
    flex-wrap: wrap;\r
    text-align: center;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
.hidden_block {\r
    cursor: default;\r
}\r
\r
#rm_print_characters_block .hidden_block p {\r
    display: inline;\r
}\r
\r
#rm_print_characters_block {\r
    overflow-y: auto;\r
    flex-grow: 1;\r
    display: flex;\r
    height: 100%;\r
    padding: 1px;\r
}\r
\r
#rm_print_characters_block .entity_block.useless {\r
    opacity: 0.25;\r
}\r
\r
#rm_ch_create_block {\r
    display: none;\r
    overflow-y: auto;\r
    height: 100%;\r
}\r
\r
#rm_extensions_block {\r
    overflow-y: auto;\r
}\r
\r
#rm_button_bar {\r
    display: flex;\r
    gap: 5px;\r
    align-items: center;\r
    flex-wrap: wrap;\r
}\r
\r
#rm_button_bar .menu_button {\r
    width: calc(var(--mainFontSize) * 1.7);\r
    aspect-ratio: 1;\r
    margin: 0;\r
}\r
\r
#rm_buttons_container {\r
    display: contents;\r
}\r
\r
#floatingPrompt,\r
#cfgConfig {\r
    overflow-y: auto;\r
    max-width: 90dvw;\r
    max-height: 90dvh;\r
    min-width: 100px;\r
    min-height: 100px;\r
    border-radius: 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    position: fixed;\r
    padding: 10px;\r
    padding-top: 25px;\r
    display: none;\r
    flex-direction: column;\r
    box-shadow: 0 0 10px var(--black70a);\r
    z-index: 4000;\r
    left: 0;\r
    top: 0;\r
    margin: 0;\r
    right: unset;\r
    width: calc(((100dvw - var(--sheldWidth)) / 2) - 1px);\r
    height: unset;\r
\r
}\r
\r
#movingDivs>div {\r
    z-index: 4000;\r
}\r
\r
#left-nav-panel {\r
    z-index: 3000;\r
}\r
\r
.floating_prompt_radio_group,\r
.radio_group {\r
    display: flex;\r
    flex-direction: column;\r
    margin-top: 5px;\r
}\r
\r
#extension_floating_counter {\r
    font-weight: 600;\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
.extension_token_counter {\r
    font-size: calc(var(--mainFontSize) * 0.875);\r
    width: 100%;\r
    text-align: right;\r
    margin-bottom: 5px;\r
}\r
\r
.floating_prompt_settings textarea {\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    line-height: 1.2;\r
}\r
\r
.floating_panel_close,\r
.floating_panel_maximize {\r
    height: 15px;\r
    aspect-ratio: 1 / 1;\r
    font-size: 20px;\r
    opacity: 0.5;\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.floating_panel_maximize:hover,\r
.floating_panel_close:hover {\r
    cursor: pointer;\r
    opacity: 1;\r
}\r
\r
.dragClose {\r
    height: 15px;\r
    aspect-ratio: 1 / 1;\r
    font-size: calc(var(--mainFontSize)*1.3);\r
    opacity: 0.5;\r
    transition: all var(--animation-duration-2x);\r
    filter: drop-shadow(0px 0px 2px black);\r
    text-shadow: none;\r
}\r
\r
.dragClose:hover {\r
    cursor: pointer;\r
    opacity: 1;\r
}\r
\r
#floatingPrompt .drag-grabber {\r
    position: unset;\r
}\r
\r
\r
\r
\r
select {\r
    -moz-appearance: none;\r
    -webkit-appearance: none;\r
    appearance: none;\r
    padding: 3px 5px;\r
    background-color: var(--black30a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    margin-bottom: 5px;\r
    height: min-content;\r
    background-image: ;\r
    background-repeat: no-repeat;\r
    background-position: right 6px center;\r
    background-size: 8px 5px;\r
}\r
\r
select option {\r
\r
    background-color: var(--white50a);\r
    color: var(--black70a);\r
}\r
\r
select option:not(:checked) {\r
\r
    background-color: var(--black70a);\r
    color: var(--white70a);\r
}\r
\r
select option[disabled]:not(:checked) {\r
    color: var(--white30a);\r
}\r
\r
\r
\r
#rm_api_block {\r
    overflow-y: auto;\r
}\r
\r
.API-logo {\r
    margin: 0 auto;\r
    width: min-content;\r
    opacity: 0.5;\r
}\r
\r
.oobabooga_logo {\r
    margin: 5px auto;\r
    text-align: center;\r
}\r
\r
.menu_button[disabled],\r
.menu_button.disabled {\r
    filter: brightness(75%) grayscale(1);\r
    opacity: 0.5;\r
    cursor: inherit;\r
    pointer-events: none;\r
}\r
\r
.menu_button.toggleable {\r
    padding-left: 20px;\r
}\r
\r
.menu_button.toggleable.toggled {\r
    border-color: var(--active);\r
}\r
\r
.menu_button.toggleable:not(.toggled) {\r
    filter: brightness(80%);\r
}\r
\r
.menu_button.toggleable::before {\r
    font-family: "StarPort Symbols";\r
    content: var(--fa);\r
    margin-left: 10px;\r
    position: absolute;\r
    left: 0;\r
}\r
\r
.menu_button.toggleable.toggled::before {\r
    --fa: "\\f00c";\r
    color: var(--active);\r
}\r
\r
.menu_button.toggleable:not(.toggled)::before {\r
    --fa: "\\f00d";\r
    color: var(--fullred);\r
}\r
\r
.fav_on {\r
    color: var(--golden) !important;\r
}\r
\r
.world_set,\r
.toggleEnabled {\r
    color: var(--active) !important;\r
}\r
\r
.menu_button.togglable:not(.toggleEnabled) {\r
    color: var(--fullred);\r
}\r
\r
.displayBlock {\r
    display: block !important;\r
}\r
\r
.displayNone {\r
    display: none !important;\r
}\r
\r
#api_url_text {\r
    display: block;\r
}\r
\r
\r
#custom_model_id {\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
}\r
\r
.menu_button.api_button:hover {\r
    background-color: var(--active);\r
}\r
\r
.api-load-icon {\r
    font-size: 24px;\r
    display: none;\r
}\r
\r
#rm_characters_block {\r
    display: flex;\r
    overflow-y: hidden;\r
    flex-direction: column;\r
    height: 100%;\r
}\r
\r
#rm_characters_block .right_menu_button {\r
    padding-right: 15px;\r
}\r
\r
#rm_characters_topbar {\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#rm_characters_topbar_buttons {\r
    margin-top: 0;\r
    margin-bottom: 10px;\r
    display: flex;\r
    flex-direction: row;\r
    align-items: baseline;\r
}\r
\r
#rm_characters_topbar_expander {\r
    flex-grow: 1;\r
}\r
\r
#charListFixedTop {\r
    padding: 5px;\r
}\r
\r
#form_character_search_form {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: stretch;\r
    column-gap: 5px;\r
}\r
\r
#GroupFavDelOkBack .menu_button {\r
    font-size: inherit;\r
    margin: 0;\r
    height: fit-content;\r
    padding: 5px;\r
    border-radius: 5px;\r
    aspect-ratio: 1 / 1;\r
}\r
\r
#character_sort_order {\r
    flex: 1;\r
    border-radius: 5px;\r
    margin: 0;\r
    min-width: 75px;\r
}\r
\r
#character_search_bar {\r
    flex: 1;\r
    margin-bottom: 0;\r
}\r
\r
#rm_button_search {\r
    font-size: 1.1em;\r
    margin: 0 2px;\r
}\r
\r
#persona_search_bar {\r
    min-width: 80px;\r
}\r
\r
#persona_sort_order {\r
    max-width: 4em;\r
}\r
\r
#persona-management-block .paginationjs-nav {\r
    width: max-content;\r
}\r
\r
#persona-management-block .avatar_container_states .menu_button {\r
    padding: 3px 5px;\r
    pointer-events: initial;\r
}\r
\r
#persona_controls .persona_name {\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    text-align: left;\r
    white-space: nowrap;\r
    font-size: calc(var(--mainFontSize) * 1.25);\r
    opacity: 0.5;\r
}\r
\r
#persona_connections_buttons {\r
    margin-bottom: 5px;\r
}\r
\r
input[type=search]::-webkit-search-cancel-button {\r
    -webkit-appearance: none;\r
    height: 1em;\r
    width: 1em;\r
    border-radius: 50em;\r
    background-color: var(--SmartThemeBodyColor);\r
    mask:  no-repeat 50% 50%;\r
    background-size: contain;\r
    opacity: 0;\r
    pointer-events: none;\r
    cursor: pointer;\r
}\r
\r
input[type=search]:focus::-webkit-search-cancel-button {\r
    opacity: .5;\r
    pointer-events: all;\r
}\r
\r
.bogus_folder_select,\r
.character_select {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    padding: 5px;\r
    border-radius: 10px;\r
    cursor: pointer;\r
    margin-bottom: 1px;\r
}\r
\r
.character_select.inline_avatar,\r
.missing-avatar.inline_avatar {\r
    padding: unset;\r
    border-radius: var(--avatar-base-border-radius-round);\r
    font-size: 20px;\r
}\r
\r
\r
\r
.ch_name {\r
    font-weight: bolder;\r
}\r
\r
.character_name_block {\r
    display: flex;\r
    align-items: baseline;\r
    flex-direction: row;\r
    gap: 5px;\r
    margin-bottom: 6px;\r
}\r
\r
.character_name_block_sub_line {\r
    position: absolute;\r
    right: 0px;\r
    top: calc(var(--mainFontSize) + 2px);\r
    font-size: calc(var(--mainFontSize) * 0.6);\r
    color: var(--grey7070a);\r
}\r
\r
.character_name_block .ch_add_placeholder {\r
    display: none;\r
}\r
\r
.ch_avatar_url {\r
    font-style: italic;\r
}\r
\r
.bogus_folder_select .avatar,\r
.character_select .avatar {\r
    align-self: center;\r
}\r
\r
.ch_description {\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
    white-space: nowrap;\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    width: 100%;\r
    margin-top: -5px;\r
}\r
\r
.mes_block .ch_name {\r
    max-width: 100%;\r
    min-height: 22px;\r
    align-items: flex-start;\r
}\r
\r
.mes_header_info {\r
    min-width: 0;\r
}\r
\r
.mes_generation_info {\r
    opacity: 0.7;\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
    font-weight: normal;\r
    white-space: nowrap;\r
}\r
\r
.mes_generation_info:empty {\r
    display: none;\r
}\r
\r
.mes_block .ch_name > .mes_buttons {\r
    flex-shrink: 0;\r
}\r
\r
\r
#rm_print_characters_block .character_select_container,\r
#rm_print_characters_block .group_select_container {\r
    position: relative;\r
}\r
\r
.character_name_block .ch_name,\r
.avatar-container .ch_name {\r
    flex: 1 1 auto;\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-wrap: nowrap;\r
    text-overflow: ellipsis;\r
    display: block;\r
}\r
\r
.avatar-container .ch_additional_info,\r
.character_name_block .character_version {\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    text-wrap: nowrap;\r
    max-width: 50%;\r
}\r
\r
#rm_print_characters_block .character_name_block> :last-child {\r
    flex: 0 100000 auto;\r
\r
    overflow: hidden;\r
    text-wrap: nowrap;\r
    text-overflow: ellipsis;\r
}\r
\r
.bogus_folder_select:hover,\r
.character_select:hover,\r
.avatar-container:hover {\r
    background-color: var(--white30a);\r
}\r
\r
\r
\r
#bg_menu {\r
    cursor: pointer;\r
    position: fixed;\r
    z-index: 3001;\r
}\r
\r
.bg_list {\r
    display: flex;\r
    flex-wrap: wrap;\r
    width: calc(var(--sheldWidth) - 15px);\r
    max-width: 100vw;\r
    max-width: 100dvw;\r
    justify-content: space-evenly;\r
}\r
\r
.input-file {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    height: 100%;\r
}\r
\r
\r
#form_create {\r
    display: flex;\r
    flex-direction: column;\r
    height: 100%;\r
    overflow-y: auto;\r
    padding: 0 2px;\r
}\r
\r
.avatar_div {\r
    display: flex;\r
    width: 100%;\r
    flex-wrap: wrap;\r
    margin-top: 0px;\r
    align-items: center;\r
}\r
\r
#avatar-and-name-block {\r
    justify-content: space-between;\r
    display: flex;\r
    flex-wrap: wrap;\r
}\r
\r
.ch_fav_icon {\r
    filter: drop-shadow(1px 1px 2px black);\r
    color: var(--golden);\r
    font-size: 14px;\r
    order: -1;\r
    margin-left: -75px;\r
    padding-right: 54px;\r
    margin-top: 3px;\r
    position: relative;\r
}\r
\r
#rm_group_top_bar:not(:has(#rm_group_activation_strategy option[value="0"]:checked)) label:has(#rm_group_allow_self_responses) {\r
    display: none;\r
}\r
\r
.group_member .queue_position:not(:empty)::before {\r
    content: "#";\r
}\r
\r
.group_member .queue_position {\r
    margin-right: 0.75rem;\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
.group_member.is_queued {\r
    outline: 2px solid var(--golden);\r
}\r
\r
.group_member.is_active {\r
    outline: 2px solid var(--active);\r
}\r
\r
.character_select.is_fav .avatar,\r
.group_select.is_fav .avatar,\r
.group_member.is_fav .avatar,\r
.avatar.is_fav {\r
    outline: 2px solid var(--golden);\r
}\r
\r
.character_select.is_fav .ch_name,\r
.group_select.is_fav .ch_name,\r
.group_member.is_fav .ch_name {\r
    color: var(--golden);\r
}\r
\r
.avatar.is_active {\r
    outline: 2px solid var(--active);\r
}\r
\r
#fav_chara_wrap {\r
    display: flex;\r
    margin: 5px 0px;\r
}\r
\r
#fav_chara {\r
    border: none;\r
    font-size: var(--mainFontSize);\r
    display: flex;\r
}\r
\r
#name_div {\r
    width: 100%;\r
}\r
\r
#create_button {\r
    display: none;\r
}\r
\r
.suggested_replies {\r
    display: none;\r
}\r
\r
.last_mes .suggested_replies {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 5px;\r
    margin-bottom: 5px;\r
}\r
\r
.suggested_reply {\r
    display: flex;\r
    padding: 5px;\r
    margin-right: 5px;\r
    border-radius: 5px;\r
    font-weight: 500;\r
    color: var(--SmartThemeQuoteColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    cursor: pointer;\r
    transition: var(--animation-duration-2x);\r
}\r
\r
.avatar-container {\r
    position: relative;\r
    display: flex;\r
    flex-direction: row;\r
    align-items: flex-start;\r
    gap: 5px;\r
    margin: 1px;\r
    padding: 5px;\r
    border-radius: 10px;\r
    cursor: pointer;\r
    margin-bottom: 1px;\r
    width: 100%;\r
    outline: var(--avatar-base-border-radius) solid transparent;\r
    border: var(--avatar-base-border-radius) solid transparent;\r
}\r
\r
.avatar-container .character_select_container {\r
    flex-grow: 1;\r
}\r
\r
grammarly-extension {\r
    z-index: 35;\r
}\r
\r
.avatar_div .avatar {\r
\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    align-self: center !important;\r
    width: 100%;\r
    height: 100%;\r
\r
    margin: 10px;\r
}\r
\r
#avatar_controls {\r
    height: 100%;\r
    width: 100%;\r
    flex-grow: 1;\r
    justify-content: flex-end;\r
    flex-flow: column;\r
    padding: 5px 5px 10px 0;\r
}\r
\r
#description_div,\r
#first_message_div {\r
    display: flex;\r
    align-items: center;\r
}\r
\r
#creators_notes_div {\r
    align-items: baseline;\r
}\r
\r
#creator_notes_spoiler:empty,\r
#creator_notes_empty,\r
#creators_note_desc_hidden {\r
    display: none;\r
}\r
\r
#creator_notes_spoiler:empty~#creator_notes_empty {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    width: 100%;\r
    height: 100%;\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    color: var(--SmartThemeEmColor);\r
}\r
\r
.alternate_greeting_actions {\r
    align-items: center;\r
    justify-content: flex-end;\r
    flex-wrap: wrap;\r
}\r
\r
.alternate_greeting_actions .menu_button {\r
    margin: 0;\r
}\r
\r
.alternate_greeting details {\r
    padding: 2px;\r
}\r
\r
.alternate_greeting summary {\r
    list-style-position: outside;\r
    margin-left: 1em;\r
    padding-left: 5px;\r
}\r
\r
.alternate_greeting textarea {\r
    field-sizing: content;\r
    max-height: 50dvh;\r
}\r
\r
.alternate_greeting summary::marker,\r
.alternate_greeting summary strong {\r
    cursor: pointer;\r
}\r
\r
.buttons_block {\r
    display: flex;\r
    flex: 1;\r
    gap: 5px;\r
    align-items: center;\r
    justify-content: end;\r
    flex-wrap: wrap;\r
}\r
\r
.buttons_block .menu_button {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    padding: 5px;\r
    margin: 0;\r
    filter: grayscale(0.5);\r
}\r
\r
.red_button,\r
.redWarningBG {\r
    background-color: var(--crimson70a) !important;\r
}\r
\r
.red_button:hover,\r
.redWarningBG:hover {\r
    background-color: var(--fullred) !important;\r
}\r
\r
#result_info {\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    display: flex;\r
    align-items: center;\r
    gap: 6px;\r
    padding: 1px 3px;\r
}\r
\r
#result_info_text {\r
    display: flex;\r
    flex-direction: column;\r
    line-height: 0.9;\r
    text-align: right;\r
}\r
\r
#result_info .right_menu_button {\r
    padding: 4px;\r
}\r
\r
\r
\r
#dialogue_popup {\r
    width: 500px;\r
    max-width: 90vw;\r
    max-width: 90dvw;\r
    position: absolute;\r
    z-index: 9999;\r
    margin-left: auto;\r
    margin-right: auto;\r
    left: 0;\r
    right: 0;\r
    top: 50%;\r
    transform: translateY(-50%);\r
    text-align: center;\r
    box-shadow: 0px 0px 14px var(--black70a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    padding: 4px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border-radius: 10px;\r
    max-height: 90vh;\r
    max-height: 90dvh;\r
    display: flex;\r
    flex-direction: column;\r
    overflow-y: hidden;\r
    overflow-x: hidden;\r
}\r
\r
.rm_stat_block {\r
    display: flex;\r
    justify-content: space-between;\r
}\r
\r
.large_dialogue_popup {\r
    height: 90vh !important;\r
    height: 90dvh !important;\r
    max-width: 90vw !important;\r
    max-width: 90dvw !important;\r
}\r
\r
.wide_dialogue_popup {\r
\r
\r
\r
    min-width: var(--sheldWidth);\r
}\r
\r
.wider_dialogue_popup {\r
    min-width: 750px;\r
    max-width: 90%;\r
}\r
\r
\r
@media (max-width: calc(750px / 0.9)) {\r
    .wider_dialogue_popup {\r
        min-width: 90%;\r
    }\r
}\r
\r
.transparent_dialogue_popup {\r
    background-color: transparent;\r
    box-shadow: none;\r
    border: none;\r
}\r
\r
.transparent_dialogue_popup:focus-visible {\r
    outline: none;\r
}\r
\r
#dialogue_popup .horizontal_scrolling_dialogue_popup {\r
    overflow-x: unset !important;\r
}\r
\r
#dialogue_popup .vertical_scrolling_dialogue_popup {\r
    overflow-y: unset !important;\r
}\r
\r
#dialogue_popup_holder {\r
    display: flex;\r
    flex-direction: column;\r
    height: 100%;\r
    overflow-y: hidden;\r
    padding: 0 10px;\r
}\r
\r
#dialogue_popup_text {\r
    flex-grow: 1;\r
    overflow-y: auto;\r
    height: 100%;\r
}\r
\r
#dialogue_popup_controls {\r
    margin-top: 10px;\r
    display: flex;\r
    align-self: center;\r
    gap: 20px;\r
}\r
\r
#bulk_tag_popup_reset,\r
#bulk_tag_popup_remove_mutual,\r
#dialogue_popup_ok {\r
    background-color: var(--crimson70a);\r
    cursor: pointer;\r
}\r
\r
#bulk_tag_popup_reset:hover,\r
#bulk_tag_popup_remove_mutual:hover,\r
#dialogue_popup_ok:hover {\r
    background-color: var(--crimson-hover);\r
}\r
\r
#bulk_tags_avatars_block {\r
    max-height: 70vh;\r
}\r
\r
#dialogue_popup_input {\r
    margin: 10px 0 0 0;\r
    width: 100%;\r
}\r
\r
#dialogue_popup_cancel {\r
    cursor: pointer;\r
}\r
\r
#dialogue_del_mes {\r
    width: 100%;\r
    margin-left: auto;\r
    margin-right: auto;\r
    margin-top: 4px;\r
    text-align: center;\r
    padding: 0;\r
    height: min-content;\r
}\r
\r
#dialogue_del_mes_ok {\r
\r
    display: inline-block;\r
    background-color: var(--crimson70a);\r
    cursor: pointer;\r
}\r
\r
#dialogue_del_mes_cancel {\r
    display: inline-block;\r
    cursor: pointer;\r
}\r
\r
.menu_button {\r
    color: var(--SmartThemeBodyColor);\r
    filter: grayscale(0.5);\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    padding: 3px 5px;\r
    width: fit-content;\r
    cursor: pointer;\r
    margin: 5px 0;\r
    transition: var(--animation-duration-2x);\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    text-align: center;\r
}\r
\r
.menu_button.fa-fw {\r
\r
    min-width: calc(1.25em + 12px);\r
}\r
\r
.menu_button:not(.disabled):not([disabled]):hover,\r
.menu_button:not(.disabled):not([disabled]).active {\r
    background-color: var(--white30a);\r
}\r
\r
#dialogue_del_mes .menu_button {\r
    margin-left: 25px;\r
    margin-right: 25px;\r
}\r
\r
#shadow_popup {\r
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));\r
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));\r
    background-color: var(--black30a);\r
    display: none;\r
    opacity: 0.0;\r
    position: absolute;\r
    width: 100%;\r
    height: 100vh;\r
    height: 100dvh;\r
    z-index: 9999;\r
    top: 0;\r
}\r
\r
#bgtest {\r
    display: none;\r
    width: 100vw;\r
    width: 100dvw;\r
    height: 100vh;\r
    height: 100dvh;\r
    position: absolute;\r
    z-index: -100;\r
    background-color: red;\r
}\r
\r
.prompt_order {\r
    display: flex;\r
    flex-direction: column;\r
    align-items: center;\r
    justify-content: center;\r
    gap: 5px;\r
    width: 100%;\r
    padding: 5px;\r
}\r
\r
.prompt_order>div {\r
    padding: 5px;\r
    padding-left: 30px;\r
    width: 100%;\r
    border-radius: 5px;\r
    color: var(--SmartThemeBodyColor);\r
    background-color: var(--black30a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    cursor: grab;\r
    transition: background-color var(--animation-duration-2x) ease-in-out;\r
    position: relative;\r
    user-select: none;\r
    display: flex;\r
    align-items: center;\r
    justify-content: space-between;\r
    column-gap: 10px;\r
}\r
\r
.prompt_order>div>span:first-child {\r
    flex-grow: 1;\r
}\r
\r
.prompt_order:not(.ui-sortable-disabled)>div:hover {\r
    background-color: var(--SmartThemeBorderColor);\r
}\r
\r
.prompt_order>div::after {\r
    content: "☰";\r
    left: 8px;\r
    position: absolute;\r
}\r
\r
.prompt_order .disabled {\r
    opacity: 0.5;\r
    filter: grayscale(0.5);\r
}\r
\r
.ui-sortable-disabled,\r
.prompt_order.ui-sortable-disabled>div {\r
    cursor: not-allowed;\r
}\r
\r
.prompt_order .toggle_button {\r
    padding-right: 0;\r
}\r
\r
.prompt_order .toggle_button::after {\r
    content: '☑';\r
}\r
\r
.prompt_order .disabled .toggle_button::after {\r
    content: '☐';\r
}\r
\r
.online_status {\r
    opacity: 0.8;\r
    margin-top: 2px;\r
    margin-bottom: 15px;\r
    display: flex;\r
    align-items: center;\r
    gap: 5px;\r
}\r
\r
.online_status_indicator.success {\r
    background-color: green;\r
}\r
\r
.online_status_indicator {\r
    border-radius: 100%;\r
    width: 14px;\r
    height: 14px;\r
    background-color: red;\r
    display: inline-block;\r
}\r
\r
.online_status_text {\r
    margin-left: 4px;\r
    display: inline-block;\r
}\r
\r
#horde_model {\r
    height: 150px;\r
}\r
\r
.horde_model_title {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    column-gap: 20px;\r
}\r
\r
.horde-model-description {\r
    -webkit-line-clamp: 3;\r
    line-clamp: 3;\r
    font-size: 0.9em;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
.drag-handle {\r
    cursor: grab;\r
\r
    user-select: none;\r
}\r
\r
#form_rename_chat {\r
    display: flex;\r
    align-items: center;\r
    flex: 1;\r
    opacity: 0.8;\r
    gap: 5px;\r
}\r
\r
\r
\r
body>#toast-container {\r
    margin-top: var(--topBarBlockSize);\r
}\r
\r
body #toast-container>div {\r
    opacity: 1;\r
    filter: unset;\r
    -ms-filter: unset;\r
    padding: 10px 10px 10px 50px;\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
    width: 300px;\r
}\r
\r
body #toast-container .toast-success {\r
    background-color: #5d9e5d;\r
}\r
\r
body #toast-container .toast-error {\r
    background-color: #a83c36;\r
}\r
\r
body #toast-container .toast-info {\r
    background-color: #4092aa;\r
}\r
\r
body #toast-container .toast-warning {\r
    background-color: #e29325;\r
}\r
\r
button.toast-close-button {\r
    padding-right: 5px;\r
    padding-top: 3px;\r
}\r
\r
#dialogue_del_mes {\r
    display: none;\r
}\r
\r
.for_checkbox {\r
    display: block;\r
}\r
\r
input[type='checkbox'] {\r
    -webkit-appearance: none;\r
    -moz-appearance: none;\r
    appearance: none;\r
    outline: 1px solid var(--grey5020a);\r
    position: relative;\r
    width: var(--mainFontSize);\r
    height: var(--mainFontSize);\r
    overflow: hidden;\r
    border-radius: 3px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    background-color: var(--SmartThemeBodyColor);\r
    box-shadow: inset 0 0 2px 0 var(--SmartThemeShadowColor);\r
    cursor: pointer;\r
    transform: translateY(-0.075em);\r
    flex-shrink: 0;\r
    place-content: center;\r
    filter: brightness(1.2);\r
    display: grid;\r
}\r
\r
input[type="checkbox"]::before {\r
    content: "";\r
    width: 0.65em;\r
    height: 0.65em;\r
    transform: scale(0);\r
    transition: var(--animation-duration) transform ease-in-out;\r
    box-shadow: inset 1em 1em var(--SmartThemeCheckboxTickColor);\r
    transform-origin: bottom left;\r
    clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);\r
}\r
\r
input[type="checkbox"]:checked::before {\r
    transform: scale(1);\r
}\r
\r
input[type="checkbox"]:disabled {\r
    color: grey;\r
    cursor: not-allowed;\r
}\r
\r
input[type='checkbox'].del_checkbox {\r
    display: none;\r
    opacity: 0.7;\r
    margin-top: 12px;\r
    margin-right: 12px;\r
}\r
\r
\r
#user_avatar_block {\r
    display: flex;\r
    flex-wrap: wrap;\r
    justify-content: space-around;\r
    padding: 1px;\r
}\r
\r
.avatar-container .avatar {\r
    cursor: pointer;\r
    border-radius: var(--avatar-base-border-radius-round);\r
    align-self: center;\r
    outline: var(--avatar-base-border-radius) solid transparent;\r
    flex: unset;\r
}\r
\r
.avatar-container.selected {\r
    border: var(--avatar-base-border-radius) solid rgba(255, 255, 255, 0.7);\r
}\r
\r
.avatar-container.default_persona .avatar {\r
    outline: var(--avatar-base-border-radius) solid var(--golden);\r
}\r
\r
.avatar-container .avatar_state .fa-lock {\r
    color: var(--active);\r
}\r
\r
.avatar-container:not(.locked_to_chat) .locked_to_chat_label {\r
    display: none;\r
}\r
\r
.avatar-container:not(.locked_to_character) .locked_to_character_label {\r
    display: none;\r
}\r
\r
#lock_persona_default.locked i.icon {\r
    color: var(--golden);\r
}\r
\r
#lock_user_name.locked .icon,\r
.avatar-container.locked_to_chat .locked_to_chat_label .icon {\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
#lock_persona_to_char.locked .icon,\r
.avatar-container.locked_to_character .locked_to_character_label .icon {\r
    color: var(--active);\r
}\r
\r
#lock_user_name.locked {\r
    border-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 50%, var(--SmartThemeBorderColor));\r
}\r
\r
#lock_persona_to_char.locked {\r
    border-color: color-mix(in srgb, var(--active) 50%, var(--SmartThemeBorderColor));\r
}\r
\r
#form_upload_avatar {\r
    display: none !important;\r
}\r
\r
.range-block {\r
    height: min-content;\r
    display: flex;\r
    flex-wrap: wrap;\r
    align-items: center;\r
    margin-bottom: 5px;\r
    justify-content: space-between;\r
}\r
\r
.range-block-title {\r
    margin: 0;\r
    padding: 0;\r
    width: 100%;\r
    text-align: center;\r
\r
}\r
\r
.range-block-counter {\r
    margin-left: 5px;\r
\r
\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
    color: var(--SmartThemeBodyColor);\r
    flex: 1;\r
    gap: 5px;\r
    display: flex;\r
}\r
\r
.toggle-description {\r
    width: max-content;\r
    margin-left: 5px;\r
    margin-right: 15px;\r
    font-size: calc(var(--mainFontSize) * 0.85);\r
    color: var(--SmartThemeEmColor);\r
    text-align: center;\r
}\r
\r
.range-block-counter input {\r
    display: block;\r
    cursor: text;\r
    background-color: var(--black30a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    padding: 2px;\r
    flex: 1;\r
    text-align: center;\r
    width: 75px;\r
}\r
\r
.neo-range-input {\r
    display: block;\r
    cursor: text;\r
    background-color: var(--black30a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 0 0 5px 5px;\r
    padding: 2px;\r
    padding-left: 1em;\r
    padding-top: 5px;\r
    text-align: center;\r
    width: 100%;\r
}\r
\r
.range-input-description,\r
.range-input-error {\r
    display: block;\r
    width: 100%;\r
    text-align: start;\r
}\r
\r
.range-input-description {\r
    color: var(--SmartThemeEmColor);\r
}\r
\r
.range-input-error {\r
    color: var(--warning);\r
}\r
\r
.neo-range-slider {\r
    -webkit-appearance: none !important;\r
    appearance: none !important;\r
    margin: 0 !important;\r
    margin-top: 7px !important;\r
    padding: 0 !important;\r
    width: 100% !important;\r
    height: 5px !important;\r
    background: var(--SmartThemeBodyColor) !important;\r
    border-radius: 7px 7px 0 0 !important;\r
    background-size: 70% 100% !important;\r
    background-repeat: no-repeat !important;\r
    box-shadow: inset 0 0 2px var(--black50a) !important;\r
    cursor: ew-resize !important;\r
    filter: brightness(0.75)\r
}\r
\r
\r
.drawer-content.openDrawer .neo-range-slider {\r
    z-index: 1;\r
}\r
\r
.neo-range-slider:hover,\r
input[type="range"]:hover {\r
    filter: brightness(1.25);\r
}\r
\r
.neo-range-slider:focus-visible,\r
input[type="range"]:focus-visible {\r
    outline: 1px solid var(--interactable-outline-color);\r
}\r
\r
.range-block-range {\r
    margin: 0;\r
    flex: 5;\r
}\r
\r
input[type="range"] {\r
    -webkit-appearance: none;\r
    appearance: none;\r
    margin: 0;\r
    padding: 0;\r
    width: 100%;\r
    height: 5px;\r
    background: var(--SmartThemeBodyColor);\r
    border-radius: 15px;\r
    background-size: 70% 100%;\r
    background-repeat: no-repeat;\r
    box-shadow: inset 0 0 2px black;\r
    cursor: ew-resize;\r
    transition: all var(--animation-duration-2x) ease-in-out;\r
    filter: brightness(0.75);\r
}\r
\r
input[type="range"]::-webkit-slider-thumb {\r
    -webkit-appearance: none;\r
    position: relative;\r
\r
    -webkit-appearance: none;\r
    height: 15px;\r
    width: 15px;\r
    border-radius: 50%;\r
    background: var(--SmartThemeCheckboxTickColor);\r
    border: 2px solid var(--SmartThemeBodyColor);\r
}\r
\r
.doubleRangeContainer {\r
    display: flex;\r
    --markerWidth: 15px;\r
    container-type: inline-size;\r
    container-name: doubleRangeContainer;\r
\r
    >.doubleRangeInputContainer {\r
        flex: 0 0 50%;\r
        overflow: hidden;\r
        position: relative;\r
\r
        >datalist {\r
            display: flex;\r
            flex-direction: row;\r
            justify-content: space-between;\r
            font-size: x-small;\r
\r
            >option {\r
                flex: 0 0 0;\r
                width: 0;\r
                display: flex;\r
                justify-content: center;\r
            }\r
        }\r
\r
        @container doubleRangeContainer (max-width: 200px) {\r
            >datalist {\r
                height: 2.5em;\r
            }\r
\r
            &:nth-child(1)>datalist>option {\r
                transform: rotate(-45deg);\r
                transform-origin: bottom right;\r
            }\r
\r
            &:nth-child(2)>datalist>option {\r
                transform: rotate(45deg);\r
                transform-origin: bottom left;\r
            }\r
        }\r
\r
        >input::-webkit-slider-thumb {\r
            z-index: 2;\r
        }\r
\r
        &:after {\r
\r
            --shift: 2px;\r
\r
            --inputWidth: calc(100% - 1em);\r
\r
            --inputPadding: calc(max(20px, var(--inputWidth) * 0.2));\r
\r
            --rangeWidth: calc(var(--inputWidth) - var(--inputPadding) - var(--markerWidth));\r
\r
            --zeroOffset: calc(var(--inputPadding) + var(--markerWidth) / 2);\r
            content: '';\r
            position: absolute;\r
            top: 11px;\r
            width: calc(var(--value) / 2 * var(--rangeWidth) + var(--zeroOffset) + var(--shift));\r
            height: 5px;\r
            background-color: var(--SmartThemeQuoteColor);\r
            box-shadow: inset 0 0 2px black;\r
        }\r
\r
        &:nth-child(1) {\r
            --value: 0;\r
            padding-left: 1em;\r
\r
            >input {\r
                direction: rtl;\r
                position: relative;\r
                padding-right: max(20px, 20%);\r
            }\r
\r
            >datalist {\r
                direction: rtl;\r
                padding-right: calc(var(--markerWidth)/2 + max(20px, 20%));\r
                padding-left: calc(var(--markerWidth)/2 - 2px);\r
            }\r
\r
            &:after {\r
                right: -2px;\r
            }\r
        }\r
\r
        &:nth-child(2) {\r
            --value: 0;\r
            padding-right: 1em;\r
\r
            >input {\r
                position: relative;\r
                padding-left: max(20px, 20%);\r
            }\r
\r
            >datalist {\r
                padding-left: calc(var(--markerWidth)/2 + max(20px, 20%));\r
                padding-right: calc(var(--markerWidth)/2 - 2px);\r
            }\r
\r
            &:after {\r
                left: -2px;\r
            }\r
        }\r
    }\r
}\r
\r
\r
\r
.note-link-span {\r
    color: var(--SmartThemeQuoteColor);\r
    display: inline-block;\r
    opacity: 0.5;\r
    margin: 0 5px;\r
    text-align: center;\r
\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.topRightInset {\r
    position: absolute;\r
    top: 6px;\r
    right: 23px;\r
}\r
\r
.note-link-span:hover,\r
.note-link-span-lrg:hover {\r
    opacity: 1;\r
}\r
\r
.nice-link {\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.5;\r
    font-weight: 400;\r
    text-decoration: none;\r
    border-bottom: 2px dashed red;\r
    transition: var(--animation-duration-2x);\r
}\r
\r
.whitespacenowrap {\r
    white-space: nowrap;\r
}\r
\r
#chartokenwarning a {\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
#char-management-dropdown {\r
    height: auto;\r
    margin-bottom: 0;\r
}\r
\r
#tagInput {\r
    height: 26px;\r
    margin-bottom: 0;\r
}\r
\r
.nice-link:hover {\r
    opacity: 1;\r
}\r
\r
.mes_buttons,\r
.extraMesButtons {\r
\r
    position: relative;\r
    display: flex;\r
    gap: 4px;\r
    flex-wrap: nowrap;\r
    justify-content: flex-end;\r
    transition: all var(--animation-duration-2x);\r
    overflow-x: hidden;\r
    padding: 1px;\r
}\r
\r
.extraMesButtons {\r
    display: none;\r
}\r
\r
.extraMesButtons.visible {\r
    display: flex;\r
}\r
\r
.mes_button,\r
.extraMesButtons>div {\r
    cursor: pointer;\r
    transition: opacity var(--animation-duration-2x) ease-in-out;\r
    filter: drop-shadow(0px 0px 2px black);\r
    opacity: 0.3;\r
    padding: 1px 3px;\r
}\r
\r
.mes_button:hover,\r
.extraMesButtons>div:hover {\r
    opacity: 1;\r
}\r
\r
.mes_bookmark {\r
    display: none;\r
}\r
\r
.mes:not([bookmark_link='']) .mes_bookmark {\r
    display: inline-block;\r
}\r
\r
.mes:not([bookmark_link='']) .mes_create_bookmark {\r
    display: none;\r
}\r
\r
.mes_edit_buttons {\r
    display: none;\r
    flex-direction: row;\r
    column-gap: 5px;\r
    float: right;\r
    cursor: pointer;\r
    padding-bottom: 5px;\r
    filter: drop-shadow(0px 0px 2px black);\r
    transition: var(--animation-duration-2x) ease-in-out;\r
}\r
\r
.mes_reasoning_actions {\r
    margin: 0;\r
    margin-top: 0.5em;\r
    margin-bottom: 0.5em;\r
}\r
\r
.mes_edit_buttons .menu_button,\r
.mes_reasoning_actions .edit_button {\r
    opacity: 0.5;\r
    padding: 0px;\r
    font-size: 1rem;\r
    height: 2rem;\r
    margin-top: 0;\r
    margin-bottom: 0;\r
    aspect-ratio: 1 / 1;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
.mes_reasoning_actions .edit_button {\r
    opacity: 1;\r
    filter: brightness(0.7);\r
}\r
\r
.mes_reasoning_edit_cancel,\r
.mes_edit_cancel.menu_button {\r
    background-color: var(--crimson70a);\r
}\r
\r
.mes_reasoning_edit_done,\r
.mes_edit_done.menu_button {\r
    background-color: var(--okGreen70a);\r
}\r
\r
.mes_edit_buttons .menu_button:hover {\r
    opacity: 1;\r
}\r
\r
.reasoning_edit_textarea,\r
.edit_textarea {\r
    padding: 5px;\r
    margin: 0;\r
    outline: none;\r
    background-color: var(--black50a);\r
    line-height: calc(var(--mainFontSize) + .25rem);\r
    max-height: 75vh;\r
    max-height: 75dvh;\r
    field-sizing: content;\r
}\r
\r
body:is([data-generating="true"], [data-swiping="true"]) :is(#send_but,\r
    #mes_continue,\r
    #mes_impersonate,\r
    #chat .last_mes .mes_buttons,\r
    #chat .last_mes .mes_reasoning_actions) {\r
    display: none;\r
}\r
\r
body[data-generating="true"][data-agent-guidance-ready="true"] #rightSendForm > #send_but {\r
    display: flex !important;\r
}\r
\r
body[data-generating="true"][data-agent-guidance-ready="true"] #mes_stop {\r
    display: none !important;\r
}\r
\r
#anchor_order {\r
    margin-bottom: 15px;\r
}\r
\r
#anchor_checkbox,\r
#power-user-option-checkboxes {\r
    display: flex;\r
    flex-direction: column;\r
    flex-grow: 1;\r
}\r
\r
#anchor_checkbox label,\r
#power-user-option-checkboxes label,\r
.checkbox_label,\r
.auto_continue_settings_block {\r
    display: flex;\r
    flex-direction: row;\r
    column-gap: 5px;\r
    align-items: baseline;\r
}\r
\r
.auto_continue_settings_block {\r
    margin-top: 10px;\r
}\r
\r
.auto_continue_settings_block label {\r
    flex: 1;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#shadow_character_popup {\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    background-color: var(--black70a);\r
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    display: none;\r
    opacity: 1.0;\r
    position: absolute;\r
    width: 100%;\r
    height: 100vh;\r
    height: 100dvh;\r
    z-index: 2058;\r
}\r
\r
#character_popup {\r
    display: none;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)*2));\r
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)*2));\r
\r
    min-width: 100px;\r
    max-width: var(--sheldWidth);\r
    height: calc(100vh - 84px);\r
    height: calc(100dvh - 84px);\r
    min-height: calc(100vh - 84px);\r
    min-height: calc(100dvh - 84px);\r
    max-height: calc(100vh - 84px);\r
    max-height: calc(100dvh - 84px);\r
    position: absolute;\r
    z-index: 4001;\r
    margin-left: auto;\r
    margin-right: auto;\r
    left: 0;\r
    right: 0;\r
    top: var(--topBarBlockSize);\r
    box-shadow: 0 0 20px var(--black70a);\r
    padding: 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 0 0 10px 10px;\r
    overflow-y: auto;\r
}\r
\r
#character_popup h3 {\r
    margin-top: 0;\r
    margin-bottom: 0;\r
    margin-left: 0;\r
    display: inline;\r
}\r
\r
h4 {\r
    margin: 5px 0;\r
}\r
\r
h5 {\r
    margin: 5px 0;\r
}\r
\r
#character_popup h5 {\r
    color: var(--grey50);\r
}\r
\r
\r
#character_popup_text {\r
    align-items: center;\r
}\r
\r
#personality_textarea {\r
    width: 100%;\r
}\r
\r
#mes_example_div {\r
    height: 100%;\r
    display: flex;\r
    flex-grow: 1;\r
}\r
\r
#scenario_pole {\r
    width: 100%;\r
    margin-left: 0;\r
}\r
\r
#mes_example_textarea {\r
    width: 100%;\r
    height: 100%;\r
    margin-left: 0;\r
}\r
\r
#character_popup_ok {\r
    cursor: pointer;\r
    display: none;\r
    height: 40px;\r
    margin-top: 15px;\r
    margin-left: 36px;\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    background-color: var(--black70a);\r
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    width: 110px;\r
    text-align: center;\r
}\r
\r
#shadow_select_chat_popup {\r
    display: none;\r
    opacity: 1.0;\r
    position: absolute;\r
    width: 100%;\r
    height: 100vh;\r
    height: 100dvh;\r
    z-index: 4100;\r
    top: 0;\r
    background-color: var(--black70a);\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
}\r
\r
#select_chat_popup {\r
    display: flex;\r
    flex-direction: column;\r
    max-width: var(--sheldWidth);\r
    height: min-content;\r
    max-height: calc(100vh - var(--topBarBlockSize));\r
    max-height: calc(100dvh - var(--topBarBlockSize));\r
    min-height: 100px;\r
    position: absolute;\r
    z-index: 2066;\r
    left: 0;\r
    right: 0;\r
    top: 0;\r
    bottom: 0;\r
    margin-top: auto;\r
    margin-bottom: auto;\r
    margin-left: auto;\r
    margin-right: auto;\r
    box-shadow: 0px 0px 20px black;\r
    padding: 10px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border-radius: 10px;\r
    overflow-y: hidden;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
#export_div {\r
    cursor: pointer;\r
}\r
\r
#select_chat_div,\r
.swipe_picker_div {\r
    padding: 0;\r
    height: 100%;\r
    overflow-y: auto;\r
}\r
\r
#select_chat_div hr,\r
.swipe_picker_div hr {\r
    margin: 0;\r
}\r
\r
.select_chat_block_wrapper {\r
    cursor: pointer;\r
}\r
\r
.select_chat_block,\r
.swipe_picker_block {\r
    border-radius: 5px;\r
    margin-top: 5px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    padding: 5px 7px;\r
}\r
\r
.select_chat_block:hover,\r
.swipe_picker_block:hover {\r
    background-color: var(--white30a);\r
}\r
\r
.select_chat_block[highlight],\r
.swipe_picker_block[highlight] {\r
    background-color: var(--cobalt30a);\r
}\r
\r
.swipe_picker_block {\r
    cursor: pointer;\r
    -webkit-user-select: none;\r
    user-select: none;\r
}\r
\r
.swipe_picker_block .select_chat_block_mes {\r
    text-align: left;\r
}\r
\r
.swipe_picker_block .select_chat_actions {\r
    align-items: baseline;\r
}\r
\r
.swipe_picker_expand_toggle {\r
    display: none !important;\r
}\r
\r
.swipe_picker_block:has(.swipe_picker_expand_toggle:checked) .select_chat_block_mes {\r
    display: block;\r
    -webkit-line-clamp: unset;\r
    line-clamp: unset;\r
    white-space: pre-wrap;\r
    overflow-wrap: anywhere;\r
}\r
\r
.swipe_picker_expand_label,\r
.swipe_picker_copy {\r
    cursor: pointer;\r
    opacity: 0.5;\r
}\r
\r
.swipe_picker_expand_label:hover,\r
.swipe_picker_copy:hover {\r
    opacity: 1;\r
}\r
\r
.swipe_picker_block:has(.swipe_picker_expand_toggle:checked) .swipe_picker_expand_label {\r
    transform: rotate(180deg);\r
}\r
\r
.select_chat_block .avatar {\r
    grid-row: span 2;\r
}\r
\r
.select_chat_block_filename_item {\r
    opacity: 0.5;\r
    width: fit-content;\r
}\r
\r
.select_chat_block_filename {\r
    flex: 1\r
}\r
\r
.renameChatButton,\r
.exportRawChatButton,\r
.exportChatButton {\r
    cursor: pointer;\r
}\r
\r
.select_chat_block_mes {\r
    font-size: calc(var(--mainFontSize) - .25rem);\r
    display: -webkit-box;\r
    -webkit-line-clamp: 3;\r
    -webkit-box-orient: vertical;\r
    line-clamp: 3;\r
    overflow: hidden;\r
}\r
\r
.PastChat_cross {\r
    width: 15px;\r
    height: 15px;\r
    cursor: pointer;\r
    opacity: 0.4;\r
}\r
\r
\r
.PastChat_cross:not(.disabled):hover {\r
    color: red;\r
    filter: drop-shadow(0 0 2px red);\r
    -webkit-animation: infinite-spinning 1s ease-out 0s infinite normal;\r
    animation: infinite-spinning 1s ease-out 0s infinite normal;\r
}\r
\r
.swipe_picker_delete.disabled {\r
    cursor: default !important;\r
    opacity: 0.2;\r
}\r
\r
.swipe_picker_delete.disabled:hover {\r
    cursor: default !important;\r
    color: inherit;\r
    filter: none;\r
    -webkit-animation: none;\r
    animation: none;\r
    opacity: 0.2 !important;\r
}\r
\r
#export_character_div {\r
    display: grid;\r
    grid-template-columns: 340px auto;\r
}\r
\r
body .ui-autocomplete {\r
    max-height: 300px;\r
    overflow-y: auto;\r
}\r
\r
body .ui-front {\r
    z-index: 10000;\r
}\r
\r
\r
body .ui-slider-handle {\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border: 1px solid var(--SmartThemeBorderColor) !important;\r
    border-radius: 5px;\r
    outline: 1px solid var(--grey5020a);\r
    box-shadow: 0 0 3px var(--black50a);\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
    width: 50px !important;\r
    padding: 0 5px;\r
    text-align: center;\r
    margin-left: 0;\r
    opacity: 1 !important;\r
    transition: filter var(--animation-duration-2x);\r
    filter: brightness(1.2);\r
}\r
\r
.ui-slider-handle.ui-state-default {\r
    color: var(--SmartThemeBodyColor);\r
    background: var(--SmartThemeBlurTintColor);\r
}\r
\r
.ui-slider-handle:focus {\r
    outline: none;\r
}\r
\r
.ui-slider-handle.ui-state-hover {\r
    color: var(--SmartThemeBodyColor);\r
    background: var(--SmartThemeBlurTintColor);\r
    filter: brightness(1.2)\r
}\r
\r
.ui-slider-handle.ui-state-active {\r
    color: var(--SmartThemeBodyColor);\r
    background: var(--SmartThemeBlurTintColor);\r
    filter: brightness(1.5);\r
    border-color: var(--SmartThemeBorderColor) !important;\r
}\r
\r
body .ui-widget-content {\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border: 1px solid var(--SmartThemeBorderColor) !important;\r
    border-radius: 10px;\r
    box-shadow: 0 0 3px var(--black50a);\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)*2));\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
.ui-slider {\r
    margin: 5px 0;\r
    outline: 1px solid var(--grey5050a);\r
    border-radius: 5px !important;\r
}\r
\r
body .ui-widget-content .ui-state-active:not(.ui-slider-handle) {\r
    margin: unset !important;\r
}\r
\r
body .ui-widget-content .ui-menu-divider {\r
    display: none;\r
}\r
\r
body .ui-widget-content .ui-menu-item-wrapper {\r
    background: unset;\r
    border: unset;\r
}\r
\r
body .ui-widget-content li {\r
    padding: 5px;\r
    text-decoration: none;\r
    display: flex;\r
    align-items: center;\r
    cursor: pointer;\r
    opacity: 0.5;\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
body .ui-widget-content li:hover {\r
\r
    opacity: 1;\r
}\r
\r
#group_avatar_preview .missing-avatar {\r
    display: inline;\r
    vertical-align: middle;\r
}\r
\r
body.big-avatars .group_select .missing-avatar {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
body.big-avatars .missing-avatar {\r
    width: calc(var(--avatar-base-width)* var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height)* var(--big-avatar-height-factor));\r
}\r
\r
.missing-avatar {\r
    font-size: 36px;\r
    width: var(--avatar-base-width);\r
    height: var(--avatar-base-height);\r
    text-align: center;\r
}\r
\r
.userSettingsInnerExpandable {\r
    border: 1px solid;\r
    border-color: var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    padding: 2px 5px !important;\r
    margin: 5px 0;\r
}\r
\r
.warning {\r
    color: var(--warning);\r
    font-weight: bolder;\r
}\r
\r
.slider_hint {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: baseline;\r
    justify-content: space-between;\r
    width: 100%;\r
    position: relative;\r
}\r
\r
#talkativeness_expander {\r
    flex: 1;\r
}\r
\r
#talkativeness_div input[type="range"] {\r
    width: 100%;\r
}\r
\r
.slider_hint span {\r
    font-size: calc(var(--mainFontSize) - .25rem);\r
}\r
\r
.slider_hint span:nth-child(2) {\r
    position: absolute;\r
    left: 50%;\r
    transform: translateX(-50%);\r
}\r
\r
p {\r
    margin-bottom: 16px;\r
    margin-top: 0;\r
}\r
\r
h1 {\r
    font-size: calc(var(--mainFontSize) + 1rem);\r
    line-height: 32px;\r
    margin-bottom: 22px;\r
}\r
\r
h2 {\r
    margin-top: 5px;\r
    margin-bottom: 22px;\r
}\r
\r
.right_menu_button h2 {\r
    margin-top: 0;\r
    margin-bottom: 0;\r
}\r
\r
.right_menu_button img {\r
    display: block;\r
    cursor: pointer;\r
    height: 26px;\r
}\r
\r
a {\r
    color: orange;\r
    color: var(--SmartThemeQuoteColor);\r
    text-decoration: none;\r
}\r
\r
a:hover {\r
    filter: brightness(1.25);\r
}\r
\r
#export_format_popup {\r
    z-index: 9999;\r
}\r
\r
#rawPromptPopup {\r
    inset: 0px auto auto 0px;\r
    margin: 0px;\r
    transform: translate(500px, 0px);\r
    display: block;\r
    overflow-wrap: break-word;\r
    white-space: normal;\r
    max-width: calc(((100vw - 500px) / 2) - 10px);\r
    max-width: calc(((100dvw - 500px) / 2) - 10px);\r
    position: absolute;\r
    z-index: 9999;\r
    max-height: 90vh;\r
    max-height: 90dvh;\r
\r
    height: 49vh;\r
    height: 49dvh;\r
\r
    padding: 5px;\r
    overflow-y: auto;\r
    display: none;\r
}\r
\r
#rawPromptWrapper {\r
    white-space: pre-wrap;\r
    word-wrap: break-word;\r
    width: 100%;\r
    text-align: start;\r
    overflow-y: auto;\r
    max-height: 100%;\r
}\r
\r
.list-group {\r
    display: flex;\r
    flex-direction: column;\r
    padding-left: 0;\r
    margin-top: 0;\r
    overflow: hidden;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)*2));\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    box-shadow: 0 0 5px black;\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
}\r
\r
\r
\r
\r
\r
#nav-toggle {\r
    position: fixed;\r
    right: 13px;\r
    top: 12px;\r
    padding: 0;\r
    margin: 0;\r
    cursor: pointer;\r
    height: 0;\r
    width: 0;\r
    z-index: 3001;\r
}\r
\r
#hidden-divs {\r
    display: none;\r
}\r
\r
\r
.mes .mes_media_wrapper:empty {\r
    display: none;\r
}\r
\r
.mes .mes_media_wrapper {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    flex-wrap: wrap;\r
    gap: 0.5em;\r
    padding-right: var(--mes-right-spacing);\r
}\r
\r
.mes_media_wrapper:not(:empty)~.mes_file_wrapper:not(:empty) {\r
    margin-top: 0.5em;\r
}\r
\r
.mes .mes_img_container,\r
.mes .mes_video_container {\r
    max-width: 100%;\r
\r
    display: none;\r
    position: relative;\r
    width: fit-content;\r
    transition: all var(--animation-duration);\r
    border-radius: 5px;\r
    overflow: hidden;\r
}\r
\r
.mes .mes_video_container:has(.mes_video[src]) {\r
    display: flex;\r
}\r
\r
.mes_img {\r
    max-width: 100%;\r
    max-height: 40vh;\r
    image-rendering: -webkit-optimize-contrast;\r
    cursor: pointer;\r
}\r
\r
.mes_img.error {\r
    visibility: hidden;\r
    min-height: 100px;\r
    min-width: 120px;\r
}\r
\r
.mes_img_swipes,\r
.mes_img_controls,\r
.mes_video_controls {\r
    position: absolute;\r
    top: 0;\r
    left: 0;\r
    width: 100%;\r
    display: flex;\r
    opacity: 0;\r
    flex-direction: row;\r
    justify-content: space-between;\r
    align-items: center;\r
    padding: 10px;\r
    z-index: 1;\r
    transition: opacity var(--animation-duration) ease-in-out;\r
    background: linear-gradient(rgba(0, 0, 0, 0.8), transparent);\r
}\r
\r
.mes_img_swipes {\r
    top: unset;\r
    bottom: 0;\r
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));\r
}\r
\r
\r
.mes .mes_video_container .mes_img_swipes {\r
    pointer-events: none;\r
}\r
\r
.mes .mes_video_container .mes_img_swipes :is(.mes_img_swipe_left, .mes_img_swipe_right) {\r
    pointer-events: auto;\r
}\r
\r
.mes_img_swipes .right_menu_button,\r
.mes_img_controls .right_menu_button,\r
.mes_video_controls .right_menu_button {\r
    filter: brightness(90%);\r
    text-shadow: 1px 1px var(--SmartThemeShadowColor) !important;\r
    padding: 1px;\r
    height: 1.25em;\r
    width: 1.25em;\r
}\r
\r
.mes_img_swipes .right_menu_button::before,\r
.mes_img_controls .right_menu_button::before,\r
.mes_video_controls .right_menu_button::before {\r
\r
    position: relative;\r
    top: 0.6125em;\r
}\r
\r
.mes_img_swipes .right_menu_button:hover,\r
.mes_img_controls .right_menu_button:hover,\r
.mes_video_controls .right_menu_button:hover {\r
    filter: brightness(150%);\r
}\r
\r
\r
\r
\r
.mes_img_container:has(.mes_img.error) .mes_img_swipes,\r
.mes_img_container:has(.mes_img.error) .mes_img_controls,\r
.mes_img_container:hover .mes_img_swipes,\r
.mes_img_container:focus-within .mes_img_swipes,\r
.mes_img_container:hover .mes_img_controls,\r
.mes_img_container:focus-within .mes_img_controls,\r
.mes_video_container:hover .mes_video_controls,\r
.mes_video_container:has(.mes_video.error) .mes_img_swipes,\r
.mes_video_container:hover .mes_img_swipes {\r
    opacity: 1;\r
}\r
\r
.mes_media_container:has(.error) .mes_img_controls,\r
.mes_media_container:has(.error) .mes_img_swipes {\r
    background: none;\r
}\r
\r
.mes .mes_img_container {\r
    display: flex;\r
}\r
\r
body:not(.caption) .mes_img_caption {\r
    display: none;\r
}\r
\r
.mes_img_container:not(.img_swipes) .mes_img_swipes {\r
    display: none;\r
}\r
\r
.mes_img_swipe_counter {\r
    font-weight: 600;\r
    filter: drop-shadow(2px 4px 6px black);\r
    cursor: default;\r
}\r
\r
.img_enlarged_holder {\r
\r
    min-height: 120px;\r
}\r
\r
.img_enlarged_holder:has(.zoomed) {\r
    overflow: auto;\r
}\r
\r
.img_enlarged {\r
    object-fit: contain;\r
    max-width: 100%;\r
    height: 100%;\r
    cursor: zoom-in\r
}\r
\r
.img_enlarged.zoomed {\r
    object-fit: cover;\r
    width: auto;\r
    height: auto;\r
    cursor: zoom-out;\r
}\r
\r
.img_enlarged_container {\r
    display: flex;\r
    flex-direction: column;\r
    justify-content: center;\r
    padding: 0px;\r
    height: 100%;\r
    width: 100%;\r
}\r
\r
.img_enlarged_container pre code {\r
    position: relative;\r
    display: block;\r
    overflow-x: auto;\r
    padding: 1em;\r
}\r
\r
.img_enlarged_container pre {\r
    max-height: 25vh;\r
    max-height: 25dvh;\r
    flex-shrink: 0;\r
    overflow: auto;\r
}\r
\r
.popup:has(.img_enlarged.zoomed).large_dialogue_popup {\r
    height: 100vh !important;\r
    height: 100dvh !important;\r
    max-height: 100vh !important;\r
    max-height: 100dvh !important;\r
    max-width: 100vw !important;\r
    max-width: 100dvw !important;\r
    padding: 0;\r
}\r
\r
.popup:has(.img_enlarged.zoomed).large_dialogue_popup .popup-content {\r
    margin: 0;\r
    padding: 0;\r
}\r
\r
.popup:has(.img_enlarged.zoomed).large_dialogue_popup .img_enlarged_container pre {\r
    display: none;\r
}\r
\r
.popup:has(.img_enlarged.zoomed).large_dialogue_popup .popup-button-close {\r
    display: none !important;\r
}\r
\r
.cropper-container {\r
    max-width: 100% !important;\r
}\r
\r
\r
.mes_video {\r
    max-width: 100%;\r
    max-height: 400px;\r
    background: #000;\r
}\r
\r
\r
.mes_video::-webkit-media-controls {\r
    display: flex !important;\r
}\r
\r
.mes_video::-webkit-media-controls-panel {\r
    background-color: rgba(0, 0, 0, 0.2);\r
}\r
\r
\r
.delete-button {\r
    margin-right: 10px;\r
    display: inline-flex;\r
}\r
\r
#extensions_settings .inline-drawer-toggle.inline-drawer-header,\r
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header,\r
#user-settings-block h4,\r
.standoutHeader {\r
    background-image: linear-gradient(348deg, var(--white30a)2%, var(--grey30a)10%, var(--black70a)95%, var(--SmartThemeQuoteColor)100%);\r
    margin-bottom: 5px;\r
    border-radius: 10px;\r
    padding: 2px 5px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.standoutHeader.inline-drawer-header {\r
    padding: 5px;\r
    margin-bottom: 0;\r
}\r
\r
.standoutHeader~.inline-drawer-content {\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    padding: 5px;\r
    border-radius: 10px;\r
    background-color: var(--black30a);\r
}\r
\r
#user-settings-block [name="MiscellaneousToggles"],\r
#CustomCSS-block,\r
#CustomCSS-textAreaBlock {\r
    display: contents;\r
}\r
\r
#customCSS {\r
    flex: 1 1 auto;\r
    min-height: 20vh;\r
    min-height: 20dvh;\r
}\r
\r
#ui_language_select {\r
    width: 8em;\r
}\r
\r
#extensions_settings .inline-drawer-toggle.inline-drawer-header:hover,\r
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header:hover,\r
.standoutHeader.inline-drawer-header:hover {\r
    filter: brightness(150%);\r
}\r
\r
.menu_button_icon {\r
    display: flex;\r
    align-items: center;\r
    width: fit-content;\r
    gap: 5px;\r
}\r
\r
.menu_button_icon span {\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
\r
\r
#top-settings-holder {\r
    display: flex;\r
    margin: 0 auto;\r
    height: var(--topBarBlockSize);\r
    justify-content: center;\r
    z-index: 3005;\r
    position: relative;\r
    width: var(--sheldWidth);\r
\r
}\r
\r
@media screen and (min-width: 1001px) {\r
\r
    #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)) {\r
        z-index: var(--top-settings-holder-max-z-index);\r
    }\r
}\r
\r
.drawer {\r
    align-items: center;\r
    justify-content: center;\r
    display: flex;\r
    flex-flow: row;\r
    width: 100%;\r
}\r
\r
.drawer-icon {\r
    display: inline-block;\r
    cursor: pointer;\r
    font-size: var(--topBarIconSize);\r
    padding: 1px 3px;\r
}\r
\r
.drawer-icon.openIcon {\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.drawer-icon.closedIcon {\r
    opacity: 0.3;\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.drawer-icon.closedIcon:hover {\r
    opacity: 1;\r
}\r
\r
.code-copy {\r
    cursor: pointer;\r
    position: absolute;\r
    top: 0;\r
    right: 0;\r
    height: 22px;\r
    width: 22px;\r
    margin: 4px;\r
    opacity: 0.4;\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
}\r
\r
.code-copy:hover {\r
    opacity: 0.8;\r
}\r
\r
.mes-code-preview {\r
    margin-top: 8px;\r
    width: 100%;\r
    position: relative;\r
}\r
\r
.mes-code-preview-pending {\r
    min-height: 220px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 8px;\r
    display: grid;\r
    place-items: center;\r
    opacity: 0.65;\r
}\r
\r
.mes-code-preview-frame-wrap {\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 8px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    width: 100%;\r
    min-height: 220px;\r
    overflow: hidden;\r
}\r
\r
.mes-code-preview-frame {\r
    width: 100%;\r
    min-height: 220px;\r
    height: 220px;\r
    border: none;\r
    display: block;\r
    background: white;\r
}\r
\r
.mes-code-preview-toggle {\r
    position: absolute;\r
    top: 8px;\r
    right: 8px;\r
    width: 26px;\r
    height: 26px;\r
    border: none;\r
    border-radius: 50%;\r
    background-color: var(--black50a);\r
    color: var(--SmartThemeBodyColor);\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    cursor: pointer;\r
    z-index: 3;\r
    opacity: 0.55;\r
    transition: opacity var(--animation-duration) ease-in-out;\r
}\r
\r
.mes-code-preview-toggle:hover,\r
.mes-code-preview-toggle.active {\r
    opacity: 0.9;\r
}\r
\r
.mes-code-preview-relocated {\r
    margin-top: 0;\r
}\r
\r
.mes.mes-code-preview-host-active>.mes_block> :not(.mes-code-preview-relocated),\r
.mes.mes-code-preview-host-active> :not(.mes_block) {\r
    display: none !important;\r
}\r
\r
.mes.mes-code-preview-host-active .mes-code-preview {\r
    margin-top: 0;\r
}\r
\r
.mes_block:has(.mes-code-preview) {\r
    overflow-y: visible;\r
}\r
\r
.custom-drawer-icon,\r
.inline-drawer-icon {\r
    display: block;\r
    cursor: pointer;\r
    font-size: calc(var(--mainFontSize)*1.5);\r
    background-size: cover;\r
    background-repeat: no-repeat;\r
    filter: brightness(75%);\r
}\r
\r
.inline-drawer-header {\r
    display: flex;\r
    justify-content: space-between;\r
    align-items: center;\r
    padding: 5px 0;\r
    cursor: pointer;\r
}\r
\r
.inline-drawer-content {\r
    display: none;\r
}\r
\r
.drawer25pWidth {\r
    flex-basis: calc((var(--sheldWidth) / 4) - 16px);\r
}\r
\r
.drawer33pWidth {\r
    flex-basis: calc((var(--sheldWidth) / 3) - 16px);\r
}\r
\r
.drawer-content {\r
    background-color: var(--SmartThemeBlurTintColor);\r
    color: var(--SmartThemeBodyColor);\r
    border-radius: 10px;\r
    padding: 5px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    min-width: 450px;\r
    width: var(--sheldWidth);\r
    overflow-y: hidden;\r
    max-height: calc(100vh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));\r
    max-height: calc(100dvh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));\r
    display: none;\r
    position: absolute;\r
    top: var(--topBarBlockSize);\r
    left: 0;\r
    right: 0;\r
    margin: 0 auto;\r
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)));\r
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)));\r
\r
    transition-property: height, display;\r
    transition-duration: var(--animation-duration-2x);\r
    transition-timing-function: ease-in-out;\r
    transition-behavior: allow-discrete;\r
}\r
\r
.drawer-content:is(.openDrawer, .closedDrawer) {\r
    transition-property: clip-path, translate, display;\r
    transition-timing-function: var(--tt-drawer-easing);\r
}\r
\r
.drawer-content.closedDrawer {\r
    clip-path: var(--tt-drawer-hidden-clip);\r
    translate: var(--tt-drawer-hidden-translate);\r
}\r
\r
.drawer-content.openDrawer {\r
    display: block;\r
    overflow-y: auto;\r
    clip-path: inset(0);\r
    translate: none;\r
\r
    @starting-style {\r
        clip-path: var(--tt-drawer-hidden-clip);\r
        translate: var(--tt-drawer-hidden-translate);\r
    }\r
}\r
\r
body.movingUI .inline-drawer-maximize {\r
    display: none;\r
}\r
\r
body:not(.movingUI) .drawer-content.maximized {\r
    width: var(--sheldWidth) !important;\r
    top: var(--topBarBlockSize) !important;\r
    margin: 0 auto !important;\r
    right: 0 !important;\r
}\r
\r
\r
.fillRight,\r
.fillLeft,\r
#WorldInfo,\r
#floatingPrompt {\r
    min-width: 100px !important;\r
    min-height: 100px !important;\r
    position: fixed;\r
}\r
\r
.fillLeft,\r
.fillRight {\r
    width: calc((100vw - var(--sheldWidth) - 2px) /2);\r
    width: calc((100dvw - var(--sheldWidth) - 2px) /2);\r
    max-height: calc(100vh - var(--topBarBlockSize));\r
    max-height: calc(100dvh - var(--topBarBlockSize));\r
    height: 100%;\r
    position: fixed;\r
    top: 0;\r
    margin: 0;\r
    box-shadow: none;\r
    overflow: hidden;\r
    flex-flow: column;\r
    min-width: 100px;\r
}\r
\r
.fillLeft {\r
    left: 0;\r
    right: auto;\r
}\r
\r
.fillRight {\r
    right: 0;\r
    left: calc(100% - var(--sheldWidth) /2 + var(--sheldWidth) +1px);\r
    z-index: 3000;\r
}\r
\r
.fillLeft.openDrawer,\r
.fillRight.openDrawer {\r
    display: flex;\r
}\r
\r
\r
\r
.scrollableInner {\r
    overflow-x: hidden;\r
    height: 100%;\r
}\r
\r
.scrollableInnerFull {\r
    height: 100%;\r
    overflow-Y: auto;\r
    overflow-X: hidden;\r
}\r
\r
.fillLeft .scrollableInner {\r
    padding: 0.5em 0.75em 0.5em 0.5em\r
}\r
\r
.drawer-content select {\r
    width: 100%;\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
}\r
\r
.settingsSectionWrap {\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    padding: 5px;\r
}\r
\r
.wi-enter-footer-text {\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
#openai_api-presets select {\r
    width: 100%;\r
}\r
\r
.template_element {\r
    display: none !important;\r
}\r
\r
.openai_logit_bias_text,\r
.openai_logit_bias_value {\r
    flex: 1;\r
}\r
\r
.editable-slider-notification {\r
    position: absolute;\r
    right: 0px;\r
    left: 0px;\r
    margin: 0 auto;\r
    width: 70%;\r
    top: 5px;\r
    padding: 0;\r
    display: block;\r
    text-align: center;\r
}\r
\r
.openai_logit_bias_form {\r
    display: flex;\r
    flex-direction: row;\r
    column-gap: 10px;\r
    align-items: center;\r
}\r
\r
.openai_logit_bias_list {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 10px;\r
}\r
\r
.openai_logit_bias_list:empty {\r
    width: 100%;\r
    height: 100%;\r
}\r
\r
.logit_bias_form {\r
    display: flex;\r
    flex-direction: row;\r
    column-gap: 10px;\r
    align-items: center;\r
}\r
\r
.logit_bias_text,\r
.logit_bias_value {\r
    flex: 1;\r
}\r
\r
.logit_bias_list {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 10px;\r
}\r
\r
.logit_bias_list:empty {\r
    width: 100%;\r
    height: 100%;\r
}\r
\r
.logit_bias_list:empty::before {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    content: "No items";\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    opacity: 0.8;\r
    min-height: 2.5em;\r
}\r
\r
.openai_logit_bias_preset_form {\r
    display: flex;\r
    flex-direction: row;\r
    width: 100%;\r
    gap: 5px;\r
    align-items: baseline;\r
}\r
\r
#openai_logit_bias_new_entry {\r
    margin-top: 0.5rem;\r
}\r
\r
.openai_logit_bias_preset_form select {\r
    flex: 1;\r
}\r
\r
.openai_logit_bias_list:empty::before {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    content: "No items";\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    opacity: 0.8;\r
    min-height: 2.5em;\r
}\r
\r
.openai_restorable,\r
.title_restorable {\r
    display: flex;\r
    flex-direction: row;\r
    justify-content: space-between;\r
    align-items: center;\r
}\r
\r
.openai_restorable .right_menu_button img {\r
    height: 20px;\r
}\r
\r
#openai_api-presets {\r
    flex-direction: column;\r
}\r
\r
#ReverseProxyWarningMessage {\r
    display: none;\r
}\r
\r
.reverse_proxy_warning:not(small) {\r
    color: var(--warning);\r
    background-color: var(--black70a);\r
    text-shadow: none !important;\r
    margin-top: 5px !important;\r
    border-radius: 5px;\r
    padding: 3px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
.neutral_warning {\r
    color: var(--warning);\r
    font-weight: 800;\r
}\r
\r
.neutral_warning[data-for] {\r
    display: none;\r
}\r
\r
.max_context_unlocked_block .checkbox_label {\r
    flex-wrap: wrap;\r
}\r
\r
\r
#rm_group_add_members a,\r
.rm_group_members a {\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
.draggable {\r
    min-width: 100px;\r
    min-height: 100px;\r
    max-height: 90vh;\r
    max-width: 90vw;\r
    width: calc((100vw - var(--sheldWidth)) /2);\r
    position: absolute;\r
    padding: 0;\r
    filter: drop-shadow(1px 1px 2px var(--black50a));\r
    z-index: 29;\r
    overflow: hidden;\r
    display: none;\r
    bottom: 0;\r
    border-radius: 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    aspect-ratio: unset;\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength));\r
    background-color: var(--SmartThemeBlurTintColor);\r
    padding: 5px;\r
}\r
\r
.zoomed_avatar {\r
\r
    --maxWidth: calc(90vh * 0.666);\r
\r
    --leftGapWidth: calc((100vw - var(--sheldWidth)) / 2);\r
\r
    --leftPosition: max(0px, calc((var(--leftGapWidth) - var(--maxWidth)) / 2));\r
    padding: 0;\r
    border: 0;\r
    background-color: transparent;\r
    max-width: var(--maxWidth);\r
    left: var(--leftPosition);\r
    position: absolute;\r
    height: auto;\r
    max-height: 90vh !important;\r
    align-items: start;\r
}\r
\r
\r
\r
\r
.zoomed_avatar_container {\r
    width: 100%;\r
\r
    max-height: 90vh;\r
    max-width: 90dvh;\r
}\r
\r
.zoomed_avatar img {\r
    height: unset !important;\r
    width: 100%;\r
    object-fit: contain !important;\r
    border-radius: 10px;\r
}\r
\r
\r
.no-scrollbar::-webkit-scrollbar {\r
    display: none;\r
}\r
\r
\r
.no-scrollbar {\r
    -ms-overflow-style: none;\r
\r
    scrollbar-width: none;\r
\r
}\r
\r
#groupMemberListPopoutClose {\r
    height: 15px;\r
    aspect-ratio: 1 / 1;\r
    font-size: 20px;\r
    opacity: 0.5;\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
\r
\r
#groupMemberListPopout {\r
    padding: 0;\r
    height: 50%;\r
}\r
\r
#groupMemberListPopout .currentGroupMembers {\r
    height: 100%;\r
}\r
\r
#groupMemberListPopout .rm_group_members {\r
\r
    margin: 0;\r
    padding: 0;\r
    padding-top: 20px;\r
\r
}\r
\r
\r
\r
.timestamp {\r
    font-size: calc(var(--mainFontSize) * 0.7);\r
    font-weight: 400;\r
}\r
\r
.lastInContext {\r
    border-top: 3px dotted var(--SmartThemeQuoteColor) !important;\r
}\r
\r
.icon-svg {\r
\r
    fill: currentColor;\r
    width: auto;\r
    height: 14px;\r
    aspect-ratio: 1;\r
\r
    place-self: center;\r
}\r
\r
.paginationjs {\r
    display: flex;\r
    align-items: center;\r
    flex-direction: row;\r
}\r
\r
\r
.paginationsjs-pages {\r
    margin: 0.5em 0;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
.paginationjs-pages ul {\r
    list-style-type: none;\r
    margin: 0.25em;\r
    padding: 0;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    gap: 5px;\r
    user-select: none;\r
}\r
\r
.paginationjs-size-changer select {\r
    width: unset;\r
    margin: 0;\r
    font-size: calc(var(--mainFontSize) * 0.85);\r
    padding-right: 20px;\r
}\r
\r
.paginationjs-pages ul li a {\r
    padding: 0.25em;\r
    font-family: 'StarPort Symbols';\r
    text-decoration: none;\r
    color: var(--SmartThemeBodyColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    transition: opacity var(--animation-duration-2x);\r
    opacity: 0.8;\r
    cursor: pointer;\r
}\r
\r
.paginationjs-pages ul li a:hover {\r
    opacity: 1;\r
}\r
\r
.paginationjs-pages ul li.active a {\r
    color: var(--SmartThemeQuoteColor);\r
    border-color: var(--SmartThemeQuoteColor);\r
    opacity: 1;\r
}\r
\r
.paginationjs-pages ul li.disabled a {\r
    opacity: 0.5;\r
    cursor: not-allowed;\r
}\r
\r
.paginationjs-nav {\r
    padding: 2px;\r
    font-size: calc(var(--mainFontSize) * .8);\r
    font-weight: bold;\r
    width: auto;\r
}\r
\r
.onboarding {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 10px;\r
    text-align: left;\r
    height: 100%;\r
}\r
\r
.onboarding span.menu_button {\r
    display: inline-flex;\r
}\r
\r
.onboarding>h3 {\r
    align-self: center;\r
}\r
\r
#show_more_messages {\r
    text-align: center;\r
    margin: 10px auto;\r
    font-weight: 500;\r
    order: -1;\r
    cursor: pointer;\r
    padding: 0.5em 1em;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    width: fit-content;\r
    border-radius: 10px;\r
    outline: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
.draggable img {\r
    width: 100%;\r
    height: 100%;\r
    object-fit: cover;\r
}\r
\r
\r
@media screen and (max-width: 1000px) {\r
    .draggable {\r
        display: block;\r
        width: 100vw;\r
        height: 100vh;\r
        z-index: 9999;\r
    }\r
}\r
\r
\r
.regex-brackets {\r
    color: #FFB347;\r
}\r
\r
\r
.regex-special {\r
    color: #B0E0E6;\r
}\r
\r
\r
.regex-quantifier {\r
    color: #DDA0DD;\r
}\r
\r
\r
.regex-operator {\r
    color: #FFB6C1;\r
}\r
\r
\r
.regex-flags {\r
    color: #98FB98;\r
}\r
\r
\r
.regex-delimiter {\r
    font-weight: bold;\r
    color: #FF6961;\r
}\r
\r
\r
.regex-highlight {\r
    color: #FAF8F6;\r
}\r
\r
.popup:has(.faPicker) {\r
\r
    height: 70%;\r
\r
    .popup-content {\r
        display: flex;\r
        flex-direction: column;\r
    }\r
}\r
\r
.faPicker-container {\r
    display: flex;\r
    flex-direction: column;\r
    overflow: hidden;\r
    ;\r
}\r
\r
.faQuery-container {\r
    flex: 0 0 auto;\r
}\r
\r
.faPicker {\r
    flex: 1 1 auto;\r
    overflow: auto;\r
    gap: 1em;\r
    display: grid;\r
    grid-template-columns: repeat(auto-fill, minmax(3.5em, 1fr));\r
\r
    .menu_button {\r
        aspect-ratio: 1 / 1;\r
        font-size: 2em;\r
        height: 1lh;\r
        line-height: 1.2;\r
        padding: 0.25em;\r
        width: unset;\r
        box-sizing: content-box;\r
\r
        &.hidden {\r
            display: none;\r
        }\r
    }\r
}\r
\r
.faPicker:not(:has(:not(.hidden)))::after {\r
    content: 'No icons found';\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.7;\r
    width: max-content;\r
}\r
\r
#AdvancedFormatting .autoSetHeight {\r
    overflow-wrap: anywhere;\r
}\r
\r
#SystemPromptColumn summary,\r
#InstructSequencesColumn summary {\r
    font-size: 0.95em;\r
    cursor: pointer;\r
}\r
\r
#SystemPromptColumn details,\r
#InstructSequencesColumn details:not(:last-of-type) {\r
    margin-bottom: 5px;\r
}\r
\r
#user_avatar_block {\r
    display: flex;\r
    flex-wrap: wrap;\r
    gap: 10px;\r
}\r
\r
\r
.model-card {\r
    font: inherit;\r
    text-align: start;\r
    display: flex;\r
    justify-content: space-between;\r
    align-items: center;\r
    padding: 5px;\r
    border: 1px solid #333;\r
    border-radius: 8px;\r
    background-color: #222;\r
    color: #fff;\r
    margin: 7px;\r
    width: calc(100% - 7px);\r
    box-sizing: border-box;\r
    transition: transform var(--animation-duration-2x) ease-in-out, background-color var(--animation-duration-2x) ease-in-out, border var(--animation-duration-2x) ease-in-out;\r
}\r
\r
.model-card .details-container {\r
    text-align: right;\r
    line-height: 0.9;\r
}\r
\r
.model-card:hover {\r
    transform: scale(1.01);\r
    background-color: #444;\r
\r
    transition: transform var(--animation-duration-2x) ease-in-out, background-color var(--animation-duration-2x) ease-in-out;\r
}\r
\r
.model-card.selected {\r
    border: 2px solid var(--okGreen70a);\r
    background-color: var(--okGreen70a);\r
}\r
\r
.model-info {\r
    flex: 1;\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
.model-title {\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
    font-weight: bold;\r
    overflow: hidden;\r
}\r
\r
.model-details {\r
    display: flex;\r
    flex-direction: column;\r
    align-items: flex-end;\r
    text-align: right;\r
    min-width: 120px;\r
}\r
\r
.model-class,\r
.model-context-length,\r
.model-date-added {\r
    font-size: calc(var(--mainFontSize) * 0.75);\r
}\r
\r
.model-class,\r
.model-context-length {\r
    margin-bottom: 5px;\r
}\r
\r
#featherless_model_pagination_container .paginationjs-nav {\r
    min-width: max-content;\r
}\r
\r
#featherless_model_card_block.grid-view {\r
    grid-template-columns: repeat(2, 1fr);\r
    display: flex;\r
    flex-wrap: wrap;\r
\r
    justify-content: flex-start;\r
}\r
\r
\r
#featherless_model_card_block.grid-view .model-card {\r
    flex-direction: column;\r
    flex: 1 1 calc(50% - 30px);\r
}\r
\r
#featherless_model_search_bar {\r
    width: 15ch;\r
    flex-grow: 0;\r
    align-self: center;\r
}\r
\r
#featherless_model_sort_order {\r
    width: auto;\r
    flex-shrink: 0;\r
    align-self: center;\r
}\r
\r
#featherless_model_grid_toggle {\r
    flex-shrink: 0;\r
    width: auto;\r
    cursor: pointer;\r
}\r
\r
#featherless_category_selection,\r
#featherless_class_selection {\r
    display: flex;\r
    width: auto;\r
    align-self: center;\r
}\r
\r
@media (max-width: 768px) {\r
    .model-card {\r
        flex-direction: column;\r
        align-items: stretch;\r
    }\r
\r
    .model-info,\r
    .model-details,\r
    .model-date-added {\r
        width: 100%;\r
        text-align: left;\r
    }\r
\r
    #featherless_model_search_bar {\r
        flex: 1;\r
        flex-basis: 100%;\r
    }\r
\r
}\r
\r
\r
.alternate_grettings {\r
    display: grid;\r
    grid-template-rows: auto auto auto 1fr;\r
    max-height: 100%;\r
    overflow: hidden;\r
}\r
\r
.alternate_greetings_list {\r
    overflow-y: scroll;\r
}\r
\r
.mes_text div[data-type="assistant_note"]:has(.assistant_note_export) {\r
    display: flex;\r
    flex-direction: row;\r
    flex-wrap: nowrap;\r
    justify-content: space-between;\r
    align-items: center;\r
    gap: 5px;\r
}\r
\r
.mes_text div[data-type="assistant_note"]:has(.assistant_note_export)>div {\r
    flex: 1;\r
    text-align: left;\r
}\r
\r
.oneline-dropdown label {\r
    margin-top: 3px;\r
    margin-bottom: 5px;\r
    flex-grow: 1;\r
    text-align: left;\r
}\r
\r
.oneline-dropdown select {\r
    min-width: fit-content;\r
    width: 40%;\r
}\r
\r
.multiline {\r
    white-space: pre-wrap;\r
}\r
\r
.info-block {\r
    padding: 10px 1em;\r
    margin: 1em 0;\r
    border-radius: 10px;\r
    border-left: 5px solid;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    color: var(--SmartThemeBodyColor);\r
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)));\r
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)));\r
}\r
\r
.info-block.hint {\r
    border-color: var(--info-color, #7fb3e8);\r
    background-color: rgba(163, 201, 241, 0.2);\r
}\r
\r
.info-block.info {\r
    border-color: var(--default-color, #e8e07f);\r
    background-color: rgba(255, 255, 224, 0.2);\r
}\r
\r
.info-block.warning {\r
    border-color: var(--warning-color, #e8a97f);\r
    background-color: rgba(241, 198, 163, 0.2);\r
\r
    font-weight: unset;\r
}\r
\r
.info-block.error {\r
    border-color: var(--error-color, #e87f7f);\r
    background-color: rgba(241, 163, 163, 0.2);\r
}\r
\r
button:where(.fa, .fas, .far, .fab, .fa-solid, .fa-regular, .fa-brands, .right_menu_button, .mes_button, .list-group-item) {\r
    background: none;\r
    border: 0;\r
    padding: 0;\r
    font: inherit;\r
    color: inherit;\r
}\r
\r
\r
:is(.fas, .far, .fa-solid, .fa-regular, .fa-classic)::before { font-family: var(--fa-style-family-classic); }\r
:is(.fab, .fa-brands)::before { font-family: var(--fa-style-family-brands); }\r
\r
@supports (content: "" / "") {\r
\r
    :is(.fas, .far, .fab, .fa-solid, .fa-regular, .fa-brands, .fa-classic, .fa)::before,\r
    .menu_button.toggleable::before,\r
    .rm_tag_bogus_drilldown .tag:not(:first-child)::before,\r
    .bg_example.locked-background::after,\r
    .bg_example.selected-background::before,\r
    #Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {\r
        content: var(--fa) / "";\r
    }\r
}\r
\r
\r
.tt-sortable-list > [role="listitem"] > span { flex: 1; }\r
.tt-sortable-list > :first-child .tt-sortable-list-up,\r
.tt-sortable-list > :last-child .tt-sortable-list-down { opacity: 0.35; }\r
@media (pointer: coarse) {\r
    .tt-sortable-list > [role="listitem"] .right_menu_button { padding: 5px; min-width: 24px; min-height: 24px; }\r
}\r
\r
.sampler-state { margin-left: auto; opacity: 0.75; }\r
\r
.tt-control-shell { position: relative; }\r
\r
.tt-control-shell:has(> .sr-only:focus-visible) {\r
    outline: 1px solid var(--interactable-outline-color);\r
    outline-offset: -1px;\r
}\r
\r
/* css/backgrounds.css */\r
#bg1 {\r
    background-repeat: no-repeat;\r
    background-attachment: fixed;\r
    background-size: cover;\r
    position: absolute;\r
    width: 100%;\r
    height: 100%;\r
    transition: background-image var(--animation-duration-3x) ease-in-out;\r
    z-index: -1;\r
}\r
\r
\r
#bg1.tt-window-background {\r
    position: fixed;\r
    left: var(--tt-window-x);\r
    top: var(--tt-window-y);\r
    width: var(--tt-window-width);\r
    height: var(--tt-window-height);\r
    background-attachment: scroll;\r
\r
    transition: none;\r
}\r
\r
\r
#background_fitting {\r
    max-width: 8em;\r
}\r
\r
\r
#bg1.cover {\r
    background-size: cover;\r
    background-position: center;\r
}\r
\r
\r
#bg1.contain {\r
    background-size: contain;\r
    background-position: center;\r
    background-repeat: no-repeat;\r
}\r
\r
\r
#bg1.stretch {\r
    background-size: 100% 100%;\r
}\r
\r
\r
#bg1.center {\r
    background-size: auto;\r
    background-position: center;\r
    background-repeat: no-repeat;\r
}\r
\r
\r
.drawer-content.openDrawer.bg-drawer-layout {\r
    display: flex;\r
}\r
\r
.bg-drawer-layout {\r
    flex-direction: column;\r
    padding: 0;\r
}\r
\r
#bg-header-fixed {\r
    flex-shrink: 0;\r
    padding: 5px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border-bottom: 1px solid var(--SmartThemeBorderColor);\r
    width: 100%;\r
}\r
\r
.bg-header-row-1,\r
.bg-header-row-2 {\r
    display: flex;\r
    gap: 5px;\r
    width: 100%;\r
    align-items: baseline;\r
}\r
\r
\r
.heading-container-with-controls {\r
    position: relative;\r
}\r
\r
.heading-container-with-controls .heading-text {\r
    margin: 10px 0;\r
}\r
\r
.heading-container-with-controls .heading-controls {\r
    position: absolute;\r
    right: 5px;\r
    top: 50%;\r
    transform: translateY(-50%);\r
    display: flex;\r
    gap: 5px;\r
}\r
\r
#bg_menu_content,\r
#bg_custom_content {\r
    display: grid;\r
    gap: 5px;\r
    width: 100%;\r
    grid-template-columns: repeat(var(--bg-thumb-columns, 5), 1fr);\r
}\r
\r
#bg-filter {\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
}\r
\r
#bg-sort {\r
    width: auto;\r
    max-width: 6em;\r
    flex-shrink: 0;\r
}\r
\r
\r
.bg_example:hover .BGSampleTitle {\r
    opacity: 1;\r
}\r
\r
.bg_example .mobile-only-menu-toggle,\r
.bg_folder_tile .mobile-only-menu-toggle {\r
    display: none;\r
}\r
\r
.bg_example {\r
    cursor: pointer;\r
    box-shadow: 0 0 7px var(--black50a);\r
    position: relative;\r
    overflow: hidden;\r
    border-radius: 8px;\r
    border: 0px solid transparent;\r
    outline: 2px solid var(--SmartThemeBorderColor);\r
    outline-offset: -1px;\r
\r
    height: auto;\r
    aspect-ratio: 16 / 9;\r
}\r
\r
.bg_example:focus-visible {\r
    outline-offset: inherit;\r
    outline-color: var(--interactable-outline-color);\r
}\r
\r
.bg_example.locked-background {\r
    outline: 2px solid var(--golden);\r
    outline-offset: 0;\r
}\r
\r
.bg_example.locked-background::after,\r
.bg_example.selected-background::before,\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {\r
    font-family: 'StarPort Symbols';\r
    content: var(--fa);\r
    font-weight: 900;\r
    position: absolute;\r
    z-index: 4;\r
    filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.8));\r
    pointer-events: none;\r
}\r
\r
.bg_example.selected-background::before,\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {\r
    --fa: '\\f00c';\r
    top: 5px;\r
    color: var(--white100);\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
.bg_example.locked-background::after {\r
    --fa: '\\f023';\r
    bottom: 5px;\r
    right: 5px;\r
    color: var(--golden);\r
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.8));\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
}\r
\r
.bg_example:not(.locked-background) .jg-unlock,\r
.bg_example.locked-background .jg-lock {\r
    display: none;\r
}\r
\r
.bg_example.selected-background {\r
    outline: 2px solid white;\r
    outline-offset: 0;\r
}\r
\r
.bg_example.selected-background::before {\r
    left: 5px;\r
}\r
\r
#bg_selection_mode_button.active {\r
    color: var(--golden);\r
}\r
\r
#bg_group_select_count {\r
    font-weight: 700;\r
}\r
\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example .jg-menu {\r
    display: none;\r
}\r
\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected {\r
    outline: 2px solid var(--interactable-outline-color);\r
    outline-offset: 0;\r
}\r
\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {\r
    right: 5px;\r
}\r
\r
.bg_example .jg-menu {\r
    display: flex;\r
    position: absolute;\r
    top: 2px;\r
    right: 2px;\r
    background-color: rgba(0, 0, 0, 0.5);\r
    border-radius: 5px;\r
    padding: 3px 3px;\r
    z-index: 3;\r
    backdrop-filter: blur(4px);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    justify-items: center;\r
    align-items: center;\r
\r
    opacity: 0;\r
    visibility: hidden;\r
    transform: scale(0.9);\r
    transform-origin: center;\r
    transition: opacity var(--animation-duration) ease-out, visibility var(--animation-duration) ease-out, transform var(--animation-duration) ease-out;\r
}\r
\r
.bg_example:hover .jg-menu,\r
.bg_example:focus-within .jg-menu {\r
    opacity: 1;\r
    visibility: visible;\r
    transform: scale(1);\r
}\r
\r
.bg_example .jg-button {\r
    display: flex;\r
    width: 24px;\r
    height: 24px;\r
    align-items: center;\r
    justify-content: center;\r
    color: white;\r
    padding: 5px;\r
    font-size: 1.1em;\r
    border-radius: 5px;\r
    transition: background-color var(--animation-duration) ease;\r
}\r
\r
.bg_example .jg-button:hover {\r
    background-color: rgba(255, 255, 255, 0.2);\r
}\r
\r
\r
#bg-scroll-top {\r
    position: absolute;\r
    bottom: 20px;\r
    right: 20px;\r
    width: 42px;\r
    height: 42px;\r
    background: var(--SmartThemeBlurTintColor);\r
    color: var(--SmartThemeBodyColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 50%;\r
    cursor: pointer;\r
    z-index: 10;\r
    font-size: 18px;\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: center;\r
    opacity: 0;\r
    transition: opacity var(--animation-duration) ease;\r
    pointer-events: none;\r
}\r
\r
#bg-scroll-top.visible {\r
    opacity: 1;\r
    pointer-events: auto;\r
}\r
\r
#bg-scroll-top:hover {\r
    filter: brightness(150%);\r
    outline: 1px solid var(--interactable-outline-color);\r
}\r
\r
#bg-scroll-top .fa-solid {\r
    margin: 0;\r
    padding: 0;\r
    line-height: 1;\r
}\r
\r
.thumbnail-clipper {\r
    position: absolute;\r
    top: -2px;\r
    left: -2px;\r
    right: -2px;\r
    bottom: -2px;\r
    overflow: hidden;\r
    border-radius: inherit;\r
    background-size: cover;\r
    background-position: center;\r
}\r
\r
.bg_example:not([custom="true"]) .jg-copy,\r
.bg_example[custom="true"] .jg-edit {\r
    display: none;\r
}\r
\r
\r
.bg_example .BGSampleTitle {\r
    position: absolute;\r
    bottom: 0;\r
    left: 0;\r
    right: 0;\r
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));\r
    color: var(--SmartThemeBodyColor);\r
    font-size: 0.9em;\r
    font-weight: 600;\r
    padding: 0px 6px 2px;\r
    text-align: center;\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    opacity: 0;\r
    transition: opacity var(--animation-duration) ease-in-out;\r
    pointer-events: none;\r
    border-radius: 0 0 8px 8px;\r
}\r
\r
.bg_example:hover .BGSampleTitle,\r
.bg_example:focus-within .BGSampleTitle {\r
    opacity: 1;\r
}\r
\r
#bg_tabs {\r
    display: flex;\r
    flex-direction: column;\r
    flex-grow: 1;\r
    height: 100%;\r
    overflow-y: hidden;\r
    gap: 5px;\r
}\r
\r
#bg_tabs .bg_tabs_list {\r
    display: flex;\r
    flex-direction: row;\r
    gap: 5px;\r
    background: none;\r
    border: none;\r
    margin: 5px 0;\r
    padding: 0;\r
    padding-right: 4em;\r
    position: relative;\r
}\r
\r
#bg_tabs .bg_tabs_list .bg_tab_button {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    text-align: center;\r
    min-width: 8em;\r
    list-style: none;\r
    color: var(--SmartThemeBodyColor);\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    padding: 0;\r
    cursor: pointer;\r
    font-weight: 600;\r
    margin: 0 !important;\r
    filter: none;\r
    opacity: 0.8;\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
#bg_tabs .bg_tabs_list .bg_tab_button:hover {\r
    opacity: 1;\r
}\r
\r
#bg_tabs .bg_tabs_list .bg_tab_button.ui-tabs-active {\r
    background-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 33%, var(--SmartThemeBlurTintColor) 66%);\r
}\r
\r
#bg_tabs.ui-widget-content {\r
    border: none !important;\r
}\r
\r
#bg_tabs .bg_tabs_list::before,\r
#bg_tabs .bg_tabs_list::after {\r
    display: none;\r
}\r
\r
#bg_tabs .bg_tabs_list .bg_tab_button a {\r
    width: 100%;\r
    height: 100%;\r
    padding: 3px 5px;\r
    cursor: pointer;\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
#bg_tabs .bg_tab_panel {\r
    flex-grow: 1;\r
    height: 100%;\r
    overflow-y: auto;\r
    padding: 10px;\r
}\r
\r
#bg_custom_content:not(:empty)~#bg_chat_hint {\r
    display: none;\r
}\r
\r
.bg_folder_grid.bg_list {\r
    display: grid;\r
    gap: 5px;\r
    width: 100%;\r
    grid-template-columns: repeat(calc(var(--bg-thumb-columns, 5) + 2), 1fr);\r
    margin-bottom: 10px;\r
}\r
\r
.bg_folder_grid:empty {\r
    display: none;\r
}\r
\r
.bg_folder_tile {\r
    cursor: pointer;\r
    position: relative;\r
    overflow: hidden;\r
    border-radius: 8px;\r
    height: auto;\r
    aspect-ratio: 1 / 1;\r
    outline: 2px solid var(--SmartThemeBorderColor);\r
    outline-offset: -1px;\r
    box-shadow: 0 0 7px var(--black50a);\r
    display: flex;\r
    flex-direction: column;\r
    align-items: center;\r
    justify-content: center;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    transition: filter var(--animation-duration) ease;\r
}\r
\r
.bg_folder_tile:hover {\r
    filter: brightness(1.1);\r
}\r
\r
.bg_folder_tile_cover {\r
    position: absolute;\r
    top: 0;\r
    left: 0;\r
    right: 0;\r
    bottom: 0;\r
    background-size: cover;\r
    background-position: center;\r
    border-radius: inherit;\r
}\r
\r
.bg_folder_tile_overlay {\r
    position: absolute;\r
    bottom: 0;\r
    left: 0;\r
    right: 0;\r
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.85));\r
    color: var(--SmartThemeBodyColor);\r
    padding: 6px 8px 4px;\r
    display: flex;\r
    align-items: center;\r
    gap: 5px;\r
    font-size: 0.85em;\r
    font-weight: 600;\r
    pointer-events: none;\r
    border-radius: 0 0 8px 8px;\r
}\r
\r
.bg_folder_tile_overlay i {\r
    font-size: 0.9em;\r
    opacity: 0.8;\r
}\r
\r
.bg_folder_tile_name {\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
\r
.bg_folder_tile .bg_folder_tile_menu {\r
    display: flex;\r
    position: absolute;\r
    top: 2px;\r
    right: 2px;\r
    background-color: rgba(0, 0, 0, 0.5);\r
    border-radius: 5px;\r
    padding: 3px;\r
    z-index: 3;\r
    backdrop-filter: blur(4px);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    align-items: center;\r
\r
    opacity: 0;\r
    visibility: hidden;\r
    transform: scale(0.9);\r
    transform-origin: center;\r
    transition: opacity var(--animation-duration) ease-out, visibility var(--animation-duration) ease-out, transform var(--animation-duration) ease-out;\r
}\r
\r
.bg_folder_tile:hover .bg_folder_tile_menu,\r
.bg_folder_tile:focus-within .bg_folder_tile_menu {\r
    opacity: 1;\r
    visibility: visible;\r
    transform: scale(1);\r
}\r
\r
.bg_folder_tile .jg-button {\r
    display: flex;\r
    width: 24px;\r
    height: 24px;\r
    align-items: center;\r
    justify-content: center;\r
    color: white;\r
    padding: 5px;\r
    font-size: 1.1em;\r
    border-radius: 5px;\r
    transition: background-color var(--animation-duration) ease;\r
}\r
\r
.bg_folder_tile .jg-button:hover {\r
    background-color: rgba(255, 255, 255, 0.2);\r
}\r
\r
\r
.bg_new_folder_tile {\r
    border: 2px dashed var(--SmartThemeBorderColor);\r
    outline: none;\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.6;\r
    gap: 6px;\r
    font-size: 0.85em;\r
    font-weight: 600;\r
}\r
\r
.bg_new_folder_tile:hover {\r
    opacity: 1;\r
    transform: scale(1.03);\r
}\r
\r
\r
.bg_folder_breadcrumb {\r
    display: flex;\r
    align-items: center;\r
    gap: 8px;\r
    padding: 5px 0;\r
    margin-bottom: 5px;\r
}\r
\r
.bg_current_folder_name {\r
    font-weight: 600;\r
    font-size: 1em;\r
    color: var(--SmartThemeBodyColor);\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
#Backgrounds:not(.in-folder-view) .jg-set-cover {\r
    display: none !important;\r
}\r
\r
#Backgrounds.in-folder-view .jg-set-cover {\r
    display: flex !important;\r
}\r
\r
\r
.bg_example[custom="true"] .jg-folder,\r
.bg_example[custom="true"] .jg-set-cover {\r
    display: none !important;\r
}\r
\r
/* css/tags.css */\r
#bulk_tags_div,\r
#tags_div {\r
    min-width: 0;\r
}\r
\r
.tag_controls {\r
    display: flex;\r
    flex-direction: row;\r
    gap: 5px;\r
    align-items: center;\r
}\r
\r
.tag_view_item {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    gap: 6px;\r
    margin-bottom: 5px;\r
}\r
\r
.tag_view_name {\r
    text-align: left;\r
}\r
\r
.tag_view_counter {\r
    text-align: right;\r
    flex: 1;\r
}\r
\r
.tag_view_color_picker {\r
    position: relative;\r
}\r
\r
.tag_view_color_picker .link_icon {\r
    position: absolute;\r
    top: 50%;\r
    right: 0px;\r
    opacity: 0.5;\r
}\r
\r
.tag_delete {\r
    padding: 2px 4px;\r
    color: var(--SmartThemeBodyColor) !important;\r
}\r
\r
.tag {\r
    border-radius: 5px;\r
    border-style: solid;\r
    border-width: 1px;\r
    box-sizing: border-box;\r
    color: var(--SmartThemeBodyColor);\r
    background-color: var(--black30a);\r
    border-color: var(--white50a);\r
    padding: 0.1rem 0.2rem;\r
    font-size: calc(var(--mainFontSize) - 5%);\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    position: relative;\r
    gap: 10px;\r
    width: fit-content;\r
    min-width: 0;\r
    text-shadow: none !important;\r
}\r
\r
.rm_tag_filter .tag:not(.actionable) {\r
    display: none;\r
}\r
\r
.tag.tag-absent {\r
    text-decoration: line-through;\r
}\r
\r
.tag.actionable {\r
    border-radius: 50%;\r
    aspect-ratio: 1 / 1;\r
    min-height: calc(var(--mainFontSize) * 2);\r
    min-width: calc(var(--mainFontSize) * 2);\r
    font-size: calc(var(--mainFontSize) * 1);\r
    padding: 0;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
.tag.actionable.clearAllFilters {\r
    border: 0;\r
    background: none;\r
}\r
\r
.tag.placeholder-expander {\r
    cursor: alias;\r
    border: 0;\r
}\r
\r
.tagListHint {\r
    align-self: center;\r
    display: flex;\r
    margin-right: 10px;\r
}\r
\r
.tag_remove {\r
    cursor: pointer;\r
}\r
\r
.tags {\r
    display: flex;\r
    flex-direction: row;\r
    flex-wrap: wrap;\r
    justify-content: flex-start;\r
    gap: 0.2rem;\r
    align-items: flex-end;\r
}\r
\r
#bulkTagsList,\r
#tagList.tags {\r
    margin: 5px 0;\r
}\r
\r
#bulkTagsList,\r
#tagList .tag,\r
#groupTagList .tag {\r
    opacity: 0.6;\r
}\r
\r
#tagList .tag:has(.tag_remove:hover) {\r
    opacity: 1;\r
}\r
\r
#tagList .tag:has(.tag_remove:hover) .tag_name {\r
    opacity: 0.6;\r
}\r
\r
.tags.tags_inline {\r
    opacity: 0.6;\r
    column-gap: 0.2rem;\r
    row-gap: 0.2rem;\r
    justify-content: flex-start;\r
    max-height: 66%;\r
    overflow: hidden;\r
    flex-basis: 100%;\r
}\r
\r
.tag_name {\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    text-align: left;\r
    white-space: nowrap;\r
    text-shadow: none !important;\r
}\r
\r
.tags_inline .tag {\r
    font-size: calc(var(--mainFontSize) - 15%);\r
    padding: 0 0.15rem;\r
}\r
\r
.rm_tag_controls {\r
    display: flex;\r
    column-gap: 10px;\r
    row-gap: 5px;\r
    flex-direction: row;\r
    flex-wrap: wrap;\r
    align-items: flex-start;\r
    margin-top: 5px;\r
    max-height: 40dvh;\r
    overflow-y: auto;\r
}\r
\r
.rm_tag_filter .tag {\r
    cursor: pointer;\r
    opacity: 0.6;\r
    filter: brightness(0.8);\r
}\r
\r
.rm_tag_filter .tag.actionable {\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
.rm_tag_filter .tag:hover {\r
    opacity: 1;\r
    filter: brightness(1);\r
}\r
\r
.tags_view {\r
    margin: 0;\r
    aspect-ratio: 1 / 1;\r
}\r
\r
.tag.selected {\r
    opacity: 1 !important;\r
    filter: none !important;\r
}\r
\r
.tag.excluded {\r
    opacity: 1 !important;\r
    filter: saturate(0.4) !important;\r
    border: 1px solid red;\r
}\r
\r
.tag.excluded::after {\r
    position: absolute;\r
    height: calc(var(--mainFontSize)*1.5);\r
    left: 0;\r
    right: 0;\r
    content: "\\d7";\r
    pointer-events: none;\r
    font-size: calc(var(--mainFontSize) *3);\r
    color: red;\r
    line-height: calc(var(--mainFontSize)*1.3);\r
    text-align: center;\r
    text-shadow: 1px 1px 0px black,\r
        -1px -1px 0px black,\r
        -1px 1px 0px black,\r
        1px -1px 0px black;\r
    opacity: 1;\r
}\r
\r
.tag_as_folder.right_menu_button {\r
    filter: brightness(75%) saturate(0.6);\r
    margin-right: 5px;\r
}\r
\r
.tag_as_folder.right_menu_button:hover,\r
.tag_as_folder.right_menu_button.flash {\r
    filter: brightness(150%) saturate(0.6);\r
}\r
\r
.tag_as_folder.right_menu_button.no_folder {\r
    filter: brightness(25%) saturate(0.25);\r
}\r
\r
.tag_as_folder.right_menu_button .tag_folder_indicator {\r
    position: absolute;\r
    top: calc(var(--mainFontSize) * -0.5);\r
    right: calc(var(--mainFontSize) * -0.5);\r
    font-size: calc(var(--mainFontSize) * 1);\r
    line-height: calc(var(--mainFontSize) * 1.3);\r
    text-align: center;\r
    text-shadow: 1px 1px 0px black,\r
        -1px -1px 0px black,\r
        -1px 1px 0px black,\r
        1px -1px 0px black;\r
    opacity: 1;\r
}\r
\r
.tag.indicator::after {\r
    position: absolute;\r
    top: calc(var(--mainFontSize) * -0.5);\r
    right: -2px;\r
    content: "\\25CF";\r
    font-size: calc(var(--mainFontSize) * 1);\r
    color: var(--SmartThemeBodyColor);\r
    line-height: calc(var(--mainFontSize) * 1.3);\r
    text-align: center;\r
    text-shadow: 1px 1px 0px black,\r
        -1px -1px 0px black,\r
        -1px 1px 0px black,\r
        1px -1px 0px black;\r
    opacity: 1;\r
}\r
\r
.rm_tag_bogus_drilldown {\r
    height: calc(var(--mainFontSize)* 2 - 2);\r
}\r
\r
.rm_tag_bogus_drilldown .tag:not(:first-child) {\r
    position: relative;\r
    margin-left: 1em;\r
}\r
\r
.rm_tag_bogus_drilldown .tag:not(:first-child)::before {\r
    font-family: 'StarPort Symbols';\r
    --fa: "\\f054";\r
    content: var(--fa);\r
    position: absolute;\r
    left: -1em;\r
    top: auto;\r
    color: var(--SmartThemeBodyColor);\r
    text-shadow: 1px 1px 0px black,\r
        -1px -1px 0px black,\r
        -1px 1px 0px black,\r
        1px -1px 0px black;\r
    opacity: 1;\r
}\r
\r
.bogus_folder_select_back .avatar {\r
    display: none !important;\r
}\r
\r
.bogus_folder_select_back .bogus_folder_back_placeholder {\r
    min-height: calc(var(--mainFontSize)*2);\r
    width: var(--avatar-base-width);\r
    justify-content: center;\r
}\r
\r
/* css/promptmanager.css */\r
#completion_prompt_manager .caution {\r
    color: var(--fullred);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list {\r
    display: flex;\r
    flex-direction: column;\r
    min-height: 300px;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_list_separator hr {\r
    grid-column-start: 1;\r
    grid-column-end: 4;\r
    width: 100%;\r
    margin: 0.5em 0;\r
    background-image: linear-gradient(90deg, var(--transparent), var(--SmartThemeBorderColor), var(--transparent));\r
    min-height: 1px;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li {\r
    display: grid;\r
    grid-template-columns: 4fr 80px 45px;\r
    margin-bottom: 0.5em;\r
    width: 100%\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid {\r
    color: var(--white50a);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid[data-role] {\r
    vertical-align: unset;\r
    margin-left: 3px;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_invisible {\r
    display: none;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_visible {\r
    display: grid;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_list_head .prompt_manager_prompt_tokens,\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_tokens {\r
    font-size: calc(var(--mainFontSize)*0.9);\r
    text-align: right;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .prompt_manager_prompt_controls {\r
    text-align: right;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_list_head {\r
    padding: 0.5em 0.5em 0;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt {\r
    align-items: center;\r
    padding: 0.5em;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    --completion-prompt-manager-handle-column: 0px;\r
    grid-template-columns: var(--completion-prompt-manager-handle-column) 4fr 80px 45px;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls {\r
    display: flex;\r
    justify-content: space-between;\r
    font-size: calc(var(--mainFontSize)*1.2);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls span {\r
    display: flex;\r
    height: 18px;\r
    width: 18px;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt span span span {\r
    flex-direction: column;\r
    justify-content: center;\r
    margin-left: 0.25em;\r
    cursor: pointer;\r
    transition: var(--animation-duration-2x) ease-in-out;\r
    height: 20px;\r
    width: 20px;\r
\r
    --pm-icon-alpha: 40%;\r
    -webkit-text-fill-color: color-mix(in srgb, currentColor var(--pm-icon-alpha), transparent);\r
    text-shadow:\r
        0px 0px calc(var(--shadowWidth) * 1px) color-mix(in srgb, var(--SmartThemeShadowColor) var(--pm-icon-alpha), transparent),\r
        0px 0px 2px color-mix(in srgb, black var(--pm-icon-alpha), transparent);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt span span span:hover {\r
    --pm-icon-alpha: 100%;\r
}\r
\r
\r
body>.completion_prompt_manager_prompt[data-pm-identifier] {\r
    z-index: calc(var(--top-settings-holder-max-z-index) + 1) !important;\r
    display: block;\r
    padding: 0.5em;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    background: var(--SmartThemeBlurTintColor);\r
    overflow: hidden;\r
    white-space: nowrap;\r
    text-overflow: ellipsis;\r
}\r
\r
body>.completion_prompt_manager_prompt[data-pm-identifier]>:not(.completion_prompt_manager_prompt_name) {\r
    display: none;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_edit,\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_chathistory_edit,\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_dialogueexamples_edit,\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_inspect {\r
    display: none;\r
    padding: 0.5em;\r
    height: 100%;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry {\r
    padding: 0.5em;\r
    flex: 1;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form {\r
    height: 100%;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
.completion_prompt_manager_popup_entry_form .select2-container {\r
    margin: 5px 0;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_control:has(#completion_prompt_manager_popup_entry_form_prompt) {\r
    flex: 1;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_prompt {\r
    flex: 1;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_inspect .completion_prompt_manager_popup_entry {\r
    padding: 0.5em;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_inspect_list {\r
    margin-top: 1em;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_prompt {\r
    margin: 1em 0;\r
    padding: 0.5em;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_header {\r
    display: flex;\r
    justify-content: space-between;\r
    align-items: center;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_close_button {\r
    font-size: 1em;\r
    padding: 0.5em;\r
}\r
\r
.completion_prompt_manager_popup_entry_form_control {\r
    margin-top: 1em;\r
}\r
\r
#prompt-manager-reset-character,\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_reset {\r
    color: rgb(220 173 16);\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_close,\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_reset,\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_save {\r
    font-size: 1.25em;\r
    padding: 0.5em;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_control #completion_prompt_manager_popup_entry_form_prompt {\r
    min-height: 200px;\r
}\r
\r
#completion_prompt_manager_popup_entry_form_fields {\r
    resize: vertical;\r
}\r
\r
#completion_prompt_manager_popup_entry_form_prompt_hint:empty,\r
#completion_prompt_manager_popup_entry_form_fields_error:empty {\r
    display: none;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry .completion_prompt_manager_popup_entry_form_footer {\r
    display: flex;\r
    justify-content: space-between;\r
    margin-top: 1em;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_draggable {\r
    cursor: grab;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name {\r
    white-space: nowrap;\r
    overflow: hidden;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-inspect-action {\r
    color: var(--SmartThemeBodyColor);\r
    cursor: pointer;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-inspect-action:hover {\r
    text-decoration: underline;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_disabled .completion_prompt_manager_prompt_name,\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_disabled .completion_prompt_manager_prompt_name .prompt-manager-inspect-action {\r
    color: var(--white30a);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt:not(.completion_prompt_manager_prompt_disabled) .prompt-manager-toggle-action {\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt.completion_prompt_manager_prompt_disabled {\r
    border: 1px solid var(--white20a);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .mes_edit {\r
    margin-left: 0.5em;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_error {\r
    padding: 1em;\r
    border: 3px solid var(--fullred);\r
    margin-top: 1em;\r
    margin-bottom: 0.5em;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header {\r
    display: flex;\r
    flex-direction: row;\r
    justify-content: space-between;\r
    color: var(--white50a);\r
    margin-top: 0.5em;\r
    padding: 0 0.25em;\r
    width: 100%\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header div {\r
    margin-top: 0.5em;\r
    width: fit-content;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header .tt-request-preview-button {\r
    display: inline-flex;\r
    margin: 0 0 0 0.5em;\r
    vertical-align: middle;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header_advanced {\r
    display: flex;\r
    margin-right: 0.25em;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header_advanced span {\r
    flex-direction: column;\r
    justify-content: center;\r
    margin-left: 0.25em;\r
    transition: var(--animation-duration-2x) ease-in-out;\r
    filter: drop-shadow(0px 0px 2px black);\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header_advanced span.fa-solid {\r
    display: inherit;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_footer {\r
    display: flex;\r
    flex-direction: row;\r
    justify-content: flex-end;\r
    gap: 0.25em;\r
    padding: 0 0.25em;\r
    width: 100%\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_footer a {\r
    font-size: 12px;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_important a {\r
    font-weight: 600;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid.prompt-manager-overridden {\r
    margin-left: 3px;\r
    color: var(--SmartThemeQuoteColor);\r
    cursor: pointer;\r
    opacity: 0.8;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .drag-handle:not(.ui-sortable-handle) {\r
    display: none;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:has(.drag-handle.ui-sortable-handle) {\r
    --completion-prompt-manager-handle-column: 28px;\r
}\r
\r
@supports not selector(:has(*)) {\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt {\r
        --completion-prompt-manager-handle-column: 28px;\r
    }\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt>.drag-handle {\r
    grid-column: 1;\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt>.completion_prompt_manager_prompt_name {\r
    grid-column: 2;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt>span:nth-of-type(3) {\r
    grid-column: 3;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt>.prompt_manager_prompt_tokens {\r
    grid-column: 4;\r
}\r
\r
#completion_prompt_manager_footer_append_prompt {\r
    font-size: 1em;\r
}\r
\r
#prompt-manager-export-format-popup {\r
    padding: 0.25em;\r
    display: none;\r
}\r
\r
#prompt-manager-export-format-popup[data-show] {\r
    display: block;\r
}\r
\r
#completion_prompt_manager_popup {\r
    margin-top: 0;\r
}\r
\r
#completion_prompt_manager_popup {\r
    overflow-y: auto;\r
    height: calc(100% - var(--topBarBlockSize));\r
    position: absolute;\r
    margin-left: auto;\r
    margin-right: auto;\r
    left: 0;\r
    right: 0;\r
    top: var(--topBarBlockSize);\r
    box-shadow: 0 0 2px rgba(0, 0, 0, 0.5);\r
    padding: 1em;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    flex-direction: column;\r
    z-index: 3010 !important;\r
    border-radius: 0 0 20px 20px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
}\r
\r
#prompt-manager-export-format-popup {\r
    display: none;\r
}\r
\r
.prompt-manager-export-format-popup-flex {\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
.prompt-manager-export-format-popup-flex .row {\r
    display: flex;\r
    justify-content: space-between;\r
}\r
\r
.prompt-manager-export-format-popup-flex a,\r
.prompt-manager-export-format-popup-flex span {\r
    display: flex;\r
    margin: auto 0;\r
    justify-content: space-between;\r
}\r
\r
@media screen and (max-width: 412px) {\r
    #completion_prompt_manager_popup {\r
        max-width: 100%;\r
    }\r
\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt span span span {\r
        margin-left: 0.5em;\r
    }\r
}\r
\r
.completion_prompt_manager_popup_entry_form_control:has(#completion_prompt_manager_popup_entry_form_prompt:disabled)>div:first-child::after {\r
    content: attr(external_piece_text);\r
    display: block;\r
    width: 100%;\r
    font-weight: 500;\r
    text-align: center;\r
}\r
\r
.completion_prompt_manager_popup_entry_form_control #completion_prompt_manager_popup_entry_form_prompt:disabled {\r
    visibility: hidden;\r
}\r
\r
#completion_prompt_manager_popup_entry_source_block {\r
    display: flex;\r
    justify-content: center;\r
}\r
\r
/* css/st-tailwind.css */\r
.text_warning {\r
    color: rgb(220 173 16);\r
}\r
\r
.text_danger {\r
    color: var(--fullred);\r
}\r
\r
.highlighted {\r
    color: black;\r
    background-color: yellow;\r
    text-shadow: none !important;\r
}\r
\r
.m-t-0 {\r
    margin-top: 0;\r
}\r
\r
.m-t-1 {\r
    margin-top: 1em;\r
}\r
\r
.m-t-2 {\r
    margin-top: 2em;\r
}\r
\r
.m-t-3 {\r
    margin-top: 3em;\r
}\r
\r
.m-t-4 {\r
    margin-top: 4em;\r
}\r
\r
.m-t-5 {\r
    margin-top: 5em;\r
}\r
\r
.m-b-1 {\r
    margin-bottom: 1em;\r
}\r
\r
.m-b-2 {\r
    margin-bottom: 2em;\r
}\r
\r
.m-b-3 {\r
    margin-bottom: 3em;\r
}\r
\r
.m-b-4 {\r
    margin-bottom: 4em;\r
}\r
\r
.m-b-5 {\r
    margin-bottom: 5em;\r
}\r
\r
.tooltip {\r
    cursor: help;\r
}\r
\r
.margin-bot-10px,\r
.marginBot10 {\r
    margin-bottom: 10px !important;\r
}\r
\r
.marginTop10 {\r
    margin-top: 10px !important;\r
}\r
\r
.marginBot5 {\r
    margin-bottom: 5px !important;\r
}\r
\r
.marginTop5 {\r
    margin-top: 5px !important;\r
}\r
\r
.marginTopBot5 {\r
    margin-top: 5px !important;\r
    margin-bottom: 5px !important;\r
}\r
\r
.margin5 {\r
    margin: 5px;\r
}\r
\r
.marginLeft5 {\r
    margin-left: 5px;\r
}\r
\r
.overflowYAuto {\r
    overflow-y: auto;\r
}\r
\r
.heightMinContent {\r
    height: min-content;\r
}\r
\r
.justifySpaceBetween {\r
    justify-content: space-between;\r
}\r
\r
.justifySpaceEvenly {\r
    justify-content: space-evenly;\r
}\r
\r
.justifySpaceAround {\r
    justify-content: space-around;\r
}\r
\r
.alignitemsflexstart {\r
    align-items: flex-start !important;\r
}\r
\r
.alignItemsFlexEnd {\r
    align-items: flex-end !important;\r
}\r
\r
.alignItemsBaseline {\r
    align-items: baseline !important;\r
}\r
\r
.alignSelfStart {\r
    align-self: start;\r
}\r
\r
.gap0 {\r
    gap: 0 !important;\r
}\r
\r
.gap3px {\r
    gap: 3px !important;\r
}\r
\r
.gap5px {\r
    gap: 5px !important;\r
}\r
\r
.gap10px {\r
    gap: 10px !important;\r
}\r
\r
.gap10h20v {\r
    gap: 10px 20px !important;\r
}\r
\r
.gap10h5v {\r
    gap: 5px 10px !important;\r
}\r
\r
.wide10pMinFit {\r
    width: 10%;\r
    min-width: fit-content;\r
}\r
\r
.wide100pLess70px {\r
    width: calc(100% - 70px);\r
}\r
\r
.wideMax100px {\r
    max-width: 100px;\r
}\r
\r
.width100px {\r
    width: 100px;\r
}\r
\r
.widthUnset {\r
    width: unset;\r
}\r
\r
.no-border {\r
    border: none !important;\r
}\r
\r
.no-shadow {\r
    box-shadow: none !important;\r
}\r
\r
.height100p {\r
    height: 100%;\r
}\r
\r
.height100pSpaceEvenly {\r
    align-content: space-evenly;\r
    height: 100%;\r
}\r
\r
.height32px {\r
    height: 32px;\r
}\r
\r
.TxtLrgBoldCenter {\r
    text-align: center;\r
    font-size: large;\r
    font-weight: 600;\r
}\r
\r
.textAlignCenter {\r
    text-align: center;\r
}\r
\r
.margin-right-10px {\r
    margin-right: 10px;\r
}\r
\r
\r
.success {\r
    color: green;\r
}\r
\r
.failure {\r
    color: red;\r
}\r
\r
.optional {\r
    color: lightgray;\r
}\r
\r
.monospace {\r
    font-family: var(--monoFontFamily);\r
}\r
\r
.expander {\r
    flex-grow: 1;\r
}\r
\r
.redOverlayGlow {\r
    color: #800;\r
    opacity: 0.8 !important;\r
    text-shadow: none !important;\r
}\r
\r
.width100p {\r
    width: 100%;\r
}\r
\r
.flex {\r
    display: flex;\r
}\r
\r
.flexBasis100p {\r
    flex-basis: 100%;\r
}\r
\r
.flexBasis50p {\r
    flex-basis: 50%\r
}\r
\r
.flexBasis25p {\r
    flex-basis: 25%\r
}\r
\r
.flexBasis200px {\r
    flex-basis: 200px\r
}\r
\r
.flexBasis48p {\r
    flex-basis: 48%\r
}\r
\r
.flexBasis30p {\r
    flex-basis: 30%;\r
}\r
\r
.flex-container {\r
    display: flex;\r
    gap: 5px;\r
    flex-wrap: wrap;\r
}\r
\r
.flexNoGap {\r
    gap: unset !important;\r
}\r
\r
.flexGrow {\r
    flex-grow: 1;\r
}\r
\r
.flexShrink {\r
    flex-shrink: 1\r
}\r
\r
.flexWrap {\r
    flex-wrap: wrap;\r
}\r
\r
.flexnowrap,\r
.flexNoWrap {\r
    flex-wrap: nowrap;\r
}\r
\r
.inline-flex {\r
    display: inline-flex;\r
}\r
\r
.inline-block {\r
    display: inline-block;\r
}\r
\r
.alignitemscenter,\r
.alignItemsCenter {\r
    align-items: center;\r
}\r
\r
.alignitemsstart,\r
.alignItemsStart {\r
    align-items: start;\r
}\r
\r
.overflow-hidden {\r
    overflow: hidden;\r
    white-space: nowrap;\r
    text-overflow: ellipsis;\r
}\r
\r
.maxWidth200px {\r
    max-width: 200px;\r
}\r
\r
.alignContentFlexStart {\r
    align-content: flex-start;\r
}\r
\r
.alignContentCenter {\r
    align-content: center;\r
}\r
\r
.overflowHidden {\r
    overflow: hidden;\r
}\r
\r
.overflowYScroll {\r
    overflow-y: scroll;\r
}\r
\r
.padding0 {\r
    padding: 0;\r
}\r
\r
.padding5 {\r
    padding: 5px;\r
}\r
\r
.padding10 {\r
    padding: 10px;\r
}\r
\r
.margin0 {\r
    margin: 0;\r
}\r
\r
.margin0auto {\r
    margin: 0 auto;\r
}\r
\r
.margin-r5 {\r
    margin-right: 5px;\r
}\r
\r
.margin-r2 {\r
    margin-right: 2px;\r
}\r
\r
.flexAuto {\r
    flex: auto;\r
}\r
\r
.flex0 {\r
    flex: 0;\r
}\r
\r
.flex1 {\r
    flex: 1;\r
}\r
\r
.flex2 {\r
    flex: 2 !important;\r
}\r
\r
.flex3 {\r
    flex: 3;\r
}\r
\r
.flex4 {\r
    flex: 4;\r
}\r
\r
.flexFlowColumn {\r
    flex-flow: column;\r
}\r
\r
.flexFlowRow {\r
    flex-flow: row;\r
}\r
\r
.wideMinContent {\r
    width: min-content;\r
}\r
\r
.flexWide50p {\r
    flex: 50%;\r
}\r
\r
.wide25p {\r
    width: 25%;\r
}\r
\r
.wide30p {\r
    width: 30% !important;\r
}\r
\r
.justifyLeft {\r
    text-align: start;\r
    justify-content: left;\r
    margin-left: unset;\r
}\r
\r
.justifyCenter {\r
    justify-content: center;\r
    margin: 0 auto;\r
}\r
\r
.justifyContentSpaceAround {\r
    justify-content: space-around;\r
}\r
\r
.justifyContentFlexStart {\r
    justify-content: flex-start;\r
}\r
\r
.justifyContentFlexEnd {\r
    justify-content: flex-end;\r
}\r
\r
.spaceEvenly {\r
    justify-content: space-evenly;\r
}\r
\r
.spaceBetween {\r
    justify-content: space-between;\r
}\r
\r
.widthNatural {\r
    width: unset !important;\r
    min-width: unset !important;\r
    max-width: unset !important;\r
}\r
\r
.widthFreeExpand {\r
    width: -webkit-fill-available;\r
    width: -moz-available;\r
}\r
\r
.wide100p {\r
    width: 100%;\r
}\r
\r
.wide50p {\r
    width: 50%;\r
}\r
\r
.wide50px {\r
    width: 50px;\r
}\r
\r
.indent20p {\r
    margin-left: 20px;\r
}\r
\r
.textarea_compact {\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
    line-height: 1.2;\r
}\r
\r
.hoverglow {\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
.hoverglow:hover {\r
    opacity: 1 !important;\r
    cursor: pointer;\r
}\r
\r
input:disabled,\r
textarea:disabled {\r
    cursor: not-allowed;\r
    filter: brightness(0.5);\r
}\r
\r
#AdvancedFormatting .disabled {\r
    filter: brightness(0.5);\r
}\r
\r
.debug-red {\r
    border: 1px solid red !important;\r
}\r
\r
.debug-yellow {\r
    border: 1px solid yellow !important;\r
}\r
\r
.debug-green {\r
    border: 1px solid green !important;\r
}\r
\r
.debug-blue {\r
    border: 1px solid blue !important;\r
}\r
\r
.debug-purple {\r
    border: 1px solid purple !important;\r
}\r
\r
.fontsize120p {\r
    font-size: calc(var(--mainFontSize) * 1.2) !important;\r
}\r
\r
.fontsize90p {\r
    font-size: calc(var(--mainFontSize) * 0.9) !important;\r
}\r
\r
.fontsize80p {\r
    font-size: calc(var(--mainFontSize) * 0.8) !important;\r
}\r
\r
.fontsize60p {\r
    font-size: calc(var(--mainFontSize) * 0.6) !important;\r
}\r
\r
.paddingBottom5px {\r
    padding: unset;\r
    padding-bottom: 5px;\r
}\r
\r
.paddingTopBot5 {\r
    padding: 5px 0;\r
}\r
\r
.paddingLeftRight5 {\r
    padding: 0 5px;\r
}\r
\r
.heightFitContent {\r
    height: fit-content;\r
}\r
\r
.widthFitContent {\r
    width: fit-content;\r
    min-width: fit-content;\r
}\r
\r
.flexGap2 {\r
    gap: 2px;\r
}\r
\r
.flexGap5 {\r
    gap: 5px;\r
}\r
\r
.flexGap10 {\r
    gap: 10px;\r
}\r
\r
.opacity50p {\r
    opacity: 0.5\r
}\r
\r
.grayscale {\r
    filter: grayscale(100%);\r
}\r
\r
.opacity1 {\r
    opacity: 1 !important;\r
}\r
\r
.circleborder30px {\r
    right: 30px;\r
    top: 10px;\r
    position: absolute;\r
    border: 1px solid var(--SmartThemeBodyColor);\r
    border-radius: 100%;\r
    aspect-ratio: 1 / 1;\r
    height: 30px;\r
    text-align: center;\r
    padding: 5px;\r
}\r
\r
ul.li-padding-b-1 li {\r
    padding-bottom: 1em;\r
}\r
\r
ul.li-padding-b-2 li {\r
    padding-bottom: 2em;\r
}\r
\r
ul.li-padding-b-5 li {\r
    padding-bottom: 5em;\r
}\r
\r
ul.li-padding-bot5 li {\r
    padding-bottom: 5px;\r
}\r
\r
ul.li-padding-bot10 li {\r
    padding-bottom: 10px;\r
}\r
\r
.wordBreakAll {\r
    word-break: break-all;\r
}\r
\r
/* css/rm-groups.css */\r
.group_pagination {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
#rm_group_chats_block .tag.filterByFolder,\r
#rm_group_chats_block .tag.filterByGroups {\r
    display: none;\r
}\r
\r
#rm_button_group_chats h2 {\r
    margin-top: auto;\r
    margin-bottom: auto;\r
    color: rgb(188, 193, 200, 1);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    ;\r
    background-color: rgba(0, 0, 0, 0.3);\r
    padding: 6px;\r
    border-radius: 10px;\r
}\r
\r
#rm_group_chats_block {\r
    display: none;\r
    align-items: flex-start;\r
    padding: 0 5px;\r
    overflow-y: auto;\r
}\r
\r
#rm_group_chats_block h3,\r
#rm_group_chats_block h5 {\r
    margin-top: 5px;\r
    margin-bottom: 5px;\r
}\r
\r
#rm_group_buttons>div {\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#rm_group_buttons .checkbox {\r
    display: flex;\r
}\r
\r
#rm_group_buttons .checkbox h4 {\r
    display: inline-block;\r
}\r
\r
#rm_group_buttons>input {\r
\r
    cursor: pointer;\r
    user-select: none;\r
}\r
\r
#rm_group_buttons>input:disabled {\r
    filter: brightness(0.3);\r
    cursor: unset;\r
}\r
\r
#rm_group_buttons textarea {\r
    margin: 0px;\r
    min-width: 200px;\r
}\r
\r
.rm_group_members,\r
#rm_group_add_members {\r
    margin-top: 0.25rem;\r
    margin-bottom: 0.5rem;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    background-color: var(--black30a);\r
    padding: 2px;\r
}\r
\r
#rm_group_buttons_expander {\r
    flex-grow: 1;\r
}\r
\r
#rm_group_delete {\r
    color: rgb(190, 0, 0);\r
}\r
\r
.rm_group_members:empty {\r
    width: 100%;\r
    padding: 0.5em 0;\r
}\r
\r
.rm_group_members:empty::before {\r
    content: attr(group_empty_text);\r
\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    opacity: 0.8;\r
}\r
\r
#rm_group_add_members:empty {\r
    width: 100%;\r
}\r
\r
#rm_group_add_members_header {\r
    display: flex;\r
    flex-direction: row;\r
    width: 100%;\r
    column-gap: 10px;\r
}\r
\r
#rm_group_add_members_header input {\r
    flex: 1;\r
    width: 100%;\r
}\r
\r
#rm_group_add_members:empty::before {\r
    content: attr(no_characters_text);\r
\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    opacity: 0.8;\r
}\r
\r
.group_member_icon {\r
    display: flex;\r
    column-gap: 10px;\r
    align-items: center;\r
    justify-content: end;\r
    flex-grow: 1;\r
}\r
\r
.group_member {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    width: 100%;\r
    padding: 5px;\r
    border-radius: 10px;\r
}\r
\r
.group_member .group_member_name {\r
    flex-grow: 1;\r
    margin-left: 10px;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    width: calc(100% - 110px);\r
    display: flex;\r
    gap: 5px;\r
    height: 100%;\r
    flex-direction: column;\r
    justify-content: center;\r
}\r
\r
.group_member_icon .flex-container {\r
    gap: 0px;\r
}\r
\r
.rm_group_members .right_menu_button,\r
#rm_group_add_members .right_menu_button {\r
    padding: 0px;\r
    height: 20px;\r
    display: flex;\r
    align-items: center;\r
}\r
\r
.rm_group_members .right_menu_button[data-action="speak"],\r
.rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="disable"] {\r
    opacity: 0.4;\r
    filter: brightness(0.5);\r
    transition: all var(--animation-duration-2x) ease-in-out;\r
}\r
\r
\r
.rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="disable"]:hover {\r
    opacity: inherit;\r
    filter: drop-shadow(0px 0px 5px rgb(243, 166, 65));\r
}\r
\r
.rm_group_members .group_member.disabled .right_menu_button[data-action="enable"] {\r
    filter: drop-shadow(0px 0px 5px rgb(243, 166, 65));\r
}\r
\r
\r
.rm_group_members .right_menu_button[data-action="speak"]:hover {\r
    opacity: inherit;\r
    filter: drop-shadow(0px 0px 5px rgb(153, 255, 153));\r
}\r
\r
\r
#rm_group_add_members .right_menu_button:not([data-action="add"], [data-action="view"]),\r
.rm_group_members .right_menu_button[data-action="add"],\r
.rm_group_members .group_member.disabled .right_menu_button[data-action="disable"],\r
.rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="enable"] {\r
    display: none;\r
}\r
\r
.group_select {\r
    display: flex;\r
    flex-direction: row;\r
    padding: 5px;\r
    border-radius: 10px;\r
    cursor: pointer;\r
}\r
\r
.group_select:hover {\r
    background-color: var(--white30a);\r
}\r
\r
.group_select.avatar {\r
    padding: 0;\r
}\r
\r
.group_select.missing-avatar.inline_avatar {\r
    justify-content: center;\r
}\r
\r
.group_select .avatar {\r
    flex: 0;\r
}\r
\r
.group_select .group_icon {\r
    width: 20px;\r
    height: 20px;\r
    margin: 0 10px;\r
}\r
\r
.group_select .group_fav_icon {\r
    filter: drop-shadow(0px 0px 1px black);\r
    color: #c5b457;\r
    font-size: 12px;\r
    order: -1;\r
    margin-left: -18px;\r
    margin-top: 3px;\r
}\r
\r
.group_member .avatar {\r
    flex-shrink: 0;\r
    flex-basis: auto;\r
}\r
\r
/* css/group-avatars.css */\r
.avatar_collage {\r
    border-radius: 50%;\r
    position: relative;\r
    overflow: hidden;\r
}\r
\r
.avatar_collage img {\r
    position: absolute;\r
    overflow: hidden;\r
}\r
\r
.collage_2 .img_1 {\r
    left: 0;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 100%;\r
    width: 50%;\r
    height: 100%;\r
}\r
\r
.collage_2 .img_2 {\r
    left: 50%;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 100%;\r
    width: 50%;\r
    height: 100%;\r
}\r
\r
.collage_3 .img_1 {\r
    left: 0;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_3 .img_2 {\r
    left: 50%;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_3 .img_3 {\r
    left: 0;\r
    top: 50%;\r
    max-width: 100%;\r
    max-height: 50%;\r
    width: 100%;\r
    height: 50%;\r
}\r
\r
.collage_4 .img_1 {\r
    left: 0;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_4 .img_2 {\r
    left: 50%;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_4 .img_3 {\r
    left: 0;\r
    top: 50%;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_4 .img_4 {\r
    left: 50%;\r
    top: 50%;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
/* css/toggle-dependent.css */\r
:root {\r
    --big-avatar-height-factor: 1.8;\r
    --big-avatar-width-factor: 1.2;\r
    --big-avatar-border-factor: 5;\r
}\r
\r
body.tts .mes[is_system="true"] .mes_narrate {\r
    display: none;\r
}\r
\r
body.sd .sd_message_gen,\r
body.translate .mes_translate,\r
body.tts .mes_narrate {\r
    display: inline-block;\r
}\r
\r
body:not(.tts) #ttsExtensionNarrateAll {\r
    display: none;\r
}\r
\r
body.no-hotswap .hotswap,\r
body.no-timer .mes_timer,\r
body.no-timestamps .timestamp,\r
body.no-tokenCount .tokenCounterDisplay,\r
body.no-message-ttft .mes_generation_ttft,\r
body.no-message-token-rate .mes_generation_rate,\r
body.no-message-cache .mes_generation_cache,\r
body.no-mesIDDisplay .mesIDDisplay,\r
body.no-modelIcons .icon-svg,\r
body.hideChatAvatars .mesAvatarWrapper .avatar {\r
    display: none !important;\r
}\r
\r
body.no-hotswap #CharListButtonAndHotSwaps .flex-container {\r
    flex-wrap: nowrap;\r
    align-items: flex-end;\r
    flex-flow: row;\r
}\r
\r
body.hideChatAvatars .last_mes:not(.smallSysMes) {\r
    padding-bottom: 20px !important;\r
}\r
\r
body.hideChatAvatars.no-timer.no-tokenCount.no-mesIDDisplay .swipe_left {\r
    left: 0px;\r
}\r
\r
body.hideChatAvatars .swipe_left {\r
    left: 7px;\r
}\r
\r
body.square-avatars .avatar,\r
body.square-avatars .avatar img {\r
    border-radius: var(--avatar-base-border-radius) !important;\r
}\r
\r
body.rounded-avatars .avatar,\r
body.rounded-avatars .avatar img {\r
    border-radius: var(--avatar-base-border-radius-rounded) !important;\r
}\r
\r
\r
\r
body.charListGrid #rm_print_characters_block {\r
    display: flex;\r
    gap: 5px;\r
    flex-wrap: wrap;\r
    flex-direction: row;\r
    justify-content: space-around;\r
    align-content: flex-start;\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select,\r
body.charListGrid #rm_print_characters_block .character_select,\r
body.charListGrid #rm_print_characters_block .group_select,\r
#user_avatar_block.gridView .avatar-container {\r
    width: 30%;\r
    align-items: flex-start;\r
    height: min-content;\r
    flex-direction: column;\r
    overflow: hidden;\r
    max-width: 100px;\r
}\r
\r
\r
body.charListGrid #rm_print_characters_block .character_name_block {\r
    gap: 0;\r
    margin-bottom: 0;\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select .ch_name,\r
body.charListGrid #rm_print_characters_block .bogus_folder_select .bogus_folder_counter,\r
body.charListGrid #rm_print_characters_block .character_select .ch_name,\r
body.charListGrid #rm_print_characters_block .group_select .ch_name,\r
body.charListGrid #rm_print_characters_block .group_select .group_select_counter,\r
#user_avatar_block.gridView .avatar-container .ch_name,\r
#user_avatar_block.gridView .avatar-container .bogus_folder_counter,\r
#user_avatar_block.gridView .avatar-container .group_select_counter,\r
#user_avatar_block.gridView .avatar-container .ch_additional_info {\r
    width: 100%;\r
    max-width: 100px;\r
    text-align: center;\r
    font-size: calc(var(--mainFontSize) * .8);\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select .character_name_block,\r
body.charListGrid #rm_print_characters_block .character_select .character_name_block,\r
body.charListGrid #rm_print_characters_block .group_select .group_name_block,\r
#user_avatar_block.gridView .avatar-container .character_name_block {\r
    width: 100%;\r
    flex-direction: column;\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select .character_select_container,\r
body.charListGrid #rm_print_characters_block .character_select .character_select_container,\r
body.charListGrid #rm_print_characters_block .group_select .group_select_container,\r
#user_avatar_block.gridView .avatar-container .character_select_container,\r
#user_avatar_block.gridView .avatar-container .group_select_container {\r
    width: 100%;\r
    justify-content: center;\r
    max-width: 100px;\r
}\r
\r
body.charListGrid #rm_print_characters_block .group_select {\r
    width: 30%;\r
    height: min-content;\r
    align-items: center !important;\r
    flex-direction: column;\r
    overflow: hidden;\r
    max-width: 100px;\r
}\r
\r
body.charListGrid #rm_print_characters_block .group_select .group_name_block {\r
    width: 100%;\r
}\r
\r
body.charListGrid #rm_print_characters_block .ch_description,\r
body.charListGrid #rm_print_characters_block .tags_inline,\r
body.charListGrid #rm_print_characters_block .group_select_block_list,\r
body.charListGrid #rm_print_characters_block .ch_avatar_url,\r
body.charListGrid #rm_print_characters_block .character_version,\r
body.charListGrid #rm_print_characters_block .character_name_block_sub_line,\r
#user_avatar_block.gridView .avatar-container .ch_description,\r
body.charListGrid #rm_print_characters_block .bogus_folder_select_back .bogus_folder_back_placeholder {\r
    display: none;\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select_back .avatar {\r
    display: flex !important;\r
}\r
\r
\r
\r
\r
body.charListGrid #rm_print_characters_block .ch_additional_info {\r
    display: none;\r
}\r
\r
\r
\r
body.big-avatars .character_select .avatar,\r
body.big-avatars .group_select .avatar,\r
body.big-avatars .bogus_folder_select .avatar {\r
    flex: unset;\r
}\r
\r
body.big-avatars .avatar {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));\r
\r
    border-style: none;\r
    display: flex;\r
    justify-content: center;\r
    flex-direction: column;\r
    align-items: center;\r
\r
    overflow: visible;\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));\r
}\r
\r
body.big-avatars #user_avatar_block .avatar {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));\r
}\r
\r
body.big-avatars #user_avatar_block .avatar img {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));\r
}\r
\r
body.big-avatars .avatar img {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));\r
    object-fit: cover;\r
    object-position: center;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));\r
}\r
\r
body.big-avatars .bogus_folder_select_back .bogus_folder_back_placeholder {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
}\r
\r
body:not(.big-avatars) .avatar_collage {\r
    min-width: var(--avatar-base-width);\r
    aspect-ratio: 1 / 1;\r
}\r
\r
body:not(.big-avatars) .avatar_collage img {\r
    border-radius: 0% !important;\r
}\r
\r
body.big-avatars .avatar_collage {\r
    min-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    max-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    aspect-ratio: 2 / 3;\r
}\r
\r
body.big-avatars .ch_description,\r
body.big-avatars .avatar-container .ch_description {\r
    display: -webkit-box;\r
    -webkit-line-clamp: 3;\r
    -webkit-box-orient: vertical;\r
    white-space: pre-line;\r
    text-overflow: unset;\r
}\r
\r
body.big-avatars .avatars_inline_small .avatar,\r
body.big-avatars .avatars_inline_small .avatar img {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) * var(--inline-avatar-small-factor));\r
}\r
\r
body.big-avatars .avatars_inline {\r
    max-height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) + 2 * var(--avatar-base-border-radius));\r
}\r
\r
body.big-avatars .avatars_inline.avatars_multiline {\r
    max-height: fit-content;\r
}\r
\r
body.big-avatars .avatars_inline.avatars_inline_small {\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) * var(--inline-avatar-small-factor) + 2 * var(--avatar-base-border-radius));\r
}\r
\r
body.big-avatars .avatars_inline.avatars_inline_small.avatars_multiline {\r
    height: inherit;\r
}\r
\r
body:not(.big-avatars) .avatars_inline_small .avatar_collage {\r
    min-width: calc(var(--avatar-base-width) * var(--inline-avatar-small-factor));\r
}\r
\r
body.big-avatars .avatars_inline_small .avatar_collage {\r
    min-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));\r
    max-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));\r
}\r
\r
\r
\r
body.big-avatars .collage_2 .img_1 {\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;\r
}\r
\r
body.big-avatars .collage_2 .img_2 {\r
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 !important;\r
}\r
\r
body.big-avatars .collage_3 .img_1 {\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 0 !important;\r
}\r
\r
body.big-avatars .collage_3 .img_2 {\r
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 !important;\r
}\r
\r
body.big-avatars .collage_3 .img_3 {\r
    border-radius: 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;\r
}\r
\r
body.big-avatars .collage_4 .img_1 {\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 0 !important;\r
}\r
\r
body.big-avatars .collage_4 .img_2 {\r
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 !important;\r
}\r
\r
body.big-avatars .collage_4 .img_3 {\r
    border-radius: 0 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;\r
}\r
\r
body.big-avatars .collage_4 .img_4 {\r
    border-radius: 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 !important;\r
}\r
\r
\r
\r
\r
\r
body.bubblechat .mes {\r
    padding: 10px;\r
    border-radius: 10px;\r
    background-color: var(--SmartThemeBotMesBlurTintColor);\r
    margin-bottom: 5px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
body.bubblechat .mes[is_user="true"] {\r
    background-color: var(--SmartThemeUserMesBlurTintColor);\r
}\r
\r
\r
\r
\r
body.documentstyle #chat .mes:not(.last_mes) {\r
    padding: 5px 10px 0px 10px;\r
}\r
\r
body.documentstyle .last_mes {\r
    padding-top: 0;\r
}\r
\r
body.documentstyle #chat .mes .mes_text {\r
    padding: 0;\r
}\r
\r
body.documentstyle #chat .mes .mes_block {\r
    margin-right: 30px;\r
}\r
\r
body.documentstyle #chat .mes .mes_text {\r
    margin-left: 20px;\r
}\r
\r
body.documentstyle #chat .last_mes .mes_text {\r
    margin-left: 20px;\r
    min-height: 70px;\r
}\r
\r
body.documentstyle #chat .last_mes .swipe_left {\r
    left: 5px;\r
}\r
\r
body.documentstyle #chat .mes .mesAvatarWrapper,\r
body.documentstyle #chat .mes .mes_block .ch_name .name_text,\r
body.documentstyle #chat .mes .mes_block .ch_name .timestamp,\r
body.documentstyle #chat .mes .mes_block .ch_name .timestamp-icon,\r
body.documentstyle #chat .mes .mes_generation_info,\r
body.documentstyle .mes:not(.last_mes) .ch_name .mes_buttons {\r
    display: none !important;\r
}\r
\r
body.documentstyle #chat .mes_block .ch_name {\r
    min-height: unset;\r
}\r
\r
\r
\r
body.no-blur * {\r
    backdrop-filter: unset !important;\r
}\r
\r
\r
\r
body.no-blur #bg1,\r
body.no-blur #bg_custom {\r
    filter: unset;\r
\r
}\r
\r
body.no-blur #top-bar,\r
body.no-blur #send_form {\r
    background-color: var(--SmartThemeBlurTintColor) !important;\r
}\r
\r
\r
\r
body.waifuMode #top-bar {\r
    border-radius: 0 0 20px 20px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
body.waifuMode #sheld {\r
    height: 40vh;\r
    height: 40dvh;\r
    top: calc(100% - 40vh);\r
    bottom: 0;\r
}\r
\r
body.waifuMode #chat {\r
    border-top: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 20px 20px 0 0;\r
}\r
\r
body.waifuMode #expression-wrapper {\r
    justify-content: center;\r
}\r
\r
body.waifuMode .expression-holder {\r
    max-height: 90vh;\r
    max-width: 90vw;\r
    height: 90vh;\r
    width: fit-content;\r
    bottom: 0;\r
    filter: drop-shadow(2px 2px 2px #51515199);\r
    z-index: 2;\r
    margin: 0 auto;\r
    left: 0;\r
    right: 0;\r
}\r
\r
body.waifuMode .zoomed_avatar {\r
    min-width: 100px;\r
    min-height: 100px;\r
    max-height: 90vh;\r
    max-width: 90vh;\r
    width: calc((100vw - var(--sheldWidth)) /2);\r
    position: absolute;\r
    padding: 0;\r
    filter: drop-shadow(2px 2px 2px #51515199);\r
    z-index: 29;\r
    overflow: hidden;\r
    display: none;\r
    left: 0;\r
    right: 0;\r
    margin: 0 auto;\r
    top: 50px;\r
    aspect-ratio: 2 / 3;\r
    height: auto;\r
}\r
\r
\r
\r
body.movingUI .drag-grabber {\r
    display: inline;\r
}\r
\r
body.movingUI #sheld,\r
body.movingUI .drawer-content,\r
body.movingUI #expression-holder,\r
body.movingUI .zoomed_avatar,\r
body.movingUI .draggable,\r
body.movingUI #floatingPrompt {\r
    resize: both;\r
}\r
\r
#expression-image.default,\r
#expression-holder:has(.default) {\r
    height: 120px;\r
    margin-top: 0;\r
    top: 50px;\r
    justify-content: center;\r
}\r
\r
\r
\r
body.noShadows * {\r
    text-shadow: none !important;\r
}\r
\r
body.expandMessageActions .mes .mes_buttons .extraMesButtons {\r
    display: inherit !important;\r
}\r
\r
body.expandMessageActions .mes .mes_buttons .extraMesButtonsHint {\r
    display: none !important;\r
}\r
\r
[name="MiscellaneousToggles"]:has(#smooth_streaming:not(:checked)) :is(#smooth_streaming_speed_control, #smooth_streaming_no_think_control) {\r
    display: none;\r
}\r
\r
.mdhotkey_icon {\r
    opacity: 0.6;\r
}\r
\r
label[for="trim_spaces"]:has(input:checked) i.warning {\r
    display: none;\r
}\r
\r
label[for="trim_spaces"]:not(:has(input:checked)) small {\r
    color: var(--warning);\r
    opacity: 1;\r
}\r
\r
#claude_function_prefill_warning {\r
    display: none;\r
    color: red;\r
    font-weight: bold;\r
}\r
\r
#openai_settings:has(#openai_function_calling:checked):has(#claude_assistant_prefill:not(:placeholder-shown), #claude_assistant_impersonation:not(:placeholder-shown)) #claude_function_prefill_warning {\r
    display: flex;\r
    align-items: center;\r
    gap: 5px;\r
    margin: 10px 0;\r
}\r
\r
#mistralai_other_models:empty {\r
    display: none;\r
}\r
\r
#banned_tokens_block_ooba:not(:has(#send_banned_tokens_textgenerationwebui:checked)) #banned_tokens_controls_ooba {\r
    filter: brightness(0.5);\r
}\r
\r
#bind_preset_to_connection:checked~.toggleOff {\r
    display: none;\r
}\r
\r
#bind_preset_to_connection:not(:checked)~.toggleOn {\r
    display: none;\r
}\r
\r
label[for="bind_preset_to_connection"]:has(input:checked) {\r
    color: var(--active);\r
}\r
\r
#openai_settings input[type="checkbox"]:not(:checked)~[data-cc-toggle],\r
#openai_settings [data-cc-toggle="false"]>.icon-supported,\r
#openai_settings [data-cc-toggle="true"]>.icon-unsupported {\r
    display: none;\r
}\r
\r
#openai_settings [data-cc-toggle="true"]>.icon-supported {\r
    color: var(--active);\r
}\r
\r
#openai_settings [data-cc-toggle="false"]>.icon-unsupported {\r
    color: var(--golden);\r
}\r
\r
#advanced-formatting-cc-notice {\r
    display: none;\r
    gap: 5px;\r
    align-items: baseline;\r
    margin: 5px 0;\r
    padding: 5px 10px;\r
}\r
\r
body[data-main-api="openai"] #advanced-formatting-cc-notice {\r
    display: flex;\r
}\r
\r
body[data-main-api="openai"] #AdvancedFormatting [data-cc-null] {\r
    opacity: 0.5;\r
    filter: grayscale(0.5);\r
    cursor: not-allowed;\r
}\r
\r
#request_images_block:has(#openai_request_images:not(:checked)) #request_images_settings {\r
    display: none;\r
}\r
\r
#openai_settings:has(#openai_function_calling:not(:checked)) #tool_call_recurse_limit_block {\r
    display: none;\r
}\r
\r
#openrouter_provider_warning_text,\r
#openrouter_provider_warning_chat {\r
    color: var(--warning);\r
    margin-left: 5px;\r
}\r
\r
/* css/mobile-styles.css */\r
@media screen and (max-width: 1000px) {\r
\r
    #UI-Theme-Block,\r
    #UI-Customization,\r
    #power-user-options-block,\r
    #ContextSettings,\r
    #InstructSettingsColumn,\r
    #InstructSequencesColumn {\r
        flex-basis: 100%;\r
    }\r
\r
    #rm_button_panel_pin_div,\r
    #lm_button_panel_pin_div {\r
        display: none;\r
    }\r
\r
    #rm_button_characters {\r
        font-size: var(--topBarIconSize);\r
    }\r
\r
    #CharListButtonAndHotSwaps {\r
        align-items: center;\r
    }\r
\r
    #send_form.compact #leftSendForm,\r
    #send_form.compact #rightSendForm {\r
        flex-wrap: nowrap;\r
        width: unset;\r
    }\r
\r
    #sheldWidthToggleBlock {\r
        display: none;\r
    }\r
\r
    #bg_menu_content,\r
    #bg_custom_content {\r
        grid-template-columns: repeat(var(--bg-thumb-columns, 3), 1fr);\r
    }\r
\r
    .bg_list {\r
        width: unset;\r
    }\r
\r
    .bg_button {\r
        font-size: 15px;\r
    }\r
\r
    #Backgrounds .bg_example .BGSampleTitle {\r
        opacity: 1;\r
        bottom: 0px;\r
    }\r
\r
    .bg_example:hover .jg-menu,\r
    .bg_example:focus-within .jg-menu {\r
        display: none;\r
    }\r
\r
    .bg_example.mobile-menu-open .jg-menu {\r
        display: flex;\r
        opacity: 1;\r
        visibility: visible;\r
        transform: scale(1);\r
        pointer-events: auto;\r
        z-index: 4;\r
    }\r
\r
    .bg_example.mobile-menu-open .mobile-only-menu-toggle {\r
        opacity: 0;\r
        pointer-events: none;\r
    }\r
\r
    .bg_example .mobile-only-menu-toggle {\r
        display: flex;\r
        align-items: center;\r
        justify-content: center;\r
        position: absolute;\r
        top: 5px;\r
        right: 5px;\r
        width: 30px;\r
        height: 30px;\r
        background-color: rgba(0, 0, 0, 0.4);\r
        color: white;\r
        border-radius: 6px;\r
        z-index: 3;\r
        cursor: pointer;\r
        backdrop-filter: blur(2px);\r
    }\r
\r
    .bg_example .jg-button {\r
        width: 30px;\r
        height: 30px;\r
    }\r
\r
    #background_fitting {\r
        max-width: 6em;\r
    }\r
\r
    #Backgrounds.drawer-content.openDrawer.bg-drawer-layout {\r
        width: 100vw;\r
        width: 100dvw;\r
        max-width: 100vw;\r
        max-width: 100dvw;\r
    }\r
\r
    #bg_tabs .bg_tabs_list .bg_tab_button {\r
        min-width: 6em;\r
    }\r
\r
    #add_background_button_top>span,\r
    #auto_background>span {\r
        display: none;\r
    }\r
\r
    #extensions_settings,\r
    #extensions_settings2 {\r
        width: 100% !important;\r
        min-width: 100% !important;\r
    }\r
\r
    body:not(.waifuMode) .zoomed_avatar {\r
        min-width: 100px;\r
        min-height: 100px;\r
        position: absolute;\r
        padding: 0;\r
        filter: drop-shadow(2px 2px 2px #51515199);\r
        z-index: 30;\r
        overflow: hidden;\r
        right: 0;\r
        width: fit-content;\r
        max-height: calc(60vh - 60px);\r
        max-height: calc(60dvh - 60px);\r
        max-width: 90vw;\r
        max-width: 90dvw;\r
        left: 50%;\r
        top: 50%;\r
        transform: translateX(-50%) translateY(-50%);\r
        align-items: center;\r
        justify-content: center;\r
        height: fit-content;\r
        width: 100%;\r
    }\r
\r
    .zoomed_avatar .dragClose {\r
        display: unset;\r
    }\r
\r
\r
    #persona-management-block,\r
    #character_popup .flex-container {\r
        flex-direction: column;\r
    }\r
\r
    #WIMultiSelector {\r
        align-self: normal;\r
    }\r
\r
    .WIEntryContentAndMemo {\r
        flex-flow: column;\r
    }\r
\r
    .WIEntryContentAndMemo .world_entry_thin_controls {\r
        width: 100%;\r
    }\r
\r
    .world_entry_form_control.world_entry_form_horizontal {\r
\r
        align-items: flex-start;\r
        row-gap: 0.5rem;\r
    }\r
\r
    .world_entry_form_control.world_entry_form_horizontal .world_popup_expander {\r
        display: none;\r
    }\r
\r
    .world_entry .inline-drawer-toggle {\r
        padding-bottom: 5px;\r
    }\r
\r
    #worldInfoScanningCheckboxes {\r
        flex-flow: row;\r
        flex-wrap: wrap;\r
    }\r
\r
    body {\r
        touch-action: none;\r
        overflow: hidden;\r
        position: fixed;\r
        overscroll-behavior: none;\r
    }\r
\r
    .world_entry_form_control {\r
\r
    }\r
\r
    .drawer-content {\r
        min-width: unset;\r
        width: 100vw;\r
        width: 100dvw;\r
        max-width: 100vw;\r
        max-width: 100dvw;\r
        position: fixed;\r
        left: 0 !important;\r
        margin: 0 auto;\r
        resize: none !important;\r
        top: var(--topBarBlockSize);\r
        max-height: calc(var(--doc-height) - var(--topBarBlockSize));\r
        border: 1px solid var(--SmartThemeBorderColor);\r
    }\r
\r
    .drawer-content .floating_panel_maximize,\r
    .drawer-content .inline-drawer-maximize {\r
        display: none;\r
    }\r
\r
    #wiActivationSettings,\r
    #wiTopBlock {\r
        flex-direction: column;\r
    }\r
\r
    #top-settings-holder,\r
    #top-bar {\r
        position: fixed;\r
        width: 100vw;\r
        width: 100dvw;\r
    }\r
\r
    #bg1 {\r
        background-position: center;\r
    }\r
\r
\r
    #sheld,\r
    #character_popup {\r
        width: 100vw !important;\r
        width: 100dvw !important;\r
        margin: 0 auto;\r
        max-width: 100vw;\r
        max-width: 100dvw;\r
        left: 0 !important;\r
        resize: none !important;\r
        top: var(--topBarBlockSize);\r
    }\r
\r
    #sheld {\r
        height: calc(var(--doc-height) - var(--topBarBlockSize));\r
        max-height: calc(var(--doc-height) - var(--topBarBlockSize));\r
        overflow-y: hidden;\r
    }\r
\r
    .wi-settings {\r
        flex-direction: column;\r
        gap: 5px !important;\r
    }\r
\r
    .WIEntryTitleAndStatus,\r
    .WIEntryHeaderControls {\r
        width: 100%;\r
    }\r
\r
    #world_popup_entries_list > .world_entry {\r
        contain-intrinsic-block-size: auto 140px;\r
    }\r
\r
    #WIEntryHeaderTitlesPC {\r
        display: none;\r
    }\r
\r
    .WIEntryHeaderTitleMobile {\r
        display: block !important;\r
    }\r
\r
    #character_popup,\r
    #world_popup {\r
        overflow-y: auto;\r
    }\r
\r
    #character_popup,\r
    #send_form {\r
        border: 1px solid var(--SmartThemeBorderColor);\r
        backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));\r
        max-width: 100vw;\r
        max-width: 100dvw;\r
    }\r
\r
    #form_sheld {\r
        position: relative;\r
        z-index: 31;\r
    }\r
\r
    #chat {\r
        border-left: 1px solid var(--SmartThemeBorderColor);\r
        border-right: 1px solid var(--SmartThemeBorderColor);\r
        border-bottom: 1px solid var(--SmartThemeBorderColor);\r
        align-items: start;\r
        align-content: start;\r
        min-height: 0;\r
        max-height: none;\r
        overflow-y: auto;\r
        overflow-x: hidden;\r
        overscroll-behavior-y: contain;\r
    }\r
\r
    .mes_buttons {\r
        font-size: calc(var(--mainFontSize)*1.2);\r
    }\r
\r
    .drag-grabber,\r
    .pull-tab {\r
        display: none !important;\r
\r
    }\r
\r
    #groupCurrentMemberPopoutButton,\r
    #summaryExtensionPopoutButton {\r
        display: none;\r
    }\r
\r
    #right-nav-panel,\r
    #left-nav-panel,\r
    #floatingPrompt,\r
    #cfgConfig,\r
    #logprobsViewer,\r
    #movingDivs>div {\r
        height: calc(var(--doc-height) - var(--topBarBlockSize));\r
        max-height: calc(var(--doc-height) - var(--topBarBlockSize));\r
        min-width: 100vw !important;\r
        min-width: 100dvw !important;\r
        width: 100vw !important;\r
        width: 100dvw !important;\r
        max-width: 100vw !important;\r
        max-width: 100dvw !important;\r
        overflow-y: hidden;\r
        border-left: 1px solid var(--SmartThemeBorderColor);\r
        border-right: 1px solid var(--SmartThemeBorderColor);\r
        border-bottom: 1px solid var(--SmartThemeBorderColor);\r
        border-radius: 0 0 20px 20px;\r
        top: var(--topBarBlockSize) !important;\r
        left: 0 !important;\r
        backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));\r
\r
        @starting-style {\r
            height: 0;\r
        }\r
    }\r
\r
\r
\r
    #floatingPrompt,\r
    #cfgConfig,\r
    #logprobsViewer,\r
    #movingDivs>div {\r
        height: min-content;\r
    }\r
\r
    #right-nav-panel h4 {\r
        margin: 5px auto;\r
    }\r
\r
    #result_info {\r
        font-size: calc(var(--mainFontSize) - .1rem);\r
    }\r
\r
\r
\r
    #character_popup {\r
        width: 100%;\r
        border-radius: 0 0 20px 20px;\r
        margin-top: 0px;\r
        height: calc(100% - var(--topBarBlockSize));\r
    }\r
\r
    .drawer25pWidth {\r
        flex-basis: max(calc(100% / 4 - 10px), 190px);\r
    }\r
\r
    .drawer33pWidth {\r
        flex-basis: max(calc(100% / 3 - 10px), 190px);\r
    }\r
\r
    .expression-holder {\r
        display: none;\r
    }\r
\r
    body.waifuMode #sheld {\r
        height: 40vh;\r
        height: 40dvh;\r
        top: 60vh;\r
        top: 60dvh;\r
        bottom: 0 !important;\r
    }\r
\r
    body:not(.waifuMode) #expression-wrapper {\r
        visibility: hidden;\r
    }\r
\r
    #visual-novel-wrapper {\r
        position: unset !important;\r
    }\r
\r
    body.waifuMode .expression-holder {\r
\r
\r
        max-width: 100vw;\r
        height: 100vh;\r
        width: max-content;\r
        margin: 0 auto;\r
        position: absolute;\r
        left: 0;\r
        right: 0;\r
        filter: drop-shadow(2px 2px 2px #51515199);\r
        z-index: 1 !important;\r
    }\r
\r
    body.waifuMode img.expression {\r
        object-fit: cover;\r
    }\r
\r
    body.waifuMode .zoomed_avatar_container {\r
        height: 100%;\r
    }\r
\r
    body.waifuMode .zoomed_avatar {\r
        width: fit-content;\r
        max-height: calc(60vh - 60px);\r
        max-height: calc(60dvh - 60px);\r
        max-width: 90vw;\r
        max-width: 90dvw;\r
    }\r
\r
    .scrollableInner {\r
        overflow-y: auto;\r
        overflow-x: hidden;\r
        max-height: calc(100vh - 90px);\r
        max-height: calc(100dvh - 90px);\r
    }\r
\r
    .horde_multiple_hint {\r
        display: none;\r
    }\r
}\r
\r
\r
@media screen and (max-width: 1000px) and (orientation: landscape) {\r
    body.waifuMode img.expression {\r
        object-fit: contain;\r
    }\r
\r
    .tag.excluded:after {\r
        top: unset;\r
        bottom: unset;\r
    }\r
\r
    body:not(.waifuMode) .zoomed_avatar {\r
        max-height: calc(60vh - 60px);\r
        max-height: calc(60dvh - 60px);\r
        max-width: 90vw;\r
        max-width: 90dvw;\r
        left: 50%;\r
        top: 50%;\r
        transform: translateX(-50%) translateY(-50%);\r
        align-items: center;\r
        justify-content: center;\r
        height: fit-content;\r
        width: 100%;\r
    }\r
}\r
\r
\r
@media screen and (max-width: 450px) {\r
\r
    body:not(.waifuMode) .zoomed_avatar {\r
        min-width: 100px;\r
        min-height: 100px;\r
        max-height: 50vh;\r
        max-width: 90vw;\r
        position: absolute;\r
        padding: 0;\r
        filter: drop-shadow(2px 2px 2px #51515199);\r
        z-index: 30;\r
        overflow: hidden;\r
        display: none;\r
        right: 0;\r
        left: 50%;\r
        top: 50%;\r
        transform: translateX(-50%) translateY(-50%);\r
        align-items: center;\r
        justify-content: center;\r
        height: fit-content;\r
        width: 100%;\r
    }\r
\r
    .drawer25pWidth {\r
        flex-basis: max(calc(100% / 2 - 10px), 180px);\r
    }\r
\r
    .drawer33pWidth {\r
        flex-basis: max(calc(100% / 2 - 10px), 180px);\r
    }\r
\r
    .tag.excluded:after {\r
        top: unset;\r
        bottom: unset;\r
    }\r
\r
\r
    #leftSendForm,\r
    #rightSendForm {\r
        width: 1.15em;\r
        flex-wrap: wrap;\r
        height: unset;\r
    }\r
}\r
\r
\r
@media screen and (max-width: 1000px) {\r
    #shadow_select_chat_popup {\r
        position: fixed;\r
        inset: 0;\r
        overflow: hidden;\r
    }\r
\r
\r
    #shadow_select_chat_popup #select_chat_popup {\r
        position: absolute;\r
        inset: 0;\r
        width: auto;\r
        height: auto;\r
        max-height: none;\r
        margin: 0;\r
        display: flex;\r
        flex-direction: column;\r
        max-width: unset;\r
        overflow: hidden;\r
    }\r
\r
    #select_chat_popup > [name="selectChatPopupHeader"] {\r
        flex: 0 0 auto;\r
    }\r
\r
    #select_chat_popup > .chatBackupsList {\r
        flex: 0 1 auto;\r
        min-height: 0;\r
    }\r
\r
    #select_chat_popup > #select_chat_div {\r
        flex: 1 1 auto;\r
        min-height: 0;\r
        height: auto;\r
        overflow-y: auto;\r
        overscroll-behavior-y: contain;\r
    }\r
}\r
\r
/* css/tauritavern-drawer-bar.css */\r
:root[data-tt-drawer-bar] {\r
    --topBarBlockSize: 0px;\r
    --tt-drawer-hidden-clip: inset(0);\r
    --tt-drawer-easing: cubic-bezier(0.32, 0.72, 0, 1);\r
}\r
\r
:root[data-tt-drawer-bar="right"] {\r
    --tt-drawer-hidden-translate: 100% 0;\r
}\r
\r
:root[data-tt-drawer-bar="left"] {\r
    --tt-drawer-hidden-translate: -100% 0;\r
}\r
\r
:root[data-tt-drawer-bar="top"] {\r
    --tt-drawer-hidden-translate: 0 -100%;\r
}\r
\r
:root[data-tt-drawer-bar] :is(#top-bar, #top-settings-holder > .drawer > .drawer-toggle) {\r
    display: none;\r
}\r
\r
/* css/tauritavern-oled-background.css */\r
html.tt-oled-background,\r
html.tt-oled-background body,\r
html.tt-oled-background #chat,\r
html.tt-oled-background #chat > .mes:not(.selected) {\r
    background: #000 !important;\r
}\r
\r
\r
html.tt-oled-background body {\r
    --SmartThemeBlurTintColor: #000 !important;\r
    --SmartThemeChatTintColor: #000 !important;\r
    --SmartThemeUserMesBlurTintColor: #000 !important;\r
    --SmartThemeBotMesBlurTintColor: #000 !important;\r
}\r
\r
\r
html.tt-oled-background #bg1 {\r
    visibility: hidden !important;\r
}\r
\r
/* css/tauritavern-embedded-runtime.css */\r
#chat > .mes .mes_text pre[data-tt-frontend-source-handoff] {\r
    display: none !important;\r
}\r
\r
.tt-runtime-placeholder {\r
    display: flex;\r
    flex-direction: column;\r
    align-items: center;\r
    justify-content: center;\r
    width: 100%;\r
    box-sizing: border-box;\r
    padding: 12px 10px;\r
    border: 1px dashed var(--white30a);\r
    border-radius: 6px;\r
    background: var(--black30a);\r
    color: var(--SmartThemeBodyColor);\r
    font: inherit;\r
    cursor: pointer;\r
    user-select: none;\r
}\r
\r
.tt-runtime-placeholder-title {\r
    font-weight: 600;\r
}\r
\r
.tt-runtime-placeholder-hint {\r
    margin-top: 4px;\r
    font-size: 0.9em;\r
    opacity: 0.8;\r
}\r
\r
.tt-runtime-placeholder:focus-visible {\r
    outline: 2px solid var(--interactable-outline-color);\r
    outline-offset: 2px;\r
}\r
\r
@font-face{font-family:"StarPort Symbols";font-style:normal;font-weight:900;src:url(data:font/woff2;base64,d09GMgABAAAAACBEAAoAAAAASWAAAB/4AwcFAAAAAAAAAAAAAAAAAAAAAAAAAAAABmAAhATKgYRKATYCJAOCNMuBHAQgBYMYByAbr0gjEcLGAZACNiSimtRaoo6DnIxrzUQTFJdol4jD/5PNprVNi7hs/6GnR2jpI/m/p6n23l/4+3dZS5IsWGllyRxtbFl2qBtyE3Zg6pSVtL1z2pzrlHCPWEes41yPfMQ64hyxj9gugXS1VPfk0Z1Lu5HuN6X9n/5Wcv3V/v6mlA6QJwhkzELNoKFhYFhoaFgACqpjStrsUH3//1UtW0DUrkhNorS7TtVu1jpuKCqnUG7TuWiA+x8+iI9PgIQgUcoTIjdzNCEDJNaHH8SMlZxC5sgpaekQUtPkVMXK1fZOpfvGLsre8PiH5BMusdt6+4ZpquoaSxu0o23v+ksVqVESDVJBXJeFeO82Zp52TgdvHfTqbwdPGCFGrh8D8ITjngMCAB7ApwHAhfyFD0EGnnMTAcbB653RhN5g+8Kxg5DA6KN3ue/2PwGA34X93XS4K27HDwcBsDwBqHGczsVyiMe1f/+3QQwCzMDon9hfXv3Xy/96Esm9xmgqJkS22eWgI467xCnXWnLWbd689va1L699c+07a/9e++96er2wXlvftL59/bK9f/1j679c//X679cfXX/y/oH7p+6l93/u/v8+wD1QeLD3EOtEra7vpQ8/6+E/PfKSR+/6PsDF7xPXpDV1LdT3X3LMCScvWHbrnb++9u0HVfW+lv5/Zf/n+ccGrs++N+syf5cpmGD0jH8aq8bvjR8b3ze+aXzN+KrRNT5rfMxYMT5s3Gc833i2cbVx0mgZsXGB4RqmwfRH9HX9F/oL9WfpV+iX65fo2/VteqBL2or2bO2otlULlV3KJvk/8l/lX8qfY99ki9KX6HlAeP20EMz+Gq5gGyIAnCLmkstBdN0oc3YNx/cmhVN0jaUNqizcvacShpE6YEzXq942j5S2YEVcbuPs8wAOoL9KEuzABGyHKwDsMo3Yu9YFzZKvfKrviFGh6ZliDMjX5U8Z8yBL9FyHimGZSqM+KfpRZa4Iz4027UfgR0+TR45Gd4dSbffcmTNzu7codZ+JiqiWcuMUifsSo6nRuyTKjLmrrpozGWW7JUWRsgtUw46mOb03O5pGRMMgxDBEEh8ar/YSZci+jMonNV0lGqJGNF1bYKx0rwI8QL9LYuxCCCOwG64BsKevzjPTg4fm5lj3xbAUGeCqUQgnszL6MxFXRqDSNNHPXyCYYSm3e+r5aoxuxLQpC3/ahXKkgKnUQIcxPZmZZXScsiD0YSCVQkxeD6tTXXJs2wlttdp3u4uGgfUdRKNeE0lPaLtGzZw43HY4OJhG9V0xiZOkZdvlcqlWo4+UyrwSzmogGuPdmVCCg7AIZ+Eex2hwI2Fl10udbOwXYC5outjzXRYaC3UmcttKCY8xZgF3KfQ2raQJ9jU1mCrBZyg48WSbsZgxvcuHffhGd2IlnFncvbbJYXjiOOdZ9rrYNt32ihDvA09gVew+EK3hOS876hYEm0dH1Z2ys+3kJdPaOnFo8Zyt2OsYU7ZU1z3SRsOwqJTBrfRk5BDsgMvglmms+dc8RaNgUYHv83t9r2lsI6rmoMQHDVRqFAxM9kczydZ8QukzFdxGaiEImcBTaT47jop8eioQIlQZCgLdsIEKAqsKHKFT3/QtJ9WU1aYadgqWTeCL6nxOXqyvokiFQQ08z2XSHM/TqXYsUpS+823ZSxZXUGnFkMCqTgOgsT4E4FdhIwB6rhvFCGTgOK/8Ehs8jpIYzlFq61URH9BwYGB4WCD/TCyjD6Le0MPY0PCzsrmn92gZPUTPL7NnFF558Dx7J2/Z40stngGQab3LLuSgCTDoqR9tcyHxVDg8ZqQ2vR7Xwdq9jMmaJt/TeHli82ZCqjjBdzxvp9v/zTW+d7+JsXtrWCDv2Ha9aQAG4Dp8+AyMwmY4CJfD9XAvvAE+BmJBzU9kVAu6Gmy3kTx/IwqUyylPB4Eq2vxoHuyU1Cqz+ZbMIJHgDLVcb0HdGYGBFbn8CPZY7LVly/TBGdMCW/dbF/a6tb0Y99YCbDVtpvIzuSxLDVwfnhUV1kBYzo9PAguyEMJWAHQbKYyUJX1yCXeOFE50MkuK/CCKBh2l1lLPlaIBq/fVaux22Lza4dcWm+VJbCUiuhU3LpZFMANqzFOvBQF2sQWFBRFPKUY+gT2P4zz4BvwUY31wZpmsgOD0P7lBXMBSyMTRt1/7L8aU64He0qP8tJb7rbJMZMh1tkti7nLLJFbq4y42t3CZ8umBU68VrQqHpZyRzxewWzRgGl5iKAoWyNxEaSM11jxwj/jIunJ17ufkrAMmP4CYDA0/2Do8H5mONWVi/ZVvPqijM3qJOrPvvK7x+fSchsYoohKJIczPdhTywelC6QKBX6KPKdU64njz7r3NFFHXLFapVsOmF2LnK7NB73zQ+LElppErZzXmPpqSGBUsK6tb5nT0RB8oWYx7/rdi2x4zzZcLiCeJb3yjKHkENd3prTq6htju7cFP9/Z4hD9zhiceflqCLlMAxAcK2G2YhRjAnn2FI8FR2utYyILyD7bih5PZGHvMddkLsns8VV+QpDopIixll0rLfA8zt92LHUSn9xpTLal3gpeP1z3xmtcAB7pP9iTEQKsIbsx2+8CfXKyACD2YdUHcets7CndJqkYXssHuRxNLAjVaazoV6W0/HTBU1RjgEoDWR3udotxbYmxe1TTUNGVFQT+d9pExHXro4hP4ObAghMsBsBpGPEX4L/OqYCxOmJzJrM+CONRABpDNHTGYUlKM8D+IERREF+Tzwl+mPC9VOFWwrFTvp4wv8LKiX6yyc6fOHcDoAKHG59umdzw4a8T7LKtwqqDqiNRvmXZCV+QEJeKjCvQ+5Wqrbw1h8ciLrvwrTPC9YI1VqT6FZru3ULs3TYBYea+Bh+j1VvENuqbnep2cLVjRB7LGSqpeB4wxWXxTY2ZpnwTe1eVJqVd3eD/41KHbHGKyavhPie2txNaBgkimldgZyc7OBdmvpcQi6kbmGvkExvhcqAVNrwJ6bEc/wnBfWsQ3bkXlz6QcotDYtS1Eyza7it98QKVLVYk5GDtMUjvyK1rDXpevv0LuAPpUH4r8BYEsqg/wcEtCBPOZ7EL3xvvuG+3+gqOGwfe9z1w7DhDi/irGauUgWuUoisXGmPXYwObAMVJYzMLEEmE68HuImm/wbdoMIjLCcATMXSjC3KZNlXIz69rman/ks0mSWFas65a14fpo6XqMpfL9Bzt3br3f1Fg6G+6bK/iiITjp8QG4ST35u2ChdLl2KeiFVU7xFeYkGJTCOU1mEXurpD7BFfyxLhJ13d40kLIQiwHxPKKOSahvEonsOgJOu0LCa/tjXWrJMqasgYqd8gjxNJ1meaajQByRueRzyXtc5+s+A/tvUZvMoiwg6uPCO3coUqGwpJ3rSBaRQM/qUBqMbnu9IhIv5ivK0NiS6ReuxKmhdyJGVM7Pi+W/elcbloPEJ0Z5/BrhlJr+ILwqd0KYsPf9fAwng5nRzvs4i9jQ2Sy6M9YBf9MTbVja0B8jVn6kE0okWRl/q101vm5ETZz0utdgk2JF/WckWCKP7M9AYHP7JcRb9kglZdW93kG/118lO7ED1aMwiUDO3jb53qZp20SFRiusbHoIJE0JSBjT0u7r+NsfEwZb690s+74iCIrvh5V690CoqeeorWM/0QbrvxkKkwmnlkpDNLEZS2eKjHDYQd8vl8Iwp6q5MCyV0ces42r0yfCgzhEmKyqhWrv50REiMwW4/mP9z5Dn4zehCE04gqF5H0FmFDYILWlY80PlkjO0RTqbzrAvhs+kN2KzHkU0MVSTzHMHn847jsLzs3CU7O+Vlj89NEuRd1k1TdK2Ti95bSYn3oFXlLdnsVAJ13o9/cZ9TjVto1fnnv9oMShm5qPRtAZOvGLQUe2bqsVCoXyddVOdW5MlzyfL+yYqJ31gUtgEXP+J/ioRsAMpKB5R7PbtqMLXieYkCjJFv1S0IUXnHvUH7MBXfynLqt+b91VZ/pXqOe4vJ3bQ7rUdx0a0HQeXbYdF0jTUwlWRx35NlizxiCKKeB3/ItoKuLD3uaBYD/qCwWbF9ohWCVnrrMPwXTR98ZskBesl7hMePSYFH6OZhrBSnMVKP3PatmVR1VSVF8RUuXwQYW3GWFtDdPXLoqmuyvOCqKraYOXhg19H9gu/DpvhsMTUCSvZIDKlJocVZh+gZ3JM0wa0Bg1uI7nj1kOXT3j35lbRts3RwYnjybUwn0f/J04eH7Wjpm3jbtLTeNPuM7alaYeu4zKqj1Ucuw8L9fmtitvl2JUxnTL31dQ0Xde0xFcffDaf2JDrtTx3CAik+j8iS/hh2Ap3YoutWeh71N7asDbRCGLW0aL/hApuS8l4P+PgqugmNxhtfWC0qJzBZb5DZNfIXq2XA6IQIkmqppBMLu/5/tlMEGRcQiykhCiKqklY5Pnq+Ozd8eWnHu1XOHRbKHvE0svrHzv78fFNs4etwBdR0lRVJpyEFiGuXrWUPuv7Xj6XMZMjPX7LkrEpob2R5fTTQ2tq9JBgaAC2zkxmWXl0FJALc5HfnpmOkThDi06VX3ex3dF36XTejgMqnXmZii/ip0iw73QXl3F+S/1f6STuQ1BPB67K97+Gn8dPwaEnilWK8BxRbXi4jeIx34OAr6I7Y2cy9qeDoDQ6Wno9UxQmSa+ffPJEuu588HjDYBiu+Pm877pt+RFtWVbVFdvencLUp+/rQfB6Sfox/Pp6N3wehsMrrivbeakthoiV89WAOxDYNwAN2GEJ0tAqcZAuYWC+aaWkuVCoY9LBsdZMeQwYL8Q+aGcfOK5e2KnYqZRd4ZbBTnxdfSC7pbaO8Y6LO1gMgiLm8wAcrTvOg3HYBWBPLldHUuUMqa04dihvMO7xAkeXHALKPT4uWha70jJOle6ydcYp+d2BCHJ/jQC2QYUyzMAhuBQWAWyUoq0Z3vFr+/6xVXIrVNolqRpSGcpjrwbfiXKwe6e1KlISCUrd26GiQJnXtdk6j8p8O+W8/GOAA7PfxWWSUJsCuOpW5a7AHbkuY8YPJKYEk6EbWJhZl8xxIg0dELzsGU0rkKQCko38bn+0HGFBkgKrM7+PMTzRnaerRoMiTQfJUfEEOUUZne2BnkfN7m/IWNuQPAam+SSR3Ju6GeADZDUgRK8+uAD8ao35z/i9bzOcFsMNHMMPZppYmwXIjyg5nBkQh4BuG4Ctnc2OkvHxXeOziucXbsV0F8fyOcTK4PT/9uF5pixrPlkVtYBH1JJXN9DFe2czk+c3Gw8Jul7FvH3TLWWxsHw83c7wvcFUMX9CUHse/Rl9Xs3ibeevX/wG7IFL74o1z7cg+yL0Qtams2xt+iWl5hA+YrXhs7xs2/NLJd/TFVVmVj4/PHw9bzFFURxkTLsR2pqM5NGazCYJP2uGv9+LqTBFdUwT0TQd9US5ZZrGgeI8AK+LuszA7fBcaAPYr1zEtDspfMKBwNgxbE+YjWHliOY0YDM0U9SBIcfgNAS9YUe7ROJUnovJ3QoRQ8LOCvQVgpWgVvKTI5qaGj50o4xV+h53b27mUq0wS9MRnfJeb1Ec75YT8xWMglRTNddOjyhKqeg7rqoMOylNc+xMjJBN61IuFxdLruvNch+baenZVIqXmJTq/cNlWracM0xVt31+B+pnvqN9Ttf1Hfp2lWDMOIxRFHeqHF7IqXNUxBh5dZsgi2QPCsJ+c+9rCBP2EJEceu3c3BzbTQThAO8vwcVwCq5ThyhM7ZsG1N1vIiDVHkVI/7i2t+Gj5w4/t2/T5E5Oyp6bNvc73rxzsN+8pnn50Pib8zSNWDAv4GGtXqIC7x+Yw3jvWxJ9xCEa0xnbYScsTLuJMsfOBCLQJugqTFCpfFPIJW/uvWAegHcUX7kmbIf9sHQHKpHYFOXuolOinF5SYQ5moZ+L9rZaZheOxizJVbzsUuNzfa0gJUnBcEMPXvUtP5NxCtKN5z7LXbjxQrXY+/1sAgN0ydaNtuUqr7/EgFxfKzM8OlaqrXClG9+i8JxdGrmk90qusq1+nTHlLzMJmy+zbQhn9MdwCK7YFk2bwlOChxGmyFCbt8TtABosLEDqq2nRshaxq47E+teM2zjFWcygM0MSJCMBVMhAlWZU3ddqipQoZmjtXcWBXC5TRulcTf4yMJFBqnTTWKLMNKuBQDm96XmowEaI4ZA5OBYjo2+as9B3z0crk1lQv2xJEDMNPXC2btHpJkm7A9CUviUp1rAbuKFuANgieQ36sAfjIz3OCdBtBoCg96Bej3cBJLyj9hrFz5UqJYuGUhSjOkAFh+czwjjGjgl+zQ8ja7HOfoGvlT02VlDjcoxGd57h01qasZxxUiSzLjjHMXLAuqvGOPw94WWCpgmxaFqM7WPMMsU4Zdt21cYgRcbMFCEpQrQskpQhKaZNRTPFW0w0ecZUVdV1w1bCPSlCUlOjVAAi7MNXQ30DUWn3P9JxTJFZ7dl9Srt/NP7CFBEq+bUUxTQkhRdUCUe1JuFFVddVVUcn0+0rwqcIAAXof47E+DVQYCvMwVG4FK6BswDo13wazUz3gNRtpLLrXvzwRBlS8YgyxupcYHW3C7QZ9svFiXZV8pPTOB+NwqFlFR7WxS/LK+EhPqUjRw5x3JsIaZVHWGp5/tkbPL8VICm3CGkCx2mtwlHx/tuiZI/Dj3Bc5WkH5cKjAr48PzII8ohjy12xYlRvDc0RWY64XjhiVG6tVnG5qUrSdeWWIhdeHFwyVBhZLBYQv3d1Q9CqfA9RVLmvHIz39ZcKBPBQTRH8uqfX0aNcVLg1zU6BAg4EdTIczd3xEO83Scxpun7bLtOxkT8nMVn97gkLTeymTPys4vRaOxIVo7cGZe5xkf+UojDpE2PMtmUEpqi74iwcEPbfR/l0GYnlYeSA1Aw6jXpi3XLrNBPhnyinmIxlplTelfmoN3UdibdkCaJSnP56dHoYkenh67a6dd87p1xwbM/s3XLjsFy+O/u6cXyUP+ERumcr/Ki2Ew9vLjfNhihYSx5BXVeLXWCoAEsMtxXK48/U2RqOEzZG3qJM92ykX5/tV1QERID+eQK4AiOwFebhTngZfBqgOfUjriaFuZVR0tRmWRLB3WHyuZOV55vAm63a8bsv1T4+U2AkZaxZ/Ja3LXHgI5rhAAID+Qj88h4R6U0lMVeV7mumoBnvNu6aentf5ILo3IX+X1R/EcSqp+F4Tuw2mb3bcb4+MqXeMlPccRQDGirBxsW0ecDa6wNdJk5URSjh2geS8MBXYvJ8SmnLhv9jtShzbnMYZnoJJr3EJZpuP2zrGnHxQ7qu9+5o3UK0lnoftEe2zcZjkLXgKmQHfhksmPQGEThuaAmfRFkLV5udXrL/DKu7Y6OX3/7bhC66ZRr/HXQ32jchJjaMG1GSNGHBMNLJdRyhlccNy1JVROUj+Q2L2dOUuNnCCS9qioJ/E6lqaUQ7GtJXPgDXwo1wl6Fhw44aysDzx4O5gvem+n3p1UKTEMwP1lMMU3VutJsLJ/NU4bofFkuODlfNSHCqoZb/q9sfJiLN+KYlV1yX24Zsi4pYK9kOkzR8jiYxxy7VHKpbGG7jXLciW6afoSiymU1VHZCJIBA5q1mKOtrQ/U3FOmGaZlB/fFrvultmjCsoSAQHsiGVZdXTRTHrocqRk5nBdkyTGJO0scHBzEnCqehlRVH3VFmmYXYAiSTgecwIQgZVxdJFUbcUtRUEQdINgm63mwQBjZZLihEcy2iHnYjo7bcItvRyWk2NzJf6WEiUaLdbnlhWoVAuV6OP3PXWIhvl3WXvJpcjJmm9u7Ykho/GQb+IHyLp4RiH+XzKslJdW5gEvbf2xjC0H57gvjhuywtxszf7lGMPUtcc5cvIAdxKfEqM55eUYE9pLQ+cBhBRk3LMrvwhm4E5OA6nAGy+nWvDSn6HVoVg8pluDVKve7W1F3+OYTZYaHT9OkrgfZxASAC5pG9JiitiZ3Ff0IchOcKktLygWQMQ6wuT/Ngi1GEr7IOFR1eAVJp4N4kZNGGhRHxxiuKTZ9mkxP0xU3L1OdATT4fNRZhASa/F726RC/BDENpEqSpLe+TVFqOxauC3TwP4/lP9L2Ifu1CACA7D5QCDFprEb7nQZPFU3QJthmYqY+DGmQg6u/iRs/FBg/+sEcH0Ly96FN+oqmp5W7PpfdOkIS/L+m2e+U3vccaYSA/7HO+jEXzXMAyvY9cN30ilhuxsxqmfsUNRZPmb9itXqfHZf9N0b9dkmauI5jf9c77vC8Q/REUW6ATv1nXd/2kX3clmnJptn2uzjTFViYGi/naw0F8tduDinXY4mU8QtCXA29R4o6rQ+0K+JJHSsGqmfubBc+575Wcbglw7hw4fnoO4YtsU0fQcKKJo1nhsYadJ84Sz9vUbRmZhC7wa3p7RXt9BCmmx6NPZwCDpD3psAl47U8M4lsej4HsYkllnhrE7mI//BoxjYRtsMOCczGYzDCUMmscpmhmfZXPQP+q3MnHmMnqMFvqaKAqirOiqaehS71maxCB53UhQNi3LlFGVMzJTmCRwcgZxnOQE6cu8yKbWyvNsDUlJK+plmMn4Hyti9wLSa+88VzAkQzedVMrQkFDUVSZpuHD7LlJ4juOVoiAZgqQahqmIhshHrVPFNAxVEnVJKKgcz3NqQZB0sV6B6mZDSV4wPnzxeTlT08xcztB1I2djASRt+fNSIQMTsBNuhneigmlKQymVCMFOcWSP5CYs2X9XFpZ6KOrbL/lCNQD+S4oerYoyg8SEgwTGAVYjWZbchAWX3snDjmVfvGMDAwO5uP6Ds3ehmLsDdI5Abo58/YhN0yHjiBqPvOHktEVU95nF1V5iQTctPBtPe156PLMElwW/sx4Q++fDhLjpkYkbBcR4MMsJvGDGV3wS201+caYUJBkc4wjhNMNQqEhETuRCjZBXjZw97RKZ5zhCmGyp3MViMnH02+ZkW6EwdtnCYTwRREkhBndFVOS7KIjG2TmZCQLheU7mdL05ihOIIEgK19VXr2+tc4ok8lxhyfQb0OZRUOaRCbA2NCf38b3YJoP3FEXGQmEioScKApcubBuevqNbmI3V6sxlIkkcEkIJ0SSGvCybui4RRETyeVlRsj4SgsiZqsoRwqmqySG2+NLwwlg+j++iiiTxkshElBgzeZUQQlTeZExCkYnXx0oKJcyyGKm9gdIZyeJkTnOWlBQoHVTFuow5X/2bEsrUgOnji0KYgp2v7wicgZvgLngxMzTK3PRdDS1DhEnaLulszco8m2n62tntylnPLMGDPG1UfshyabraxV2OGTcYM2717DcCTpY4xN0QLgkw7xNiEBAcQW/V4G68bFf0yz/DTwmECKIokws4WRRGFK7IKhVW5JRDqmbyD8Xitbli8nysonCzEupMFLF1Bs47tSgI1hM/Fv7BPkdAFETNC0NPE+VcddR/lz9azR2dXb8Xs5rzR4NRP1c90DLGYH9y87A5koERNJmxhudiGja+cFbM34ed1oaN/zzdl8wi4OvGF226YZ6xTvK88V/XaomHbDz9whddgxgujHG0IxVjMO0gbKSGsNfQrzyJYdYVkJEoRnEupG8/h+uNJkv0nU3pVZcSIqsVRZIGiGUBpRO9tTqCOtvBw8c/nyQ8wiyN3qtxNUZNGIiR0gx8/z9l2CoacoNk2/uBJNLvlA/dBh9a1OuJLGJyNd5b7XnKcp8nVlfr4NoO6SQJgBg1g78aP/QgPB2eCW+K4iCbPM4uypYqM1o81X9Ouzf5VFWselTU7ylB2RlLaiyDM12mXaSlOnHho7JODfgpWMmAI+eiG7QaX5MSd9ok5VoMhDnxfCo4vjlJgxWx61B53VUI9F3Gb+VuoiWMqLSSBDEcVju6jsfudEgY0XlMOCUu/ATCC1lGPIzQVoYObljcnMsMbnSwOYsuxjSisDdV5grzgmjioNuIKQppbZUVBUkSBmRdlwdqlSLzlyi3/fH7ajl2cxNPTNR9sn+FevebhGcSohyKYkFRCqIYyogS2iR4gcDIEmyHk/BMrGsrEouvRLNhEhnb0oXftIHvBW5qEe3Cn3kNO2IAGGhBcl5hR7xJbLs4RAvm2L2iJIkVUdzraiDtMM8NhcTb64ys3IcGq2i375zV2qqyLe5m8+D4MfNIg4eoiFHTGVD1nuZgCe6Bl8FbYQUASySId8uIEU4tBtUrOZ7MEiMmZazj/thsHenpuKJ0YSVqgIDuK2A8ufb/LdU0OhOjqvJMHJzvLmm9ZHjt7q21TvxBKZ3gnivFdCb7tgjny2h+ID3BczddpyjHvcisZ1TVtjLEZ/sQFJrRkW2x5M6LecfE7klPgAAcFeDZvzv07yt3tjwkKQTY7j8/6/RHsu+4/2D/E+TF+F0AkOAnMwjwPyVVkry1h/AUf99+EBPwuYUmSQBI/MWKKZAUsCsS5LNTHXgdEvlxln91iOUgx6Xy/V6+/1ih/4QIclumIeek7sxj15H3PbN/vIrksKIrye9LWvR/I4l90gcuO+g/xVgykNhyorvM+0fv//u2wZdxDv9NEvIdLs9z/DE+4b8imMJFwrOFn4vT/iPiT2ieXkjvoefoT6Sc9GrpCTa19gz2Ffmw/AMlo+xSlpQvqlX1J1qovUj7q75N/7ER7bzS9M1vWKdSQmp/6mWpx+0POLFzp/Nf9ydezjvtG/69/nfSl6R/kjmS+Vr2Xbkg96f8xusvz/+n8I7iQPH1QVwaBASAg/TZ4A6C5QBP/JEULgEOkGdhdgqgeBlCAFOXEZDg+GUcjMFll/EwAi+4TICr4aNfChGG0IOdcD0sw+1wA5yGp8Mi3AQBDMFVMAwBzM3dJeGtt8OtcA3cqM4zeueY75zccuajuIGZh3P71DkVnTOL7o7s6V394gQ+VZ1uVJ9LnrgIrlHTFacnaIrTLEc2YALqEMHs4EyqvhG6JNqJJwzgFknOJrtwGiagae6nDveo2e3A+Oo5eAcAAA==) format("woff2")}\r
`;export{r as body,e as css};
