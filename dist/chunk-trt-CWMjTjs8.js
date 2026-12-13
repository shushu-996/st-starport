const e=`<body class="__MODE__">
<div id="bg1"></div>
<div id="top-bar"></div>
<div id="top-settings-holder">
<div id="ai-config-button" class="drawer"><div class="drawer-toggle drawer-header">
<div id="leftNavDrawerIcon" class="drawer-icon fa-solid fa-sliders fa-fw __LEFT__Icon"></div></div>
<div id="left-nav-panel" class="drawer-content fillLeft __LEFT__Drawer" role="region">
<div id="left-nav-panelheader" class="fa-solid fa-grip drag-grabber"></div>
<div id="lm_button_panel_pin_div" class="tt-control-shell"><input type="checkbox" id="lm_button_panel_pin" class="sr-only" aria-label="Lock AI response configuration panel" inert="" autocomplete="off"><label class="panel_pin_label not_focusable" inert=""><div class="unchecked fa-solid fa-unlock right_menu_button"></div><div class="checked fa-solid fa-lock right_menu_button"></div></label></div>
<div id="labModeWarning" class="redWarningBG textAlignCenter displayNone">疯狂实验室模式开启</div><a class="topRightInset" inert=""><span class="note-link-span fa-solid fa-circle-question"></span></a><div class="scrollableInner"><div class="flex-container flexNoGap" id="ai_response_configuration" style="display:flex">
<div id="respective-presets-block" class="width100p">
<div id="openai_api-presets" style="display:flex"><div><div class="margin0 title_restorable standoutHeader"><strong><span id="chat_completion_presets_label">对话补全预设</span></strong><div class="flex-container gap3px"><label class="margin0 menu_button menu_button_icon not_focusable tt-control-shell" inert=""><input id="bind_preset_to_connection" type="checkbox" class="sr-only" aria-label="Bind presets to API connections" inert="" autocomplete="off"><i class="fa-fw fa-solid fa-link toggleOn"></i><i class="fa-fw fa-solid fa-link-slash toggleOff"></i></label>
<div id="import_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-import"></i></div>
<div id="export_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-export"></i></div>
<div id="delete_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-trash-can"></i></div></div></div><div class="flex-container flexNoGap"><select id="settings_preset_openai" class="flex1 text_pole" inert=""><option>夏日来信</option></select><div class="flex-container marginLeft5 gap3px">
<div id="update_oai_preset" class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-save"></i></div><div class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-pencil"></i></div>
<div id="new_oai_preset" class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-circle-plus"></i></div></div></div></div></div></div>
<div id="respective-ranges-and-temps" class="width100p">
<div id="range_block_openai" style="display:block"><div class="range-block"><label class="checkbox_label" inert=""><input id="oai_max_context_unlocked" type="checkbox" checked inert="" autocomplete="off"><span>解锁上下文长度</span></label><div class="toggle-description justifyLeft" id="oai_max_context_unlocked_description"><span>AI可见的最大上下文长度</span></div></div><div class="range-block"><div class="range-block-title"><span id="openai_max_context_label">上下文长度（以词符数计）</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="openai_max_context" value="8192" max="16384" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="openai_max_context_counter" value="8192" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="openai_max_tokens_label">最大回复长度（以词符数计）</span></div><div class="wide100p"><input type="number" id="openai_max_tokens" class="text_pole" value="2048" inert="" autocomplete="off"></div></div><div class="range-block"><div class="range-block-title"><span id="n_openai_label">每次生成多个备选回复</span></div><div class="wide100p"><input type="number" id="n_openai" class="text_pole" value="1" inert="" autocomplete="off"></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="stream_toggle" type="checkbox" checked inert="" autocomplete="off"><span>流式传输</span></label><div class="toggle-description justifyLeft" id="stream_toggle_description"><span>随着回复的生成，逐词逐句地显示结果。</span><br><span>当此选项关闭时，回复将在完成后一次性显示。</span></div></div><div class="range-block"><div class="range-block-title"><span id="temp_openai_label">温度</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="temp_openai" value="0.85" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="temp_counter_openai" value="0.85" inert="" autocomplete="off"></div></div><small id="temp_openai_description" class="range-input-description">控制词符选择的随机性。</small></div><div class="range-block"><div class="range-block-title"><span id="freq_pen_openai_label">频率惩罚</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="freq_pen_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="freq_pen_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="pres_pen_openai_label">存在惩罚</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="pres_pen_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="pres_pen_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="top_k_openai_label">Top K</span><i class="fa-solid fa-circle-info opacity50p" id="top_k_openai_description"></i></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_k_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_k_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="top_p_openai_label">Top P</span><i class="fa-solid fa-circle-info opacity50p" id="top_p_openai_description"></i></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_p_openai" value="0.95" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_p_counter_openai" value="0.95" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="repetition_penalty_openai_label">重复惩罚</span></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="repetition_penalty_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="repetition_penalty_counter_openai" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="min_p_openai_label">Min P</span><i class="fa-solid fa-circle-info opacity50p" id="min_p_openai_description"></i></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="min_p_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="min_p_counter_openai" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title"><span id="top_a_openai_label">Top A</span><i class="fa-solid fa-circle-info opacity50p" id="top_a_openai_description"></i></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_a_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_a_counter_openai" inert="" autocomplete="off"></div></div></div><div class="inline-drawer m-t-1 wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b><span id="quick_prompts_label">快速提示词编辑</span></b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content" style="display:block"><div class="range-block m-t-1"><div class="justifyLeft"><span id="main_prompt_quick_edit_textarea_label">主要</span></div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="main_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="justifyLeft"><span id="nsfw_prompt_quick_edit_textarea_label">辅助的</span></div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="nsfw_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="justifyLeft"><span id="jailbreak_prompt_quick_edit_textarea_label">后续历史指令</span></div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="jailbreak_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div></div></div><div class="inline-drawer wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b><span id="utility_prompts_label">实用提示词</span></b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="impersonation_prompt_textarea_label">AI帮答提示词</span>
<div id="impersonation_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="impersonation_prompt_textarea_description">用于AI帮答功能的提示词</div><div class="wide100p"><textarea id="impersonation_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="wi_format_textarea_label">世界信息格式模板</span>
<div id="wi_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="wi_format_textarea_description"><span>在插入提示词之前包裹激活的世界信息条目。</span><span>使用</span><code>{0}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="wi_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="scenario_format_textarea_label">场景格式模板</span>
<div id="scenario_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="scenario_format_textarea_description"><span>使用</span><code>{{scenario}}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="scenario_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="personality_format_textarea_label">角色设定格式模板</span>
<div id="personality_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="personality_format_textarea_description"><span>使用</span><code>{{personality}}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="personality_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="group_nudge_prompt_textarea_label">群聊推进提示词模板</span>
<div id="group_nudge_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="group_nudge_prompt_textarea_description"><span>在群聊记录的末尾发送，以强制特定角色回复。</span></div><div class="wide100p"><textarea id="group_nudge_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="newchat_prompt_textarea_label">新聊天</span>
<div id="newchat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="newchat_prompt_textarea_description"><span>设置在聊天历史的开头，表示新的聊天即将开始。</span></div><div class="wide100p"><textarea id="newchat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="newgroupchat_prompt_textarea_label">新群聊</span>
<div id="newgroupchat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="newgroupchat_prompt_textarea_description"><span>设置在聊天记录的开头，表示新的群聊即将开始。</span></div><div class="wide100p"><textarea id="newgroupchat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="newexamplechat_prompt_textarea_label">新示例聊天</span>
<div id="newexamplechat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="newexamplechat_prompt_textarea_description"><span>设置在对话示例的开头，以表明新的示例聊天即将开始。</span></div><div class="wide100p"><textarea id="newexamplechat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span id="continue_nudge_prompt_textarea_label">继续推进</span>
<div id="continue_nudge_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft" id="continue_nudge_prompt_textarea_description"><span>当按下继续按钮时在聊天记录的末尾设置。</span></div><div class="wide100p"><textarea id="continue_nudge_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title justifyLeft"><span id="send_if_empty_textarea_label">替换空消息</span></div><div class="toggle-description justifyLeft" id="send_if_empty_textarea_description"><span>当文本框为空时，发送此文本而不是空白。</span></div><div class="wide100p"><textarea id="send_if_empty_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div></div></div><div class="range-block"><div class="range-block-title justifyLeft"><span id="seed_openai_label">种子</span></div><div class="toggle-description justifyLeft" id="seed_openai_description">设置此值以得到确定性结果。使用 -1 表示随机种子。</div><div class="wide100p"><input type="number" id="seed_openai" class="text_pole" inert="" autocomplete="off"></div></div></div></div>
<div id="advanced-ai-config-block" class="width100p">
<div id="openai_settings" style="display:block"><div class=""><div class="inline-drawer wide100p flexFlowColumn"><div class="inline-drawer-toggle inline-drawer-header"><div class="flex-container alignItemsCenter"><b><span id="character_names_label">角色名称行为</span></b><span class="opacity50p fa-solid fa-circle-info"></span><small class="flexBasis100p">(<span id="character_names_display"></span>)</small></div><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_none" inert="" autocomplete="off"><span>不导入</span><small class="flexBasis100p">不添加角色名称前缀。在群聊中可能导致错误行为，谨慎勾选。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_default" inert="" autocomplete="off"><span>默认</span><small class="flexBasis100p">群聊和过去的角色除外。否则，请确保在提示词中提供了姓名。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_completion" inert="" autocomplete="off"><span>补全对象</span><small class="flexBasis100p">适用限制：仅限拉丁字母数字和下划线。不适用于所有补全源，尤其是：Claude、MistralAI、Google。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_content" inert="" autocomplete="off"><span>消息内容</span><small class="flexBasis100p">在消息内容中添加角色名称。</small></label><input type="hidden" id="names_behavior" class="displayNone" inert="" autocomplete="off"></div></div><div class="inline-drawer wide100p flexFlowColumn marginBot10"><div class="inline-drawer-toggle inline-drawer-header"><div class="flex-container alignItemsCenter"><b><span id="continue_postfix_label">继续后缀</span></b><span class="opacity50p fa-solid fa-circle-info"></span><small class="flexBasis100p">(<span id="continue_postfix_display"></span>)</small></div><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_none" inert="" autocomplete="off"><span>不导入</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_space" inert="" autocomplete="off"><span>空格</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_newline" inert="" autocomplete="off"><span>换行</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_double_newline" inert="" autocomplete="off"><span>双换行</span></label><input type="hidden" id="continue_postfix" class="displayNone" inert="" autocomplete="off"></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="continue_prefill" type="checkbox" inert="" autocomplete="off"><span>继续预填充</span></label><div class="toggle-description justifyLeft" id="continue_prefill_description"><span>继续发送的是作为助手角色的最后一条消息，而不是带有指示的系统消息。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="squash_system_messages" type="checkbox" inert="" autocomplete="off"><span>压缩系统消息</span></label><div class="toggle-description justifyLeft" id="squash_system_messages_description"><span>将连续的系统消息合并为一条（不包括示例对话），可能会提高一些模型的连贯性。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="use_sysprompt" type="checkbox" inert="" autocomplete="off"><span><span>使用系统提示词</span></span></label><div class="toggle-description justifyLeft marginBot5" id="use_sysprompt_description"><span>为支持的模型发送系统提示词。如果禁用，则用户消息将添加到提示词的开头。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="claude_fast_mode" type="checkbox" inert="" autocomplete="off"><span><span>快速模式</span></span></label><div class="toggle-description justifyLeft marginBot5" id="claude_fast_mode_description"><span>快速模式通常按较高费率计费。部分模型可能仍以标准速度运行，并按标准费率计费。</span></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_enable_web_search" type="checkbox" inert="" autocomplete="off"><span>启用联网搜索</span></label><div class="flexBasis100p toggle-description justifyLeft" id="openai_enable_web_search_description"><span>使用后端提供的联网搜索功能。</span><b>收费，每个提示词会多收 $0.02。</b></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_function_calling" type="checkbox" inert="" autocomplete="off"><span>启用函数调用</span>
<div id="openai_function_calling_supported"><i class="icon-supported fa-solid fa-circle-check"></i><i class="icon-unsupported fa-solid fa-circle-exclamation"></i></div></label><div class="flexBasis100p toggle-description justifyLeft" id="openai_function_calling_description"><span>允许使用</span><a inert="">功能工具</a>。<span>可以被各种扩展利用来提供附加功能。</span><strong>当提示词后处理没有选择工具时不支持。</strong></div>
<div id="tool_call_recurse_limit_block" class="range-block wide100p"><div class="range-block-title"><small><span id="tool_call_recurse_limit_label">工具调用递归限制</span></small><div class="fa-solid fa-circle-info opacity50p margin5" id="tool_call_recurse_limit_description"></div></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="tool_call_recurse_limit" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="tool_call_recurse_limit_counter" inert="" autocomplete="off"></div></div><label class="checkbox_label flexWrap widthFreeExpand marginTop10" inert=""><input id="strip_old_tool_calls" type="checkbox" inert="" autocomplete="off"><span>剥离旧函数调用结果</span><div class="fa-solid fa-circle-info opacity50p margin5" id="strip_old_tool_calls_description"></div></label></div></div><div class="range-block"><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert="">交错思维</label><select id="tool_reasoning_mode" inert=""><option>已禁用</option><option>自上一条用户消息起</option><option>活动工具链</option></select></div></div><div class="toggle-description justifyLeft" id="tool_reasoning_mode_description"><span>发送前面助手轮次的推理并附在工具调用请求中，以维持交错思维上下文。</span></div>
<div id="openrouter_interleaved_thinking_disabled_hint" class="toggle-description justifyLeft" style="display:none;"><em>启用“请求思维链”以使用交错思维。</em></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_media_inlining" type="checkbox" inert="" autocomplete="off"><span>发送内联媒体</span><div class="flex-container">
<div id="openai_image_inlining_supported"><i class="icon-supported fa-solid fa-image"></i><i class="icon-unsupported fa-solid fa-image"></i></div>
<div id="openai_video_inlining_supported"><i class="icon-supported fa-solid fa-film"></i><i class="icon-unsupported fa-solid fa-film"></i></div>
<div id="openai_audio_inlining_supported"><i class="icon-supported fa-solid fa-music"></i><i class="icon-unsupported fa-solid fa-music"></i></div></div></label>
<div id="image_inlining_hint" class="flexBasis100p toggle-description justifyLeft"><span>如果模型支持，就可以在提示词中发送媒体文件。</span><strong>视频必须在 20MB 以下且时长不超过1分钟。</strong><strong>音频必须小于 20 MB。</strong></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert="">图片画质</label><select id="openai_inline_image_quality" inert=""><option>自动</option><option>低</option><option>高</option></select></div></div></div>
<div id="request_images_block" class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="openai_request_images" type="checkbox" inert="" autocomplete="off"><span><span>请求返回图片</span><i class="opacity50p fa-solid fa-circle-info"></i></span></label><div class="toggle-description justifyLeft marginBot5" id="openai_request_images_description"><span>允许模型返回图片附件。</span><em>与以下功能不兼容：函数调用、联网搜索、系统提示词。</em></div>
<div id="request_images_settings" class="flex-container wide100p textAlignCenter"><div class="flex1"><label inert=""><small>分辨率</small></label><select id="request_image_resolution" class="text_pole" inert=""><option>自动</option><option>1K</option><option>2K</option><option>4K</option></select></div><div class="flex1"><label inert=""><small>长宽比</small></label><select id="request_image_aspect_ratio" class="text_pole" inert=""><option>自动</option><option>1:1</option><option>9:16</option><option>16:9</option><option>3:4</option><option>4:3</option><option>3:2</option><option>2:3</option><option>5:4</option><option>4:5</option><option>21:9</option></select></div></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="openai_show_thoughts" type="checkbox" inert="" autocomplete="off"><span>请求思维链</span></label><div class="toggle-description justifyLeft marginBot5" id="openai_show_thoughts_description"><span>允许模型返回其思维过程。</span><strong>此设置只影响思维链是否可见。</strong></div></div>
<div id="openai_reasoning_effort_block" class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert=""><span id="openai_reasoning_effort_label">推理强度</span><a class="opacity50p fa-solid fa-circle-question" id="openai_reasoning_effort_docs" aria-label="Docs" inert=""></a></label><select id="openai_reasoning_effort" inert=""><option>自动</option><option>极低</option><option>低</option><option>中</option><option>高</option><option>极高</option><option>最高</option></select><div class="toggle-description justifyLeft marginBot5">推理强度按高、极高、最高依次递增。各提供商适配器会将项目档位映射到上游最接近的受支持值。自动不会发送推理强度参数。</div><div class="toggle-description justifyLeft marginBot5">DeepSeek V4 选项：自动不会发送推理强度字段；极低和低会请求 low 推理强度；中等到极高会请求 high 推理强度；最高会请求 max 推理强度。</div><div class="toggle-description justifyLeft marginBot5">Z.AI GLM-5.3 及之后的模型始终开启思考：极低和低会请求 low 推理强度；中等到极高会请求 high 推理强度；最高会请求 max 推理强度。GLM-5.2 接受完整的推理强度列表。</div><strong class="toggle-description justifyLeft marginBot5">
                                                Request model reasoning = Off with Reasoning Effort = Minimum disables reasoning entirely on models that support that, but can cause errors with some models.
                                            </strong><div class="toggle-description justifyLeft marginBot5">Claude 选项：旧式思维链会将推理强度映射为词符预算。自适应思维链会在模型支持时保留极高和最高档位。自动使用模型默认值；Claude 5 模型默认启用思维链。</div><div class="toggle-description justifyLeft marginBot5"><span>Gemini 3 及以后的模型使用推理强度等级。模型不支持的选项会改用它支持的等级，例如极低改为低、最高改为高。自动使用模型默认值。</span><br><span>将最大回复空间的一部分分配给思维链（仅 2.5 Flash / 2.5 Pro 模型）（极低：0/128词符，低：10%，中：25%，高：50%，最高：24576/32768词符），最低1024词符。选择“自动”会让模型自己决定。</span></div></div></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert=""><span>长度</span></label><select id="openai_verbosity" inert=""><option>自动</option><option>低</option><option>中</option><option>高</option></select><div class="toggle-description justifyLeft marginBot5">限制模型回复的长度。</div><strong class="toggle-description justifyLeft marginBot5">
                                                On Opus 4.6 / Sonnet 4.6, a non-automatic Reasoning Effort takes precedence over Verbosity.
                                            </strong></div></div><div class="range-block"><div class="wide100p"><div class="flex-container alignItemsCenter"><span id="claude_assistant_prefill_text">AI预填</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><textarea id="claude_assistant_prefill" class="text_pole textarea_compact autoSetHeight" placeholder="以如下内容开始Claude的回答..." inert="" autocomplete="off"></textarea><div class="flex-container alignItemsCenter"><span id="claude_assistant_impersonation_text">AI帮答预填</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><textarea id="claude_assistant_impersonation" class="text_pole textarea_compact autoSetHeight" placeholder="以如下内容开始Claude的回答..." inert="" autocomplete="off"></textarea></div>
<div id="claude_function_prefill_warning"><i class="fa-solid fa-circle-info"></i><span>Prefills won't work when function calling is enabled and any tools are registered.</span></div></div></div><div class="range-block m-t-1">
<div id="logit_bias_openai" class="range-block-title openai_restorable"><span id="openai_logit_bias_preset_label">Logit 偏置</span></div><div class="toggle-description justifyLeft" id="openai_logit_bias_preset_description"><span>有助于禁止或加强某些单词的使用</span><span>确认使用以下工具进行词符解析</span><a inert="">分词器</a>。</div><div class="openai_logit_bias_preset_form"><select id="openai_logit_bias_preset" inert=""></select><i id="openai_logit_bias_new_preset" class="menu_button fa-solid fa-plus"></i><i id="openai_logit_bias_import_preset" class="menu_button fa-solid fa-file-import"></i><i id="openai_logit_bias_export_preset" class="menu_button fa-solid fa-file-export"></i><i id="openai_logit_bias_delete_preset" class="menu_button fa-solid fa-trash-can"></i></div><div class="inline-drawer wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b><span id="openai_logit_bias_label">查看/编辑偏置预设</span></b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content">
<div id="openai_logit_bias_new_entry" class="menu_button wide100p flex-container justifyCenter">添加偏置条目</div><div class="openai_logit_bias_list"></div><div class="m-t-1"><small><i class="fa-solid fa-lightbulb"></i><span>大多数词符都有一个前导空格。</span></small></div></div></div></div><div class="range-block m-b-1">
<div id="completion_prompt_manager"></div></div></div></div></div></div></div></div>
<div id="sys-settings-button" class="drawer"><div class="drawer-toggle drawer-header">
<div id="API-status-top" class="drawer-icon fa-solid fa-plug-circle-exclamation fa-fw closedIcon"></div></div></div>
<div id="advanced-formatting-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-font fa-fw closedIcon"></div></div></div>
<div id="WI-SP-button" class="drawer"><div class="drawer-toggle drawer-header">
<div id="WIDrawerIcon" class="drawer-icon fa-solid fa-book-atlas fa-fw closedIcon "></div></div></div>
<div id="user-settings-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-user-cog fa-fw closedIcon"></div></div></div>
<div id="backgrounds-button" class="drawer">
<div id="backgrounds-drawer-toggle" class="drawer-toggle drawer-header"><div class="drawer-icon fa-solid fa-panorama fa-fw closedIcon"></div></div></div>
<div id="extensions-settings-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-cubes fa-fw closedIcon"></div></div></div>
<div id="persona-management-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-face-smile fa-fw closedIcon"></div></div></div>
<div id="rightNavHolder" class="drawer">
<div id="unimportantYes" class="drawer-toggle drawer-header">
<div id="rightNavDrawerIcon" class="drawer-icon fa-solid fa-address-card fa-fw __RIGHT__Icon"></div></div><nav id="right-nav-panel" class="drawer-content __RIGHT__Drawer fillRight">
<div id="right-nav-panelheader" class="fa-solid fa-grip drag-grabber"></div>
<div id="CharListButtonAndHotSwaps" class="flex-container flexnowrap"><div class="flexFlowColumn flex-container">
<div id="rm_button_panel_pin_div" class="alignitemsflexstart tt-control-shell"><input type="checkbox" id="rm_button_panel_pin" class="sr-only" aria-label="Lock character panel" inert="" autocomplete="off"><label class="panel_pin_label not_focusable" inert=""><div class="fa-solid unchecked fa-unlock right_menu_button"></div><div class="fa-solid checked fa-lock right_menu_button"></div></label></div><button class="right_menu_button fa-solid fa-list-ul" id="rm_button_characters" type="button" inert=""></button></div>
<div id="HotSwapWrapper" class="alignitemscenter flex-container margin0auto wide100p"><div class="hotswap avatars_inline scroll-reset-container expander"></div></div></div>
<div id="rm_PinAndTabs">
<div id="right-nav-panel-tabs" class="">
<div id="rm_button_selected_ch" class="tt-control-shell interactable"><button type="button" class="sr-only" hidden inert=""></button><h2 id="selected_character_label"></h2></div>
<div id="result_info" class="flex-container" style="display: none;">
<div id="result_info_text"><div><strong id="result_info_total_tokens"><span>正在计算...</span></strong><span>用户设定词符数</span></div><div><small>
                                        (<span id="result_info_permanent_tokens"></span><span>恒定的</span>)
                                    </small></div></div><a id="chartokenwarning" class="right_menu_button fa-solid fa-triangle-exclamation" inert=""></a><i class="fa-solid fa-ranking-star right_menu_button rm_stats_button"></i><button id="hideCharPanelAvatarButton" class="fa-solid fa-eye right_menu_button" type="button" inert=""></button></div></div></div><div class="scrollableInner">
<div id="rm_characters_block" class="right_menu" style="display:flex">
<div id="charListFixedTop">
<div id="rm_button_bar"><button id="rm_button_create" class="menu_button fa-solid fa-user-plus" type="button" inert=""></button>
<div id="character_import_button" class="menu_button fa-solid fa-file-import"></div>
<div id="external_import_button" class="menu_button fa-solid fa-cloud-arrow-down"></div><button id="rm_button_group_chats" class="menu_button fa-solid fa-users-gear" type="button" inert=""></button>
<div id="rm_buttons_container"></div><select id="character_sort_order" class="flex1 text_pole textarea_compact" inert=""><option hidden>搜索</option><option>搜索</option><option>Z-A</option><option>最新</option><option>最旧</option><option>收藏夹</option><option selected>最近</option><option>最多聊天</option><option>最少聊天</option><option>最多词符</option><option>最少词符</option><option>随机</option></select><button type="button" id="rm_button_search" class="right_menu_button fa-fw fa-solid fa-search" inert=""></button></div>
<div id="form_character_search_form"><input id="character_search_bar" aria-label="Search characters" class="text_pole textarea_compact width100p" type="search" placeholder="搜索…" inert="" autocomplete="off"></div><div class="rm_tag_controls"><div class="tags rm_tag_filter"></div><div class="tags rm_tag_bogus_drilldown"></div></div></div>
<div id="rm_print_characters_pagination"><button type="button" id="charListGridToggle" class="fa-solid fa-table-cells-large menu_button" inert=""></button><button type="button" id="bulkEditButton" aria-label="Bulk edit characters" class="fa-solid fa-edit menu_button bulkEditButton" inert=""></button><button type="button" id="bulkMoreButton" class="fa-solid fa-ellipsis menu_button bulkEditOptionElement" style="display: none;" inert=""></button>
<div id="bulkSelectedCount" role="status" class="bulkEditOptionElement paginationjs-nav"><span></span><span class="sr-only"></span></div><button type="button" id="bulkSelectAllButton" class="fa-solid fa-check-double menu_button bulkEditOptionElement bulkSelectAllButton" style="display: none;" inert=""></button><button type="button" id="bulkDeleteButton" class="fa-solid fa-trash menu_button bulkEditOptionElement bulkDeleteButton" style="display: none;" inert=""></button></div>
<div id="rm_print_characters_block" class="flexFlowColumn" role="list"><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="0"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">江屿</span><small class="ch_additional_info character_version">v1.0</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">迟到的夏日来信</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">海边</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="1"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">夏禾</span><small class="ch_additional_info character_version">v1.1</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">雨天的咖啡馆</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">旧友</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="2"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">南枝</span><small class="ch_additional_info character_version">v1.2</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">花店开门之前</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">花店</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="3"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">明川</span><small class="ch_additional_info character_version">v1.3</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">山间邮局</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">旅行</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="4"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">小满</span><small class="ch_additional_info character_version">v1.4</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">阳光下的小镇书屋</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">日常</span></span></div></div></div><div class="tt-control-shell interactable character_select entity_block flex-container wide100p alignitemsflexstart" role="listitem" id="" chid="5"><button type="button" class="sr-only" inert=""></button><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">林岚</span><small class="ch_additional_info character_version">v1.5</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">最后一班夜航船</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">夜航</span></span></div></div></div></div></div></div></nav></div></div>
<div id="sheld">
<div id="sheldheader" class="fa-solid fa-grip drag-grabber"></div>
<div id="chat">
<div class="mes" role="group" mesid="0" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#0</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:16</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p><em>他把装着橘子汽水的纸袋搁在长椅上，抬头看了看海面。</em></p><p><q>等灯塔再亮一次，就闭上眼睛。</q></p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" role="group" mesid="1" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#1</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:17</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p>为什么呀？你不会又把冰汽水往我脸上贴吧。</p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" role="group" mesid="2" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#2</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:18</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p><em>他笑了，从背后伸出手，掌心躺着一枚小小的白色贝壳。</em></p><p><q>这次不捉弄你。听听看，里面有没有潮声？</q></p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" role="group" mesid="3" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#3</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:19</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p>好像真的有。</p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" role="group" mesid="4" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#4</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:20</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p><em>晚风吹过，纸袋轻轻响了一声。</em></p><p><q>那就把这片海也带回家吧。</q></p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" role="group" mesid="5" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#5</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:21</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p>好呀。那你呢？</p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" role="group" mesid="6" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" aria-label="Select message" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#6</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="mes_header_info flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:22</small><small class="mes_generation_info mes_generation_ttft"></small><small class="mes_generation_info mes_generation_rate"></small><small class="mes_generation_info mes_generation_cache"></small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_tool_calls" hidden></div><div class="mes_text"><p><em>远处的灯塔又亮了。</em></p><p><q>我的那一枚，等你下次来的时候给我。</q></p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div></div>
<div id="form_sheld">
<div id="dialogue_del_mes">
<div id="dialogue_del_mes_ok" class="menu_button">删除</div>
<div id="dialogue_del_mes_cancel" class="menu_button">取消</div></div>
<div id="send_form" class="__INPUT__"><span id="chat_generation_status" class="sr-only" role="status"></span>
<div id="file_form" class="wide100p displayNone"><div class="file_attached"><i class="fa-solid fa-file-alt"></i><span class="file_name">File Name</span><span class="file_size">File Size</span><button id="file_form_reset" type="reset" class="menu_button" inert=""><i class="fa fa-times"></i></button></div></div>
<div id="nonQRFormItems">
<div id="leftSendForm" class="alignContentCenter">
<div id="options_button" class="fa-solid fa-bars interactable"></div><div id="extensionsMenuButton" class="fa-solid fa-wand-magic-sparkles interactable"></div></div><textarea id="send_textarea" class="mdHotkeys" aria-label="Chat message" placeholder="输入想发送的消息，或输入 /? 获取帮助" inert="" autocomplete="off"></textarea>
<div id="rightSendForm" class="alignContentCenter">
<div id="stscript_continue" class="stscript_btn stscript_continue"><i class="fa-solid fa-play"></i></div>
<div id="stscript_pause" class="stscript_btn stscript_pause"><i class="fa-solid fa-pause"></i></div>
<div id="stscript_stop" class="stscript_btn stscript_stop"><i class="fa-solid fa-stop"></i></div>
<div id="mes_stop" class="mes_stop interactable"><i class="fa-solid fa-circle-stop"></i></div>
<div id="mes_impersonate" class="fa-solid fa-user-secret interactable displayNone"></div>
<div id="mes_continue" class="fa-fw fa-solid fa-arrow-right interactable displayNone"></div>
<div id="send_but" class="fa-solid fa-paper-plane interactable"></div></div></div></div></div></div>
</body>
`,a=`/* Local native preview only, derived from TauriTavern 2.5.1. AGPL-3.0; see NOTICE.md and LICENSE. */

/* css/fontawesome.min.css */
/*!
 * Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com
 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)
 * Copyright 2024 Fonticons, Inc.
 */
.fa{font-family:var(--fa-style-family,"StarPort Symbols");font-weight:var(--fa-style,900)}.fa,.fa-brands,.fa-regular,.fa-solid,.fab,.far,.fas{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;display:var(--fa-display,inline-block);font-style:normal;font-variant:normal;line-height:1;text-rendering:auto}.fa-brands:before,.fa-regular:before,.fa-solid:before,.fa:before,.fab:before,.far:before,.fas:before{content:var(--fa)}.fa-classic,.fa-regular,.fa-solid,.far,.fas{font-family:"StarPort Symbols"}.fa-brands,.fab{font-family:"Font Awesome 6 Brands"}.fa-1x{font-size:1em}.fa-2x{font-size:2em}.fa-3x{font-size:3em}.fa-4x{font-size:4em}.fa-5x{font-size:5em}.fa-6x{font-size:6em}.fa-7x{font-size:7em}.fa-8x{font-size:8em}.fa-9x{font-size:9em}.fa-10x{font-size:10em}.fa-2xs{font-size:.625em;line-height:.1em;vertical-align:.225em}.fa-xs{font-size:.75em;line-height:.08333em;vertical-align:.125em}.fa-sm{font-size:.875em;line-height:.07143em;vertical-align:.05357em}.fa-lg{font-size:1.25em;line-height:.05em;vertical-align:-.075em}.fa-xl{font-size:1.5em;line-height:.04167em;vertical-align:-.125em}.fa-2xl{font-size:2em;line-height:.03125em;vertical-align:-.1875em}.fa-fw{text-align:center;width:1.25em}.fa-ul{list-style-type:none;margin-left:var(--fa-li-margin,2.5em);padding-left:0}.fa-ul>li{position:relative}.fa-li{left:calc(var(--fa-li-width, 2em)*-1);position:absolute;text-align:center;width:var(--fa-li-width,2em);line-height:inherit}.fa-border{border-radius:var(--fa-border-radius,.1em);border:var(--fa-border-width,.08em) var(--fa-border-style,solid) var(--fa-border-color,#eee);padding:var(--fa-border-padding,.2em .25em .15em)}.fa-pull-left{float:left;margin-right:var(--fa-pull-margin,.3em)}.fa-pull-right{float:right;margin-left:var(--fa-pull-margin,.3em)}.fa-beat{animation-name:fa-beat;animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,ease-in-out)}.fa-bounce{animation-name:fa-bounce;animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,cubic-bezier(.28,.84,.42,1))}.fa-fade{animation-name:fa-fade;animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1))}.fa-beat-fade,.fa-fade{animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s)}.fa-beat-fade{animation-name:fa-beat-fade;animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1))}.fa-flip{animation-name:fa-flip;animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,ease-in-out)}.fa-shake{animation-name:fa-shake;animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,linear)}.fa-shake,.fa-spin{animation-delay:var(--fa-animation-delay,0s);animation-direction:var(--fa-animation-direction,normal)}.fa-spin{animation-name:fa-spin;animation-duration:var(--fa-animation-duration,2s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,linear)}.fa-spin-reverse{--fa-animation-direction:reverse}.fa-pulse,.fa-spin-pulse{animation-name:fa-spin;animation-direction:var(--fa-animation-direction,normal);animation-duration:var(--fa-animation-duration,1s);animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-timing-function:var(--fa-animation-timing,steps(8))}@media (prefers-reduced-motion:reduce){.fa-beat,.fa-beat-fade,.fa-bounce,.fa-fade,.fa-flip,.fa-pulse,.fa-shake,.fa-spin,.fa-spin-pulse{animation-delay:-1ms;animation-duration:1ms;animation-iteration-count:1;transition-delay:0s;transition-duration:0s}}@keyframes fa-beat{0%,90%{transform:scale(1)}45%{transform:scale(var(--fa-beat-scale,1.25))}}@keyframes fa-bounce{0%{transform:scale(1) translateY(0)}10%{transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0)}30%{transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em))}50%{transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0)}57%{transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em))}64%{transform:scale(1) translateY(0)}to{transform:scale(1) translateY(0)}}@keyframes fa-fade{50%{opacity:var(--fa-fade-opacity,.4)}}@keyframes fa-beat-fade{0%,to{opacity:var(--fa-beat-fade-opacity,.4);transform:scale(1)}50%{opacity:1;transform:scale(var(--fa-beat-fade-scale,1.125))}}@keyframes fa-flip{50%{transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg))}}@keyframes fa-shake{0%{transform:rotate(-15deg)}4%{transform:rotate(15deg)}8%,24%{transform:rotate(-18deg)}12%,28%{transform:rotate(18deg)}16%{transform:rotate(-22deg)}20%{transform:rotate(22deg)}32%{transform:rotate(-12deg)}36%{transform:rotate(12deg)}40%,to{transform:rotate(0deg)}}@keyframes fa-spin{0%{transform:rotate(0deg)}to{transform:rotate(1turn)}}.fa-rotate-90{transform:rotate(90deg)}.fa-rotate-180{transform:rotate(180deg)}.fa-rotate-270{transform:rotate(270deg)}.fa-flip-horizontal{transform:scaleX(-1)}.fa-flip-vertical{transform:scaleY(-1)}.fa-flip-both,.fa-flip-horizontal.fa-flip-vertical{transform:scale(-1)}.fa-rotate-by{transform:rotate(var(--fa-rotate-angle,0))}.fa-stack{display:inline-block;height:2em;line-height:2em;position:relative;vertical-align:middle;width:2.5em}.fa-stack-1x,.fa-stack-2x{left:0;position:absolute;text-align:center;width:100%;z-index:var(--fa-stack-z-index,auto)}.fa-stack-1x{line-height:inherit}.fa-stack-2x{font-size:2em}.fa-inverse{color:var(--fa-inverse,#fff)}

.fa-0{--fa:"\\30"}.fa-trash-alt,.fa-trash-can{--fa:"\\f2ed"}.fa-file-alt,.fa-file-lines,.fa-file-text{--fa:"\\f15c"}.fa-flag-checkered{--fa:"\\f11e"}.fa-pencil,.fa-pencil-alt{--fa:"\\f303"}.fa-bars,.fa-navicon{--fa:"\\f0c9"}.fa-film{--fa:"\\f008"}.fa-lightbulb{--fa:"\\f0eb"}.fa-circle-exclamation,.fa-exclamation-circle{--fa:"\\f06a"}.fa-chevron-circle-down,.fa-circle-chevron-down{--fa:"\\f13a"}.fa-flag{--fa:"\\f024"}.fa-ghost{--fa:"\\f6e2"}.fa-paint-brush,.fa-paintbrush{--fa:"\\f1fc"}.fa-lock{--fa:"\\f023"}.fa-edit,.fa-pen-to-square{--fa:"\\f044"}.fa-eye-slash{--fa:"\\f070"}.fa-chevron-up{--fa:"\\f077"}.fa-bookmark{--fa:"\\f02e"}.fa-bullhorn{--fa:"\\f0a1"}.fa-expand-arrows-alt,.fa-maximize{--fa:"\\f31e"}.fa-unlock{--fa:"\\f09c"}.fa-image{--fa:"\\f03e"}.fa-compress-arrows-alt,.fa-minimize{--fa:"\\f78c"}.fa-check-circle,.fa-circle-check{--fa:"\\f058"}.fa-circle-stop,.fa-stop-circle{--fa:"\\f28d"}.fa-arrow-right-to-file,.fa-file-import{--fa:"\\f56f"}.fa-pause{--fa:"\\f04c"}.fa-address-card,.fa-contact-card,.fa-vcard{--fa:"\\f2bb"}.fa-cloud-arrow-down,.fa-cloud-download,.fa-cloud-download-alt{--fa:"\\f0ed"}.fa-atlas,.fa-book-atlas{--fa:"\\f558"}.fa-language{--fa:"\\f1ab"}.fa-arrow-right{--fa:"\\f061"}.fa-poll-h,.fa-square-poll-horizontal{--fa:"\\f682"}.fa-circle-question,.fa-question-circle{--fa:"\\f059"}.fa-code-branch{--fa:"\\f126"}.fa-panorama{--fa:"\\e209"}.fa-eye{--fa:"\\f06e"}.fa-floppy-disk,.fa-save{--fa:"\\f0c7"}.fa-user-cog,.fa-user-gear{--fa:"\\f4fe"}.fa-trash{--fa:"\\f1f8"}.fa-cubes{--fa:"\\f1b3"}.fa-user-secret{--fa:"\\f21b"}.fa-table-cells-large,.fa-th-large{--fa:"\\f009"}.fa-paperclip{--fa:"\\f0c6"}.fa-circle-info,.fa-info-circle{--fa:"\\f05a"}.fa-check-double{--fa:"\\f560"}.fa-sliders,.fa-sliders-h{--fa:"\\f1de"}.fa-stop{--fa:"\\f04d"}.fa-ellipsis,.fa-ellipsis-h{--fa:"\\f141"}.fa-chain,.fa-link{--fa:"\\f0c1"}.fa-play{--fa:"\\f04b"}.fa-font{--fa:"\\f031"}.fa-magnifying-glass,.fa-search{--fa:"\\f002"}.fa-chevron-down{--fa:"\\f078"}.fa-list-dots,.fa-list-ul{--fa:"\\f0ca"}.fa-ranking-star{--fa:"\\e561"}.fa-copy{--fa:"\\f0c5"}.fa-grip,.fa-grip-horizontal{--fa:"\\f58d"}.fa-add,.fa-plus{--fa:"\\2b"}.fa-close,.fa-multiply,.fa-remove,.fa-times,.fa-xmark{--fa:"\\f00d"}.fa-photo-film,.fa-photo-video{--fa:"\\f87c"}.fa-chevron-left{--fa:"\\f053"}.fa-chevron-right{--fa:"\\f054"}.fa-face-smile,.fa-smile{--fa:"\\f118"}.fa-clock-rotate-left,.fa-history{--fa:"\\f1da"}.fa-arrow-right-from-file,.fa-file-export{--fa:"\\f56e"}.fa-music{--fa:"\\f001"}.fa-plug-circle-exclamation{--fa:"\\e55d"}.fa-chain-broken,.fa-chain-slash,.fa-link-slash,.fa-unlink{--fa:"\\f127"}.fa-file-circle-plus{--fa:"\\e494"}.fa-user-plus{--fa:"\\f234"}.fa-check{--fa:"\\f00c"}.fa-exclamation-triangle,.fa-triangle-exclamation,.fa-warning{--fa:"\\f071"}.fa-paper-plane{--fa:"\\f1d8"}.fa-users-cog,.fa-users-gear{--fa:"\\f509"}
.fa-sr-only,.fa-sr-only-focusable:not(:focus),.sr-only,.sr-only-focusable:not(:focus){position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}

/* css/solid.min.css */
/*!
 * Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com
 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)
 * Copyright 2024 Fonticons, Inc.
 */
:host,:root{--fa-style-family-classic:"StarPort Symbols";--fa-font-solid:normal 900 1em/1 "StarPort Symbols"}.fa-solid,.fas{font-weight:900}

/* style.css */
@charset "UTF-8";


















:root {
    interpolate-size: allow-keywords;
    --doc-height: 100vh;
    --transparent: rgba(0, 0, 0, 0);

    --black30a: rgba(0, 0, 0, 0.3);
    --black50a: rgba(0, 0, 0, 0.5);
    --black60a: rgba(0, 0, 0, 0.6);
    --black70a: rgba(0, 0, 0, 0.7);
    --black90a: rgba(0, 0, 0, 0.9);
    --black100: rgba(0, 0, 0, 1);

    --white20a: rgba(255, 255, 255, 0.2);
    --white30a: rgba(255, 255, 255, 0.3);
    --white50a: rgba(255, 255, 255, 0.5);
    --white60a: rgba(255, 255, 255, 0.6);
    --white70a: rgba(255, 255, 255, 0.7);
    --white100: rgba(255, 255, 255, 1);

    --grey10: rgb(25, 25, 25);
    --grey30: rgb(75, 75, 75);
    --grey50: rgb(125, 125, 125);
    --grey5020a: rgba(125, 125, 125, 0.2);
    --grey5050a: rgba(125, 125, 125, 0.5);
    --grey70: rgb(175, 175, 175);
    --grey75: rgb(190, 190, 190);

    --grey30a: rgba(50, 50, 50, 0.3);
    --grey7070a: rgba(175, 175, 175, 0.7);

    --fullred: rgba(255, 0, 0, 1);
    --crimson70a: rgba(100, 0, 0, 0.7);
    --crimson-hover: rgba(150, 50, 50, 0.5);
    --okGreen70a: rgba(0, 100, 0, 0.7);
    --cobalt30a: rgba(100, 100, 255, 0.3);
    --greyCAIbg: rgb(36, 36, 37);
    --ivory: rgb(220, 220, 210);
    --golden: rgb(248, 211, 0);
    --warning: rgba(255, 0, 0, 0.9);
    --active: rgb(88, 182, 0);
    --preferred: rgb(244, 67, 54);

    --interactable-outline-color: var(--white100);
    --interactable-outline-color-faint: var(--white20a);

    --reasoning-body-color: var(--SmartThemeEmColor);
    --reasoning-em-color: color-mix(in srgb, var(--SmartThemeEmColor) 67%, var(--SmartThemeBlurTintColor) 33%);
    --reasoning-saturation: 0.5;



    --SmartThemeBodyColor: rgb(220, 220, 210);
    --SmartThemeEmColor: rgb(145, 145, 145);
    --SmartThemeUnderlineColor: rgb(188, 231, 207);
    --SmartThemeQuoteColor: rgb(225, 138, 36);

    --SmartThemeBlurTintColor: rgba(23, 23, 23, 1);
    --SmartThemeChatTintColor: rgba(23, 23, 23, 1);
    --SmartThemeUserMesBlurTintColor: rgba(0, 0, 0, 0.3);
    --SmartThemeBotMesBlurTintColor: rgba(60, 60, 60, 0.3);
    --SmartThemeBlurStrength: calc(var(--blurStrength) * 1px);
    --SmartThemeShadowColor: rgba(0, 0, 0, 0.5);
    --SmartThemeBorderColor: rgba(0, 0, 0, 0.5);
    --SmartThemeCheckboxBgColorR: 220;
    --SmartThemeCheckboxBgColorG: 220;
    --SmartThemeCheckboxBgColorB: 210;
    --SmartThemeCheckboxTickColorValue: calc(((((var(--SmartThemeCheckboxBgColorR) * 299) + (var(--SmartThemeCheckboxBgColorG) * 587) + (var(--SmartThemeCheckboxBgColorB) * 114)) / 1000) - 128) * -1000);
    --SmartThemeCheckboxTickColor: rgb(var(--SmartThemeCheckboxTickColorValue),
            var(--SmartThemeCheckboxTickColorValue),
            var(--SmartThemeCheckboxTickColorValue));


    --sheldWidth: 50vw;


    --fontScale: 1;
    --mainFontSize: calc(var(--fontScale) * 15px);
    --mainFontFamily: "Noto Sans", sans-serif;
    --monoFontFamily: 'Noto Sans Mono', 'Courier New', Consolas, monospace;


    --blurStrength: 10;


    --shadowWidth: 2;


    --bottomFormBlockPadding: calc(var(--mainFontSize) / 2.5);
    --bottomFormIconSize: calc(var(--mainFontSize) * 1.9);
    --bottomFormBlockSize: calc(var(--bottomFormIconSize) + var(--bottomFormBlockPadding));


    --topBarIconSize: calc(var(--mainFontSize) * 2);
    --topBarBlockSize: calc(var(--topBarIconSize) + var(--topBarBlockPadding));
    --topBarBlockPadding: calc(var(--mainFontSize) / 3);
    --top-settings-holder-max-z-index: 4005;


    --tt-drawer-hidden-clip: inset(0 0 100% 0);
    --tt-drawer-hidden-translate: none;
    --tt-drawer-easing: ease-in-out;


    --tt-inset-top: env(safe-area-inset-top, 0px);
    --tt-inset-right: env(safe-area-inset-right, 0px);
    --tt-inset-left: env(safe-area-inset-left, 0px);
    --tt-inset-bottom: env(safe-area-inset-bottom, 0px);
    --tt-viewport-bottom-inset: var(--tt-inset-bottom);


    --tool-cool-color-picker-btn-bg: transparent;
    --tool-cool-color-picker-btn-border-color: transparent;

    --mes-right-spacing: 30px;

    --avatar-base-height: 50px;
    --avatar-base-width: 50px;
    --avatar-base-border-radius: 2px;
    --avatar-base-border-radius-round: 50%;
    --avatar-base-border-radius-rounded: 10px;
    --inline-avatar-small-factor: 0.6;

    --animation-duration: 125ms;
    --animation-duration-2x: calc(var(--animation-duration) * 2);
    --animation-duration-3x: calc(var(--animation-duration) * 3);
    --animation-duration-slow: var(--animation-duration-3x);
}

* {
    box-sizing: border-box;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
    -moz-osx-font-smoothing: grayscale;
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
}

@supports (height: 100dvh) {
    :root { --doc-height: 100dvh; }
}

html {

    -webkit-backface-visibility: hidden;
}

body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    background-color: var(--SmartThemeBlurTintColor);
    background-repeat: no-repeat;
    background-attachment: fixed;
    background-size: cover;
    font-family: var(--mainFontFamily);
    font-size: var(--mainFontSize);
    color: var(--SmartThemeBodyColor);
    overflow: hidden;
    color-scheme: only light;
}

::-webkit-scrollbar {
    width: 0.7rem;
    scrollbar-gutter: stable;
}

::-webkit-scrollbar-track {
    cursor: default;
}

::-webkit-scrollbar-track:hover {

    background-color: rgba(126, 126, 126, 0.2);
}

::-webkit-scrollbar-thumb {
    cursor: grab;
}

::-webkit-scrollbar-thumb:active {
    cursor: grabbing;
}

.scrollY {
    overflow-y: auto !important;
}

::-webkit-scrollbar-thumb:vertical {
    background-color: var(--grey7070a);
    box-shadow: inset 0 0 0 1px var(--black50a);
    border-radius: 10px;
    background-clip: content-box;
    border: 2px solid transparent;
    min-height: 40px;
}

body.movingUI ::-webkit-scrollbar-thumb:vertical {
    border-top: 20px solid transparent;
}

::-webkit-scrollbar-thumb:horizontal {
    background-color: var(--grey7070a);
    box-shadow: inset 0 0 0 1px var(--black50a);
    border-radius: 10px;
    background-clip: content-box;
    border: 2px solid transparent;
    min-width: 40px;
}

::-webkit-scrollbar-corner {
    background-color: transparent;
}

table.responsiveTable {
    width: 100%;
    margin: 10px 0;
}

.responsiveTable tr {
    display: flex;
}

.responsiveTable,
.responsiveTable th,
.responsiveTable td {
    flex: 1;
    border: 1px solid;
    border-collapse: collapse;
    word-break: break-all;
    padding: 5px;
}

.hidden,
.hiddenByScroll {
    visibility: hidden !important;
}

.animated {
    -webkit-animation-duration: var(--animation-duration, 3s) !important;
    animation-duration: var(--animation-duration, 3s) !important;
    -webkit-animation-fill-mode: both !important;
    animation-fill-mode: both !important;
    box-shadow: inset 0 0 5px var(--SmartThemeQuoteColor);
}

.flash {
    animation-name: flash;
}

.has_hover_label .label_icon {
    transition: opacity var(--animation-duration) ease, max-width var(--animation-duration) ease;
}

.has_hover_label .label {
    transition: opacity var(--animation-duration-slow) ease, max-width var(--animation-duration-slow) ease;

    margin-left: -5px;
}

.has_hover_label .label_icon,
.has_hover_label .label {
    transition-delay: var(--animation-duration-slow);
}

.has_hover_label.fast .label_icon,
.has_hover_label.fast .label {
    transition-delay: var(--animation-duration);
}

.has_hover_label .label_icon,
.has_hover_label:hover .label {
    opacity: 1;
    max-width: 100px;
}

.has_hover_label:hover .label_icon,
.has_hover_label .label {
    opacity: 0;
    max-width: 0;
    overflow: hidden;
}



.interactable {
    border-radius: 5px;
}


.interactable:focus-visible {
    outline: 1px solid var(--interactable-outline-color);
}


.tag.interactable:focus-visible {
    outline-offset: -1px;
}


select:focus-visible,
input:focus-visible,
textarea:focus-visible {
    outline: 1px solid var(--interactable-outline-color-faint);
}

input[type='checkbox']:focus-visible {
    outline: 1px solid var(--interactable-outline-color);
}


.dragover {
    filter: brightness(1.1) saturate(1.0);
    outline: 3px dashed var(--SmartThemeBorderColor);
    animation: pulse 0.5s infinite alternate;
}

.dragover.no_animation {
    animation: none;
}

.tokenItemizingSubclass {
    font-size: calc(var(--mainFontSize) * 0.8);
    color: var(--SmartThemeEmColor);
}

.tokenItemizingMaintext {
    font-size: calc(var(--mainFontSize) * 0.8);
}

.tokenGraph {
    border-radius: 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    max-height: 100%;
    overflow: hidden;
}

.fa-solid::before,
.fa-regular::before {
    vertical-align: middle;
    text-align: center;
}

.fa-lock.right_menu_button,
.fa-unlock.right_menu_button {
    padding: 2px 4px;
}

.text_muted {
    font-size: calc(var(--mainFontSize) - 0.2em);
    color: var(--SmartThemeBodyColor);
    opacity: 0.7;
}

.mes[is_system="true"][ch_name="SillyTavern System"] .mes_text br {
    display: none;
}

.mes[is_system="true"] .avatar {
    opacity: 0.9;
    filter: grayscale(25%);
}

.mes_text table,
.mes_reasoning table {
    border-spacing: 0;
    border-collapse: collapse;
    margin-bottom: 10px;
}

.mes_text td,
.mes_text th,
.mes_reasoning td,
.mes_reasoning th {
    border: 1px solid;
    border-collapse: collapse;
    padding: 0.25em;
}

.mes_text p,
.mes_reasoning p {
    margin-top: 0;
    margin-bottom: 10px;
}

.mes_text p:last-child,
.mes_reasoning p:last-child {
    margin-bottom: 0;
}

.mes_text li tt,
.mes_reasoning li tt {
    display: inline-block;
}

.mes_text ol,
.mes_text ul,
.mes_reasoning ol,
.mes_reasoning ul {
    margin-top: 5px;
    margin-bottom: 5px;
}

.mes_text br,
.mes_bias br,
.mes_reasoning br {
    content: ' ';
}

.mes_bias {
    display: block;
    font-size: calc(var(--mainFontSize) - 0.1rem);
    font-weight: 500;
    color: var(--SmartThemeQuoteColor);
}

.mes_reasoning {
    display: block;
    border-left: 2px solid var(--reasoning-body-color);
    border-radius: 2px;
    padding: 5px;
    padding-left: 14px;
    margin-bottom: 0.5em;
    overflow-y: auto;
    color: hsl(from var(--reasoning-body-color) h calc(s * var(--reasoning-saturation)) l);
}

.mes_reasoning_details {
    margin-right: var(--mes-right-spacing);
}

.mes_reasoning_details .mes_reasoning_summary {
    list-style: none;
    margin-right: calc(var(--mes-right-spacing) * -1);
}

.mes_reasoning_details summary::-webkit-details-marker {
    display: none;
}

.mes_reasoning *:last-child {
    margin-bottom: 0;
}

.mes_reasoning_header_block {
    flex-grow: 1;
}

.mes_reasoning_header {
    cursor: pointer;
    position: relative;
    user-select: none;
    margin: 0.5em 2px;
    padding: 7px 14px;
    padding-right: calc(0.7em + 14px);
    border-radius: 5px;
    background-color: var(--grey30);
    font-size: calc(var(--mainFontSize) * 0.9);
    align-items: baseline;
}

.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_header {
    cursor: default;
}


.mes_reasoning_header>.icon-svg {
    display: none;
}

@supports not selector(:has(*)) {
    .mes_reasoning_details {
        display: none !important;
    }
}

.mes_bias:empty,
.mes:not(.reasoning) .mes_reasoning_details,
.mes_reasoning_details:not([open]) .mes_reasoning_actions,
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning,
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning_header,
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning_actions .mes_button:not(.edit_button),
.mes_reasoning_details:not(:has(.reasoning_edit_textarea)) .mes_reasoning_actions .edit_button,
.mes_block:has(.edit_textarea):has(.reasoning_edit_textarea) .mes_reasoning_actions,
.mes.reasoning:has(.mes_reasoning_details[data-has-content="true"]) .mes_edit_add_reasoning,
.mes:has(.mes_reasoning_details .reasoning_edit_textarea) .mes_edit_add_reasoning,
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_arrow,
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning,
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_copy {
    display: none;
}

.mes[data-reasoning-state="hidden"] .mes_edit_add_reasoning {
    background-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 33%, var(--SmartThemeBlurTintColor) 66%);
}


#chat:not([data-show-hidden-reasoning="true"]) .mes_reasoning_details:not([data-has-content="true"]):not(:has(.reasoning_edit_textarea)) {
    display: none;
}

.mes_reasoning_details .mes_reasoning_arrow {
    position: absolute;
    top: 50%;
    right: 7px;
    transform: translateY(-50%);
    font-size: calc(var(--mainFontSize) * 0.7);
    width: calc(var(--mainFontSize) * 0.7);
    height: calc(var(--mainFontSize) * 0.7);
}

.mes_reasoning_details:not([open]) .mes_reasoning_arrow {
    transform: translateY(-50%) rotate(180deg);
}

.mes_reasoning_summary>span {
    margin-left: 0.5em;
}

.mes_text i,
.mes_text em {
    color: var(--SmartThemeEmColor);
}

.mes_reasoning i,
.mes_reasoning em {
    color: hsl(from var(--reasoning-em-color) h calc(s * var(--reasoning-saturation)) l);
}

.mes_text q i,
.mes_text q em {
    color: inherit;
}

.mes_reasoning q i,
.mes_reasoning q em {
    color: hsl(from var(--SmartThemeQuoteColor) h calc(s * var(--reasoning-saturation)) l);
}

.mes_text u {
    color: var(--SmartThemeUnderlineColor);
}

.mes_reasoning u {
    color: hsl(from var(--SmartThemeUnderlineColor) h calc(s * var(--reasoning-saturation)) l);
}

.mes_text q {
    color: var(--SmartThemeQuoteColor);
}

.mes_reasoning q {
    color: hsl(from var(--SmartThemeQuoteColor) h calc(s * var(--reasoning-saturation)) l);
}

.mes_text font[color] em,
.mes_text font[color] i,
.mes_text font[color] u,
.mes_text font[color] q,
.mes_reasoning font[color] em,
.mes_reasoning font[color] i,
.mes_reasoning font[color] u,
.mes_reasoning font[color] q {
    color: inherit;
}

.mes_text rp {
    display: block;
}

.mes_text blockquote,
.mes_reasoning blockquote {
    border-left: 3px solid var(--SmartThemeQuoteColor);
    padding-left: 10px;
    background-color: var(--black30a);
    margin: 0;
}

.mes_text strong em,
.mes_text strong,
.mes_text h2,
.mes_text h1,
.mes_reasoning strong em,
.mes_reasoning strong,
.mes_reasoning h2,
.mes_reasoning h1 {
    font-weight: bold;
}

.mes_text pre code,
.mes_reasoning pre code,
:where(.mes_tool_calls) pre code {
    position: relative;
    display: block;
    overflow-x: auto;
    padding: 1em;
}

.mes_text img:not(.mes_img),
.mes_reasoning img:not(.mes_img) {
    max-width: 100%;
    max-height: var(--doc-height);
}

.mes_reasoning_details[data-state="thinking"] .mes_reasoning .text_segment,
.mes_text .text_segment {
    animation-name: fade-in;
    animation-timing-function: ease-in-out;

    animation-duration: 300ms;
}

.mes .mes_timer,
.mes .mesIDDisplay,
.mes .tokenCounterDisplay {
    cursor: default;
    opacity: 0.7;
    font-size: calc(var(--mainFontSize) * 0.9);
    font-weight: 600;
    text-align: center;
}

.mes_translate,
.sd_message_gen,
.mes_ghost,
.mes_narrate {
    display: none;
}

.mes[is_system="true"] .mes_hide {
    display: none;
}

.mes[is_system="false"] .mes_unhide {
    display: none;
}

.mes[is_system="true"] .mes_ghost {
    display: flex;
}

.mes .mes_media_gallery,
.mes .mes_media_list {
    display: none;
}

.mes[data-media-display="gallery"] .mes_media_gallery,
.mes[data-media-display="list"] .mes_media_list {
    display: flex;
}

small {
    color: var(--SmartThemeBodyColor);
    opacity: 0.7;
}

.mes.smallSysMes {
    padding: 5px !important;
    font-size: calc(var(--mainFontSize)* 0.9);
    text-align: center;
}

.mes.smallSysMes pre {
    text-align: initial;
    word-break: break-all;
    margin-top: 5px;
}

.mes.smallSysMes summary {
    cursor: pointer;
}

.mes.smallSysMes .mes_text p:last-child {
    margin: 0;
}

.mes.smallSysMes .mes_text {
    padding: 0 !important;
    text-align: center;
}

.mes.smallSysMes .mes_block {
    margin-right: unset !important;
}

.mes.smallSysMes:not(:has(.edit_textarea)) .ch_name {
    display: none;
}

.mes.smallSysMes[data-message-role="tool"]:not(:has(.edit_textarea)) .ch_name {
    display: flex;
    position: absolute;
    inset-block-start: 5px;
    inset-inline-end: 5px;
    min-height: 0;
    z-index: 1;
}

.mes.smallSysMes[data-message-role="tool"]:not(:has(.edit_textarea)) .ch_name > .mes_header_info {
    display: none;
}

.mes.smallSysMes[data-message-role="tool"] .mes_buttons > :not(.mes_edit) {
    display: none;
}

.mes.smallSysMes[data-message-role="tool"] .mes_text > details > summary {
    padding-inline-end: 2em;
}

.mes.smallSysMes .mesAvatarWrapper {
    display: none;
    height: unset;
    min-height: unset;
}

.mes_tool_calls {
    margin-bottom: 0.75em;
    padding-bottom: 0.5em;
    border-bottom: 1px solid var(--SmartThemeBorderColor);
    font-size: calc(var(--mainFontSize) * 0.9);
}

.mes_tool_calls summary,
.mes.toolCall summary {
    cursor: pointer;
}

.toolInvocationList,
.toolInvocation {
    display: grid;
    gap: 5px;
    margin-top: 8px;
    text-align: left;
}

.toolInvocation + .toolInvocation {
    padding-top: 10px;
    border-top: 1px solid var(--SmartThemeBorderColor);
}

.toolInvocationLabel {
    opacity: 0.7;
}

.toolInvocation pre {
    margin: 0;
}

code {
    font-family: var(--monoFontFamily);
    white-space: pre-wrap;

    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    background-color: var(--black70a);
    padding: 0 3px;

    line-height: var(--mainFontSize);
    color: var(--white70a);
}

kbd {
    display: inline-block;
    padding: 2px 4px;
    font-family: var(--monoFontFamily);
    white-space: nowrap;

    background-color: rgba(255, 255, 255, 0.9);
    color: #333;
    border: 1px solid #b4b4b4;
    border-radius: 3px;
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.2), 0 2px 0 0 rgba(255, 255, 255, 0.7) inset;
    font-size: 90%;
    line-height: 1;
}

samp {
    display: block;
    font-family: var(--monoFontFamily);
    white-space: pre-wrap;
    text-align: start;
    justify-content: left;
}

hr {
    background-image: linear-gradient(90deg, var(--transparent), var(--SmartThemeBodyColor), var(--transparent));
    margin: 5px 0;
    height: 1px;
    min-height: 1px;
    border: 0;
    opacity: 0.2;
}

#version_display {
    padding: 5px;
    opacity: 0.8;
}



#top-bar {
    width: var(--sheldWidth);
    margin: 0 auto;
    left: 0;
    right: 0;
    display: inline-block;
    height: var(--bottomFormBlockSize);
    position: absolute;

    box-shadow: 0 2px 20px 0 var(--black70a);
    backdrop-filter: blur(var(--SmartThemeBlurStrength));
    background-color: var(--SmartThemeBlurTintColor);
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));
    z-index: 3005;
}

#sheld {
    display: flex;
    flex-direction: column;

    height: calc(100vh - var(--topBarBlockSize) - 1px);
    height: calc(100dvh - var(--topBarBlockSize) - 1px);
    max-height: calc(100dvh - var(--topBarBlockSize) - 1px);
    overflow-x: hidden;

    position: absolute;
    left: calc((100vw - var(--sheldWidth))/2);
    left: calc((100dvw - var(--sheldWidth))/2);
    top: var(--topBarBlockSize);
    margin: 0 auto;
    left: 0;
    right: 0;
    z-index: 30;
    min-height: 100px;
    min-width: 100px;
    width: var(--sheldWidth);
}

.drag-grabber {
    position: absolute;

    margin: 0px 5px;
    color: var(--SmartThemeBodyColor);
    z-index: 2000;
    text-align: center;

    vertical-align: middle;
    right: 0px;
    top: 0px;
    opacity: 0.5;
    cursor: grab;

    cursor: -moz-grab;
    cursor: -webkit-grab;
    display: none;
    filter: drop-shadow(0px 0px 0px black);
    transition: all var(--animation-duration-2x);
    font-size: calc(var(--mainFontSize)*1.3);
}

.drag-grabber:hover {
    opacity: 1;
}

body .panelControlBar {
    position: absolute;
    right: 5px;
    top: 5px;
    z-index: 2000;
    min-width: 55px;
    justify-content: flex-end;
    gap: 0px;
    transition: all var(--animation-duration-2x);
}

.zoomed_avatar .panelControlBar {
    opacity: 0;
}

.zoomed_avatar:hover .panelControlBar {
    opacity: 1;
}

.panelControlBar .drag-grabber {
    position: unset;
}

#sheldheader:active {
    cursor: grabbing;
    cursor: -moz-grabbing;
    cursor: -webkit-grabbing;
}

.pull-tab {
    height: 10px;
    width: 10px;
    background-color: var(--SmartThemeEmColor);
    position: absolute;
    bottom: 0px;
    right: 0px;
    pointer-events: none;
    z-index: 2001;
}

#chat {
    max-height: calc(100vh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));
    overflow-x: hidden;
    padding-bottom: 0;
    overflow-y: scroll;
    display: flex;
    bottom: 10px;

    backdrop-filter: blur(var(--SmartThemeBlurStrength));
    background-color: var(--SmartThemeChatTintColor);
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
    flex-direction: column;
    z-index: 30;
    flex-grow: 1;
}

#form_sheld {
    white-space: nowrap;
    width: 100%;
    margin: 1px auto 0 auto;
    z-index: 30;
}


#chat[data-tt-text-focus]:focus-within ~ #form_sheld {
    display: none;
}


@media only screen and (min-width: 1024px) and (-webkit-min-device-pixel-ratio: 2) and (pointer: fine) {
    #form_sheld {
        margin-bottom: 4px;
    }
}

#send_form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    width: 100%;
    margin: 0 auto 0 auto;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 0 0 10px 10px;
    background-color: var(--SmartThemeBlurTintColor);
    backdrop-filter: blur(var(--SmartThemeBlurStrength));
}



#nonQRFormItems {
    padding: 0;
    border: 0;
    position: relative;
    background-position: center;
    display: flex;
    flex-direction: row;
    column-gap: 5px;
    font-size: var(--bottomFormIconSize);
    order: 25;
    width: 100%;
}

#leftSendForm,
#rightSendForm {
    display: flex;
    flex-wrap: wrap;
}

#leftSendForm {
    order: 1;
    padding-left: 2px;

}

#rightSendForm {
    order: 3;
    padding-right: 2px;
}

#rightSendForm>div:not(.mes_stop),
#leftSendForm>div {
    width: var(--bottomFormBlockSize);
    height: var(--bottomFormBlockSize);
    margin: 0;
    border: none;
    cursor: pointer;
    opacity: 0.7;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: opacity var(--animation-duration-2x);
}

#rightSendForm>div:hover,
#leftSendForm>div:hover {
    opacity: 1;
    filter: brightness(1.2);
}

#send_but {
    order: 2;
}

#mes_continue {
    order: 1;
}

#mes_impersonate {
    order: 1;
}

#send_form .mes_stop {
    display: none;
    order: 2;
    padding-right: 2px;
    place-self: center;
    cursor: pointer;
    transition: var(--animation-duration-2x);
    opacity: 0.7;
}


#form_sheld.isExecutingCommandsFromChatInput {

    #send_but,
    #mes_continue {
        visibility: hidden;
        width: 0;
        height: 0;
        opacity: 0;
    }

    #rightSendForm>div:not(.mes_send).stscript_btn {

        &.stscript_pause,
        &.stscript_stop {
            display: flex;
        }
    }

    &.script_paused {
        #rightSendForm>div:not(.mes_send).stscript_btn {
            &.stscript_pause {
                display: none;
            }

            &.stscript_continue {
                display: flex;
            }
        }
    }
}

@supports not selector(&) {
    .stscript_btn {
        display: none;
    }
}

#rightSendForm>div:not(.mes_send) {
    &.stscript_btn {
        padding-right: 2px;
        place-self: center;
        cursor: pointer;
        transition: var(--animation-duration-2x);
        opacity: 1;
        display: none;

        &.stscript_pause>.fa-solid {
            background-color: rgb(146, 190, 252);
        }

        &.stscript_continue>.fa-solid {
            background-color: rgb(146, 190, 252);
        }

        &.stscript_stop>.fa-solid {
            background-color: rgb(215, 136, 114);
        }

        >.fa-solid {
            --toastInfoColor: #2F96B4;
            --progColor: rgba(0, 128, 0, 0.839);
            border-radius: 35%;
            border: 0 solid var(--progColor);
            aspect-ratio: 1 / 1;
            display: flex;
            color: rgb(24 24 24);
            font-size: 0.5em;
            height: var(--bottomFormIconSize);
            justify-content: center;
            align-items: center;
            box-shadow:
                0 0 0 var(--progColor),
                0 0 0 var(--progColor);
        }
    }
}

#options_button {
    width: var(--bottomFormBlockSize);
    height: var(--bottomFormBlockSize);
    font-size: var(--bottomFormIconSize);
    margin: 0;
    border: none;
    position: relative;
    opacity: 0.7;
    cursor: pointer;
    z-index: 2001;
    margin-left: 10px;
    padding: 0;
    transition: var(--animation-duration-2x);
    display: flex;
    align-items: center;
    order: 2;
}

.font-family-reset {
    font-family: var(--mainFontFamily);
    font-size: var(--mainFontSize);
    font-weight: 400;
}

#options,
#extensionsMenu,
.popup .popper-modal {
    display: flex;
    z-index: 29999;
    background-color: var(--SmartThemeBlurTintColor);
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));
    backdrop-filter: blur(var(--SmartThemeBlurStrength));
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
    flex-flow: column;
    border-radius: 10px;
    padding: 2px;
}

#extensionsMenu,
.options-content {
    padding: 2px;
}

.options-content,
.list-group {
    overflow: hidden;
    display: block;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    z-index: 2000;
    font-size: calc(var(--mainFontSize) * 1.1);
}

#extensionsMenu,
#options .options-content {
    max-height: calc(100vh - calc(2 * var(--bottomFormBlockSize) + 10px));
    max-height: calc(100dvh - calc(2 * var(--bottomFormBlockSize) + 10px));
    overflow-y: auto;
}

.options-content i,
.extensionsMenuExtensionButton {
    height: 20px;
    width: 20px;
    font-size: calc(var(--mainFontSize) * 1.1);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
}

.options-content hr {
    margin: 0;
    padding: 0;
    border-top: 1px solid var(--SmartThemeBorderColor);
    background: none;
}

#extensionsMenuButton {
    order: 4;
    padding: 1px;
}

.options-content a,
#extensionsMenu>.extension_container>div,
#extensionsMenu>div:not(.extension_container),
.list-group>div,
.list-group .list-group-item,
#sd_dropdown .list-group span {
    color: var(--SmartThemeBodyColor);
    padding: 5px 5px;
    padding-bottom: 5px;
    text-decoration: none;
    display: flex;
    column-gap: 10px;
    cursor: pointer;
    align-items: baseline;
}

#extensionsMenu>.extension_container>div,
#extensionsMenu>div:not(.extension_container),
.options-content a,
.list-group-item {
    opacity: 0.5;
}

#extensionsMenu>.extension_container>div:hover,
#extensionsMenu>div:not(.extension_container):hover,
.options-content a:hover,
.list-group-item:hover {
    opacity: 1;
}

.options-content a div:first-child {
    min-width: 20px;
}

.options-content span {
    vertical-align: middle;
}

.auto_hide {
    content-visibility: auto;
}

@supports (content-visibility: auto) and (contain-intrinsic-block-size: auto 200px) {

    #chat > .mes {
        contain-intrinsic-block-size: auto 200px;
    }


    #chat > .mes:not([data-tt-chat-end]) {
        content-visibility: auto;
        flex-shrink: 0;
    }
}

#chat[data-tt-chat-surface="bounded"] {
    overflow-anchor: none;
}

#chat[data-tt-chat-surface="bounded"] > .mes {
    content-visibility: visible;
    contain-intrinsic-block-size: none;
    flex-shrink: 0;
}

#chat[data-tt-chat-surface="bounded"] > tt-chat-spacer {
    display: block;
    width: 100%;
    min-height: 0;
    flex: 0 0 auto;
    pointer-events: none;
}

#chat[data-tt-chat-surface="bounded"][data-tt-chat-bootstrap="true"] > .mes,
#chat[data-tt-chat-surface="bounded"][data-tt-chat-bootstrap="true"] > tt-chat-spacer {
    visibility: hidden;
}

.mes {
    display: flex;
    align-items: flex-start;
    padding: 10px 10px 0 10px;
    margin-top: 0;
    width: 100%;
    color: var(--SmartThemeBodyColor);
    position: relative;
}

#chat .mes.selected {

    background-color: rgb(102, 0, 0);
}

#chat .style-pins {
    visibility: hidden;
    position: fixed;
    left: -9999px;
    top: -9999px;
    width: 0;
    height: 0;
    opacity: 0;
    pointer-events: none;
}

.mes q:before,
.mes q:after {
    content: '';

}

.last_mes {
    margin-bottom: 0 !important;

}

.last_mes:has(.mes_text:empty):has(.mes_reasoning_details) .mes_reasoning:not(:empty) {
    margin-bottom: var(--mes-right-spacing);
}



.mes {
    --swipeCounterHeight: 15px;
    --swipeCounterMargin: 5px;
}



.slide {
    animation: slide calc(var(--slide-mes-x-duration, var(--animation-duration, 125ms))) ease-in-out forwards;
    -webkit-animation: slide calc(var(--slide-mes-x-duration, var(--animation-duration, 125ms))) ease-in-out forwards;
    will-change: transform;
}

.swipe_right,
.swipe_left {
    width: 25px;
    height: 25px;
    opacity: 0.3;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    grid-row-start: 2;
    font-size: 20px;
    cursor: pointer;
    align-self: center;
    pointer-events: auto;
}

.swipe_left {
    position: absolute;
    bottom: calc(var(--swipeCounterHeight) + var(--swipeCounterMargin));
    flex-flow: column;
}

.swipeRightBlock {
    position: absolute;
    right: 0;
    bottom: 0;
    pointer-events: none;
}

.swipe_picker_header {
    position: sticky;
    top: 0;
    z-index: 1;
}

.swipe_picker_popup .popup-body,
.swipe_picker_popup .popup-content {
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
}

.swipes-counter {
    opacity: 0.3;
    color: var(--SmartThemeBodyColor);
    font-size: 12px;
    padding: 0 5px;
    font-family: var(--mainFontFamily);
    font-weight: 400;
    align-self: center;
    min-width: 40px;
    display: flex;
    justify-content: center;
    margin-bottom: var(--swipeCounterMargin);
    height: var(--swipeCounterHeight);
    pointer-events: auto;
}


body.swipeAllMessages .mes:not(.last_mes) .swipes-counter {

    opacity: 0.3;
    display: flex;
}

.swipes-counter.swipe-picker-enabled {
    cursor: pointer;
}

.swipes-counter.swipe-picker-enabled:hover,
.swipes-counter.swipe-picker-enabled:focus-visible,
body.swipeAllMessages .mes:not(.last_mes) .swipes-counter.swipe-picker-enabled:hover,
body.swipeAllMessages .mes:not(.last_mes) .swipes-counter.swipe-picker-enabled:focus-visible {
    opacity: 0.7;
}

.swipe_left {
    right: auto;
    left: 20px;
}

.swipe_right {
    right: 5px;
    align-self: center;
    display: flex;
}


.last_swipe :is(.swipes-counter, .swipe_right) {
    opacity: 0.7;


    transition-duration: calc(var(--animation-duration-2x) * 0.7/0.3);
}

.fade :is(.swipes-counter, .swipe_left, .swipe_right) {



    transition: opacity calc(var(--animation-duration) * 2) ease-in;


    @supports (transition-behavior: allow-discrete) {
        transition:
            opacity var(--animation-duration-2x) ease-in,
            display var(--animation-duration-2x) ease-in,
            visibility var(--animation-duration-2x) ease-in;
        transition-behavior: allow-discrete;
    }
}


body:not(.swipeAllMessages) .mes:not(.last_mes) :is(.swipe_left, .swipe_right, .swipes-counter),

.mes:not(.swipes_visible) .swipe_left,

.mes:not(.swipes_visible, .last_swipe) :is(.swipe_right),

body.hideAllSwipeButtons :is(.swipe_left, .swipe_right),
.swipes-counter[hidden],
.swipe_right[hidden],
.swipe_left[hidden] {

    opacity: 0 !important;

    visibility: hidden;

    interactivity: inert;
    pointer-events: none;
}

.ui-settings {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
}

#avatars-style .range-block-range,
#chat-display .range-block-range,
#sheld-width .range-block-range {
    display: flex;
    flex-direction: column;
}

.range-block-range-and-counter {
    flex: 1;
    flex-wrap: nowrap;
    display: flex;
}

.change_name {
    display: flex;
    flex-direction: row;
    gap: 5px;
}

.add_avatar {
    border: var(--avatar-base-border-radius) solid var(--SmartThemeBodyColor);
    margin: var(--avatar-base-border-radius);
    cursor: pointer;
    transition: filter var(--animation-duration) ease-in-out;
}

.add_avatar:hover {
    filter: drop-shadow(0px 0px 5px var(--SmartThemeQuoteColor));
}

.avatar {
    width: var(--avatar-base-width);
    height: var(--avatar-base-height);
    border-radius: var(--avatar-base-border-radius-round);
    border-style: none;
    flex: 1;
    transition: var(--animation-duration-2x);
}

.last_mes .mesAvatarWrapper {
    padding-bottom: var(--avatar-base-height);
}

.mes .avatar {
    cursor: pointer;
}

.hotswap {
    margin: 5px;
    justify-content: space-evenly;
}

#HotSwapWrapper {
    justify-content: space-evenly;
}

.avatar.interactable {
    opacity: 0.6;
}

.avatar.interactable:hover {
    opacity: 1;
    background-color: transparent !important;
    cursor: pointer;
}

.avatar.avatar_collage img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    border: 1px solid var(--SmartThemeBorderColor);
}

.avatar img {
    width: var(--avatar-base-width);
    height: var(--avatar-base-height);
    object-fit: cover;
    object-position: center center;
    border-radius: var(--avatar-base-border-radius-round);
    border: 1px solid var(--SmartThemeBorderColor);

    box-shadow: 0 0 5px var(--black50a);
}

.bogus_folder_select .avatar,
.character_select .avatar,
.avatars_inline .avatar {
    flex: unset;
}

.avatars_inline {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
    overflow: hidden;
    max-height: calc(var(--avatar-base-height) + 2 * var(--avatar-base-border-radius));
}

.bogus_folder_select .avatar {
    justify-content: center;
    background-color: var(--SmartThemeBlurTintColor);
    color: var(--SmartThemeBodyColor);
    outline-style: solid;
    outline-width: 1px;
    outline-color: var(--SmartThemeBorderColor);
}

.avatars_inline_small .avatar,
.avatars_inline_small .avatar img {
    width: calc(var(--avatar-base-width) * var(--inline-avatar-small-factor));
    height: calc(var(--avatar-base-height) * var(--inline-avatar-small-factor));
}

.avatars_inline_small {
    height: calc(var(--avatar-base-height) * var(--inline-avatar-small-factor) + 2 * var(--avatar-base-border-radius));
}

.bogus_folder_select:not(.folder_closed) .bogus_folder_avatars_block {
    opacity: 1 !important;
}

.avatars_inline .avatar {
    margin: calc(var(--avatar-base-border-radius));
}

.avatars_inline .avatar:last-of-type {
    margin-right: calc(var(--avatar-base-border-radius));
}

.avatars_multiline {
    max-height: fit-content;
    height: inherit;
}

.mes_block {
    padding-top: 0;
    padding-left: 10px;
    width: 100%;
    overflow-x: hidden;
    overflow-y: clip;
}

.mes_text,
.mes_reasoning {
    font-weight: 500;
    line-height: calc(var(--mainFontSize) + .5rem);
    max-width: 100%;
    overflow-wrap: anywhere;
}

.mes_text {
    padding-left: 0;
    padding-top: 5px;
    padding-bottom: 5px;
    padding-right: var(--mes-right-spacing);
}

.mes_text hr {
    opacity: 0.4;
}

.mes_text.inline_media:not(:has(.edit_textarea)) {
    display: none;
}

br {
    display: block;
    margin: 2px 0;
}

.tt-codemirror-editor[data-search-open] {
    min-height: 160px;
}

textarea {
    width: 100%;
    resize: vertical;
    display: block;
    background-color: var(--black30a);
    outline: none;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    color: var(--SmartThemeBodyColor);
    font-size: var(--mainFontSize);
    font-family: var(--mainFontFamily);
    padding: 5px 10px;
    max-height: 90vh;
    max-height: 90dvh;
}

textarea.autoSetHeight {
    max-height: 50vh;
    max-height: 50dvh;
    field-sizing: content;
}

input,
select,
button {
    font-family: var(--mainFontFamily), sans-serif;
    font-size: var(--mainFontSize);
    color: var(--SmartThemeBodyColor);
}

#send_textarea {
    min-height: calc(var(--bottomFormBlockSize) + 2px);
    height: calc(var(--bottomFormBlockSize) + 2px);
    max-height: 50vh;
    max-height: 50dvh;
    word-wrap: break-word;
    resize: vertical;
    display: block;
    background-color: rgba(255, 0, 0, 0);
    border: 0;
    box-shadow: none;
    padding: 6px;
    font-family: var(--mainFontFamily);
    line-height: calc(var(--mainFontSize) * 1.2);
    margin: 0;
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
    flex: 1;
    order: 3;
    field-sizing: content;

    --progColor: rgb(146, 190, 252);
    --progFlashColor: rgb(215, 136, 114);
    --progSuccessColor: rgb(81, 163, 81);
    --progErrorColor: rgb(189, 54, 47);
    --progAbortedColor: rgb(215, 136, 114);
    --progWidth: 3px;
    --progWidthClip: calc(var(--progWidth) + 2px);
    --prog: 0%;
    --progDone: 0;
    border-top: var(--progWidth) solid var(--progColor);
    clip-path: polygon(0% calc(var(--progDone) * var(--progWidthClip)),
            var(--prog) calc(var(--progDone) * var(--progWidthClip)),
            var(--prog) var(--progWidthClip),
            100% var(--progWidthClip),
            100% 100%,
            0% 100%);
    transition: clip-path var(--animation-duration-2x);
}

#send_textarea:placeholder-shown {
    overflow: hidden;
}

#send_textarea:focus-visible {

    outline: none;
}

#send_form:has(#send_textarea:focus-visible) {
    border-color: var(--interactable-outline-color-faint);
    outline: 1px solid var(--interactable-outline-color-faint);
}

#nonQRFormItems {
    --tt-chat-input-expand-hit-size: clamp(20px, calc(var(--bottomFormIconSize) * 0.68), 24px);
    --tt-chat-input-expand-mark-size: clamp(11px, calc(var(--bottomFormIconSize) * 0.42), 14px);
    --tt-chat-input-expand-stroke: clamp(1.5px, calc(var(--mainFontSize) * 0.11), 2px);
}

#send_textarea.tt-chat-input--has-expand {
    padding-right: calc(var(--tt-chat-input-expand-hit-size) + 5px);
}

.tt-chat-input-expand-corner {
    position: absolute;
    top: calc(var(--tt-chat-input-expand-top-offset, 0px) + max(4px, calc(var(--progWidth, 3px) + 3px)));
    right: calc(var(--tt-chat-input-expand-right-offset, 0px) + 6px);
    width: var(--tt-chat-input-expand-hit-size);
    height: var(--tt-chat-input-expand-hit-size);
    margin: 0;
    padding: 0;
    border: 0;
    color: var(--SmartThemeBodyColor);
    background: transparent;
    opacity: 0.52;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1;
    transition: opacity var(--animation-duration-2x);
}

.tt-chat-input-expand-corner[hidden] {
    display: none;
}

.tt-chat-input-expand-corner__mark {
    position: relative;
    width: var(--tt-chat-input-expand-mark-size);
    height: var(--tt-chat-input-expand-mark-size);
    pointer-events: none;
}

.tt-chat-input-expand-corner__mark::before,
.tt-chat-input-expand-corner__mark::after {
    content: '';
    position: absolute;
    width: 42%;
    height: 42%;
    border-color: currentColor;
    border-style: solid;
    border-radius: 1px;
}

.tt-chat-input-expand-corner__mark::before {
    top: 0;
    right: 0;
    border-width: var(--tt-chat-input-expand-stroke) var(--tt-chat-input-expand-stroke) 0 0;
}

.tt-chat-input-expand-corner__mark::after {
    bottom: 0;
    left: 0;
    border-width: 0 0 var(--tt-chat-input-expand-stroke) var(--tt-chat-input-expand-stroke);
}

.tt-chat-input-expand-corner:hover,
.tt-chat-input-expand-corner:focus-visible {
    opacity: 0.88;
    filter: brightness(1.2);
}

.tt-chat-input-expand-corner:focus-visible {
    outline: 1px solid var(--interactable-outline-color-faint);
    outline-offset: -2px;
}

.tt-chat-input-editor {
    --tt-chat-input-editor-margin: 16px;
    --tt-chat-input-editor-width: calc(100vw - var(--tt-chat-input-editor-margin) * 2);
    --tt-chat-input-editor-height: calc(var(--doc-height) - var(--tt-chat-input-editor-margin) * 2);

    width: min(920px, var(--tt-chat-input-editor-width));
    width: min(920px, calc(100dvw - var(--tt-chat-input-editor-margin) * 2));
    height: min(720px, var(--tt-chat-input-editor-height));
    max-width: min(920px, var(--tt-chat-input-editor-width));
    max-width: min(920px, calc(100dvw - var(--tt-chat-input-editor-margin) * 2));
    max-height: min(720px, var(--tt-chat-input-editor-height));
    min-width: min(560px, var(--tt-chat-input-editor-width));
    min-height: min(320px, var(--tt-chat-input-editor-height));
    margin: auto;
    padding: 0;
    color: var(--SmartThemeBodyColor);
    background-color: var(--SmartThemeBlurTintColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 8px;
    box-shadow: 0 0 16px var(--black70a);
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));
    overflow: hidden;
}

.tt-chat-input-editor::backdrop {
    background-color: var(--black50a);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
}

.tt-chat-input-editor__surface {
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.tt-chat-input-editor__header {
    flex: 0 0 auto;
    min-height: var(--bottomFormBlockSize);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 6px 4px 10px;
    border-bottom: 1px solid var(--SmartThemeBorderColor);
    background-color: var(--SmartThemeChatTintColor);
}

.tt-chat-input-editor__title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
    opacity: 0.9;
}

.tt-chat-input-editor__actions {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 6px;
}

.tt-chat-input-editor__button.menu_button {
    margin: 0;
    min-width: var(--bottomFormBlockSize);
    height: var(--bottomFormBlockSize);
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.tt-chat-input-editor__button--send.menu_button {
    filter: brightness(1.08);
}

.tt-chat-input-editor .tt-chat-input-editor__textarea {
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
    height: auto;
    margin: 0;
    padding: 12px;
    resize: none;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    background-color: transparent;
    line-height: 1.35;
    overflow: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
}

.tt-chat-input-editor .tt-chat-input-editor__textarea:focus-visible {
    outline: none;
}

@media screen and (max-width: 1000px) {
    .tt-chat-input-editor {
        min-width: 0;
        min-height: 0;
        margin: 0;
        border-radius: 0;
    }

    .tt-chat-input-editor__header {
        min-height: calc(var(--bottomFormBlockSize) + 4px);
        padding: 4px 6px 4px 8px;
    }

    .tt-chat-input-editor .tt-chat-input-editor__textarea {
        padding: 10px;
    }
}

#form_sheld.isExecutingCommandsFromChatInput.script_paused #send_textarea {
    animation-name: script_progress_pulse;
    animation-duration: 1500ms;
    animation-timing-function: ease-in-out;
    animation-delay: 0s;
    animation-iteration-count: infinite;
}

#form_sheld.script_success #send_textarea {
    border-top-color: var(--progSuccessColor);
}

#form_sheld.script_error #send_textarea {
    border-top-color: var(--progErrorColor);
}

#form_sheld.script_aborted #send_textarea {
    border-top-color: var(--progAbortedColor);
}

.autoComplete-wrap {
    --targetOffset: 0;
    --direction: column;
    --leftOffset: 1vw;
    --rightOffset: 1vw;
    display: flex;
    flex-direction: var(--direction);
    position: absolute;
    left: var(--leftOffset);
    right: var(--rightOffset);
    z-index: 10000;
    pointer-events: none;

    .autoComplete {
        pointer-events: all;
    }


    &.isFloating {
        --direction: row;
        left: 0;
        right: 0;

        &:before {
            content: "";
            flex: 0 1 calc(var(--targetOffset) * 1px);
            display: block;
            pointer-events: none;
        }

        .autoComplete {
            flex: 0 0 auto;
            width: 50vw;
        }


        &[data-macros-autocomplete-style="small"] .autoComplete {
            width: 33vw;
            max-width: 700px;
            min-width: 250px;
        }

        &:after {
            content: "";
            flex: 1 1 0;
            display: block;
            pointer-events: none;
        }
    }
}

.autoComplete-detailsWrap {
    --targetOffset: 0;
    --rightOffset: 1vw;
    --bottomOffset: 0;
    --leftOffset: 74vw;
    display: flex;
    flex-direction: column;
    position: absolute;
    top: 5vh;
    right: var(--rightOffset);
    bottom: var(--bottomOffset);
    left: var(--leftOffset);
    z-index: 10000;
    pointer-events: none;

    &:before {
        content: "";
        flex: 0 1 calc(var(--targetOffset) * 1px - 5vh);
        display: block;
    }

    .autoComplete-details {
        flex: 0 0 auto;
        max-height: 80vh;
        pointer-events: all;
    }

    &:after {
        content: "";
        flex: 1 1 0;
        display: block;
    }

    &.isFloating {
        flex-direction: row;
        left: 0;
        right: 0;

        .autoComplete-details {
            max-height: unset;
            width: 25vw;
        }


        &[data-macros-autocomplete-style="small"] .autoComplete-details {
            width: 33vw;
            max-width: 700px;
            min-width: 250px;
        }

        &[data-macros-autocomplete-style="small"] {
            &.left {
                &:before {
                    flex: 0 1 calc(var(--targetOffset) * 1px - 33vw);
                }

                &:after {
                    flex: 1 0 auto;
                    max-width: 33vw;
                }
            }

            &.right {
                &:before {
                    flex: 0 0 calc(var(--targetOffset) * 1px + 33vw);
                }
            }

            &.full {
                .autoComplete-details {
                    max-width: 33vw;
                }
            }
        }

        &.left {
            &:before {
                flex: 0 1 calc(var(--targetOffset) * 1px - 25vw);
            }

            &:after {
                flex: 1 0 auto;
                max-width: 50vw;
            }
        }

        &.right {
            &:before {
                flex: 0 0 calc(var(--targetOffset) * 1px + 50vw);
            }
        }

        &.full {
            &:before {
                content: "";
                flex: 0 1 calc(var(--targetOffset) * 1px);
                display: block;
            }

            .autoComplete-details {
                flex: 0 0 auto;
                max-width: 50vw;
                width: unset;
            }

            &:after {
                content: "";
                flex: 1 1 0;
                display: block;
            }
        }
    }
}


body[data-stscript-style="dark"] {
    --ac-style-color-border: rgba(69 69 69 / 1);
    --ac-style-color-background: rgba(32 32 32 / 1);
    --ac-style-color-text: rgba(204 204 204 / 1);
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);
    --ac-style-color-matchedText: rgba(108 171 251 / 1);
    --ac-style-color-selectedBackground: rgba(32 57 92 / 1);
    --ac-style-color-selectedText: rgba(255 255 255 / 1);
    --ac-style-color-notSelectableBackground: rgb(65, 78, 95);
    --ac-style-color-notSelectableText: rgba(255 255 255 / 1);
    --ac-style-color-hoveredBackground: rgba(43 45 46 / 1);
    --ac-style-color-hoveredText: rgba(204 204 204 / 1);
    --ac-style-color-argName: rgba(171 209 239 / 1);
    --ac-style-color-type: rgba(131 199 177 / 1);
    --ac-style-color-cmd: rgba(219 219 173 / 1);
    --ac-style-color-symbol: rgba(115 156 211 / 1);
    --ac-style-color-string: rgba(190 146 122 / 1);
    --ac-style-color-number: rgba(188 205 170 / 1);
    --ac-style-color-variable: rgba(131 193 252 / 1);
    --ac-style-color-variableLanguage: rgba(98 160 251 / 1);
    --ac-style-color-punctuation: rgba(242 214 48 / 1);
    --ac-style-color-punctuationL1: rgba(195 118 210 / 1);
    --ac-style-color-punctuationL2: rgba(98 160 251 / 1);
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);
    --ac-style-color-comment: rgba(122 151 90 / 1);
    --ac-style-color-keyword: rgba(182 137 190 / 1);
}

body[data-stscript-style="light"] {
    --ac-style-color-border: rgba(200 200 200 / 1);
    --ac-style-color-background: rgba(248 248 248 / 1);
    --ac-style-color-text: rgba(59 59 59 / 1);
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);
    --ac-style-color-matchedText: rgba(61 104 188 / 1);
    --ac-style-color-selectedBackground: rgba(232 232 232 / 1);
    --ac-style-color-selectedText: rgba(0 0 0 / 1);
    --ac-style-color-notSelectableBackground: rgba(232 232 232 / 1);
    --ac-style-color-notSelectableText: rgb(83, 83, 83);
    --ac-style-color-hoveredBackground: rgba(242 242 242 / 1);
    --ac-style-color-hoveredText: rgba(59 59 59 / 1);
    --ac-style-color-argName: rgba(16 24 125 / 1);
    --ac-style-color-type: rgba(80 127 152 / 1);
    --ac-style-color-cmd: rgba(113 94 43 / 1);
    --ac-style-color-symbol: rgba(36 37 249 / 1);
    --ac-style-color-string: rgba(139 31 24 / 1);
    --ac-style-color-number: rgba(76 132 91 / 1);
    --ac-style-color-variable: rgba(16 24 125 / 1);
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);
    --ac-style-color-comment: rgba(70 126 26 / 1);
    --ac-style-color-keyword: rgba(182 137 190 / 1);
}

body[data-stscript-style="theme"] {
    --ac-style-color-border: var(--SmartThemeBorderColor);
    --ac-style-color-background: var(--SmartThemeBlurTintColor);
    --ac-style-color-text: var(--SmartThemeEmColor);
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);
    --ac-style-color-matchedText: var(--SmartThemeQuoteColor);
    --ac-style-color-selectedBackground: color-mix(in srgb, rgb(128 128 128) 75%, var(--SmartThemeChatTintColor));
    --ac-style-color-selectedText: var(--SmartThemeBodyColor);
    --ac-style-color-notSelectableBackground: color-mix(in srgb, rgb(128 128 128) 50%, var(--SmartThemeChatTintColor));
    --ac-style-color-notSelectableText: var(--SmartThemeBodyColor);
    --ac-style-color-hoveredBackground: color-mix(in srgb, rgb(128 128 128) 30%, var(--SmartThemeChatTintColor));
    --ac-style-color-hoveredText: var(--SmartThemeEmColor);
    --ac-style-color-argName: rgba(171 209 239 / 1);
    --ac-style-color-type: rgba(131 199 177 / 1);
    --ac-style-color-cmd: rgba(219 219 173 / 1);
    --ac-style-color-symbol: rgba(115 156 211 / 1);
    --ac-style-color-string: rgba(190 146 122 / 1);
    --ac-style-color-variable: rgba(131 193 252 / 1);
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);
    --ac-style-color-comment: rgba(122 151 90 / 1);
    --ac-style-color-keyword: rgba(182 137 190 / 1);
}

body {
    --ac-font-scale: 0.8;
}

.autoComplete,
.autoComplete-details {
    --ac-color-border: var(--ac-style-color-border, rgba(69 69 69 / 1));
    --ac-color-background: var(--ac-style-color-background, rgba(32 32 32 / 1));
    --ac-color-text: var(--ac-style-color-text, rgba(204 204 204 / 1));
    --ac-color-matchedBackground: var(--ac-style-color-matchedBackground, rgba(0 0 0 / 0));
    --ac-color-matchedText: var(--ac-style-color-matchedText, rgba(108 171 251 / 1));
    --ac-color-selectedBackground: var(--ac-style-color-selectedBackground, rgba(32 57 92 / 1));
    --ac-color-selectedText: var(--ac-style-color-selectedText, rgba(255 255 255 / 1));
    --ac-color-notSelectableBackground: var(--ac-style-color-notSelectableBackground, rgb(60, 73, 92));
    --ac-color-notSelectableText: var(--ac-style-color-notSelectableText, rgba(255 255 255 / 1));
    --ac-color-hoveredBackground: var(--ac-style-color-hoveredBackground, rgba(43 45 46 / 1));
    --ac-color-hoveredText: var(--ac-style-color-hoveredText, rgba(204 204 204 / 1));
    --ac-color-argName: var(--ac-style-color-argName, rgba(171 209 239 / 1));
    --ac-color-type: var(--ac-style-color-type, rgba(131 199 177 / 1));
    --ac-color-cmd: var(--ac-style-color-cmd, rgba(219 219 173 / 1));
    --ac-color-symbol: var(--ac-style-color-symbol, rgba(115 156 211 / 1));
    --ac-color-string: var(--ac-style-color-string, rgba(190 146 122 / 1));
    --ac-color-number: var(--ac-style-color-number, rgba(188 205 170 / 1));
    --ac-color-variable: var(--ac-style-color-variable, rgba(131 193 252 / 1));
    --ac-color-variableLanguage: var(--ac-style-color-variableLanguage, rgba(98 160 251 / 1));
    --ac-color-punctuation: var(--ac-style-color-punctuation, rgba(242 214 48 / 1));
    --ac-color-punctuationL1: var(--ac-style-color-punctuationL1, rgba(195 118 210 / 1));
    --ac-color-punctuationL2: var(--ac-style-color-punctuationL2, rgba(98 160 251 / 1));
    --ac-color-currentParenthesis: var(--ac-style-color-currentParenthesis, rgba(195 118 210 / 1));
    --ac-color-comment: var(--ac-style-color-comment, rgba(122 151 90 / 1));
    --ac-color-keyword: var(--ac-style-color-keyword, rgba(182 137 190 / 1));

    font-size: calc(var(--ac-font-scale) * 1em);

    --bottom: 50vh;
    background: var(--ac-color-background);
    backdrop-filter: blur(var(--SmartThemeBlurStrength));
    border: 1px solid var(--ac-color-border);
    border-radius: 3px;
    color: var(--ac-color-text);
    max-height: calc(95vh - var(--bottom));
    list-style: none;
    margin: 0px;
    overflow: auto;
    padding: 0px;
    padding-bottom: 1px;
    line-height: 1.2;
    text-align: left;
    z-index: 10000;

    * {
        text-shadow: none;
    }
}

body[data-stscript-style] .autoComplete [data-option-type] {
    &[data-option-type="enum"] .type {
        color: var(--ac-color-string);
    }

    &[data-option-type="command"] .type {
        color: var(--ac-color-cmd);
    }

    &[data-option-type="namedArgument"] .type {
        color: var(--ac-color-argName);
    }

    &[data-option-type="variable"] .type {
        color: var(--ac-color-punctuationL1);
    }

    &[data-option-type="qr"] .type {
        color: var(--ac-color-variable);
    }

    &[data-option-type="macro"] .type {
        color: var(--ac-color-variableLanguage);
    }

    &[data-option-type="number"] .type {
        color: var(--ac-color-number);
    }

    &[data-option-type="name"] .type {
        color: var(--ac-color-type);
    }
}

body[data-stscript-style] .hljs.language-stscript {
    * {
        text-shadow: none !important;
    }

    text-shadow: none !important;

    background-color: var(--ac-style-color-background);
    color: var(--ac-style-color-text);

    .hljs-title.function_ {
        color: var(--ac-style-color-cmd);
    }

    .hljs-title.function_.invoke__ {
        color: var(--ac-style-color-cmd);
    }

    .hljs-string {
        color: var(--ac-style-color-string);
    }

    .hljs-number {
        color: var(--ac-style-color-number);
    }

    .hljs-variable {
        color: var(--ac-style-color-variable);
    }

    .hljs-variable.language_ {
        color: var(--ac-style-color-variableLanguage);
    }

    .hljs-property {
        color: var(--ac-style-color-argName);
    }

    .hljs-punctuation {
        color: var(--ac-style-color-punctuation);
    }

    .hljs-comment {
        color: var(--ac-style-color-comment);
    }

    .hljs-abort {
        color: var(--ac-style-color-abort, #e38e23);
        font-weight: bold;
    }

    .hljs-keyword {
        color: var(--ac-style-color-keyword);
        font-weight: bold;
    }

    .hljs-pipe {
        color: var(--ac-style-color-punctuation);
    }

    .hljs-pipebreak {
        color: var(--ac-style-color-type);
    }

    .hljs-closure {
        >.hljs-punctuation {
            color: var(--ac-style-color-punctuation);
        }

        .hljs-closure {
            >.hljs-punctuation {
                color: var(--ac-style-color-punctuationL1);
            }

            .hljs-closure {
                >.hljs-punctuation {
                    color: var(--ac-style-color-punctuationL2);
                }

                .hljs-closure {
                    >.hljs-punctuation {
                        color: var(--ac-style-color-punctuation);
                    }

                    .hljs-closure {
                        >.hljs-punctuation {
                            color: var(--ac-style-color-punctuationL1);
                        }

                        .hljs-closure {
                            >.hljs-punctuation {
                                color: var(--ac-style-color-punctuationL2);
                            }
                        }
                    }
                }
            }
        }
    }
}

.autoComplete {
    padding-bottom: 1px;
    display: grid;
    grid-template-columns: 0fr auto minmax(50%, 1fr);
    align-items: center;
    max-height: calc(95vh - var(--bottom));
    container-type: inline-size;

    >.item {
        cursor: pointer;
        padding: 3px;
        text-shadow: none;
        display: flex;
        gap: 0.5em;
        display: contents;

        >.stopgap {
            opacity: 0.75;
            display: none;
        }

        @container (max-width: 80em) {
            .specs {
                grid-column: 2 / 4;
            }

            >.help {
                grid-column: 2 / 4;
                padding-left: 1em;
                opacity: 0.75;
                height: auto;
            }

            >.stopgap {
                display: inline-block;
            }
        }

        &.blank {
            display: block;
            grid-column: 1 / 4;
        }

        &:hover>* {
            background-color: var(--ac-color-hoveredBackground);
            color: var(--ac-color-hoveredText);
        }

        &.selected>* {
            background-color: var(--ac-color-selectedBackground);
            color: var(--ac-color-selectedText);
        }

        &.selected.not-selectable>* {
            background-color: var(--ac-color-notSelectableBackground);
            color: var(--ac-color-notSelectableText);
        }

        >* {
            height: 100%;
        }

        >:not(:first-child) {
            padding-left: 0.5em;
        }

        >.type {
            flex: 0 0 auto;
            display: inline-flex;
            justify-content: center;
            width: 2.25em;
            font-size: 0.8em;
            text-align: center;

            white-space: nowrap;
            font-family: var(--monoFontFamily);
            line-height: calc(1.2em / 0.8);

        }

        >.specs {
            align-items: flex-start;

            >.name {
                >.matched {
                    background-color: var(--ac-color-matchedBackground);
                    color: var(--ac-color-matchedText);
                    font-weight: bold;
                }
            }

            >.body {
                flex-wrap: wrap;
                column-gap: 0.5em;

                >.arguments {
                    display: contents;
                    height: 100%;
                }
            }
        }

        >.help {
            height: 100%;

            >.helpContent {
                text-overflow: ellipsis;
                overflow: hidden;
                font-size: 0.9em;
                white-space: nowrap;
                line-height: 1.2;
                max-height: 1.2em;
                display: block;

                >* {
                    display: contents;
                }
            }
        }
    }
}

.autoComplete-details {
    display: flex;
    flex-direction: column;
    gap: 0.5em;

    >.specs {
        cursor: default;
        flex-direction: column;
        padding: 0.25em 0.25em 0.5em 0.25em;
        border-bottom: 1px solid var(--ac-color-border);

        >.head {
            display: flex;
            gap: 0.5em;
        }

        >.head>.name,
        >.name {
            flex: 1 1 auto;
            font-weight: bold;
            color: var(--ac-color-text);
            cursor: help;

            &:hover {
                text-decoration: 1px dotted underline;
            }
        }

        >.head>.rawQuotes {
            padding: 0 0.5em;
            cursor: help;

            &:hover {
                text-decoration: 1px dotted underline;
            }
        }

        >.head>.source {
            padding: 0 0.5em;
            cursor: help;
            display: flex;
            align-items: center;
            gap: 0.5em;

            &.isThirdParty.isExtension {
                color: #F89406;
            }

            &.isCore {
                color: transparent;

                &.isExtension {
                    color: #51A351;
                }

                &:after {
                    content: '';
                    order: -1;
                    height: 14px;
                    aspect-ratio: 1 / 1;
                    background-image: ;
                    background-size: contain;
                    background-repeat: no-repeat;
                }
            }

            &:hover {
                text-decoration: 1px dotted underline;
            }
        }

        >.body {
            flex-direction: column;
            gap: 0.5em;

            >.arguments {
                margin: 0;
                padding-left: 1.25em;

                >.argumentItem::marker {
                    color: color-mix(in srgb, var(--ac-color-text), var(--ac-style-color-background));
                }

                .argumentSpec {
                    display: flex;
                    gap: 0.5em;

                    .argument-default {
                        &:before {
                            content: " = ";
                            color: var(--ac-color-text);
                        }

                        color: var(--ac-color-string);
                    }
                }

                .argument {
                    cursor: help;

                    &:hover:not(:has(.argument-name:hover, .argument-types:hover, .argument-enums:hover)) {
                        text-decoration: 1px dotted underline;
                    }
                }

                .argument-name,
                .argument-types,
                .argument-enums,
                .argument-default {
                    cursor: help;

                    &:hover {
                        text-decoration: 1px dotted underline;
                    }
                }

                .argument.optional+.argument-description:before,
                .argumentSpec:has(.argument.optional)+.argument-description:before {
                    content: "(optional) ";
                    color: var(--ac-color-text);
                    opacity: 0.5;
                }

                .argument-description {
                    margin-left: 0.5em;
                    font-family: var(--mainFontFamily);
                    font-size: 0.9em;
                }
            }

            .returns {
                cursor: help;

                &:hover {
                    text-decoration: 1px dotted underline;
                }
            }
        }
    }

    >.help {
        padding: 0 0.5em 0.5em 0.5em;

        div {
            margin-block-end: 1em;
        }

        ul {
            margin: 0;
            padding-left: 1.5em;
        }

        pre {
            margin: 0;

            >code {
                display: block;
                padding: 1px;
                tab-size: 4;
            }
        }
    }

    >.aliases {
        padding: 0 0.5em 0.5em 0.5em;

        &:before {
            content: '(alias: ';
        }

        >.alias {
            font-family: var(--monoFontFamily);

            &+.alias:before {
                content: ', ';
            }
        }

        &:after {
            content: ')';
        }
    }
}

.autoComplete>.item,
.autoComplete-details {
    >.specs {
        display: flex;
        gap: 0.5em;

        >.name {
            font-family: var(--monoFontFamily);
            white-space: nowrap;

        }

        >.body {
            display: flex;

            >.arguments {
                font-family: var(--monoFontFamily);

                .argument {
                    white-space: nowrap;

                    &.namedArgument {
                        &:before {
                            content: "[";
                            color: var(--ac-color-text);
                        }

                        &:after {
                            content: "]";
                            color: var(--ac-color-text);
                        }

                        &.optional:after {
                            content: "]?";
                            color: var(--ac-color-text);
                        }

                        >.argument-name {
                            color: var(--ac-color-argName);
                        }
                    }

                    &.unnamedArgument {
                        &:before {
                            content: "(";
                            color: var(--ac-color-text);
                        }

                        &.multiple:before {
                            content: "...(";
                            color: var(--ac-color-text);
                        }

                        &:after {
                            content: ")";
                            color: var(--ac-color-text);
                        }

                        &.optional:after {
                            content: ")?";
                            color: var(--ac-color-text);
                        }
                    }

                    >.argument-name+.argument-types:before {
                        content: "=";
                        color: var(--ac-color-text);
                    }

                    >.argument-types {
                        color: var(--ac-color-type);
                        word-break: break-all;
                        white-space: break-spaces;

                        >.argument-type+.argument-type:before {
                            content: "|";
                            color: var(--ac-color-text);
                        }

                        ;
                    }

                    >.argument-types+.argument-enums,
                    >.argument-name+.argument-enums {
                        &:before {
                            content: "=";
                            color: var(--ac-color-text);
                        }
                    }

                    >.argument-enums {
                        color: var(--ac-color-string);
                        word-break: break-all;
                        white-space: break-spaces;

                        >.argument-enum+.argument-enum:before {
                            content: "|";
                            color: var(--ac-color-text);
                        }

                        ;
                    }
                }
            }

            >.returns {
                font-family: var(--monoFontFamily);
                color: var(--ac-color-text);

                &:before {
                    content: "=> ";
                    color: var(--ac-color-symbol);
                }
            }
        }
    }
}

@media screen and (max-width: 1000px) {
    .autoComplete-wrap {
        left: 1vw;
        right: 1vw;
    }

    .autoComplete-detailsWrap:not(.full) {
        left: 50vw;
    }
}

.slashCommandBrowser {
    >.search {
        display: flex;
        gap: 1em;
        align-items: baseline;
        white-space: nowrap;

        >.searchLabel {
            flex: 1 1 auto;
            display: flex;
            gap: 0.5em;
            align-items: baseline;

            >.searchInput {
                flex: 1 1 auto;
            }
        }

        >.searchOptions {
            display: flex;
            gap: 1em;
            align-items: baseline;
        }
    }

    >.commandContainer {
        display: flex;
        align-items: flex-start;
        container-type: inline-size;

        >.autoComplete {
            flex: 1 1 auto;
            max-height: unset;

            >.isFiltered {
                display: none;
            }

            .specs {
                grid-column: 2 / 4;
            }

            .help {
                grid-column: 2 / 4;
                padding-left: 1em;
                opacity: 0.75;
            }
        }

        >.autoComplete-detailsWrap {
            flex: 0 0 auto;
            align-self: stretch;
            width: 30%;
            position: static;

            &:before {
                flex: 0 1 calc(var(--targetOffset) * 1px);
            }

            >.autoComplete-details {
                max-height: 50vh;
            }
        }

        @container (max-width: 1000px) {
            >.autoComplete-detailsWrap {
                width: 50%;
                max-width: unset;
                position: absolute;
                left: unset;
                right: 0;
                top: 0;
            }
        }
    }
}

.editor_maximize {
    padding: 2px;
}

#character_popup .editor_maximize {
    cursor: pointer;
    margin: 3px;
    opacity: 0.75;
    filter: grayscale(1);
    -webkit-transition: all var(--animation-duration-2x) ease-in-out;
    transition: all var(--animation-duration-2x) ease-in-out;
}

#character_popup .editor_maximize:hover {
    opacity: 1;
}

.text_pole::placeholder {
    color: var(--SmartThemeEmColor) !important;
    opacity: 0.7;
}

textarea::placeholder {
    color: var(--SmartThemeEmColor) !important;
    opacity: 0.7;
}

#send_textarea::placeholder {
    color: var(--SmartThemeEmColor) !important;
    text-align: center;
    white-space: nowrap;
}

#creator_notes_spoiler {
    border: 0;
    font-size: calc(var(--mainFontSize)*.8);
    padding: 5px 0;
}

#creator_notes_spoiler p:last-child {
    margin-bottom: 0;
}

@media screen and (max-width: 1000px) {
    #form_create textarea {
        flex-grow: 1;
        min-height: 20dvh;
    }
}

@media screen and (min-width: 1001px) {
    #description_textarea {
        height: 29vh;
        height: 29dvh;
    }

    #firstmessage_textarea {
        resize: none;
        flex: 1;
    }
}

#character_name_pole {
    margin-bottom: 0;
}

#character_cross {
    position: absolute;
    right: 5px;
    top: 5px;

    cursor: pointer;
    opacity: 0.6;
    font-size: 24px;
}



.text_pole {
    background-color: var(--black30a);
    color: var(--SmartThemeBodyColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    font-family: var(--mainFontFamily);
    padding: 3px 5px;
    width: 100%;
    margin: 5px 0;
    height: fit-content;
}


.masked-secret {
    -webkit-text-security: disc;
}

select.text_pole {
    padding-right: 20px;
}


.chat_injections_list:empty {
    width: 100%;
    height: 100%;
}

.chat_injections_list:empty::before {
    display: flex;
    align-items: center;
    justify-content: center;
    content: "No injections";
    font-weight: bolder;
    width: 100%;
    height: 100%;
    opacity: 0.8;
    min-height: 3rem;
}

.template_parameters_list code {
    cursor: pointer;
}

h3 {
    margin: 10px 0;
}

#top-bar h3 {
    margin: 0;
    padding: 10px 0;
}

#top-bar h4 {
    margin: 0;
    padding: 5px 0;
}

input[type="file"]:not(.sr-only) {
    display: none;
}

#right-nav-panel-tabs {
    display: flex;
    align-items: center;
    gap: 5px;
    overflow: hidden;
    width: 100%;
}

#rm_PinAndTabs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    padding-right: 5px;
}

#chartokenwarning.menu_button {
    font-size: unset;
    height: fit-content;
    aspect-ratio: unset;
}





.right_menu_button {
    display: block;
    cursor: pointer;
    text-align: center;
    margin-top: 0;
    padding: 1px;
    filter: brightness(75%);
    -webkit-transition: all var(--animation-duration-3x) ease-in-out;
    transition: all var(--animation-duration-3x) ease-in-out;
}

.right_menu_button.active,
.right_menu_button:hover {
    filter: brightness(150%);
}

#rm_button_characters,
#rm_button_panel_pin_div,
#lm_button_panel_pin_div,
#WI_button_panel_pin_div {
    font-size: 24px;
    display: inline;
    padding: 1px;
}

#rm_button_panel_pin_div,
#lm_button_panel_pin_div,
#WI_button_panel_pin_div {
    opacity: 0.5;
    transition: var(--animation-duration-2x);
}

#rm_button_panel_pin_div:hover,
#rm_button_panel_pin_div:has(:focus-visible),
#lm_button_panel_pin_div:hover,
#lm_button_panel_pin_div:has(:focus-visible),
#WI_button_panel_pin_div:hover,
#WI_button_panel_pin_div:has(:focus-visible) {
    opacity: 1;
}

#lm_button_panel_pin_div {
    text-align: start;
}

#rm_button_panel_pin:checked+.panel_pin_label,
#lm_button_panel_pin:checked+.panel_pin_label,
#WI_panel_pin:checked+.panel_pin_label {
    display: inline;
}

#rm_button_panel_pin:checked+.panel_pin_label .checked,
#lm_button_panel_pin:checked+.panel_pin_label .checked,
#WI_panel_pin:checked+.panel_pin_label .checked {
    display: inline;
}

#rm_button_panel_pin:checked+.panel_pin_label .unchecked,
#lm_button_panel_pin:checked+.panel_pin_label .unchecked,
#WI_panel_pin:checked+.panel_pin_label .unchecked {
    display: none;
}

#rm_button_panel_pin:not(:checked)+.panel_pin_label .checked,
#lm_button_panel_pin:not(:checked)+.panel_pin_label .checked,
#WI_panel_pin:not(:checked)+.panel_pin_label .checked {
    display: none;
}

#rm_button_panel_pin:not(:checked)+.panel_pin_label .unchecked,
#lm_button_panel_pin:not(:checked)+.panel_pin_label .unchecked,
#WI_panel_pin:not(:checked)+.panel_pin_label .unchecked {
    display: inline;
}

#rm_button_selected_ch {
    flex: 1;
    overflow: hidden;
    opacity: 0.5;
    padding: 1px;
}

#rm_button_selected_ch:hover {
    opacity: 1;
}

#rm_button_selected_ch h2 {
    cursor: pointer;
    text-overflow: ellipsis;
    overflow: hidden;
    text-align: left;
    white-space: nowrap;
    margin: 0;
    font-size: calc(var(--mainFontSize) * 1.25);
}

#rm_button_selected_ch h2:empty {
    display: none;
}

.selected-right-tab {
    filter: brightness(150%);
}

#rm_print_characters_pagination {
    display: flex;
    flex-direction: row;
    gap: 5px;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    padding: 1px;
}

#rm_print_characters_pagination .menu_button {
    margin: 0;
    padding: 4px 5px;
}

#rm_print_characters_block .text_block {
    width: 100%;
    opacity: 0.5;
    margin: 0 auto 1px auto;
    padding: 5px;
}

#rm_print_characters_block .empty_block {
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex-wrap: wrap;
    text-align: center;
    justify-content: center;
    align-items: center;
}

.hidden_block {
    cursor: default;
}

#rm_print_characters_block .hidden_block p {
    display: inline;
}

#rm_print_characters_block {
    overflow-y: auto;
    flex-grow: 1;
    display: flex;
    height: 100%;
    padding: 1px;
}

#rm_print_characters_block .entity_block.useless {
    opacity: 0.25;
}

#rm_ch_create_block {
    display: none;
    overflow-y: auto;
    height: 100%;
}

#rm_extensions_block {
    overflow-y: auto;
}

#rm_button_bar {
    display: flex;
    gap: 5px;
    align-items: center;
    flex-wrap: wrap;
}

#rm_button_bar .menu_button {
    width: calc(var(--mainFontSize) * 1.7);
    aspect-ratio: 1;
    margin: 0;
}

#rm_buttons_container {
    display: contents;
}

#floatingPrompt,
#cfgConfig {
    overflow-y: auto;
    max-width: 90dvw;
    max-height: 90dvh;
    min-width: 100px;
    min-height: 100px;
    border-radius: 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    position: fixed;
    padding: 10px;
    padding-top: 25px;
    display: none;
    flex-direction: column;
    box-shadow: 0 0 10px var(--black70a);
    z-index: 4000;
    left: 0;
    top: 0;
    margin: 0;
    right: unset;
    width: calc(((100dvw - var(--sheldWidth)) / 2) - 1px);
    height: unset;

}

#movingDivs>div {
    z-index: 4000;
}

#left-nav-panel {
    z-index: 3000;
}

.floating_prompt_radio_group,
.radio_group {
    display: flex;
    flex-direction: column;
    margin-top: 5px;
}

#extension_floating_counter {
    font-weight: 600;
    color: var(--SmartThemeQuoteColor);
}

.extension_token_counter {
    font-size: calc(var(--mainFontSize) * 0.875);
    width: 100%;
    text-align: right;
    margin-bottom: 5px;
}

.floating_prompt_settings textarea {
    font-size: calc(var(--mainFontSize) * 0.9);
    line-height: 1.2;
}

.floating_panel_close,
.floating_panel_maximize {
    height: 15px;
    aspect-ratio: 1 / 1;
    font-size: 20px;
    opacity: 0.5;
    transition: all var(--animation-duration-2x);
}

.floating_panel_maximize:hover,
.floating_panel_close:hover {
    cursor: pointer;
    opacity: 1;
}

.dragClose {
    height: 15px;
    aspect-ratio: 1 / 1;
    font-size: calc(var(--mainFontSize)*1.3);
    opacity: 0.5;
    transition: all var(--animation-duration-2x);
    filter: drop-shadow(0px 0px 2px black);
    text-shadow: none;
}

.dragClose:hover {
    cursor: pointer;
    opacity: 1;
}

#floatingPrompt .drag-grabber {
    position: unset;
}




select {
    -moz-appearance: none;
    -webkit-appearance: none;
    appearance: none;
    padding: 3px 5px;
    background-color: var(--black30a);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    margin-bottom: 5px;
    height: min-content;
    background-image: ;
    background-repeat: no-repeat;
    background-position: right 6px center;
    background-size: 8px 5px;
}

select option {

    background-color: var(--white50a);
    color: var(--black70a);
}

select option:not(:checked) {

    background-color: var(--black70a);
    color: var(--white70a);
}

select option[disabled]:not(:checked) {
    color: var(--white30a);
}



#rm_api_block {
    overflow-y: auto;
}

.API-logo {
    margin: 0 auto;
    width: min-content;
    opacity: 0.5;
}

.oobabooga_logo {
    margin: 5px auto;
    text-align: center;
}

.menu_button[disabled],
.menu_button.disabled {
    filter: brightness(75%) grayscale(1);
    opacity: 0.5;
    cursor: inherit;
    pointer-events: none;
}

.menu_button.toggleable {
    padding-left: 20px;
}

.menu_button.toggleable.toggled {
    border-color: var(--active);
}

.menu_button.toggleable:not(.toggled) {
    filter: brightness(80%);
}

.menu_button.toggleable::before {
    font-family: "StarPort Symbols";
    content: var(--fa);
    margin-left: 10px;
    position: absolute;
    left: 0;
}

.menu_button.toggleable.toggled::before {
    --fa: "\\f00c";
    color: var(--active);
}

.menu_button.toggleable:not(.toggled)::before {
    --fa: "\\f00d";
    color: var(--fullred);
}

.fav_on {
    color: var(--golden) !important;
}

.world_set,
.toggleEnabled {
    color: var(--active) !important;
}

.menu_button.togglable:not(.toggleEnabled) {
    color: var(--fullred);
}

.displayBlock {
    display: block !important;
}

.displayNone {
    display: none !important;
}

#api_url_text {
    display: block;
}


#custom_model_id {
    font-size: calc(var(--mainFontSize) * 0.95);
}

.menu_button.api_button:hover {
    background-color: var(--active);
}

.api-load-icon {
    font-size: 24px;
    display: none;
}

#rm_characters_block {
    display: flex;
    overflow-y: hidden;
    flex-direction: column;
    height: 100%;
}

#rm_characters_block .right_menu_button {
    padding-right: 15px;
}

#rm_characters_topbar {
    display: flex;
    flex-direction: column;
}

#rm_characters_topbar_buttons {
    margin-top: 0;
    margin-bottom: 10px;
    display: flex;
    flex-direction: row;
    align-items: baseline;
}

#rm_characters_topbar_expander {
    flex-grow: 1;
}

#charListFixedTop {
    padding: 5px;
}

#form_character_search_form {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    column-gap: 5px;
}

#GroupFavDelOkBack .menu_button {
    font-size: inherit;
    margin: 0;
    height: fit-content;
    padding: 5px;
    border-radius: 5px;
    aspect-ratio: 1 / 1;
}

#character_sort_order {
    flex: 1;
    border-radius: 5px;
    margin: 0;
    min-width: 75px;
}

#character_search_bar {
    flex: 1;
    margin-bottom: 0;
}

#rm_button_search {
    font-size: 1.1em;
    margin: 0 2px;
}

#persona_search_bar {
    min-width: 80px;
}

#persona_sort_order {
    max-width: 4em;
}

#persona-management-block .paginationjs-nav {
    width: max-content;
}

#persona-management-block .avatar_container_states .menu_button {
    padding: 3px 5px;
    pointer-events: initial;
}

#persona_controls .persona_name {
    text-overflow: ellipsis;
    overflow: hidden;
    text-align: left;
    white-space: nowrap;
    font-size: calc(var(--mainFontSize) * 1.25);
    opacity: 0.5;
}

#persona_connections_buttons {
    margin-bottom: 5px;
}

input[type=search]::-webkit-search-cancel-button {
    -webkit-appearance: none;
    height: 1em;
    width: 1em;
    border-radius: 50em;
    background-color: var(--SmartThemeBodyColor);
    mask:  no-repeat 50% 50%;
    background-size: contain;
    opacity: 0;
    pointer-events: none;
    cursor: pointer;
}

input[type=search]:focus::-webkit-search-cancel-button {
    opacity: .5;
    pointer-events: all;
}

.bogus_folder_select,
.character_select {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 5px;
    border-radius: 10px;
    cursor: pointer;
    margin-bottom: 1px;
}

.character_select.inline_avatar,
.missing-avatar.inline_avatar {
    padding: unset;
    border-radius: var(--avatar-base-border-radius-round);
    font-size: 20px;
}



.ch_name {
    font-weight: bolder;
}

.character_name_block {
    display: flex;
    align-items: baseline;
    flex-direction: row;
    gap: 5px;
    margin-bottom: 6px;
}

.character_name_block_sub_line {
    position: absolute;
    right: 0px;
    top: calc(var(--mainFontSize) + 2px);
    font-size: calc(var(--mainFontSize) * 0.6);
    color: var(--grey7070a);
}

.character_name_block .ch_add_placeholder {
    display: none;
}

.ch_avatar_url {
    font-style: italic;
}

.bogus_folder_select .avatar,
.character_select .avatar {
    align-self: center;
}

.ch_description {
    font-size: calc(var(--mainFontSize) * 0.8);
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    width: 100%;
    margin-top: -5px;
}

.mes_block .ch_name {
    max-width: 100%;
    min-height: 22px;
    align-items: flex-start;
}

.mes_header_info {
    min-width: 0;
}

.mes_generation_info {
    opacity: 0.7;
    font-size: calc(var(--mainFontSize) * 0.8);
    font-weight: normal;
    white-space: nowrap;
}

.mes_generation_info:empty {
    display: none;
}

.mes_block .ch_name > .mes_buttons {
    flex-shrink: 0;
}


#rm_print_characters_block .character_select_container,
#rm_print_characters_block .group_select_container {
    position: relative;
}

.character_name_block .ch_name,
.avatar-container .ch_name {
    flex: 1 1 auto;
    white-space: nowrap;
    overflow: hidden;
    text-wrap: nowrap;
    text-overflow: ellipsis;
    display: block;
}

.avatar-container .ch_additional_info,
.character_name_block .character_version {
    text-overflow: ellipsis;
    overflow: hidden;
    text-wrap: nowrap;
    max-width: 50%;
}

#rm_print_characters_block .character_name_block> :last-child {
    flex: 0 100000 auto;

    overflow: hidden;
    text-wrap: nowrap;
    text-overflow: ellipsis;
}

.bogus_folder_select:hover,
.character_select:hover,
.avatar-container:hover {
    background-color: var(--white30a);
}



#bg_menu {
    cursor: pointer;
    position: fixed;
    z-index: 3001;
}

.bg_list {
    display: flex;
    flex-wrap: wrap;
    width: calc(var(--sheldWidth) - 15px);
    max-width: 100vw;
    max-width: 100dvw;
    justify-content: space-evenly;
}

.input-file {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
}


#form_create {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow-y: auto;
    padding: 0 2px;
}

.avatar_div {
    display: flex;
    width: 100%;
    flex-wrap: wrap;
    margin-top: 0px;
    align-items: center;
}

#avatar-and-name-block {
    justify-content: space-between;
    display: flex;
    flex-wrap: wrap;
}

.ch_fav_icon {
    filter: drop-shadow(1px 1px 2px black);
    color: var(--golden);
    font-size: 14px;
    order: -1;
    margin-left: -75px;
    padding-right: 54px;
    margin-top: 3px;
    position: relative;
}

#rm_group_top_bar:not(:has(#rm_group_activation_strategy option[value="0"]:checked)) label:has(#rm_group_allow_self_responses) {
    display: none;
}

.group_member .queue_position:not(:empty)::before {
    content: "#";
}

.group_member .queue_position {
    margin-right: 0.75rem;
    font-size: calc(var(--mainFontSize) * 0.9);
}

.group_member.is_queued {
    outline: 2px solid var(--golden);
}

.group_member.is_active {
    outline: 2px solid var(--active);
}

.character_select.is_fav .avatar,
.group_select.is_fav .avatar,
.group_member.is_fav .avatar,
.avatar.is_fav {
    outline: 2px solid var(--golden);
}

.character_select.is_fav .ch_name,
.group_select.is_fav .ch_name,
.group_member.is_fav .ch_name {
    color: var(--golden);
}

.avatar.is_active {
    outline: 2px solid var(--active);
}

#fav_chara_wrap {
    display: flex;
    margin: 5px 0px;
}

#fav_chara {
    border: none;
    font-size: var(--mainFontSize);
    display: flex;
}

#name_div {
    width: 100%;
}

#create_button {
    display: none;
}

.suggested_replies {
    display: none;
}

.last_mes .suggested_replies {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-bottom: 5px;
}

.suggested_reply {
    display: flex;
    padding: 5px;
    margin-right: 5px;
    border-radius: 5px;
    font-weight: 500;
    color: var(--SmartThemeQuoteColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    cursor: pointer;
    transition: var(--animation-duration-2x);
}

.avatar-container {
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 5px;
    margin: 1px;
    padding: 5px;
    border-radius: 10px;
    cursor: pointer;
    margin-bottom: 1px;
    width: 100%;
    outline: var(--avatar-base-border-radius) solid transparent;
    border: var(--avatar-base-border-radius) solid transparent;
}

.avatar-container .character_select_container {
    flex-grow: 1;
}

grammarly-extension {
    z-index: 35;
}

.avatar_div .avatar {

    display: flex;
    justify-content: center;
    align-items: center;
    align-self: center !important;
    width: 100%;
    height: 100%;

    margin: 10px;
}

#avatar_controls {
    height: 100%;
    width: 100%;
    flex-grow: 1;
    justify-content: flex-end;
    flex-flow: column;
    padding: 5px 5px 10px 0;
}

#description_div,
#first_message_div {
    display: flex;
    align-items: center;
}

#creators_notes_div {
    align-items: baseline;
}

#creator_notes_spoiler:empty,
#creator_notes_empty,
#creators_note_desc_hidden {
    display: none;
}

#creator_notes_spoiler:empty~#creator_notes_empty {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    font-size: calc(var(--mainFontSize) * 0.9);
    color: var(--SmartThemeEmColor);
}

.alternate_greeting_actions {
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
}

.alternate_greeting_actions .menu_button {
    margin: 0;
}

.alternate_greeting details {
    padding: 2px;
}

.alternate_greeting summary {
    list-style-position: outside;
    margin-left: 1em;
    padding-left: 5px;
}

.alternate_greeting textarea {
    field-sizing: content;
    max-height: 50dvh;
}

.alternate_greeting summary::marker,
.alternate_greeting summary strong {
    cursor: pointer;
}

.buttons_block {
    display: flex;
    flex: 1;
    gap: 5px;
    align-items: center;
    justify-content: end;
    flex-wrap: wrap;
}

.buttons_block .menu_button {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 5px;
    margin: 0;
    filter: grayscale(0.5);
}

.red_button,
.redWarningBG {
    background-color: var(--crimson70a) !important;
}

.red_button:hover,
.redWarningBG:hover {
    background-color: var(--fullred) !important;
}

#result_info {
    font-size: calc(var(--mainFontSize) * 0.9);
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 1px 3px;
}

#result_info_text {
    display: flex;
    flex-direction: column;
    line-height: 0.9;
    text-align: right;
}

#result_info .right_menu_button {
    padding: 4px;
}



#dialogue_popup {
    width: 500px;
    max-width: 90vw;
    max-width: 90dvw;
    position: absolute;
    z-index: 9999;
    margin-left: auto;
    margin-right: auto;
    left: 0;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    text-align: center;
    box-shadow: 0px 0px 14px var(--black70a);
    border: 1px solid var(--SmartThemeBorderColor);
    padding: 4px;
    background-color: var(--SmartThemeBlurTintColor);
    border-radius: 10px;
    max-height: 90vh;
    max-height: 90dvh;
    display: flex;
    flex-direction: column;
    overflow-y: hidden;
    overflow-x: hidden;
}

.rm_stat_block {
    display: flex;
    justify-content: space-between;
}

.large_dialogue_popup {
    height: 90vh !important;
    height: 90dvh !important;
    max-width: 90vw !important;
    max-width: 90dvw !important;
}

.wide_dialogue_popup {



    min-width: var(--sheldWidth);
}

.wider_dialogue_popup {
    min-width: 750px;
    max-width: 90%;
}


@media (max-width: calc(750px / 0.9)) {
    .wider_dialogue_popup {
        min-width: 90%;
    }
}

.transparent_dialogue_popup {
    background-color: transparent;
    box-shadow: none;
    border: none;
}

.transparent_dialogue_popup:focus-visible {
    outline: none;
}

#dialogue_popup .horizontal_scrolling_dialogue_popup {
    overflow-x: unset !important;
}

#dialogue_popup .vertical_scrolling_dialogue_popup {
    overflow-y: unset !important;
}

#dialogue_popup_holder {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow-y: hidden;
    padding: 0 10px;
}

#dialogue_popup_text {
    flex-grow: 1;
    overflow-y: auto;
    height: 100%;
}

#dialogue_popup_controls {
    margin-top: 10px;
    display: flex;
    align-self: center;
    gap: 20px;
}

#bulk_tag_popup_reset,
#bulk_tag_popup_remove_mutual,
#dialogue_popup_ok {
    background-color: var(--crimson70a);
    cursor: pointer;
}

#bulk_tag_popup_reset:hover,
#bulk_tag_popup_remove_mutual:hover,
#dialogue_popup_ok:hover {
    background-color: var(--crimson-hover);
}

#bulk_tags_avatars_block {
    max-height: 70vh;
}

#dialogue_popup_input {
    margin: 10px 0 0 0;
    width: 100%;
}

#dialogue_popup_cancel {
    cursor: pointer;
}

#dialogue_del_mes {
    width: 100%;
    margin-left: auto;
    margin-right: auto;
    margin-top: 4px;
    text-align: center;
    padding: 0;
    height: min-content;
}

#dialogue_del_mes_ok {

    display: inline-block;
    background-color: var(--crimson70a);
    cursor: pointer;
}

#dialogue_del_mes_cancel {
    display: inline-block;
    cursor: pointer;
}

.menu_button {
    color: var(--SmartThemeBodyColor);
    filter: grayscale(0.5);
    background-color: var(--SmartThemeBlurTintColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    padding: 3px 5px;
    width: fit-content;
    cursor: pointer;
    margin: 5px 0;
    transition: var(--animation-duration-2x);
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
}

.menu_button.fa-fw {

    min-width: calc(1.25em + 12px);
}

.menu_button:not(.disabled):not([disabled]):hover,
.menu_button:not(.disabled):not([disabled]).active {
    background-color: var(--white30a);
}

#dialogue_del_mes .menu_button {
    margin-left: 25px;
    margin-right: 25px;
}

#shadow_popup {
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));
    background-color: var(--black30a);
    display: none;
    opacity: 0.0;
    position: absolute;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    z-index: 9999;
    top: 0;
}

#bgtest {
    display: none;
    width: 100vw;
    width: 100dvw;
    height: 100vh;
    height: 100dvh;
    position: absolute;
    z-index: -100;
    background-color: red;
}

.prompt_order {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    width: 100%;
    padding: 5px;
}

.prompt_order>div {
    padding: 5px;
    padding-left: 30px;
    width: 100%;
    border-radius: 5px;
    color: var(--SmartThemeBodyColor);
    background-color: var(--black30a);
    border: 1px solid var(--SmartThemeBorderColor);
    cursor: grab;
    transition: background-color var(--animation-duration-2x) ease-in-out;
    position: relative;
    user-select: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    column-gap: 10px;
}

.prompt_order>div>span:first-child {
    flex-grow: 1;
}

.prompt_order:not(.ui-sortable-disabled)>div:hover {
    background-color: var(--SmartThemeBorderColor);
}

.prompt_order>div::after {
    content: "☰";
    left: 8px;
    position: absolute;
}

.prompt_order .disabled {
    opacity: 0.5;
    filter: grayscale(0.5);
}

.ui-sortable-disabled,
.prompt_order.ui-sortable-disabled>div {
    cursor: not-allowed;
}

.prompt_order .toggle_button {
    padding-right: 0;
}

.prompt_order .toggle_button::after {
    content: '☑';
}

.prompt_order .disabled .toggle_button::after {
    content: '☐';
}

.online_status {
    opacity: 0.8;
    margin-top: 2px;
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 5px;
}

.online_status_indicator.success {
    background-color: green;
}

.online_status_indicator {
    border-radius: 100%;
    width: 14px;
    height: 14px;
    background-color: red;
    display: inline-block;
}

.online_status_text {
    margin-left: 4px;
    display: inline-block;
}

#horde_model {
    height: 150px;
}

.horde_model_title {
    display: flex;
    flex-direction: row;
    align-items: center;
    column-gap: 20px;
}

.horde-model-description {
    -webkit-line-clamp: 3;
    line-clamp: 3;
    font-size: 0.9em;
    overflow: hidden;
    text-overflow: ellipsis;
}

.drag-handle {
    cursor: grab;

    user-select: none;
}

#form_rename_chat {
    display: flex;
    align-items: center;
    flex: 1;
    opacity: 0.8;
    gap: 5px;
}



body>#toast-container {
    margin-top: var(--topBarBlockSize);
}

body #toast-container>div {
    opacity: 1;
    filter: unset;
    -ms-filter: unset;
    padding: 10px 10px 10px 50px;
    font-size: calc(var(--mainFontSize) * 0.95);
    width: 300px;
}

body #toast-container .toast-success {
    background-color: #5d9e5d;
}

body #toast-container .toast-error {
    background-color: #a83c36;
}

body #toast-container .toast-info {
    background-color: #4092aa;
}

body #toast-container .toast-warning {
    background-color: #e29325;
}

button.toast-close-button {
    padding-right: 5px;
    padding-top: 3px;
}

#dialogue_del_mes {
    display: none;
}

.for_checkbox {
    display: block;
}

input[type='checkbox'] {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    outline: 1px solid var(--grey5020a);
    position: relative;
    width: var(--mainFontSize);
    height: var(--mainFontSize);
    overflow: hidden;
    border-radius: 3px;
    border: 1px solid var(--SmartThemeBorderColor);
    background-color: var(--SmartThemeBodyColor);
    box-shadow: inset 0 0 2px 0 var(--SmartThemeShadowColor);
    cursor: pointer;
    transform: translateY(-0.075em);
    flex-shrink: 0;
    place-content: center;
    filter: brightness(1.2);
    display: grid;
}

input[type="checkbox"]::before {
    content: "";
    width: 0.65em;
    height: 0.65em;
    transform: scale(0);
    transition: var(--animation-duration) transform ease-in-out;
    box-shadow: inset 1em 1em var(--SmartThemeCheckboxTickColor);
    transform-origin: bottom left;
    clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
}

input[type="checkbox"]:checked::before {
    transform: scale(1);
}

input[type="checkbox"]:disabled {
    color: grey;
    cursor: not-allowed;
}

input[type='checkbox'].del_checkbox {
    display: none;
    opacity: 0.7;
    margin-top: 12px;
    margin-right: 12px;
}


#user_avatar_block {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-around;
    padding: 1px;
}

.avatar-container .avatar {
    cursor: pointer;
    border-radius: var(--avatar-base-border-radius-round);
    align-self: center;
    outline: var(--avatar-base-border-radius) solid transparent;
    flex: unset;
}

.avatar-container.selected {
    border: var(--avatar-base-border-radius) solid rgba(255, 255, 255, 0.7);
}

.avatar-container.default_persona .avatar {
    outline: var(--avatar-base-border-radius) solid var(--golden);
}

.avatar-container .avatar_state .fa-lock {
    color: var(--active);
}

.avatar-container:not(.locked_to_chat) .locked_to_chat_label {
    display: none;
}

.avatar-container:not(.locked_to_character) .locked_to_character_label {
    display: none;
}

#lock_persona_default.locked i.icon {
    color: var(--golden);
}

#lock_user_name.locked .icon,
.avatar-container.locked_to_chat .locked_to_chat_label .icon {
    color: var(--SmartThemeQuoteColor);
}

#lock_persona_to_char.locked .icon,
.avatar-container.locked_to_character .locked_to_character_label .icon {
    color: var(--active);
}

#lock_user_name.locked {
    border-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 50%, var(--SmartThemeBorderColor));
}

#lock_persona_to_char.locked {
    border-color: color-mix(in srgb, var(--active) 50%, var(--SmartThemeBorderColor));
}

#form_upload_avatar {
    display: none !important;
}

.range-block {
    height: min-content;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 5px;
    justify-content: space-between;
}

.range-block-title {
    margin: 0;
    padding: 0;
    width: 100%;
    text-align: center;

}

.range-block-counter {
    margin-left: 5px;


    font-size: calc(var(--mainFontSize) * 0.95);
    color: var(--SmartThemeBodyColor);
    flex: 1;
    gap: 5px;
    display: flex;
}

.toggle-description {
    width: max-content;
    margin-left: 5px;
    margin-right: 15px;
    font-size: calc(var(--mainFontSize) * 0.85);
    color: var(--SmartThemeEmColor);
    text-align: center;
}

.range-block-counter input {
    display: block;
    cursor: text;
    background-color: var(--black30a);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    padding: 2px;
    flex: 1;
    text-align: center;
    width: 75px;
}

.neo-range-input {
    display: block;
    cursor: text;
    background-color: var(--black30a);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 0 0 5px 5px;
    padding: 2px;
    padding-left: 1em;
    padding-top: 5px;
    text-align: center;
    width: 100%;
}

.range-input-description,
.range-input-error {
    display: block;
    width: 100%;
    text-align: start;
}

.range-input-description {
    color: var(--SmartThemeEmColor);
}

.range-input-error {
    color: var(--warning);
}

.neo-range-slider {
    -webkit-appearance: none !important;
    appearance: none !important;
    margin: 0 !important;
    margin-top: 7px !important;
    padding: 0 !important;
    width: 100% !important;
    height: 5px !important;
    background: var(--SmartThemeBodyColor) !important;
    border-radius: 7px 7px 0 0 !important;
    background-size: 70% 100% !important;
    background-repeat: no-repeat !important;
    box-shadow: inset 0 0 2px var(--black50a) !important;
    cursor: ew-resize !important;
    filter: brightness(0.75)
}


.drawer-content.openDrawer .neo-range-slider {
    z-index: 1;
}

.neo-range-slider:hover,
input[type="range"]:hover {
    filter: brightness(1.25);
}

.neo-range-slider:focus-visible,
input[type="range"]:focus-visible {
    outline: 1px solid var(--interactable-outline-color);
}

.range-block-range {
    margin: 0;
    flex: 5;
}

input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    margin: 0;
    padding: 0;
    width: 100%;
    height: 5px;
    background: var(--SmartThemeBodyColor);
    border-radius: 15px;
    background-size: 70% 100%;
    background-repeat: no-repeat;
    box-shadow: inset 0 0 2px black;
    cursor: ew-resize;
    transition: all var(--animation-duration-2x) ease-in-out;
    filter: brightness(0.75);
}

input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    position: relative;

    -webkit-appearance: none;
    height: 15px;
    width: 15px;
    border-radius: 50%;
    background: var(--SmartThemeCheckboxTickColor);
    border: 2px solid var(--SmartThemeBodyColor);
}

.doubleRangeContainer {
    display: flex;
    --markerWidth: 15px;
    container-type: inline-size;
    container-name: doubleRangeContainer;

    >.doubleRangeInputContainer {
        flex: 0 0 50%;
        overflow: hidden;
        position: relative;

        >datalist {
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            font-size: x-small;

            >option {
                flex: 0 0 0;
                width: 0;
                display: flex;
                justify-content: center;
            }
        }

        @container doubleRangeContainer (max-width: 200px) {
            >datalist {
                height: 2.5em;
            }

            &:nth-child(1)>datalist>option {
                transform: rotate(-45deg);
                transform-origin: bottom right;
            }

            &:nth-child(2)>datalist>option {
                transform: rotate(45deg);
                transform-origin: bottom left;
            }
        }

        >input::-webkit-slider-thumb {
            z-index: 2;
        }

        &:after {

            --shift: 2px;

            --inputWidth: calc(100% - 1em);

            --inputPadding: calc(max(20px, var(--inputWidth) * 0.2));

            --rangeWidth: calc(var(--inputWidth) - var(--inputPadding) - var(--markerWidth));

            --zeroOffset: calc(var(--inputPadding) + var(--markerWidth) / 2);
            content: '';
            position: absolute;
            top: 11px;
            width: calc(var(--value) / 2 * var(--rangeWidth) + var(--zeroOffset) + var(--shift));
            height: 5px;
            background-color: var(--SmartThemeQuoteColor);
            box-shadow: inset 0 0 2px black;
        }

        &:nth-child(1) {
            --value: 0;
            padding-left: 1em;

            >input {
                direction: rtl;
                position: relative;
                padding-right: max(20px, 20%);
            }

            >datalist {
                direction: rtl;
                padding-right: calc(var(--markerWidth)/2 + max(20px, 20%));
                padding-left: calc(var(--markerWidth)/2 - 2px);
            }

            &:after {
                right: -2px;
            }
        }

        &:nth-child(2) {
            --value: 0;
            padding-right: 1em;

            >input {
                position: relative;
                padding-left: max(20px, 20%);
            }

            >datalist {
                padding-left: calc(var(--markerWidth)/2 + max(20px, 20%));
                padding-right: calc(var(--markerWidth)/2 - 2px);
            }

            &:after {
                left: -2px;
            }
        }
    }
}



.note-link-span {
    color: var(--SmartThemeQuoteColor);
    display: inline-block;
    opacity: 0.5;
    margin: 0 5px;
    text-align: center;

    transition: all var(--animation-duration-2x);
}

.topRightInset {
    position: absolute;
    top: 6px;
    right: 23px;
}

.note-link-span:hover,
.note-link-span-lrg:hover {
    opacity: 1;
}

.nice-link {
    color: var(--SmartThemeBodyColor);
    opacity: 0.5;
    font-weight: 400;
    text-decoration: none;
    border-bottom: 2px dashed red;
    transition: var(--animation-duration-2x);
}

.whitespacenowrap {
    white-space: nowrap;
}

#chartokenwarning a {
    color: var(--SmartThemeBodyColor);
}

#char-management-dropdown {
    height: auto;
    margin-bottom: 0;
}

#tagInput {
    height: 26px;
    margin-bottom: 0;
}

.nice-link:hover {
    opacity: 1;
}

.mes_buttons,
.extraMesButtons {

    position: relative;
    display: flex;
    gap: 4px;
    flex-wrap: nowrap;
    justify-content: flex-end;
    transition: all var(--animation-duration-2x);
    overflow-x: hidden;
    padding: 1px;
}

.extraMesButtons {
    display: none;
}

.extraMesButtons.visible {
    display: flex;
}

.mes_button,
.extraMesButtons>div {
    cursor: pointer;
    transition: opacity var(--animation-duration-2x) ease-in-out;
    filter: drop-shadow(0px 0px 2px black);
    opacity: 0.3;
    padding: 1px 3px;
}

.mes_button:hover,
.extraMesButtons>div:hover {
    opacity: 1;
}

.mes_bookmark {
    display: none;
}

.mes:not([bookmark_link='']) .mes_bookmark {
    display: inline-block;
}

.mes:not([bookmark_link='']) .mes_create_bookmark {
    display: none;
}

.mes_edit_buttons {
    display: none;
    flex-direction: row;
    column-gap: 5px;
    float: right;
    cursor: pointer;
    padding-bottom: 5px;
    filter: drop-shadow(0px 0px 2px black);
    transition: var(--animation-duration-2x) ease-in-out;
}

.mes_reasoning_actions {
    margin: 0;
    margin-top: 0.5em;
    margin-bottom: 0.5em;
}

.mes_edit_buttons .menu_button,
.mes_reasoning_actions .edit_button {
    opacity: 0.5;
    padding: 0px;
    font-size: 1rem;
    height: 2rem;
    margin-top: 0;
    margin-bottom: 0;
    aspect-ratio: 1 / 1;
    display: flex;
    justify-content: center;
    align-items: center;
}

.mes_reasoning_actions .edit_button {
    opacity: 1;
    filter: brightness(0.7);
}

.mes_reasoning_edit_cancel,
.mes_edit_cancel.menu_button {
    background-color: var(--crimson70a);
}

.mes_reasoning_edit_done,
.mes_edit_done.menu_button {
    background-color: var(--okGreen70a);
}

.mes_edit_buttons .menu_button:hover {
    opacity: 1;
}

.reasoning_edit_textarea,
.edit_textarea {
    padding: 5px;
    margin: 0;
    outline: none;
    background-color: var(--black50a);
    line-height: calc(var(--mainFontSize) + .25rem);
    max-height: 75vh;
    max-height: 75dvh;
    field-sizing: content;
}

body:is([data-generating="true"], [data-swiping="true"]) :is(#send_but,
    #mes_continue,
    #mes_impersonate,
    #chat .last_mes .mes_buttons,
    #chat .last_mes .mes_reasoning_actions) {
    display: none;
}

body[data-generating="true"][data-agent-guidance-ready="true"] #rightSendForm > #send_but {
    display: flex !important;
}

body[data-generating="true"][data-agent-guidance-ready="true"] #mes_stop {
    display: none !important;
}

#anchor_order {
    margin-bottom: 15px;
}

#anchor_checkbox,
#power-user-option-checkboxes {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
}

#anchor_checkbox label,
#power-user-option-checkboxes label,
.checkbox_label,
.auto_continue_settings_block {
    display: flex;
    flex-direction: row;
    column-gap: 5px;
    align-items: baseline;
}

.auto_continue_settings_block {
    margin-top: 10px;
}

.auto_continue_settings_block label {
    flex: 1;
    display: flex;
    flex-direction: column;
}

#shadow_character_popup {
    backdrop-filter: blur(var(--SmartThemeBlurStrength));
    background-color: var(--black70a);
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));
    display: none;
    opacity: 1.0;
    position: absolute;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    z-index: 2058;
}

#character_popup {
    display: none;
    background-color: var(--SmartThemeBlurTintColor);
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)*2));
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)*2));

    min-width: 100px;
    max-width: var(--sheldWidth);
    height: calc(100vh - 84px);
    height: calc(100dvh - 84px);
    min-height: calc(100vh - 84px);
    min-height: calc(100dvh - 84px);
    max-height: calc(100vh - 84px);
    max-height: calc(100dvh - 84px);
    position: absolute;
    z-index: 4001;
    margin-left: auto;
    margin-right: auto;
    left: 0;
    right: 0;
    top: var(--topBarBlockSize);
    box-shadow: 0 0 20px var(--black70a);
    padding: 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 0 0 10px 10px;
    overflow-y: auto;
}

#character_popup h3 {
    margin-top: 0;
    margin-bottom: 0;
    margin-left: 0;
    display: inline;
}

h4 {
    margin: 5px 0;
}

h5 {
    margin: 5px 0;
}

#character_popup h5 {
    color: var(--grey50);
}


#character_popup_text {
    align-items: center;
}

#personality_textarea {
    width: 100%;
}

#mes_example_div {
    height: 100%;
    display: flex;
    flex-grow: 1;
}

#scenario_pole {
    width: 100%;
    margin-left: 0;
}

#mes_example_textarea {
    width: 100%;
    height: 100%;
    margin-left: 0;
}

#character_popup_ok {
    cursor: pointer;
    display: none;
    height: 40px;
    margin-top: 15px;
    margin-left: 36px;
    backdrop-filter: blur(var(--SmartThemeBlurStrength));
    background-color: var(--black70a);
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));
    width: 110px;
    text-align: center;
}

#shadow_select_chat_popup {
    display: none;
    opacity: 1.0;
    position: absolute;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    z-index: 4100;
    top: 0;
    background-color: var(--black70a);
    backdrop-filter: blur(var(--SmartThemeBlurStrength));
    -webkit-backdrop-filter: blur(var(--SmartThemeBlurStrength));
}

#select_chat_popup {
    display: flex;
    flex-direction: column;
    max-width: var(--sheldWidth);
    height: min-content;
    max-height: calc(100vh - var(--topBarBlockSize));
    max-height: calc(100dvh - var(--topBarBlockSize));
    min-height: 100px;
    position: absolute;
    z-index: 2066;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    margin-top: auto;
    margin-bottom: auto;
    margin-left: auto;
    margin-right: auto;
    box-shadow: 0px 0px 20px black;
    padding: 10px;
    background-color: var(--SmartThemeBlurTintColor);
    border-radius: 10px;
    overflow-y: hidden;
    border: 1px solid var(--SmartThemeBorderColor);
}

#export_div {
    cursor: pointer;
}

#select_chat_div,
.swipe_picker_div {
    padding: 0;
    height: 100%;
    overflow-y: auto;
}

#select_chat_div hr,
.swipe_picker_div hr {
    margin: 0;
}

.select_chat_block_wrapper {
    cursor: pointer;
}

.select_chat_block,
.swipe_picker_block {
    border-radius: 5px;
    margin-top: 5px;
    border: 1px solid var(--SmartThemeBorderColor);
    padding: 5px 7px;
}

.select_chat_block:hover,
.swipe_picker_block:hover {
    background-color: var(--white30a);
}

.select_chat_block[highlight],
.swipe_picker_block[highlight] {
    background-color: var(--cobalt30a);
}

.swipe_picker_block {
    cursor: pointer;
    -webkit-user-select: none;
    user-select: none;
}

.swipe_picker_block .select_chat_block_mes {
    text-align: left;
}

.swipe_picker_block .select_chat_actions {
    align-items: baseline;
}

.swipe_picker_expand_toggle {
    display: none !important;
}

.swipe_picker_block:has(.swipe_picker_expand_toggle:checked) .select_chat_block_mes {
    display: block;
    -webkit-line-clamp: unset;
    line-clamp: unset;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

.swipe_picker_expand_label,
.swipe_picker_copy {
    cursor: pointer;
    opacity: 0.5;
}

.swipe_picker_expand_label:hover,
.swipe_picker_copy:hover {
    opacity: 1;
}

.swipe_picker_block:has(.swipe_picker_expand_toggle:checked) .swipe_picker_expand_label {
    transform: rotate(180deg);
}

.select_chat_block .avatar {
    grid-row: span 2;
}

.select_chat_block_filename_item {
    opacity: 0.5;
    width: fit-content;
}

.select_chat_block_filename {
    flex: 1
}

.renameChatButton,
.exportRawChatButton,
.exportChatButton {
    cursor: pointer;
}

.select_chat_block_mes {
    font-size: calc(var(--mainFontSize) - .25rem);
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    line-clamp: 3;
    overflow: hidden;
}

.PastChat_cross {
    width: 15px;
    height: 15px;
    cursor: pointer;
    opacity: 0.4;
}


.PastChat_cross:not(.disabled):hover {
    color: red;
    filter: drop-shadow(0 0 2px red);
    -webkit-animation: infinite-spinning 1s ease-out 0s infinite normal;
    animation: infinite-spinning 1s ease-out 0s infinite normal;
}

.swipe_picker_delete.disabled {
    cursor: default !important;
    opacity: 0.2;
}

.swipe_picker_delete.disabled:hover {
    cursor: default !important;
    color: inherit;
    filter: none;
    -webkit-animation: none;
    animation: none;
    opacity: 0.2 !important;
}

#export_character_div {
    display: grid;
    grid-template-columns: 340px auto;
}

body .ui-autocomplete {
    max-height: 300px;
    overflow-y: auto;
}

body .ui-front {
    z-index: 10000;
}


body .ui-slider-handle {
    background-color: var(--SmartThemeBlurTintColor);
    border: 1px solid var(--SmartThemeBorderColor) !important;
    border-radius: 5px;
    outline: 1px solid var(--grey5020a);
    box-shadow: 0 0 3px var(--black50a);
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
    width: 50px !important;
    padding: 0 5px;
    text-align: center;
    margin-left: 0;
    opacity: 1 !important;
    transition: filter var(--animation-duration-2x);
    filter: brightness(1.2);
}

.ui-slider-handle.ui-state-default {
    color: var(--SmartThemeBodyColor);
    background: var(--SmartThemeBlurTintColor);
}

.ui-slider-handle:focus {
    outline: none;
}

.ui-slider-handle.ui-state-hover {
    color: var(--SmartThemeBodyColor);
    background: var(--SmartThemeBlurTintColor);
    filter: brightness(1.2)
}

.ui-slider-handle.ui-state-active {
    color: var(--SmartThemeBodyColor);
    background: var(--SmartThemeBlurTintColor);
    filter: brightness(1.5);
    border-color: var(--SmartThemeBorderColor) !important;
}

body .ui-widget-content {
    background-color: var(--SmartThemeBlurTintColor);
    border: 1px solid var(--SmartThemeBorderColor) !important;
    border-radius: 10px;
    box-shadow: 0 0 3px var(--black50a);
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)*2));
    color: var(--SmartThemeBodyColor);
}

.ui-slider {
    margin: 5px 0;
    outline: 1px solid var(--grey5050a);
    border-radius: 5px !important;
}

body .ui-widget-content .ui-state-active:not(.ui-slider-handle) {
    margin: unset !important;
}

body .ui-widget-content .ui-menu-divider {
    display: none;
}

body .ui-widget-content .ui-menu-item-wrapper {
    background: unset;
    border: unset;
}

body .ui-widget-content li {
    padding: 5px;
    text-decoration: none;
    display: flex;
    align-items: center;
    cursor: pointer;
    opacity: 0.5;
    transition: opacity var(--animation-duration-2x);
}

body .ui-widget-content li:hover {

    opacity: 1;
}

#group_avatar_preview .missing-avatar {
    display: inline;
    vertical-align: middle;
}

body.big-avatars .group_select .missing-avatar {
    display: flex;
    justify-content: center;
    align-items: center;
}

body.big-avatars .missing-avatar {
    width: calc(var(--avatar-base-width)* var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height)* var(--big-avatar-height-factor));
}

.missing-avatar {
    font-size: 36px;
    width: var(--avatar-base-width);
    height: var(--avatar-base-height);
    text-align: center;
}

.userSettingsInnerExpandable {
    border: 1px solid;
    border-color: var(--SmartThemeBorderColor);
    border-radius: 5px;
    padding: 2px 5px !important;
    margin: 5px 0;
}

.warning {
    color: var(--warning);
    font-weight: bolder;
}

.slider_hint {
    display: flex;
    flex-direction: row;
    align-items: baseline;
    justify-content: space-between;
    width: 100%;
    position: relative;
}

#talkativeness_expander {
    flex: 1;
}

#talkativeness_div input[type="range"] {
    width: 100%;
}

.slider_hint span {
    font-size: calc(var(--mainFontSize) - .25rem);
}

.slider_hint span:nth-child(2) {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
}

p {
    margin-bottom: 16px;
    margin-top: 0;
}

h1 {
    font-size: calc(var(--mainFontSize) + 1rem);
    line-height: 32px;
    margin-bottom: 22px;
}

h2 {
    margin-top: 5px;
    margin-bottom: 22px;
}

.right_menu_button h2 {
    margin-top: 0;
    margin-bottom: 0;
}

.right_menu_button img {
    display: block;
    cursor: pointer;
    height: 26px;
}

a {
    color: orange;
    color: var(--SmartThemeQuoteColor);
    text-decoration: none;
}

a:hover {
    filter: brightness(1.25);
}

#export_format_popup {
    z-index: 9999;
}

#rawPromptPopup {
    inset: 0px auto auto 0px;
    margin: 0px;
    transform: translate(500px, 0px);
    display: block;
    overflow-wrap: break-word;
    white-space: normal;
    max-width: calc(((100vw - 500px) / 2) - 10px);
    max-width: calc(((100dvw - 500px) / 2) - 10px);
    position: absolute;
    z-index: 9999;
    max-height: 90vh;
    max-height: 90dvh;

    height: 49vh;
    height: 49dvh;

    padding: 5px;
    overflow-y: auto;
    display: none;
}

#rawPromptWrapper {
    white-space: pre-wrap;
    word-wrap: break-word;
    width: 100%;
    text-align: start;
    overflow-y: auto;
    max-height: 100%;
}

.list-group {
    display: flex;
    flex-direction: column;
    padding-left: 0;
    margin-top: 0;
    overflow: hidden;
    background-color: var(--SmartThemeBlurTintColor);
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)*2));
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    box-shadow: 0 0 5px black;
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
}





#nav-toggle {
    position: fixed;
    right: 13px;
    top: 12px;
    padding: 0;
    margin: 0;
    cursor: pointer;
    height: 0;
    width: 0;
    z-index: 3001;
}

#hidden-divs {
    display: none;
}


.mes .mes_media_wrapper:empty {
    display: none;
}

.mes .mes_media_wrapper {
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5em;
    padding-right: var(--mes-right-spacing);
}

.mes_media_wrapper:not(:empty)~.mes_file_wrapper:not(:empty) {
    margin-top: 0.5em;
}

.mes .mes_img_container,
.mes .mes_video_container {
    max-width: 100%;

    display: none;
    position: relative;
    width: fit-content;
    transition: all var(--animation-duration);
    border-radius: 5px;
    overflow: hidden;
}

.mes .mes_video_container:has(.mes_video[src]) {
    display: flex;
}

.mes_img {
    max-width: 100%;
    max-height: 40vh;
    image-rendering: -webkit-optimize-contrast;
    cursor: pointer;
}

.mes_img.error {
    visibility: hidden;
    min-height: 100px;
    min-width: 120px;
}

.mes_img_swipes,
.mes_img_controls,
.mes_video_controls {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    display: flex;
    opacity: 0;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    z-index: 1;
    transition: opacity var(--animation-duration) ease-in-out;
    background: linear-gradient(rgba(0, 0, 0, 0.8), transparent);
}

.mes_img_swipes {
    top: unset;
    bottom: 0;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
}


.mes .mes_video_container .mes_img_swipes {
    pointer-events: none;
}

.mes .mes_video_container .mes_img_swipes :is(.mes_img_swipe_left, .mes_img_swipe_right) {
    pointer-events: auto;
}

.mes_img_swipes .right_menu_button,
.mes_img_controls .right_menu_button,
.mes_video_controls .right_menu_button {
    filter: brightness(90%);
    text-shadow: 1px 1px var(--SmartThemeShadowColor) !important;
    padding: 1px;
    height: 1.25em;
    width: 1.25em;
}

.mes_img_swipes .right_menu_button::before,
.mes_img_controls .right_menu_button::before,
.mes_video_controls .right_menu_button::before {

    position: relative;
    top: 0.6125em;
}

.mes_img_swipes .right_menu_button:hover,
.mes_img_controls .right_menu_button:hover,
.mes_video_controls .right_menu_button:hover {
    filter: brightness(150%);
}




.mes_img_container:has(.mes_img.error) .mes_img_swipes,
.mes_img_container:has(.mes_img.error) .mes_img_controls,
.mes_img_container:hover .mes_img_swipes,
.mes_img_container:focus-within .mes_img_swipes,
.mes_img_container:hover .mes_img_controls,
.mes_img_container:focus-within .mes_img_controls,
.mes_video_container:hover .mes_video_controls,
.mes_video_container:has(.mes_video.error) .mes_img_swipes,
.mes_video_container:hover .mes_img_swipes {
    opacity: 1;
}

.mes_media_container:has(.error) .mes_img_controls,
.mes_media_container:has(.error) .mes_img_swipes {
    background: none;
}

.mes .mes_img_container {
    display: flex;
}

body:not(.caption) .mes_img_caption {
    display: none;
}

.mes_img_container:not(.img_swipes) .mes_img_swipes {
    display: none;
}

.mes_img_swipe_counter {
    font-weight: 600;
    filter: drop-shadow(2px 4px 6px black);
    cursor: default;
}

.img_enlarged_holder {

    min-height: 120px;
}

.img_enlarged_holder:has(.zoomed) {
    overflow: auto;
}

.img_enlarged {
    object-fit: contain;
    max-width: 100%;
    height: 100%;
    cursor: zoom-in
}

.img_enlarged.zoomed {
    object-fit: cover;
    width: auto;
    height: auto;
    cursor: zoom-out;
}

.img_enlarged_container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0px;
    height: 100%;
    width: 100%;
}

.img_enlarged_container pre code {
    position: relative;
    display: block;
    overflow-x: auto;
    padding: 1em;
}

.img_enlarged_container pre {
    max-height: 25vh;
    max-height: 25dvh;
    flex-shrink: 0;
    overflow: auto;
}

.popup:has(.img_enlarged.zoomed).large_dialogue_popup {
    height: 100vh !important;
    height: 100dvh !important;
    max-height: 100vh !important;
    max-height: 100dvh !important;
    max-width: 100vw !important;
    max-width: 100dvw !important;
    padding: 0;
}

.popup:has(.img_enlarged.zoomed).large_dialogue_popup .popup-content {
    margin: 0;
    padding: 0;
}

.popup:has(.img_enlarged.zoomed).large_dialogue_popup .img_enlarged_container pre {
    display: none;
}

.popup:has(.img_enlarged.zoomed).large_dialogue_popup .popup-button-close {
    display: none !important;
}

.cropper-container {
    max-width: 100% !important;
}


.mes_video {
    max-width: 100%;
    max-height: 400px;
    background: #000;
}


.mes_video::-webkit-media-controls {
    display: flex !important;
}

.mes_video::-webkit-media-controls-panel {
    background-color: rgba(0, 0, 0, 0.2);
}


.delete-button {
    margin-right: 10px;
    display: inline-flex;
}

#extensions_settings .inline-drawer-toggle.inline-drawer-header,
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header,
#user-settings-block h4,
.standoutHeader {
    background-image: linear-gradient(348deg, var(--white30a)2%, var(--grey30a)10%, var(--black70a)95%, var(--SmartThemeQuoteColor)100%);
    margin-bottom: 5px;
    border-radius: 10px;
    padding: 2px 5px;
    border: 1px solid var(--SmartThemeBorderColor);
    transition: all var(--animation-duration-2x);
}

.standoutHeader.inline-drawer-header {
    padding: 5px;
    margin-bottom: 0;
}

.standoutHeader~.inline-drawer-content {
    border: 1px solid var(--SmartThemeBorderColor);
    padding: 5px;
    border-radius: 10px;
    background-color: var(--black30a);
}

#user-settings-block [name="MiscellaneousToggles"],
#CustomCSS-block,
#CustomCSS-textAreaBlock {
    display: contents;
}

#customCSS {
    flex: 1 1 auto;
    min-height: 20vh;
    min-height: 20dvh;
}

#ui_language_select {
    width: 8em;
}

#extensions_settings .inline-drawer-toggle.inline-drawer-header:hover,
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header:hover,
.standoutHeader.inline-drawer-header:hover {
    filter: brightness(150%);
}

.menu_button_icon {
    display: flex;
    align-items: center;
    width: fit-content;
    gap: 5px;
}

.menu_button_icon span {
    font-size: calc(var(--mainFontSize) * 0.9);
}



#top-settings-holder {
    display: flex;
    margin: 0 auto;
    height: var(--topBarBlockSize);
    justify-content: center;
    z-index: 3005;
    position: relative;
    width: var(--sheldWidth);

}

@media screen and (min-width: 1001px) {

    #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)) {
        z-index: var(--top-settings-holder-max-z-index);
    }
}

.drawer {
    align-items: center;
    justify-content: center;
    display: flex;
    flex-flow: row;
    width: 100%;
}

.drawer-icon {
    display: inline-block;
    cursor: pointer;
    font-size: var(--topBarIconSize);
    padding: 1px 3px;
}

.drawer-icon.openIcon {
    transition: all var(--animation-duration-2x);
}

.drawer-icon.closedIcon {
    opacity: 0.3;
    transition: all var(--animation-duration-2x);
}

.drawer-icon.closedIcon:hover {
    opacity: 1;
}

.code-copy {
    cursor: pointer;
    position: absolute;
    top: 0;
    right: 0;
    height: 22px;
    width: 22px;
    margin: 4px;
    opacity: 0.4;
    display: flex;
    align-items: center;
    justify-content: center;
}

.code-copy:hover {
    opacity: 0.8;
}

.mes-code-preview {
    margin-top: 8px;
    width: 100%;
    position: relative;
}

.mes-code-preview-pending {
    min-height: 220px;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 8px;
    display: grid;
    place-items: center;
    opacity: 0.65;
}

.mes-code-preview-frame-wrap {
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 8px;
    background-color: var(--SmartThemeBlurTintColor);
    width: 100%;
    min-height: 220px;
    overflow: hidden;
}

.mes-code-preview-frame {
    width: 100%;
    min-height: 220px;
    height: 220px;
    border: none;
    display: block;
    background: white;
}

.mes-code-preview-toggle {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 26px;
    height: 26px;
    border: none;
    border-radius: 50%;
    background-color: var(--black50a);
    color: var(--SmartThemeBodyColor);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 3;
    opacity: 0.55;
    transition: opacity var(--animation-duration) ease-in-out;
}

.mes-code-preview-toggle:hover,
.mes-code-preview-toggle.active {
    opacity: 0.9;
}

.mes-code-preview-relocated {
    margin-top: 0;
}

.mes.mes-code-preview-host-active>.mes_block> :not(.mes-code-preview-relocated),
.mes.mes-code-preview-host-active> :not(.mes_block) {
    display: none !important;
}

.mes.mes-code-preview-host-active .mes-code-preview {
    margin-top: 0;
}

.mes_block:has(.mes-code-preview) {
    overflow-y: visible;
}

.custom-drawer-icon,
.inline-drawer-icon {
    display: block;
    cursor: pointer;
    font-size: calc(var(--mainFontSize)*1.5);
    background-size: cover;
    background-repeat: no-repeat;
    filter: brightness(75%);
}

.inline-drawer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px 0;
    cursor: pointer;
}

.inline-drawer-content {
    display: none;
}

.drawer25pWidth {
    flex-basis: calc((var(--sheldWidth) / 4) - 16px);
}

.drawer33pWidth {
    flex-basis: calc((var(--sheldWidth) / 3) - 16px);
}

.drawer-content {
    background-color: var(--SmartThemeBlurTintColor);
    color: var(--SmartThemeBodyColor);
    border-radius: 10px;
    padding: 5px;
    border: 1px solid var(--SmartThemeBorderColor);
    min-width: 450px;
    width: var(--sheldWidth);
    overflow-y: hidden;
    max-height: calc(100vh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));
    max-height: calc(100dvh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));
    display: none;
    position: absolute;
    top: var(--topBarBlockSize);
    left: 0;
    right: 0;
    margin: 0 auto;
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)));
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)));

    transition-property: height, display;
    transition-duration: var(--animation-duration-2x);
    transition-timing-function: ease-in-out;
    transition-behavior: allow-discrete;
}

.drawer-content:is(.openDrawer, .closedDrawer) {
    transition-property: clip-path, translate, display;
    transition-timing-function: var(--tt-drawer-easing);
}

.drawer-content.closedDrawer {
    clip-path: var(--tt-drawer-hidden-clip);
    translate: var(--tt-drawer-hidden-translate);
}

.drawer-content.openDrawer {
    display: block;
    overflow-y: auto;
    clip-path: inset(0);
    translate: none;

    @starting-style {
        clip-path: var(--tt-drawer-hidden-clip);
        translate: var(--tt-drawer-hidden-translate);
    }
}

body.movingUI .inline-drawer-maximize {
    display: none;
}

body:not(.movingUI) .drawer-content.maximized {
    width: var(--sheldWidth) !important;
    top: var(--topBarBlockSize) !important;
    margin: 0 auto !important;
    right: 0 !important;
}


.fillRight,
.fillLeft,
#WorldInfo,
#floatingPrompt {
    min-width: 100px !important;
    min-height: 100px !important;
    position: fixed;
}

.fillLeft,
.fillRight {
    width: calc((100vw - var(--sheldWidth) - 2px) /2);
    width: calc((100dvw - var(--sheldWidth) - 2px) /2);
    max-height: calc(100vh - var(--topBarBlockSize));
    max-height: calc(100dvh - var(--topBarBlockSize));
    height: 100%;
    position: fixed;
    top: 0;
    margin: 0;
    box-shadow: none;
    overflow: hidden;
    flex-flow: column;
    min-width: 100px;
}

.fillLeft {
    left: 0;
    right: auto;
}

.fillRight {
    right: 0;
    left: calc(100% - var(--sheldWidth) /2 + var(--sheldWidth) +1px);
    z-index: 3000;
}

.fillLeft.openDrawer,
.fillRight.openDrawer {
    display: flex;
}



.scrollableInner {
    overflow-x: hidden;
    height: 100%;
}

.scrollableInnerFull {
    height: 100%;
    overflow-Y: auto;
    overflow-X: hidden;
}

.fillLeft .scrollableInner {
    padding: 0.5em 0.75em 0.5em 0.5em
}

.drawer-content select {
    width: 100%;
    font-size: calc(var(--mainFontSize) * 0.95);
}

.settingsSectionWrap {
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    padding: 5px;
}

.wi-enter-footer-text {
    font-size: calc(var(--mainFontSize) * 0.8);
    color: var(--SmartThemeBodyColor);
}

#openai_api-presets select {
    width: 100%;
}

.template_element {
    display: none !important;
}

.openai_logit_bias_text,
.openai_logit_bias_value {
    flex: 1;
}

.editable-slider-notification {
    position: absolute;
    right: 0px;
    left: 0px;
    margin: 0 auto;
    width: 70%;
    top: 5px;
    padding: 0;
    display: block;
    text-align: center;
}

.openai_logit_bias_form {
    display: flex;
    flex-direction: row;
    column-gap: 10px;
    align-items: center;
}

.openai_logit_bias_list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.openai_logit_bias_list:empty {
    width: 100%;
    height: 100%;
}

.logit_bias_form {
    display: flex;
    flex-direction: row;
    column-gap: 10px;
    align-items: center;
}

.logit_bias_text,
.logit_bias_value {
    flex: 1;
}

.logit_bias_list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.logit_bias_list:empty {
    width: 100%;
    height: 100%;
}

.logit_bias_list:empty::before {
    display: flex;
    align-items: center;
    justify-content: center;
    content: "No items";
    font-weight: bolder;
    width: 100%;
    height: 100%;
    opacity: 0.8;
    min-height: 2.5em;
}

.openai_logit_bias_preset_form {
    display: flex;
    flex-direction: row;
    width: 100%;
    gap: 5px;
    align-items: baseline;
}

#openai_logit_bias_new_entry {
    margin-top: 0.5rem;
}

.openai_logit_bias_preset_form select {
    flex: 1;
}

.openai_logit_bias_list:empty::before {
    display: flex;
    align-items: center;
    justify-content: center;
    content: "No items";
    font-weight: bolder;
    width: 100%;
    height: 100%;
    opacity: 0.8;
    min-height: 2.5em;
}

.openai_restorable,
.title_restorable {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
}

.openai_restorable .right_menu_button img {
    height: 20px;
}

#openai_api-presets {
    flex-direction: column;
}

#ReverseProxyWarningMessage {
    display: none;
}

.reverse_proxy_warning:not(small) {
    color: var(--warning);
    background-color: var(--black70a);
    text-shadow: none !important;
    margin-top: 5px !important;
    border-radius: 5px;
    padding: 3px;
    border: 1px solid var(--SmartThemeBorderColor);
}

.neutral_warning {
    color: var(--warning);
    font-weight: 800;
}

.neutral_warning[data-for] {
    display: none;
}

.max_context_unlocked_block .checkbox_label {
    flex-wrap: wrap;
}


#rm_group_add_members a,
.rm_group_members a {
    color: var(--SmartThemeBodyColor);
}

.draggable {
    min-width: 100px;
    min-height: 100px;
    max-height: 90vh;
    max-width: 90vw;
    width: calc((100vw - var(--sheldWidth)) /2);
    position: absolute;
    padding: 0;
    filter: drop-shadow(1px 1px 2px var(--black50a));
    z-index: 29;
    overflow: hidden;
    display: none;
    bottom: 0;
    border-radius: 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    aspect-ratio: unset;
    backdrop-filter: blur(var(--SmartThemeBlurStrength));
    background-color: var(--SmartThemeBlurTintColor);
    padding: 5px;
}

.zoomed_avatar {

    --maxWidth: calc(90vh * 0.666);

    --leftGapWidth: calc((100vw - var(--sheldWidth)) / 2);

    --leftPosition: max(0px, calc((var(--leftGapWidth) - var(--maxWidth)) / 2));
    padding: 0;
    border: 0;
    background-color: transparent;
    max-width: var(--maxWidth);
    left: var(--leftPosition);
    position: absolute;
    height: auto;
    max-height: 90vh !important;
    align-items: start;
}




.zoomed_avatar_container {
    width: 100%;

    max-height: 90vh;
    max-width: 90dvh;
}

.zoomed_avatar img {
    height: unset !important;
    width: 100%;
    object-fit: contain !important;
    border-radius: 10px;
}


.no-scrollbar::-webkit-scrollbar {
    display: none;
}


.no-scrollbar {
    -ms-overflow-style: none;

    scrollbar-width: none;

}

#groupMemberListPopoutClose {
    height: 15px;
    aspect-ratio: 1 / 1;
    font-size: 20px;
    opacity: 0.5;
    transition: all var(--animation-duration-2x);
}



#groupMemberListPopout {
    padding: 0;
    height: 50%;
}

#groupMemberListPopout .currentGroupMembers {
    height: 100%;
}

#groupMemberListPopout .rm_group_members {

    margin: 0;
    padding: 0;
    padding-top: 20px;

}



.timestamp {
    font-size: calc(var(--mainFontSize) * 0.7);
    font-weight: 400;
}

.lastInContext {
    border-top: 3px dotted var(--SmartThemeQuoteColor) !important;
}

.icon-svg {

    fill: currentColor;
    width: auto;
    height: 14px;
    aspect-ratio: 1;

    place-self: center;
}

.paginationjs {
    display: flex;
    align-items: center;
    flex-direction: row;
}


.paginationsjs-pages {
    margin: 0.5em 0;
    display: flex;
    justify-content: center;
    align-items: center;
}

.paginationjs-pages ul {
    list-style-type: none;
    margin: 0.25em;
    padding: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 5px;
    user-select: none;
}

.paginationjs-size-changer select {
    width: unset;
    margin: 0;
    font-size: calc(var(--mainFontSize) * 0.85);
    padding-right: 20px;
}

.paginationjs-pages ul li a {
    padding: 0.25em;
    font-family: 'StarPort Symbols';
    text-decoration: none;
    color: var(--SmartThemeBodyColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    transition: opacity var(--animation-duration-2x);
    opacity: 0.8;
    cursor: pointer;
}

.paginationjs-pages ul li a:hover {
    opacity: 1;
}

.paginationjs-pages ul li.active a {
    color: var(--SmartThemeQuoteColor);
    border-color: var(--SmartThemeQuoteColor);
    opacity: 1;
}

.paginationjs-pages ul li.disabled a {
    opacity: 0.5;
    cursor: not-allowed;
}

.paginationjs-nav {
    padding: 2px;
    font-size: calc(var(--mainFontSize) * .8);
    font-weight: bold;
    width: auto;
}

.onboarding {
    display: flex;
    flex-direction: column;
    gap: 10px;
    text-align: left;
    height: 100%;
}

.onboarding span.menu_button {
    display: inline-flex;
}

.onboarding>h3 {
    align-self: center;
}

#show_more_messages {
    text-align: center;
    margin: 10px auto;
    font-weight: 500;
    order: -1;
    cursor: pointer;
    padding: 0.5em 1em;
    background-color: var(--SmartThemeBlurTintColor);
    width: fit-content;
    border-radius: 10px;
    outline: 1px solid var(--SmartThemeBorderColor);
}

.draggable img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}


@media screen and (max-width: 1000px) {
    .draggable {
        display: block;
        width: 100vw;
        height: 100vh;
        z-index: 9999;
    }
}


.regex-brackets {
    color: #FFB347;
}


.regex-special {
    color: #B0E0E6;
}


.regex-quantifier {
    color: #DDA0DD;
}


.regex-operator {
    color: #FFB6C1;
}


.regex-flags {
    color: #98FB98;
}


.regex-delimiter {
    font-weight: bold;
    color: #FF6961;
}


.regex-highlight {
    color: #FAF8F6;
}

.popup:has(.faPicker) {

    height: 70%;

    .popup-content {
        display: flex;
        flex-direction: column;
    }
}

.faPicker-container {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    ;
}

.faQuery-container {
    flex: 0 0 auto;
}

.faPicker {
    flex: 1 1 auto;
    overflow: auto;
    gap: 1em;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(3.5em, 1fr));

    .menu_button {
        aspect-ratio: 1 / 1;
        font-size: 2em;
        height: 1lh;
        line-height: 1.2;
        padding: 0.25em;
        width: unset;
        box-sizing: content-box;

        &.hidden {
            display: none;
        }
    }
}

.faPicker:not(:has(:not(.hidden)))::after {
    content: 'No icons found';
    color: var(--SmartThemeBodyColor);
    opacity: 0.7;
    width: max-content;
}

#AdvancedFormatting .autoSetHeight {
    overflow-wrap: anywhere;
}

#SystemPromptColumn summary,
#InstructSequencesColumn summary {
    font-size: 0.95em;
    cursor: pointer;
}

#SystemPromptColumn details,
#InstructSequencesColumn details:not(:last-of-type) {
    margin-bottom: 5px;
}

#user_avatar_block {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}


.model-card {
    font: inherit;
    text-align: start;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px;
    border: 1px solid #333;
    border-radius: 8px;
    background-color: #222;
    color: #fff;
    margin: 7px;
    width: calc(100% - 7px);
    box-sizing: border-box;
    transition: transform var(--animation-duration-2x) ease-in-out, background-color var(--animation-duration-2x) ease-in-out, border var(--animation-duration-2x) ease-in-out;
}

.model-card .details-container {
    text-align: right;
    line-height: 0.9;
}

.model-card:hover {
    transform: scale(1.01);
    background-color: #444;

    transition: transform var(--animation-duration-2x) ease-in-out, background-color var(--animation-duration-2x) ease-in-out;
}

.model-card.selected {
    border: 2px solid var(--okGreen70a);
    background-color: var(--okGreen70a);
}

.model-info {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.model-title {
    font-size: calc(var(--mainFontSize) * 0.95);
    font-weight: bold;
    overflow: hidden;
}

.model-details {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
    min-width: 120px;
}

.model-class,
.model-context-length,
.model-date-added {
    font-size: calc(var(--mainFontSize) * 0.75);
}

.model-class,
.model-context-length {
    margin-bottom: 5px;
}

#featherless_model_pagination_container .paginationjs-nav {
    min-width: max-content;
}

#featherless_model_card_block.grid-view {
    grid-template-columns: repeat(2, 1fr);
    display: flex;
    flex-wrap: wrap;

    justify-content: flex-start;
}


#featherless_model_card_block.grid-view .model-card {
    flex-direction: column;
    flex: 1 1 calc(50% - 30px);
}

#featherless_model_search_bar {
    width: 15ch;
    flex-grow: 0;
    align-self: center;
}

#featherless_model_sort_order {
    width: auto;
    flex-shrink: 0;
    align-self: center;
}

#featherless_model_grid_toggle {
    flex-shrink: 0;
    width: auto;
    cursor: pointer;
}

#featherless_category_selection,
#featherless_class_selection {
    display: flex;
    width: auto;
    align-self: center;
}

@media (max-width: 768px) {
    .model-card {
        flex-direction: column;
        align-items: stretch;
    }

    .model-info,
    .model-details,
    .model-date-added {
        width: 100%;
        text-align: left;
    }

    #featherless_model_search_bar {
        flex: 1;
        flex-basis: 100%;
    }

}


.alternate_grettings {
    display: grid;
    grid-template-rows: auto auto auto 1fr;
    max-height: 100%;
    overflow: hidden;
}

.alternate_greetings_list {
    overflow-y: scroll;
}

.mes_text div[data-type="assistant_note"]:has(.assistant_note_export) {
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    justify-content: space-between;
    align-items: center;
    gap: 5px;
}

.mes_text div[data-type="assistant_note"]:has(.assistant_note_export)>div {
    flex: 1;
    text-align: left;
}

.oneline-dropdown label {
    margin-top: 3px;
    margin-bottom: 5px;
    flex-grow: 1;
    text-align: left;
}

.oneline-dropdown select {
    min-width: fit-content;
    width: 40%;
}

.multiline {
    white-space: pre-wrap;
}

.info-block {
    padding: 10px 1em;
    margin: 1em 0;
    border-radius: 10px;
    border-left: 5px solid;
    background-color: var(--SmartThemeBlurTintColor);
    color: var(--SmartThemeBodyColor);
    backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)));
    -webkit-backdrop-filter: blur(calc(var(--SmartThemeBlurStrength)));
}

.info-block.hint {
    border-color: var(--info-color, #7fb3e8);
    background-color: rgba(163, 201, 241, 0.2);
}

.info-block.info {
    border-color: var(--default-color, #e8e07f);
    background-color: rgba(255, 255, 224, 0.2);
}

.info-block.warning {
    border-color: var(--warning-color, #e8a97f);
    background-color: rgba(241, 198, 163, 0.2);

    font-weight: unset;
}

.info-block.error {
    border-color: var(--error-color, #e87f7f);
    background-color: rgba(241, 163, 163, 0.2);
}

button:where(.fa, .fas, .far, .fab, .fa-solid, .fa-regular, .fa-brands, .right_menu_button, .mes_button, .list-group-item) {
    background: none;
    border: 0;
    padding: 0;
    font: inherit;
    color: inherit;
}


:is(.fas, .far, .fa-solid, .fa-regular, .fa-classic)::before { font-family: var(--fa-style-family-classic); }
:is(.fab, .fa-brands)::before { font-family: var(--fa-style-family-brands); }

@supports (content: "" / "") {

    :is(.fas, .far, .fab, .fa-solid, .fa-regular, .fa-brands, .fa-classic, .fa)::before,
    .menu_button.toggleable::before,
    .rm_tag_bogus_drilldown .tag:not(:first-child)::before,
    .bg_example.locked-background::after,
    .bg_example.selected-background::before,
    #Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {
        content: var(--fa) / "";
    }
}


.tt-sortable-list > [role="listitem"] > span { flex: 1; }
.tt-sortable-list > :first-child .tt-sortable-list-up,
.tt-sortable-list > :last-child .tt-sortable-list-down { opacity: 0.35; }
@media (pointer: coarse) {
    .tt-sortable-list > [role="listitem"] .right_menu_button { padding: 5px; min-width: 24px; min-height: 24px; }
}

.sampler-state { margin-left: auto; opacity: 0.75; }

.tt-control-shell { position: relative; }

.tt-control-shell:has(> .sr-only:focus-visible) {
    outline: 1px solid var(--interactable-outline-color);
    outline-offset: -1px;
}

/* css/backgrounds.css */
#bg1 {
    background-repeat: no-repeat;
    background-attachment: fixed;
    background-size: cover;
    position: absolute;
    width: 100%;
    height: 100%;
    transition: background-image var(--animation-duration-3x) ease-in-out;
    z-index: -1;
}


#bg1.tt-window-background {
    position: fixed;
    left: var(--tt-window-x);
    top: var(--tt-window-y);
    width: var(--tt-window-width);
    height: var(--tt-window-height);
    background-attachment: scroll;

    transition: none;
}


#background_fitting {
    max-width: 8em;
}


#bg1.cover {
    background-size: cover;
    background-position: center;
}


#bg1.contain {
    background-size: contain;
    background-position: center;
    background-repeat: no-repeat;
}


#bg1.stretch {
    background-size: 100% 100%;
}


#bg1.center {
    background-size: auto;
    background-position: center;
    background-repeat: no-repeat;
}


.drawer-content.openDrawer.bg-drawer-layout {
    display: flex;
}

.bg-drawer-layout {
    flex-direction: column;
    padding: 0;
}

#bg-header-fixed {
    flex-shrink: 0;
    padding: 5px;
    background-color: var(--SmartThemeBlurTintColor);
    border-bottom: 1px solid var(--SmartThemeBorderColor);
    width: 100%;
}

.bg-header-row-1,
.bg-header-row-2 {
    display: flex;
    gap: 5px;
    width: 100%;
    align-items: baseline;
}


.heading-container-with-controls {
    position: relative;
}

.heading-container-with-controls .heading-text {
    margin: 10px 0;
}

.heading-container-with-controls .heading-controls {
    position: absolute;
    right: 5px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    gap: 5px;
}

#bg_menu_content,
#bg_custom_content {
    display: grid;
    gap: 5px;
    width: 100%;
    grid-template-columns: repeat(var(--bg-thumb-columns, 5), 1fr);
}

#bg-filter {
    font-size: calc(var(--mainFontSize) * 0.95);
}

#bg-sort {
    width: auto;
    max-width: 6em;
    flex-shrink: 0;
}


.bg_example:hover .BGSampleTitle {
    opacity: 1;
}

.bg_example .mobile-only-menu-toggle,
.bg_folder_tile .mobile-only-menu-toggle {
    display: none;
}

.bg_example {
    cursor: pointer;
    box-shadow: 0 0 7px var(--black50a);
    position: relative;
    overflow: hidden;
    border-radius: 8px;
    border: 0px solid transparent;
    outline: 2px solid var(--SmartThemeBorderColor);
    outline-offset: -1px;

    height: auto;
    aspect-ratio: 16 / 9;
}

.bg_example:focus-visible {
    outline-offset: inherit;
    outline-color: var(--interactable-outline-color);
}

.bg_example.locked-background {
    outline: 2px solid var(--golden);
    outline-offset: 0;
}

.bg_example.locked-background::after,
.bg_example.selected-background::before,
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {
    font-family: 'StarPort Symbols';
    content: var(--fa);
    font-weight: 900;
    position: absolute;
    z-index: 4;
    filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.8));
    pointer-events: none;
}

.bg_example.selected-background::before,
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {
    --fa: '\\f00c';
    top: 5px;
    color: var(--white100);
    font-size: calc(var(--mainFontSize) * 0.9);
}

.bg_example.locked-background::after {
    --fa: '\\f023';
    bottom: 5px;
    right: 5px;
    color: var(--golden);
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.8));
    font-size: calc(var(--mainFontSize) * 0.8);
}

.bg_example:not(.locked-background) .jg-unlock,
.bg_example.locked-background .jg-lock {
    display: none;
}

.bg_example.selected-background {
    outline: 2px solid white;
    outline-offset: 0;
}

.bg_example.selected-background::before {
    left: 5px;
}

#bg_selection_mode_button.active {
    color: var(--golden);
}

#bg_group_select_count {
    font-weight: 700;
}

#Backgrounds.bg-selection-mode #bg_menu_content .bg_example .jg-menu {
    display: none;
}

#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected {
    outline: 2px solid var(--interactable-outline-color);
    outline-offset: 0;
}

#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {
    right: 5px;
}

.bg_example .jg-menu {
    display: flex;
    position: absolute;
    top: 2px;
    right: 2px;
    background-color: rgba(0, 0, 0, 0.5);
    border-radius: 5px;
    padding: 3px 3px;
    z-index: 3;
    backdrop-filter: blur(4px);
    border: 1px solid var(--SmartThemeBorderColor);
    justify-items: center;
    align-items: center;

    opacity: 0;
    visibility: hidden;
    transform: scale(0.9);
    transform-origin: center;
    transition: opacity var(--animation-duration) ease-out, visibility var(--animation-duration) ease-out, transform var(--animation-duration) ease-out;
}

.bg_example:hover .jg-menu,
.bg_example:focus-within .jg-menu {
    opacity: 1;
    visibility: visible;
    transform: scale(1);
}

.bg_example .jg-button {
    display: flex;
    width: 24px;
    height: 24px;
    align-items: center;
    justify-content: center;
    color: white;
    padding: 5px;
    font-size: 1.1em;
    border-radius: 5px;
    transition: background-color var(--animation-duration) ease;
}

.bg_example .jg-button:hover {
    background-color: rgba(255, 255, 255, 0.2);
}


#bg-scroll-top {
    position: absolute;
    bottom: 20px;
    right: 20px;
    width: 42px;
    height: 42px;
    background: var(--SmartThemeBlurTintColor);
    color: var(--SmartThemeBodyColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 50%;
    cursor: pointer;
    z-index: 10;
    font-size: 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity var(--animation-duration) ease;
    pointer-events: none;
}

#bg-scroll-top.visible {
    opacity: 1;
    pointer-events: auto;
}

#bg-scroll-top:hover {
    filter: brightness(150%);
    outline: 1px solid var(--interactable-outline-color);
}

#bg-scroll-top .fa-solid {
    margin: 0;
    padding: 0;
    line-height: 1;
}

.thumbnail-clipper {
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    overflow: hidden;
    border-radius: inherit;
    background-size: cover;
    background-position: center;
}

.bg_example:not([custom="true"]) .jg-copy,
.bg_example[custom="true"] .jg-edit {
    display: none;
}


.bg_example .BGSampleTitle {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
    color: var(--SmartThemeBodyColor);
    font-size: 0.9em;
    font-weight: 600;
    padding: 0px 6px 2px;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 0;
    transition: opacity var(--animation-duration) ease-in-out;
    pointer-events: none;
    border-radius: 0 0 8px 8px;
}

.bg_example:hover .BGSampleTitle,
.bg_example:focus-within .BGSampleTitle {
    opacity: 1;
}

#bg_tabs {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    height: 100%;
    overflow-y: hidden;
    gap: 5px;
}

#bg_tabs .bg_tabs_list {
    display: flex;
    flex-direction: row;
    gap: 5px;
    background: none;
    border: none;
    margin: 5px 0;
    padding: 0;
    padding-right: 4em;
    position: relative;
}

#bg_tabs .bg_tabs_list .bg_tab_button {
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    min-width: 8em;
    list-style: none;
    color: var(--SmartThemeBodyColor);
    background-color: var(--SmartThemeBlurTintColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    padding: 0;
    cursor: pointer;
    font-weight: 600;
    margin: 0 !important;
    filter: none;
    opacity: 0.8;
    transition: opacity var(--animation-duration-2x);
}

#bg_tabs .bg_tabs_list .bg_tab_button:hover {
    opacity: 1;
}

#bg_tabs .bg_tabs_list .bg_tab_button.ui-tabs-active {
    background-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 33%, var(--SmartThemeBlurTintColor) 66%);
}

#bg_tabs.ui-widget-content {
    border: none !important;
}

#bg_tabs .bg_tabs_list::before,
#bg_tabs .bg_tabs_list::after {
    display: none;
}

#bg_tabs .bg_tabs_list .bg_tab_button a {
    width: 100%;
    height: 100%;
    padding: 3px 5px;
    cursor: pointer;
    color: var(--SmartThemeBodyColor);
}

#bg_tabs .bg_tab_panel {
    flex-grow: 1;
    height: 100%;
    overflow-y: auto;
    padding: 10px;
}

#bg_custom_content:not(:empty)~#bg_chat_hint {
    display: none;
}

.bg_folder_grid.bg_list {
    display: grid;
    gap: 5px;
    width: 100%;
    grid-template-columns: repeat(calc(var(--bg-thumb-columns, 5) + 2), 1fr);
    margin-bottom: 10px;
}

.bg_folder_grid:empty {
    display: none;
}

.bg_folder_tile {
    cursor: pointer;
    position: relative;
    overflow: hidden;
    border-radius: 8px;
    height: auto;
    aspect-ratio: 1 / 1;
    outline: 2px solid var(--SmartThemeBorderColor);
    outline-offset: -1px;
    box-shadow: 0 0 7px var(--black50a);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: var(--SmartThemeBlurTintColor);
    transition: filter var(--animation-duration) ease;
}

.bg_folder_tile:hover {
    filter: brightness(1.1);
}

.bg_folder_tile_cover {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-size: cover;
    background-position: center;
    border-radius: inherit;
}

.bg_folder_tile_overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.85));
    color: var(--SmartThemeBodyColor);
    padding: 6px 8px 4px;
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 0.85em;
    font-weight: 600;
    pointer-events: none;
    border-radius: 0 0 8px 8px;
}

.bg_folder_tile_overlay i {
    font-size: 0.9em;
    opacity: 0.8;
}

.bg_folder_tile_name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}


.bg_folder_tile .bg_folder_tile_menu {
    display: flex;
    position: absolute;
    top: 2px;
    right: 2px;
    background-color: rgba(0, 0, 0, 0.5);
    border-radius: 5px;
    padding: 3px;
    z-index: 3;
    backdrop-filter: blur(4px);
    border: 1px solid var(--SmartThemeBorderColor);
    align-items: center;

    opacity: 0;
    visibility: hidden;
    transform: scale(0.9);
    transform-origin: center;
    transition: opacity var(--animation-duration) ease-out, visibility var(--animation-duration) ease-out, transform var(--animation-duration) ease-out;
}

.bg_folder_tile:hover .bg_folder_tile_menu,
.bg_folder_tile:focus-within .bg_folder_tile_menu {
    opacity: 1;
    visibility: visible;
    transform: scale(1);
}

.bg_folder_tile .jg-button {
    display: flex;
    width: 24px;
    height: 24px;
    align-items: center;
    justify-content: center;
    color: white;
    padding: 5px;
    font-size: 1.1em;
    border-radius: 5px;
    transition: background-color var(--animation-duration) ease;
}

.bg_folder_tile .jg-button:hover {
    background-color: rgba(255, 255, 255, 0.2);
}


.bg_new_folder_tile {
    border: 2px dashed var(--SmartThemeBorderColor);
    outline: none;
    color: var(--SmartThemeBodyColor);
    opacity: 0.6;
    gap: 6px;
    font-size: 0.85em;
    font-weight: 600;
}

.bg_new_folder_tile:hover {
    opacity: 1;
    transform: scale(1.03);
}


.bg_folder_breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 0;
    margin-bottom: 5px;
}

.bg_current_folder_name {
    font-weight: 600;
    font-size: 1em;
    color: var(--SmartThemeBodyColor);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

#Backgrounds:not(.in-folder-view) .jg-set-cover {
    display: none !important;
}

#Backgrounds.in-folder-view .jg-set-cover {
    display: flex !important;
}


.bg_example[custom="true"] .jg-folder,
.bg_example[custom="true"] .jg-set-cover {
    display: none !important;
}

/* css/tags.css */
#bulk_tags_div,
#tags_div {
    min-width: 0;
}

.tag_controls {
    display: flex;
    flex-direction: row;
    gap: 5px;
    align-items: center;
}

.tag_view_item {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 6px;
    margin-bottom: 5px;
}

.tag_view_name {
    text-align: left;
}

.tag_view_counter {
    text-align: right;
    flex: 1;
}

.tag_view_color_picker {
    position: relative;
}

.tag_view_color_picker .link_icon {
    position: absolute;
    top: 50%;
    right: 0px;
    opacity: 0.5;
}

.tag_delete {
    padding: 2px 4px;
    color: var(--SmartThemeBodyColor) !important;
}

.tag {
    border-radius: 5px;
    border-style: solid;
    border-width: 1px;
    box-sizing: border-box;
    color: var(--SmartThemeBodyColor);
    background-color: var(--black30a);
    border-color: var(--white50a);
    padding: 0.1rem 0.2rem;
    font-size: calc(var(--mainFontSize) - 5%);
    display: flex;
    flex-direction: row;
    align-items: center;
    position: relative;
    gap: 10px;
    width: fit-content;
    min-width: 0;
    text-shadow: none !important;
}

.rm_tag_filter .tag:not(.actionable) {
    display: none;
}

.tag.tag-absent {
    text-decoration: line-through;
}

.tag.actionable {
    border-radius: 50%;
    aspect-ratio: 1 / 1;
    min-height: calc(var(--mainFontSize) * 2);
    min-width: calc(var(--mainFontSize) * 2);
    font-size: calc(var(--mainFontSize) * 1);
    padding: 0;
    display: flex;
    justify-content: center;
    align-items: center;
}

.tag.actionable.clearAllFilters {
    border: 0;
    background: none;
}

.tag.placeholder-expander {
    cursor: alias;
    border: 0;
}

.tagListHint {
    align-self: center;
    display: flex;
    margin-right: 10px;
}

.tag_remove {
    cursor: pointer;
}

.tags {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 0.2rem;
    align-items: flex-end;
}

#bulkTagsList,
#tagList.tags {
    margin: 5px 0;
}

#bulkTagsList,
#tagList .tag,
#groupTagList .tag {
    opacity: 0.6;
}

#tagList .tag:has(.tag_remove:hover) {
    opacity: 1;
}

#tagList .tag:has(.tag_remove:hover) .tag_name {
    opacity: 0.6;
}

.tags.tags_inline {
    opacity: 0.6;
    column-gap: 0.2rem;
    row-gap: 0.2rem;
    justify-content: flex-start;
    max-height: 66%;
    overflow: hidden;
    flex-basis: 100%;
}

.tag_name {
    text-overflow: ellipsis;
    overflow: hidden;
    text-align: left;
    white-space: nowrap;
    text-shadow: none !important;
}

.tags_inline .tag {
    font-size: calc(var(--mainFontSize) - 15%);
    padding: 0 0.15rem;
}

.rm_tag_controls {
    display: flex;
    column-gap: 10px;
    row-gap: 5px;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: flex-start;
    margin-top: 5px;
    max-height: 40dvh;
    overflow-y: auto;
}

.rm_tag_filter .tag {
    cursor: pointer;
    opacity: 0.6;
    filter: brightness(0.8);
}

.rm_tag_filter .tag.actionable {
    transition: opacity var(--animation-duration-2x);
}

.rm_tag_filter .tag:hover {
    opacity: 1;
    filter: brightness(1);
}

.tags_view {
    margin: 0;
    aspect-ratio: 1 / 1;
}

.tag.selected {
    opacity: 1 !important;
    filter: none !important;
}

.tag.excluded {
    opacity: 1 !important;
    filter: saturate(0.4) !important;
    border: 1px solid red;
}

.tag.excluded::after {
    position: absolute;
    height: calc(var(--mainFontSize)*1.5);
    left: 0;
    right: 0;
    content: "\\d7";
    pointer-events: none;
    font-size: calc(var(--mainFontSize) *3);
    color: red;
    line-height: calc(var(--mainFontSize)*1.3);
    text-align: center;
    text-shadow: 1px 1px 0px black,
        -1px -1px 0px black,
        -1px 1px 0px black,
        1px -1px 0px black;
    opacity: 1;
}

.tag_as_folder.right_menu_button {
    filter: brightness(75%) saturate(0.6);
    margin-right: 5px;
}

.tag_as_folder.right_menu_button:hover,
.tag_as_folder.right_menu_button.flash {
    filter: brightness(150%) saturate(0.6);
}

.tag_as_folder.right_menu_button.no_folder {
    filter: brightness(25%) saturate(0.25);
}

.tag_as_folder.right_menu_button .tag_folder_indicator {
    position: absolute;
    top: calc(var(--mainFontSize) * -0.5);
    right: calc(var(--mainFontSize) * -0.5);
    font-size: calc(var(--mainFontSize) * 1);
    line-height: calc(var(--mainFontSize) * 1.3);
    text-align: center;
    text-shadow: 1px 1px 0px black,
        -1px -1px 0px black,
        -1px 1px 0px black,
        1px -1px 0px black;
    opacity: 1;
}

.tag.indicator::after {
    position: absolute;
    top: calc(var(--mainFontSize) * -0.5);
    right: -2px;
    content: "\\25CF";
    font-size: calc(var(--mainFontSize) * 1);
    color: var(--SmartThemeBodyColor);
    line-height: calc(var(--mainFontSize) * 1.3);
    text-align: center;
    text-shadow: 1px 1px 0px black,
        -1px -1px 0px black,
        -1px 1px 0px black,
        1px -1px 0px black;
    opacity: 1;
}

.rm_tag_bogus_drilldown {
    height: calc(var(--mainFontSize)* 2 - 2);
}

.rm_tag_bogus_drilldown .tag:not(:first-child) {
    position: relative;
    margin-left: 1em;
}

.rm_tag_bogus_drilldown .tag:not(:first-child)::before {
    font-family: 'StarPort Symbols';
    --fa: "\\f054";
    content: var(--fa);
    position: absolute;
    left: -1em;
    top: auto;
    color: var(--SmartThemeBodyColor);
    text-shadow: 1px 1px 0px black,
        -1px -1px 0px black,
        -1px 1px 0px black,
        1px -1px 0px black;
    opacity: 1;
}

.bogus_folder_select_back .avatar {
    display: none !important;
}

.bogus_folder_select_back .bogus_folder_back_placeholder {
    min-height: calc(var(--mainFontSize)*2);
    width: var(--avatar-base-width);
    justify-content: center;
}

/* css/promptmanager.css */
#completion_prompt_manager .caution {
    color: var(--fullred);
}

#completion_prompt_manager #completion_prompt_manager_list {
    display: flex;
    flex-direction: column;
    min-height: 300px;
}

#completion_prompt_manager .completion_prompt_manager_list_separator hr {
    grid-column-start: 1;
    grid-column-end: 4;
    width: 100%;
    margin: 0.5em 0;
    background-image: linear-gradient(90deg, var(--transparent), var(--SmartThemeBorderColor), var(--transparent));
    min-height: 1px;
}

#completion_prompt_manager #completion_prompt_manager_list li {
    display: grid;
    grid-template-columns: 4fr 80px 45px;
    margin-bottom: 0.5em;
    width: 100%
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid {
    color: var(--white50a);
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid[data-role] {
    vertical-align: unset;
    margin-left: 3px;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_invisible {
    display: none;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_visible {
    display: grid;
}


#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_list_head .prompt_manager_prompt_tokens,
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_tokens {
    font-size: calc(var(--mainFontSize)*0.9);
    text-align: right;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .prompt_manager_prompt_controls {
    text-align: right;
}

#completion_prompt_manager .completion_prompt_manager_list_head {
    padding: 0.5em 0.5em 0;
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt {
    align-items: center;
    padding: 0.5em;
    border: 1px solid var(--SmartThemeBorderColor);
    --completion-prompt-manager-handle-column: 0px;
    grid-template-columns: var(--completion-prompt-manager-handle-column) 4fr 80px 45px;
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls {
    display: flex;
    justify-content: space-between;
    font-size: calc(var(--mainFontSize)*1.2);
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls span {
    display: flex;
    height: 18px;
    width: 18px;
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt span span span {
    flex-direction: column;
    justify-content: center;
    margin-left: 0.25em;
    cursor: pointer;
    transition: var(--animation-duration-2x) ease-in-out;
    height: 20px;
    width: 20px;

    --pm-icon-alpha: 40%;
    -webkit-text-fill-color: color-mix(in srgb, currentColor var(--pm-icon-alpha), transparent);
    text-shadow:
        0px 0px calc(var(--shadowWidth) * 1px) color-mix(in srgb, var(--SmartThemeShadowColor) var(--pm-icon-alpha), transparent),
        0px 0px 2px color-mix(in srgb, black var(--pm-icon-alpha), transparent);
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt span span span:hover {
    --pm-icon-alpha: 100%;
}


body>.completion_prompt_manager_prompt[data-pm-identifier] {
    z-index: calc(var(--top-settings-holder-max-z-index) + 1) !important;
    display: block;
    padding: 0.5em;
    border: 1px solid var(--SmartThemeBorderColor);
    background: var(--SmartThemeBlurTintColor);
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

body>.completion_prompt_manager_prompt[data-pm-identifier]>:not(.completion_prompt_manager_prompt_name) {
    display: none;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_edit,
#completion_prompt_manager_popup #completion_prompt_manager_popup_chathistory_edit,
#completion_prompt_manager_popup #completion_prompt_manager_popup_dialogueexamples_edit,
#completion_prompt_manager_popup #completion_prompt_manager_popup_inspect {
    display: none;
    padding: 0.5em;
    height: 100%;
    display: flex;
    flex-direction: column;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry {
    padding: 0.5em;
    flex: 1;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.completion_prompt_manager_popup_entry_form .select2-container {
    margin: 5px 0;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_control:has(#completion_prompt_manager_popup_entry_form_prompt) {
    flex: 1;
    display: flex;
    flex-direction: column;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_prompt {
    flex: 1;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_inspect .completion_prompt_manager_popup_entry {
    padding: 0.5em;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_inspect_list {
    margin-top: 1em;
}

#completion_prompt_manager_popup .completion_prompt_manager_prompt {
    margin: 1em 0;
    padding: 0.5em;
    border: 1px solid var(--SmartThemeBorderColor);
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_close_button {
    font-size: 1em;
    padding: 0.5em;
}

.completion_prompt_manager_popup_entry_form_control {
    margin-top: 1em;
}

#prompt-manager-reset-character,
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_reset {
    color: rgb(220 173 16);
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_close,
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_reset,
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_save {
    font-size: 1.25em;
    padding: 0.5em;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_control #completion_prompt_manager_popup_entry_form_prompt {
    min-height: 200px;
}

#completion_prompt_manager_popup_entry_form_fields {
    resize: vertical;
}

#completion_prompt_manager_popup_entry_form_prompt_hint:empty,
#completion_prompt_manager_popup_entry_form_fields_error:empty {
    display: none;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry .completion_prompt_manager_popup_entry_form_footer {
    display: flex;
    justify-content: space-between;
    margin-top: 1em;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_draggable {
    cursor: grab;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name {
    white-space: nowrap;
    overflow: hidden;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-inspect-action {
    color: var(--SmartThemeBodyColor);
    cursor: pointer;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-inspect-action:hover {
    text-decoration: underline;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_disabled .completion_prompt_manager_prompt_name,
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_disabled .completion_prompt_manager_prompt_name .prompt-manager-inspect-action {
    color: var(--white30a);
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt:not(.completion_prompt_manager_prompt_disabled) .prompt-manager-toggle-action {
    color: var(--SmartThemeQuoteColor);
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt.completion_prompt_manager_prompt_disabled {
    border: 1px solid var(--white20a);
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .mes_edit {
    margin-left: 0.5em;
}

#completion_prompt_manager .completion_prompt_manager_error {
    padding: 1em;
    border: 3px solid var(--fullred);
    margin-top: 1em;
    margin-bottom: 0.5em;
}

#completion_prompt_manager .completion_prompt_manager_header {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    color: var(--white50a);
    margin-top: 0.5em;
    padding: 0 0.25em;
    width: 100%
}

#completion_prompt_manager .completion_prompt_manager_header div {
    margin-top: 0.5em;
    width: fit-content;
}

#completion_prompt_manager .completion_prompt_manager_header .tt-request-preview-button {
    display: inline-flex;
    margin: 0 0 0 0.5em;
    vertical-align: middle;
}

#completion_prompt_manager .completion_prompt_manager_header_advanced {
    display: flex;
    margin-right: 0.25em;
}

#completion_prompt_manager .completion_prompt_manager_header_advanced span {
    flex-direction: column;
    justify-content: center;
    margin-left: 0.25em;
    transition: var(--animation-duration-2x) ease-in-out;
    filter: drop-shadow(0px 0px 2px black);
}

#completion_prompt_manager .completion_prompt_manager_header_advanced span.fa-solid {
    display: inherit;
}

#completion_prompt_manager .completion_prompt_manager_footer {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    gap: 0.25em;
    padding: 0 0.25em;
    width: 100%
}

#completion_prompt_manager .completion_prompt_manager_footer a {
    font-size: 12px;
}

#completion_prompt_manager .completion_prompt_manager_important a {
    font-weight: 600;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid.prompt-manager-overridden {
    margin-left: 3px;
    color: var(--SmartThemeQuoteColor);
    cursor: pointer;
    opacity: 0.8;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .drag-handle:not(.ui-sortable-handle) {
    display: none;
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:has(.drag-handle.ui-sortable-handle) {
    --completion-prompt-manager-handle-column: 28px;
}

@supports not selector(:has(*)) {
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt {
        --completion-prompt-manager-handle-column: 28px;
    }
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt>.drag-handle {
    grid-column: 1;
    display: flex;
    align-items: center;
    justify-content: center;
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt>.completion_prompt_manager_prompt_name {
    grid-column: 2;
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt>span:nth-of-type(3) {
    grid-column: 3;
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt>.prompt_manager_prompt_tokens {
    grid-column: 4;
}

#completion_prompt_manager_footer_append_prompt {
    font-size: 1em;
}

#prompt-manager-export-format-popup {
    padding: 0.25em;
    display: none;
}

#prompt-manager-export-format-popup[data-show] {
    display: block;
}

#completion_prompt_manager_popup {
    margin-top: 0;
}

#completion_prompt_manager_popup {
    overflow-y: auto;
    height: calc(100% - var(--topBarBlockSize));
    position: absolute;
    margin-left: auto;
    margin-right: auto;
    left: 0;
    right: 0;
    top: var(--topBarBlockSize);
    box-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
    padding: 1em;
    border: 1px solid var(--SmartThemeBorderColor);
    flex-direction: column;
    z-index: 3010 !important;
    border-radius: 0 0 20px 20px;
    background-color: var(--SmartThemeBlurTintColor);
}

#prompt-manager-export-format-popup {
    display: none;
}

.prompt-manager-export-format-popup-flex {
    display: flex;
    flex-direction: column;
}

.prompt-manager-export-format-popup-flex .row {
    display: flex;
    justify-content: space-between;
}

.prompt-manager-export-format-popup-flex a,
.prompt-manager-export-format-popup-flex span {
    display: flex;
    margin: auto 0;
    justify-content: space-between;
}

@media screen and (max-width: 412px) {
    #completion_prompt_manager_popup {
        max-width: 100%;
    }

    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt span span span {
        margin-left: 0.5em;
    }
}

.completion_prompt_manager_popup_entry_form_control:has(#completion_prompt_manager_popup_entry_form_prompt:disabled)>div:first-child::after {
    content: attr(external_piece_text);
    display: block;
    width: 100%;
    font-weight: 500;
    text-align: center;
}

.completion_prompt_manager_popup_entry_form_control #completion_prompt_manager_popup_entry_form_prompt:disabled {
    visibility: hidden;
}

#completion_prompt_manager_popup_entry_source_block {
    display: flex;
    justify-content: center;
}

/* css/st-tailwind.css */
.text_warning {
    color: rgb(220 173 16);
}

.text_danger {
    color: var(--fullred);
}

.highlighted {
    color: black;
    background-color: yellow;
    text-shadow: none !important;
}

.m-t-0 {
    margin-top: 0;
}

.m-t-1 {
    margin-top: 1em;
}

.m-t-2 {
    margin-top: 2em;
}

.m-t-3 {
    margin-top: 3em;
}

.m-t-4 {
    margin-top: 4em;
}

.m-t-5 {
    margin-top: 5em;
}

.m-b-1 {
    margin-bottom: 1em;
}

.m-b-2 {
    margin-bottom: 2em;
}

.m-b-3 {
    margin-bottom: 3em;
}

.m-b-4 {
    margin-bottom: 4em;
}

.m-b-5 {
    margin-bottom: 5em;
}

.tooltip {
    cursor: help;
}

.margin-bot-10px,
.marginBot10 {
    margin-bottom: 10px !important;
}

.marginTop10 {
    margin-top: 10px !important;
}

.marginBot5 {
    margin-bottom: 5px !important;
}

.marginTop5 {
    margin-top: 5px !important;
}

.marginTopBot5 {
    margin-top: 5px !important;
    margin-bottom: 5px !important;
}

.margin5 {
    margin: 5px;
}

.marginLeft5 {
    margin-left: 5px;
}

.overflowYAuto {
    overflow-y: auto;
}

.heightMinContent {
    height: min-content;
}

.justifySpaceBetween {
    justify-content: space-between;
}

.justifySpaceEvenly {
    justify-content: space-evenly;
}

.justifySpaceAround {
    justify-content: space-around;
}

.alignitemsflexstart {
    align-items: flex-start !important;
}

.alignItemsFlexEnd {
    align-items: flex-end !important;
}

.alignItemsBaseline {
    align-items: baseline !important;
}

.alignSelfStart {
    align-self: start;
}

.gap0 {
    gap: 0 !important;
}

.gap3px {
    gap: 3px !important;
}

.gap5px {
    gap: 5px !important;
}

.gap10px {
    gap: 10px !important;
}

.gap10h20v {
    gap: 10px 20px !important;
}

.gap10h5v {
    gap: 5px 10px !important;
}

.wide10pMinFit {
    width: 10%;
    min-width: fit-content;
}

.wide100pLess70px {
    width: calc(100% - 70px);
}

.wideMax100px {
    max-width: 100px;
}

.width100px {
    width: 100px;
}

.widthUnset {
    width: unset;
}

.no-border {
    border: none !important;
}

.no-shadow {
    box-shadow: none !important;
}

.height100p {
    height: 100%;
}

.height100pSpaceEvenly {
    align-content: space-evenly;
    height: 100%;
}

.height32px {
    height: 32px;
}

.TxtLrgBoldCenter {
    text-align: center;
    font-size: large;
    font-weight: 600;
}

.textAlignCenter {
    text-align: center;
}

.margin-right-10px {
    margin-right: 10px;
}


.success {
    color: green;
}

.failure {
    color: red;
}

.optional {
    color: lightgray;
}

.monospace {
    font-family: var(--monoFontFamily);
}

.expander {
    flex-grow: 1;
}

.redOverlayGlow {
    color: #800;
    opacity: 0.8 !important;
    text-shadow: none !important;
}

.width100p {
    width: 100%;
}

.flex {
    display: flex;
}

.flexBasis100p {
    flex-basis: 100%;
}

.flexBasis50p {
    flex-basis: 50%
}

.flexBasis25p {
    flex-basis: 25%
}

.flexBasis200px {
    flex-basis: 200px
}

.flexBasis48p {
    flex-basis: 48%
}

.flexBasis30p {
    flex-basis: 30%;
}

.flex-container {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
}

.flexNoGap {
    gap: unset !important;
}

.flexGrow {
    flex-grow: 1;
}

.flexShrink {
    flex-shrink: 1
}

.flexWrap {
    flex-wrap: wrap;
}

.flexnowrap,
.flexNoWrap {
    flex-wrap: nowrap;
}

.inline-flex {
    display: inline-flex;
}

.inline-block {
    display: inline-block;
}

.alignitemscenter,
.alignItemsCenter {
    align-items: center;
}

.alignitemsstart,
.alignItemsStart {
    align-items: start;
}

.overflow-hidden {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.maxWidth200px {
    max-width: 200px;
}

.alignContentFlexStart {
    align-content: flex-start;
}

.alignContentCenter {
    align-content: center;
}

.overflowHidden {
    overflow: hidden;
}

.overflowYScroll {
    overflow-y: scroll;
}

.padding0 {
    padding: 0;
}

.padding5 {
    padding: 5px;
}

.padding10 {
    padding: 10px;
}

.margin0 {
    margin: 0;
}

.margin0auto {
    margin: 0 auto;
}

.margin-r5 {
    margin-right: 5px;
}

.margin-r2 {
    margin-right: 2px;
}

.flexAuto {
    flex: auto;
}

.flex0 {
    flex: 0;
}

.flex1 {
    flex: 1;
}

.flex2 {
    flex: 2 !important;
}

.flex3 {
    flex: 3;
}

.flex4 {
    flex: 4;
}

.flexFlowColumn {
    flex-flow: column;
}

.flexFlowRow {
    flex-flow: row;
}

.wideMinContent {
    width: min-content;
}

.flexWide50p {
    flex: 50%;
}

.wide25p {
    width: 25%;
}

.wide30p {
    width: 30% !important;
}

.justifyLeft {
    text-align: start;
    justify-content: left;
    margin-left: unset;
}

.justifyCenter {
    justify-content: center;
    margin: 0 auto;
}

.justifyContentSpaceAround {
    justify-content: space-around;
}

.justifyContentFlexStart {
    justify-content: flex-start;
}

.justifyContentFlexEnd {
    justify-content: flex-end;
}

.spaceEvenly {
    justify-content: space-evenly;
}

.spaceBetween {
    justify-content: space-between;
}

.widthNatural {
    width: unset !important;
    min-width: unset !important;
    max-width: unset !important;
}

.widthFreeExpand {
    width: -webkit-fill-available;
    width: -moz-available;
}

.wide100p {
    width: 100%;
}

.wide50p {
    width: 50%;
}

.wide50px {
    width: 50px;
}

.indent20p {
    margin-left: 20px;
}

.textarea_compact {
    font-size: calc(var(--mainFontSize) * 0.95);
    line-height: 1.2;
}

.hoverglow {
    transition: opacity var(--animation-duration-2x);
}

.hoverglow:hover {
    opacity: 1 !important;
    cursor: pointer;
}

input:disabled,
textarea:disabled {
    cursor: not-allowed;
    filter: brightness(0.5);
}

#AdvancedFormatting .disabled {
    filter: brightness(0.5);
}

.debug-red {
    border: 1px solid red !important;
}

.debug-yellow {
    border: 1px solid yellow !important;
}

.debug-green {
    border: 1px solid green !important;
}

.debug-blue {
    border: 1px solid blue !important;
}

.debug-purple {
    border: 1px solid purple !important;
}

.fontsize120p {
    font-size: calc(var(--mainFontSize) * 1.2) !important;
}

.fontsize90p {
    font-size: calc(var(--mainFontSize) * 0.9) !important;
}

.fontsize80p {
    font-size: calc(var(--mainFontSize) * 0.8) !important;
}

.fontsize60p {
    font-size: calc(var(--mainFontSize) * 0.6) !important;
}

.paddingBottom5px {
    padding: unset;
    padding-bottom: 5px;
}

.paddingTopBot5 {
    padding: 5px 0;
}

.paddingLeftRight5 {
    padding: 0 5px;
}

.heightFitContent {
    height: fit-content;
}

.widthFitContent {
    width: fit-content;
    min-width: fit-content;
}

.flexGap2 {
    gap: 2px;
}

.flexGap5 {
    gap: 5px;
}

.flexGap10 {
    gap: 10px;
}

.opacity50p {
    opacity: 0.5
}

.grayscale {
    filter: grayscale(100%);
}

.opacity1 {
    opacity: 1 !important;
}

.circleborder30px {
    right: 30px;
    top: 10px;
    position: absolute;
    border: 1px solid var(--SmartThemeBodyColor);
    border-radius: 100%;
    aspect-ratio: 1 / 1;
    height: 30px;
    text-align: center;
    padding: 5px;
}

ul.li-padding-b-1 li {
    padding-bottom: 1em;
}

ul.li-padding-b-2 li {
    padding-bottom: 2em;
}

ul.li-padding-b-5 li {
    padding-bottom: 5em;
}

ul.li-padding-bot5 li {
    padding-bottom: 5px;
}

ul.li-padding-bot10 li {
    padding-bottom: 10px;
}

.wordBreakAll {
    word-break: break-all;
}

/* css/rm-groups.css */
.group_pagination {
    display: flex;
    justify-content: center;
    align-items: center;
}

#rm_group_chats_block .tag.filterByFolder,
#rm_group_chats_block .tag.filterByGroups {
    display: none;
}

#rm_button_group_chats h2 {
    margin-top: auto;
    margin-bottom: auto;
    color: rgb(188, 193, 200, 1);
    border: 1px solid var(--SmartThemeBorderColor);
    ;
    background-color: rgba(0, 0, 0, 0.3);
    padding: 6px;
    border-radius: 10px;
}

#rm_group_chats_block {
    display: none;
    align-items: flex-start;
    padding: 0 5px;
    overflow-y: auto;
}

#rm_group_chats_block h3,
#rm_group_chats_block h5 {
    margin-top: 5px;
    margin-bottom: 5px;
}

#rm_group_buttons>div {
    display: flex;
    flex-direction: column;
}

#rm_group_buttons .checkbox {
    display: flex;
}

#rm_group_buttons .checkbox h4 {
    display: inline-block;
}

#rm_group_buttons>input {

    cursor: pointer;
    user-select: none;
}

#rm_group_buttons>input:disabled {
    filter: brightness(0.3);
    cursor: unset;
}

#rm_group_buttons textarea {
    margin: 0px;
    min-width: 200px;
}

.rm_group_members,
#rm_group_add_members {
    margin-top: 0.25rem;
    margin-bottom: 0.5rem;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    background-color: var(--black30a);
    padding: 2px;
}

#rm_group_buttons_expander {
    flex-grow: 1;
}

#rm_group_delete {
    color: rgb(190, 0, 0);
}

.rm_group_members:empty {
    width: 100%;
    padding: 0.5em 0;
}

.rm_group_members:empty::before {
    content: attr(group_empty_text);

    font-weight: bolder;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    opacity: 0.8;
}

#rm_group_add_members:empty {
    width: 100%;
}

#rm_group_add_members_header {
    display: flex;
    flex-direction: row;
    width: 100%;
    column-gap: 10px;
}

#rm_group_add_members_header input {
    flex: 1;
    width: 100%;
}

#rm_group_add_members:empty::before {
    content: attr(no_characters_text);

    font-weight: bolder;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    opacity: 0.8;
}

.group_member_icon {
    display: flex;
    column-gap: 10px;
    align-items: center;
    justify-content: end;
    flex-grow: 1;
}

.group_member {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
    padding: 5px;
    border-radius: 10px;
}

.group_member .group_member_name {
    flex-grow: 1;
    margin-left: 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    width: calc(100% - 110px);
    display: flex;
    gap: 5px;
    height: 100%;
    flex-direction: column;
    justify-content: center;
}

.group_member_icon .flex-container {
    gap: 0px;
}

.rm_group_members .right_menu_button,
#rm_group_add_members .right_menu_button {
    padding: 0px;
    height: 20px;
    display: flex;
    align-items: center;
}

.rm_group_members .right_menu_button[data-action="speak"],
.rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="disable"] {
    opacity: 0.4;
    filter: brightness(0.5);
    transition: all var(--animation-duration-2x) ease-in-out;
}


.rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="disable"]:hover {
    opacity: inherit;
    filter: drop-shadow(0px 0px 5px rgb(243, 166, 65));
}

.rm_group_members .group_member.disabled .right_menu_button[data-action="enable"] {
    filter: drop-shadow(0px 0px 5px rgb(243, 166, 65));
}


.rm_group_members .right_menu_button[data-action="speak"]:hover {
    opacity: inherit;
    filter: drop-shadow(0px 0px 5px rgb(153, 255, 153));
}


#rm_group_add_members .right_menu_button:not([data-action="add"], [data-action="view"]),
.rm_group_members .right_menu_button[data-action="add"],
.rm_group_members .group_member.disabled .right_menu_button[data-action="disable"],
.rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="enable"] {
    display: none;
}

.group_select {
    display: flex;
    flex-direction: row;
    padding: 5px;
    border-radius: 10px;
    cursor: pointer;
}

.group_select:hover {
    background-color: var(--white30a);
}

.group_select.avatar {
    padding: 0;
}

.group_select.missing-avatar.inline_avatar {
    justify-content: center;
}

.group_select .avatar {
    flex: 0;
}

.group_select .group_icon {
    width: 20px;
    height: 20px;
    margin: 0 10px;
}

.group_select .group_fav_icon {
    filter: drop-shadow(0px 0px 1px black);
    color: #c5b457;
    font-size: 12px;
    order: -1;
    margin-left: -18px;
    margin-top: 3px;
}

.group_member .avatar {
    flex-shrink: 0;
    flex-basis: auto;
}

/* css/group-avatars.css */
.avatar_collage {
    border-radius: 50%;
    position: relative;
    overflow: hidden;
}

.avatar_collage img {
    position: absolute;
    overflow: hidden;
}

.collage_2 .img_1 {
    left: 0;
    top: 0;
    max-width: 50%;
    max-height: 100%;
    width: 50%;
    height: 100%;
}

.collage_2 .img_2 {
    left: 50%;
    top: 0;
    max-width: 50%;
    max-height: 100%;
    width: 50%;
    height: 100%;
}

.collage_3 .img_1 {
    left: 0;
    top: 0;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_3 .img_2 {
    left: 50%;
    top: 0;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_3 .img_3 {
    left: 0;
    top: 50%;
    max-width: 100%;
    max-height: 50%;
    width: 100%;
    height: 50%;
}

.collage_4 .img_1 {
    left: 0;
    top: 0;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_4 .img_2 {
    left: 50%;
    top: 0;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_4 .img_3 {
    left: 0;
    top: 50%;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_4 .img_4 {
    left: 50%;
    top: 50%;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

/* css/toggle-dependent.css */
:root {
    --big-avatar-height-factor: 1.8;
    --big-avatar-width-factor: 1.2;
    --big-avatar-border-factor: 5;
}

body.tts .mes[is_system="true"] .mes_narrate {
    display: none;
}

body.sd .sd_message_gen,
body.translate .mes_translate,
body.tts .mes_narrate {
    display: inline-block;
}

body:not(.tts) #ttsExtensionNarrateAll {
    display: none;
}

body.no-hotswap .hotswap,
body.no-timer .mes_timer,
body.no-timestamps .timestamp,
body.no-tokenCount .tokenCounterDisplay,
body.no-message-ttft .mes_generation_ttft,
body.no-message-token-rate .mes_generation_rate,
body.no-message-cache .mes_generation_cache,
body.no-mesIDDisplay .mesIDDisplay,
body.no-modelIcons .icon-svg,
body.hideChatAvatars .mesAvatarWrapper .avatar {
    display: none !important;
}

body.no-hotswap #CharListButtonAndHotSwaps .flex-container {
    flex-wrap: nowrap;
    align-items: flex-end;
    flex-flow: row;
}

body.hideChatAvatars .last_mes:not(.smallSysMes) {
    padding-bottom: 20px !important;
}

body.hideChatAvatars.no-timer.no-tokenCount.no-mesIDDisplay .swipe_left {
    left: 0px;
}

body.hideChatAvatars .swipe_left {
    left: 7px;
}

body.square-avatars .avatar,
body.square-avatars .avatar img {
    border-radius: var(--avatar-base-border-radius) !important;
}

body.rounded-avatars .avatar,
body.rounded-avatars .avatar img {
    border-radius: var(--avatar-base-border-radius-rounded) !important;
}



body.charListGrid #rm_print_characters_block {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
    flex-direction: row;
    justify-content: space-around;
    align-content: flex-start;
}

body.charListGrid #rm_print_characters_block .bogus_folder_select,
body.charListGrid #rm_print_characters_block .character_select,
body.charListGrid #rm_print_characters_block .group_select,
#user_avatar_block.gridView .avatar-container {
    width: 30%;
    align-items: flex-start;
    height: min-content;
    flex-direction: column;
    overflow: hidden;
    max-width: 100px;
}


body.charListGrid #rm_print_characters_block .character_name_block {
    gap: 0;
    margin-bottom: 0;
}

body.charListGrid #rm_print_characters_block .bogus_folder_select .ch_name,
body.charListGrid #rm_print_characters_block .bogus_folder_select .bogus_folder_counter,
body.charListGrid #rm_print_characters_block .character_select .ch_name,
body.charListGrid #rm_print_characters_block .group_select .ch_name,
body.charListGrid #rm_print_characters_block .group_select .group_select_counter,
#user_avatar_block.gridView .avatar-container .ch_name,
#user_avatar_block.gridView .avatar-container .bogus_folder_counter,
#user_avatar_block.gridView .avatar-container .group_select_counter,
#user_avatar_block.gridView .avatar-container .ch_additional_info {
    width: 100%;
    max-width: 100px;
    text-align: center;
    font-size: calc(var(--mainFontSize) * .8);
}

body.charListGrid #rm_print_characters_block .bogus_folder_select .character_name_block,
body.charListGrid #rm_print_characters_block .character_select .character_name_block,
body.charListGrid #rm_print_characters_block .group_select .group_name_block,
#user_avatar_block.gridView .avatar-container .character_name_block {
    width: 100%;
    flex-direction: column;
}

body.charListGrid #rm_print_characters_block .bogus_folder_select .character_select_container,
body.charListGrid #rm_print_characters_block .character_select .character_select_container,
body.charListGrid #rm_print_characters_block .group_select .group_select_container,
#user_avatar_block.gridView .avatar-container .character_select_container,
#user_avatar_block.gridView .avatar-container .group_select_container {
    width: 100%;
    justify-content: center;
    max-width: 100px;
}

body.charListGrid #rm_print_characters_block .group_select {
    width: 30%;
    height: min-content;
    align-items: center !important;
    flex-direction: column;
    overflow: hidden;
    max-width: 100px;
}

body.charListGrid #rm_print_characters_block .group_select .group_name_block {
    width: 100%;
}

body.charListGrid #rm_print_characters_block .ch_description,
body.charListGrid #rm_print_characters_block .tags_inline,
body.charListGrid #rm_print_characters_block .group_select_block_list,
body.charListGrid #rm_print_characters_block .ch_avatar_url,
body.charListGrid #rm_print_characters_block .character_version,
body.charListGrid #rm_print_characters_block .character_name_block_sub_line,
#user_avatar_block.gridView .avatar-container .ch_description,
body.charListGrid #rm_print_characters_block .bogus_folder_select_back .bogus_folder_back_placeholder {
    display: none;
}

body.charListGrid #rm_print_characters_block .bogus_folder_select_back .avatar {
    display: flex !important;
}




body.charListGrid #rm_print_characters_block .ch_additional_info {
    display: none;
}



body.big-avatars .character_select .avatar,
body.big-avatars .group_select .avatar,
body.big-avatars .bogus_folder_select .avatar {
    flex: unset;
}

body.big-avatars .avatar {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));

    border-style: none;
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;

    overflow: visible;
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));
}

body.big-avatars #user_avatar_block .avatar {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));
}

body.big-avatars #user_avatar_block .avatar img {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));
}

body.big-avatars .avatar img {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));
    object-fit: cover;
    object-position: center;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));
}

body.big-avatars .bogus_folder_select_back .bogus_folder_back_placeholder {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
}

body:not(.big-avatars) .avatar_collage {
    min-width: var(--avatar-base-width);
    aspect-ratio: 1 / 1;
}

body:not(.big-avatars) .avatar_collage img {
    border-radius: 0% !important;
}

body.big-avatars .avatar_collage {
    min-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    max-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    aspect-ratio: 2 / 3;
}

body.big-avatars .ch_description,
body.big-avatars .avatar-container .ch_description {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    white-space: pre-line;
    text-overflow: unset;
}

body.big-avatars .avatars_inline_small .avatar,
body.big-avatars .avatars_inline_small .avatar img {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) * var(--inline-avatar-small-factor));
}

body.big-avatars .avatars_inline {
    max-height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) + 2 * var(--avatar-base-border-radius));
}

body.big-avatars .avatars_inline.avatars_multiline {
    max-height: fit-content;
}

body.big-avatars .avatars_inline.avatars_inline_small {
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) * var(--inline-avatar-small-factor) + 2 * var(--avatar-base-border-radius));
}

body.big-avatars .avatars_inline.avatars_inline_small.avatars_multiline {
    height: inherit;
}

body:not(.big-avatars) .avatars_inline_small .avatar_collage {
    min-width: calc(var(--avatar-base-width) * var(--inline-avatar-small-factor));
}

body.big-avatars .avatars_inline_small .avatar_collage {
    min-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));
    max-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));
}



body.big-avatars .collage_2 .img_1 {
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;
}

body.big-avatars .collage_2 .img_2 {
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 !important;
}

body.big-avatars .collage_3 .img_1 {
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 0 !important;
}

body.big-avatars .collage_3 .img_2 {
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 !important;
}

body.big-avatars .collage_3 .img_3 {
    border-radius: 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;
}

body.big-avatars .collage_4 .img_1 {
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 0 !important;
}

body.big-avatars .collage_4 .img_2 {
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 !important;
}

body.big-avatars .collage_4 .img_3 {
    border-radius: 0 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;
}

body.big-avatars .collage_4 .img_4 {
    border-radius: 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 !important;
}





body.bubblechat .mes {
    padding: 10px;
    border-radius: 10px;
    background-color: var(--SmartThemeBotMesBlurTintColor);
    margin-bottom: 5px;
    border: 1px solid var(--SmartThemeBorderColor);
}

body.bubblechat .mes[is_user="true"] {
    background-color: var(--SmartThemeUserMesBlurTintColor);
}




body.documentstyle #chat .mes:not(.last_mes) {
    padding: 5px 10px 0px 10px;
}

body.documentstyle .last_mes {
    padding-top: 0;
}

body.documentstyle #chat .mes .mes_text {
    padding: 0;
}

body.documentstyle #chat .mes .mes_block {
    margin-right: 30px;
}

body.documentstyle #chat .mes .mes_text {
    margin-left: 20px;
}

body.documentstyle #chat .last_mes .mes_text {
    margin-left: 20px;
    min-height: 70px;
}

body.documentstyle #chat .last_mes .swipe_left {
    left: 5px;
}

body.documentstyle #chat .mes .mesAvatarWrapper,
body.documentstyle #chat .mes .mes_block .ch_name .name_text,
body.documentstyle #chat .mes .mes_block .ch_name .timestamp,
body.documentstyle #chat .mes .mes_block .ch_name .timestamp-icon,
body.documentstyle #chat .mes .mes_generation_info,
body.documentstyle .mes:not(.last_mes) .ch_name .mes_buttons {
    display: none !important;
}

body.documentstyle #chat .mes_block .ch_name {
    min-height: unset;
}



body.no-blur * {
    backdrop-filter: unset !important;
}



body.no-blur #bg1,
body.no-blur #bg_custom {
    filter: unset;

}

body.no-blur #top-bar,
body.no-blur #send_form {
    background-color: var(--SmartThemeBlurTintColor) !important;
}



body.waifuMode #top-bar {
    border-radius: 0 0 20px 20px;
    border: 1px solid var(--SmartThemeBorderColor);
}

body.waifuMode #sheld {
    height: 40vh;
    height: 40dvh;
    top: calc(100% - 40vh);
    bottom: 0;
}

body.waifuMode #chat {
    border-top: 1px solid var(--SmartThemeBorderColor);
    border-radius: 20px 20px 0 0;
}

body.waifuMode #expression-wrapper {
    justify-content: center;
}

body.waifuMode .expression-holder {
    max-height: 90vh;
    max-width: 90vw;
    height: 90vh;
    width: fit-content;
    bottom: 0;
    filter: drop-shadow(2px 2px 2px #51515199);
    z-index: 2;
    margin: 0 auto;
    left: 0;
    right: 0;
}

body.waifuMode .zoomed_avatar {
    min-width: 100px;
    min-height: 100px;
    max-height: 90vh;
    max-width: 90vh;
    width: calc((100vw - var(--sheldWidth)) /2);
    position: absolute;
    padding: 0;
    filter: drop-shadow(2px 2px 2px #51515199);
    z-index: 29;
    overflow: hidden;
    display: none;
    left: 0;
    right: 0;
    margin: 0 auto;
    top: 50px;
    aspect-ratio: 2 / 3;
    height: auto;
}



body.movingUI .drag-grabber {
    display: inline;
}

body.movingUI #sheld,
body.movingUI .drawer-content,
body.movingUI #expression-holder,
body.movingUI .zoomed_avatar,
body.movingUI .draggable,
body.movingUI #floatingPrompt {
    resize: both;
}

#expression-image.default,
#expression-holder:has(.default) {
    height: 120px;
    margin-top: 0;
    top: 50px;
    justify-content: center;
}



body.noShadows * {
    text-shadow: none !important;
}

body.expandMessageActions .mes .mes_buttons .extraMesButtons {
    display: inherit !important;
}

body.expandMessageActions .mes .mes_buttons .extraMesButtonsHint {
    display: none !important;
}

[name="MiscellaneousToggles"]:has(#smooth_streaming:not(:checked)) :is(#smooth_streaming_speed_control, #smooth_streaming_no_think_control) {
    display: none;
}

.mdhotkey_icon {
    opacity: 0.6;
}

label[for="trim_spaces"]:has(input:checked) i.warning {
    display: none;
}

label[for="trim_spaces"]:not(:has(input:checked)) small {
    color: var(--warning);
    opacity: 1;
}

#claude_function_prefill_warning {
    display: none;
    color: red;
    font-weight: bold;
}

#openai_settings:has(#openai_function_calling:checked):has(#claude_assistant_prefill:not(:placeholder-shown), #claude_assistant_impersonation:not(:placeholder-shown)) #claude_function_prefill_warning {
    display: flex;
    align-items: center;
    gap: 5px;
    margin: 10px 0;
}

#mistralai_other_models:empty {
    display: none;
}

#banned_tokens_block_ooba:not(:has(#send_banned_tokens_textgenerationwebui:checked)) #banned_tokens_controls_ooba {
    filter: brightness(0.5);
}

#bind_preset_to_connection:checked~.toggleOff {
    display: none;
}

#bind_preset_to_connection:not(:checked)~.toggleOn {
    display: none;
}

label[for="bind_preset_to_connection"]:has(input:checked) {
    color: var(--active);
}

#openai_settings input[type="checkbox"]:not(:checked)~[data-cc-toggle],
#openai_settings [data-cc-toggle="false"]>.icon-supported,
#openai_settings [data-cc-toggle="true"]>.icon-unsupported {
    display: none;
}

#openai_settings [data-cc-toggle="true"]>.icon-supported {
    color: var(--active);
}

#openai_settings [data-cc-toggle="false"]>.icon-unsupported {
    color: var(--golden);
}

#advanced-formatting-cc-notice {
    display: none;
    gap: 5px;
    align-items: baseline;
    margin: 5px 0;
    padding: 5px 10px;
}

body[data-main-api="openai"] #advanced-formatting-cc-notice {
    display: flex;
}

body[data-main-api="openai"] #AdvancedFormatting [data-cc-null] {
    opacity: 0.5;
    filter: grayscale(0.5);
    cursor: not-allowed;
}

#request_images_block:has(#openai_request_images:not(:checked)) #request_images_settings {
    display: none;
}

#openai_settings:has(#openai_function_calling:not(:checked)) #tool_call_recurse_limit_block {
    display: none;
}

#openrouter_provider_warning_text,
#openrouter_provider_warning_chat {
    color: var(--warning);
    margin-left: 5px;
}

/* css/mobile-styles.css */
@media screen and (max-width: 1000px) {

    #UI-Theme-Block,
    #UI-Customization,
    #power-user-options-block,
    #ContextSettings,
    #InstructSettingsColumn,
    #InstructSequencesColumn {
        flex-basis: 100%;
    }

    #rm_button_panel_pin_div,
    #lm_button_panel_pin_div {
        display: none;
    }

    #rm_button_characters {
        font-size: var(--topBarIconSize);
    }

    #CharListButtonAndHotSwaps {
        align-items: center;
    }

    #send_form.compact #leftSendForm,
    #send_form.compact #rightSendForm {
        flex-wrap: nowrap;
        width: unset;
    }

    #sheldWidthToggleBlock {
        display: none;
    }

    #bg_menu_content,
    #bg_custom_content {
        grid-template-columns: repeat(var(--bg-thumb-columns, 3), 1fr);
    }

    .bg_list {
        width: unset;
    }

    .bg_button {
        font-size: 15px;
    }

    #Backgrounds .bg_example .BGSampleTitle {
        opacity: 1;
        bottom: 0px;
    }

    .bg_example:hover .jg-menu,
    .bg_example:focus-within .jg-menu {
        display: none;
    }

    .bg_example.mobile-menu-open .jg-menu {
        display: flex;
        opacity: 1;
        visibility: visible;
        transform: scale(1);
        pointer-events: auto;
        z-index: 4;
    }

    .bg_example.mobile-menu-open .mobile-only-menu-toggle {
        opacity: 0;
        pointer-events: none;
    }

    .bg_example .mobile-only-menu-toggle {
        display: flex;
        align-items: center;
        justify-content: center;
        position: absolute;
        top: 5px;
        right: 5px;
        width: 30px;
        height: 30px;
        background-color: rgba(0, 0, 0, 0.4);
        color: white;
        border-radius: 6px;
        z-index: 3;
        cursor: pointer;
        backdrop-filter: blur(2px);
    }

    .bg_example .jg-button {
        width: 30px;
        height: 30px;
    }

    #background_fitting {
        max-width: 6em;
    }

    #Backgrounds.drawer-content.openDrawer.bg-drawer-layout {
        width: 100vw;
        width: 100dvw;
        max-width: 100vw;
        max-width: 100dvw;
    }

    #bg_tabs .bg_tabs_list .bg_tab_button {
        min-width: 6em;
    }

    #add_background_button_top>span,
    #auto_background>span {
        display: none;
    }

    #extensions_settings,
    #extensions_settings2 {
        width: 100% !important;
        min-width: 100% !important;
    }

    body:not(.waifuMode) .zoomed_avatar {
        min-width: 100px;
        min-height: 100px;
        position: absolute;
        padding: 0;
        filter: drop-shadow(2px 2px 2px #51515199);
        z-index: 30;
        overflow: hidden;
        right: 0;
        width: fit-content;
        max-height: calc(60vh - 60px);
        max-height: calc(60dvh - 60px);
        max-width: 90vw;
        max-width: 90dvw;
        left: 50%;
        top: 50%;
        transform: translateX(-50%) translateY(-50%);
        align-items: center;
        justify-content: center;
        height: fit-content;
        width: 100%;
    }

    .zoomed_avatar .dragClose {
        display: unset;
    }


    #persona-management-block,
    #character_popup .flex-container {
        flex-direction: column;
    }

    #WIMultiSelector {
        align-self: normal;
    }

    .WIEntryContentAndMemo {
        flex-flow: column;
    }

    .WIEntryContentAndMemo .world_entry_thin_controls {
        width: 100%;
    }

    .world_entry_form_control.world_entry_form_horizontal {

        align-items: flex-start;
        row-gap: 0.5rem;
    }

    .world_entry_form_control.world_entry_form_horizontal .world_popup_expander {
        display: none;
    }

    .world_entry .inline-drawer-toggle {
        padding-bottom: 5px;
    }

    #worldInfoScanningCheckboxes {
        flex-flow: row;
        flex-wrap: wrap;
    }

    body {
        touch-action: none;
        overflow: hidden;
        position: fixed;
        overscroll-behavior: none;
    }

    .world_entry_form_control {

    }

    .drawer-content {
        min-width: unset;
        width: 100vw;
        width: 100dvw;
        max-width: 100vw;
        max-width: 100dvw;
        position: fixed;
        left: 0 !important;
        margin: 0 auto;
        resize: none !important;
        top: var(--topBarBlockSize);
        max-height: calc(var(--doc-height) - var(--topBarBlockSize));
        border: 1px solid var(--SmartThemeBorderColor);
    }

    .drawer-content .floating_panel_maximize,
    .drawer-content .inline-drawer-maximize {
        display: none;
    }

    #wiActivationSettings,
    #wiTopBlock {
        flex-direction: column;
    }

    #top-settings-holder,
    #top-bar {
        position: fixed;
        width: 100vw;
        width: 100dvw;
    }

    #bg1 {
        background-position: center;
    }


    #sheld,
    #character_popup {
        width: 100vw !important;
        width: 100dvw !important;
        margin: 0 auto;
        max-width: 100vw;
        max-width: 100dvw;
        left: 0 !important;
        resize: none !important;
        top: var(--topBarBlockSize);
    }

    #sheld {
        height: calc(var(--doc-height) - var(--topBarBlockSize));
        max-height: calc(var(--doc-height) - var(--topBarBlockSize));
        overflow-y: hidden;
    }

    .wi-settings {
        flex-direction: column;
        gap: 5px !important;
    }

    .WIEntryTitleAndStatus,
    .WIEntryHeaderControls {
        width: 100%;
    }

    #world_popup_entries_list > .world_entry {
        contain-intrinsic-block-size: auto 140px;
    }

    #WIEntryHeaderTitlesPC {
        display: none;
    }

    .WIEntryHeaderTitleMobile {
        display: block !important;
    }

    #character_popup,
    #world_popup {
        overflow-y: auto;
    }

    #character_popup,
    #send_form {
        border: 1px solid var(--SmartThemeBorderColor);
        backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));
        max-width: 100vw;
        max-width: 100dvw;
    }

    #form_sheld {
        position: relative;
        z-index: 31;
    }

    #chat {
        border-left: 1px solid var(--SmartThemeBorderColor);
        border-right: 1px solid var(--SmartThemeBorderColor);
        border-bottom: 1px solid var(--SmartThemeBorderColor);
        align-items: start;
        align-content: start;
        min-height: 0;
        max-height: none;
        overflow-y: auto;
        overflow-x: hidden;
        overscroll-behavior-y: contain;
    }

    .mes_buttons {
        font-size: calc(var(--mainFontSize)*1.2);
    }

    .drag-grabber,
    .pull-tab {
        display: none !important;

    }

    #groupCurrentMemberPopoutButton,
    #summaryExtensionPopoutButton {
        display: none;
    }

    #right-nav-panel,
    #left-nav-panel,
    #floatingPrompt,
    #cfgConfig,
    #logprobsViewer,
    #movingDivs>div {
        height: calc(var(--doc-height) - var(--topBarBlockSize));
        max-height: calc(var(--doc-height) - var(--topBarBlockSize));
        min-width: 100vw !important;
        min-width: 100dvw !important;
        width: 100vw !important;
        width: 100dvw !important;
        max-width: 100vw !important;
        max-width: 100dvw !important;
        overflow-y: hidden;
        border-left: 1px solid var(--SmartThemeBorderColor);
        border-right: 1px solid var(--SmartThemeBorderColor);
        border-bottom: 1px solid var(--SmartThemeBorderColor);
        border-radius: 0 0 20px 20px;
        top: var(--topBarBlockSize) !important;
        left: 0 !important;
        backdrop-filter: blur(calc(var(--SmartThemeBlurStrength) * 2));

        @starting-style {
            height: 0;
        }
    }



    #floatingPrompt,
    #cfgConfig,
    #logprobsViewer,
    #movingDivs>div {
        height: min-content;
    }

    #right-nav-panel h4 {
        margin: 5px auto;
    }

    #result_info {
        font-size: calc(var(--mainFontSize) - .1rem);
    }



    #character_popup {
        width: 100%;
        border-radius: 0 0 20px 20px;
        margin-top: 0px;
        height: calc(100% - var(--topBarBlockSize));
    }

    .drawer25pWidth {
        flex-basis: max(calc(100% / 4 - 10px), 190px);
    }

    .drawer33pWidth {
        flex-basis: max(calc(100% / 3 - 10px), 190px);
    }

    .expression-holder {
        display: none;
    }

    body.waifuMode #sheld {
        height: 40vh;
        height: 40dvh;
        top: 60vh;
        top: 60dvh;
        bottom: 0 !important;
    }

    body:not(.waifuMode) #expression-wrapper {
        visibility: hidden;
    }

    #visual-novel-wrapper {
        position: unset !important;
    }

    body.waifuMode .expression-holder {


        max-width: 100vw;
        height: 100vh;
        width: max-content;
        margin: 0 auto;
        position: absolute;
        left: 0;
        right: 0;
        filter: drop-shadow(2px 2px 2px #51515199);
        z-index: 1 !important;
    }

    body.waifuMode img.expression {
        object-fit: cover;
    }

    body.waifuMode .zoomed_avatar_container {
        height: 100%;
    }

    body.waifuMode .zoomed_avatar {
        width: fit-content;
        max-height: calc(60vh - 60px);
        max-height: calc(60dvh - 60px);
        max-width: 90vw;
        max-width: 90dvw;
    }

    .scrollableInner {
        overflow-y: auto;
        overflow-x: hidden;
        max-height: calc(100vh - 90px);
        max-height: calc(100dvh - 90px);
    }

    .horde_multiple_hint {
        display: none;
    }
}


@media screen and (max-width: 1000px) and (orientation: landscape) {
    body.waifuMode img.expression {
        object-fit: contain;
    }

    .tag.excluded:after {
        top: unset;
        bottom: unset;
    }

    body:not(.waifuMode) .zoomed_avatar {
        max-height: calc(60vh - 60px);
        max-height: calc(60dvh - 60px);
        max-width: 90vw;
        max-width: 90dvw;
        left: 50%;
        top: 50%;
        transform: translateX(-50%) translateY(-50%);
        align-items: center;
        justify-content: center;
        height: fit-content;
        width: 100%;
    }
}


@media screen and (max-width: 450px) {

    body:not(.waifuMode) .zoomed_avatar {
        min-width: 100px;
        min-height: 100px;
        max-height: 50vh;
        max-width: 90vw;
        position: absolute;
        padding: 0;
        filter: drop-shadow(2px 2px 2px #51515199);
        z-index: 30;
        overflow: hidden;
        display: none;
        right: 0;
        left: 50%;
        top: 50%;
        transform: translateX(-50%) translateY(-50%);
        align-items: center;
        justify-content: center;
        height: fit-content;
        width: 100%;
    }

    .drawer25pWidth {
        flex-basis: max(calc(100% / 2 - 10px), 180px);
    }

    .drawer33pWidth {
        flex-basis: max(calc(100% / 2 - 10px), 180px);
    }

    .tag.excluded:after {
        top: unset;
        bottom: unset;
    }


    #leftSendForm,
    #rightSendForm {
        width: 1.15em;
        flex-wrap: wrap;
        height: unset;
    }
}


@media screen and (max-width: 1000px) {
    #shadow_select_chat_popup {
        position: fixed;
        inset: 0;
        overflow: hidden;
    }


    #shadow_select_chat_popup #select_chat_popup {
        position: absolute;
        inset: 0;
        width: auto;
        height: auto;
        max-height: none;
        margin: 0;
        display: flex;
        flex-direction: column;
        max-width: unset;
        overflow: hidden;
    }

    #select_chat_popup > [name="selectChatPopupHeader"] {
        flex: 0 0 auto;
    }

    #select_chat_popup > .chatBackupsList {
        flex: 0 1 auto;
        min-height: 0;
    }

    #select_chat_popup > #select_chat_div {
        flex: 1 1 auto;
        min-height: 0;
        height: auto;
        overflow-y: auto;
        overscroll-behavior-y: contain;
    }
}

/* css/tauritavern-drawer-bar.css */
:root[data-tt-drawer-bar] {
    --topBarBlockSize: 0px;
    --tt-drawer-hidden-clip: inset(0);
    --tt-drawer-easing: cubic-bezier(0.32, 0.72, 0, 1);
}

:root[data-tt-drawer-bar="right"] {
    --tt-drawer-hidden-translate: 100% 0;
}

:root[data-tt-drawer-bar="left"] {
    --tt-drawer-hidden-translate: -100% 0;
}

:root[data-tt-drawer-bar="top"] {
    --tt-drawer-hidden-translate: 0 -100%;
}

:root[data-tt-drawer-bar] :is(#top-bar, #top-settings-holder > .drawer > .drawer-toggle) {
    display: none;
}

/* css/tauritavern-oled-background.css */
html.tt-oled-background,
html.tt-oled-background body,
html.tt-oled-background #chat,
html.tt-oled-background #chat > .mes:not(.selected) {
    background: #000 !important;
}


html.tt-oled-background body {
    --SmartThemeBlurTintColor: #000 !important;
    --SmartThemeChatTintColor: #000 !important;
    --SmartThemeUserMesBlurTintColor: #000 !important;
    --SmartThemeBotMesBlurTintColor: #000 !important;
}


html.tt-oled-background #bg1 {
    visibility: hidden !important;
}

/* css/tauritavern-embedded-runtime.css */
#chat > .mes .mes_text pre[data-tt-frontend-source-handoff] {
    display: none !important;
}

.tt-runtime-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    box-sizing: border-box;
    padding: 12px 10px;
    border: 1px dashed var(--white30a);
    border-radius: 6px;
    background: var(--black30a);
    color: var(--SmartThemeBodyColor);
    font: inherit;
    cursor: pointer;
    user-select: none;
}

.tt-runtime-placeholder-title {
    font-weight: 600;
}

.tt-runtime-placeholder-hint {
    margin-top: 4px;
    font-size: 0.9em;
    opacity: 0.8;
}

.tt-runtime-placeholder:focus-visible {
    outline: 2px solid var(--interactable-outline-color);
    outline-offset: 2px;
}

@font-face{font-family:"StarPort Symbols";font-style:normal;font-weight:900;src:url(data:font/woff2;base64,d09GMgABAAAAACBEAAoAAAAASWAAAB/4AwcFAAAAAAAAAAAAAAAAAAAAAAAAAAAABmAAhATKgYRKATYCJAOCNMuBHAQgBYMYByAbr0gjEcLGAZACNiSimtRaoo6DnIxrzUQTFJdol4jD/5PNprVNi7hs/6GnR2jpI/m/p6n23l/4+3dZS5IsWGllyRxtbFl2qBtyE3Zg6pSVtL1z2pzrlHCPWEes41yPfMQ64hyxj9gugXS1VPfk0Z1Lu5HuN6X9n/5Wcv3V/v6mlA6QJwhkzELNoKFhYFhoaFgACqpjStrsUH3//1UtW0DUrkhNorS7TtVu1jpuKCqnUG7TuWiA+x8+iI9PgIQgUcoTIjdzNCEDJNaHH8SMlZxC5sgpaekQUtPkVMXK1fZOpfvGLsre8PiH5BMusdt6+4ZpquoaSxu0o23v+ksVqVESDVJBXJeFeO82Zp52TgdvHfTqbwdPGCFGrh8D8ITjngMCAB7ApwHAhfyFD0EGnnMTAcbB653RhN5g+8Kxg5DA6KN3ue/2PwGA34X93XS4K27HDwcBsDwBqHGczsVyiMe1f/+3QQwCzMDon9hfXv3Xy/96Esm9xmgqJkS22eWgI467xCnXWnLWbd689va1L699c+07a/9e++96er2wXlvftL59/bK9f/1j679c//X679cfXX/y/oH7p+6l93/u/v8+wD1QeLD3EOtEra7vpQ8/6+E/PfKSR+/6PsDF7xPXpDV1LdT3X3LMCScvWHbrnb++9u0HVfW+lv5/Zf/n+ccGrs++N+syf5cpmGD0jH8aq8bvjR8b3ze+aXzN+KrRNT5rfMxYMT5s3Gc833i2cbVx0mgZsXGB4RqmwfRH9HX9F/oL9WfpV+iX65fo2/VteqBL2or2bO2otlULlV3KJvk/8l/lX8qfY99ki9KX6HlAeP20EMz+Gq5gGyIAnCLmkstBdN0oc3YNx/cmhVN0jaUNqizcvacShpE6YEzXq942j5S2YEVcbuPs8wAOoL9KEuzABGyHKwDsMo3Yu9YFzZKvfKrviFGh6ZliDMjX5U8Z8yBL9FyHimGZSqM+KfpRZa4Iz4027UfgR0+TR45Gd4dSbffcmTNzu7codZ+JiqiWcuMUifsSo6nRuyTKjLmrrpozGWW7JUWRsgtUw46mOb03O5pGRMMgxDBEEh8ar/YSZci+jMonNV0lGqJGNF1bYKx0rwI8QL9LYuxCCCOwG64BsKevzjPTg4fm5lj3xbAUGeCqUQgnszL6MxFXRqDSNNHPXyCYYSm3e+r5aoxuxLQpC3/ahXKkgKnUQIcxPZmZZXScsiD0YSCVQkxeD6tTXXJs2wlttdp3u4uGgfUdRKNeE0lPaLtGzZw43HY4OJhG9V0xiZOkZdvlcqlWo4+UyrwSzmogGuPdmVCCg7AIZ+Eex2hwI2Fl10udbOwXYC5outjzXRYaC3UmcttKCY8xZgF3KfQ2raQJ9jU1mCrBZyg48WSbsZgxvcuHffhGd2IlnFncvbbJYXjiOOdZ9rrYNt32ihDvA09gVew+EK3hOS876hYEm0dH1Z2ys+3kJdPaOnFo8Zyt2OsYU7ZU1z3SRsOwqJTBrfRk5BDsgMvglmms+dc8RaNgUYHv83t9r2lsI6rmoMQHDVRqFAxM9kczydZ8QukzFdxGaiEImcBTaT47jop8eioQIlQZCgLdsIEKAqsKHKFT3/QtJ9WU1aYadgqWTeCL6nxOXqyvokiFQQ08z2XSHM/TqXYsUpS+823ZSxZXUGnFkMCqTgOgsT4E4FdhIwB6rhvFCGTgOK/8Ehs8jpIYzlFq61URH9BwYGB4WCD/TCyjD6Le0MPY0PCzsrmn92gZPUTPL7NnFF558Dx7J2/Z40stngGQab3LLuSgCTDoqR9tcyHxVDg8ZqQ2vR7Xwdq9jMmaJt/TeHli82ZCqjjBdzxvp9v/zTW+d7+JsXtrWCDv2Ha9aQAG4Dp8+AyMwmY4CJfD9XAvvAE+BmJBzU9kVAu6Gmy3kTx/IwqUyylPB4Eq2vxoHuyU1Cqz+ZbMIJHgDLVcb0HdGYGBFbn8CPZY7LVly/TBGdMCW/dbF/a6tb0Y99YCbDVtpvIzuSxLDVwfnhUV1kBYzo9PAguyEMJWAHQbKYyUJX1yCXeOFE50MkuK/CCKBh2l1lLPlaIBq/fVaux22Lza4dcWm+VJbCUiuhU3LpZFMANqzFOvBQF2sQWFBRFPKUY+gT2P4zz4BvwUY31wZpmsgOD0P7lBXMBSyMTRt1/7L8aU64He0qP8tJb7rbJMZMh1tkti7nLLJFbq4y42t3CZ8umBU68VrQqHpZyRzxewWzRgGl5iKAoWyNxEaSM11jxwj/jIunJ17ufkrAMmP4CYDA0/2Do8H5mONWVi/ZVvPqijM3qJOrPvvK7x+fSchsYoohKJIczPdhTywelC6QKBX6KPKdU64njz7r3NFFHXLFapVsOmF2LnK7NB73zQ+LElppErZzXmPpqSGBUsK6tb5nT0RB8oWYx7/rdi2x4zzZcLiCeJb3yjKHkENd3prTq6htju7cFP9/Z4hD9zhiceflqCLlMAxAcK2G2YhRjAnn2FI8FR2utYyILyD7bih5PZGHvMddkLsns8VV+QpDopIixll0rLfA8zt92LHUSn9xpTLal3gpeP1z3xmtcAB7pP9iTEQKsIbsx2+8CfXKyACD2YdUHcets7CndJqkYXssHuRxNLAjVaazoV6W0/HTBU1RjgEoDWR3udotxbYmxe1TTUNGVFQT+d9pExHXro4hP4ObAghMsBsBpGPEX4L/OqYCxOmJzJrM+CONRABpDNHTGYUlKM8D+IERREF+Tzwl+mPC9VOFWwrFTvp4wv8LKiX6yyc6fOHcDoAKHG59umdzw4a8T7LKtwqqDqiNRvmXZCV+QEJeKjCvQ+5Wqrbw1h8ciLrvwrTPC9YI1VqT6FZru3ULs3TYBYea+Bh+j1VvENuqbnep2cLVjRB7LGSqpeB4wxWXxTY2ZpnwTe1eVJqVd3eD/41KHbHGKyavhPie2txNaBgkimldgZyc7OBdmvpcQi6kbmGvkExvhcqAVNrwJ6bEc/wnBfWsQ3bkXlz6QcotDYtS1Eyza7it98QKVLVYk5GDtMUjvyK1rDXpevv0LuAPpUH4r8BYEsqg/wcEtCBPOZ7EL3xvvuG+3+gqOGwfe9z1w7DhDi/irGauUgWuUoisXGmPXYwObAMVJYzMLEEmE68HuImm/wbdoMIjLCcATMXSjC3KZNlXIz69rman/ks0mSWFas65a14fpo6XqMpfL9Bzt3br3f1Fg6G+6bK/iiITjp8QG4ST35u2ChdLl2KeiFVU7xFeYkGJTCOU1mEXurpD7BFfyxLhJ13d40kLIQiwHxPKKOSahvEonsOgJOu0LCa/tjXWrJMqasgYqd8gjxNJ1meaajQByRueRzyXtc5+s+A/tvUZvMoiwg6uPCO3coUqGwpJ3rSBaRQM/qUBqMbnu9IhIv5ivK0NiS6ReuxKmhdyJGVM7Pi+W/elcbloPEJ0Z5/BrhlJr+ILwqd0KYsPf9fAwng5nRzvs4i9jQ2Sy6M9YBf9MTbVja0B8jVn6kE0okWRl/q101vm5ETZz0utdgk2JF/WckWCKP7M9AYHP7JcRb9kglZdW93kG/118lO7ED1aMwiUDO3jb53qZp20SFRiusbHoIJE0JSBjT0u7r+NsfEwZb690s+74iCIrvh5V690CoqeeorWM/0QbrvxkKkwmnlkpDNLEZS2eKjHDYQd8vl8Iwp6q5MCyV0ces42r0yfCgzhEmKyqhWrv50REiMwW4/mP9z5Dn4zehCE04gqF5H0FmFDYILWlY80PlkjO0RTqbzrAvhs+kN2KzHkU0MVSTzHMHn847jsLzs3CU7O+Vlj89NEuRd1k1TdK2Ti95bSYn3oFXlLdnsVAJ13o9/cZ9TjVto1fnnv9oMShm5qPRtAZOvGLQUe2bqsVCoXyddVOdW5MlzyfL+yYqJ31gUtgEXP+J/ioRsAMpKB5R7PbtqMLXieYkCjJFv1S0IUXnHvUH7MBXfynLqt+b91VZ/pXqOe4vJ3bQ7rUdx0a0HQeXbYdF0jTUwlWRx35NlizxiCKKeB3/ItoKuLD3uaBYD/qCwWbF9ohWCVnrrMPwXTR98ZskBesl7hMePSYFH6OZhrBSnMVKP3PatmVR1VSVF8RUuXwQYW3GWFtDdPXLoqmuyvOCqKraYOXhg19H9gu/DpvhsMTUCSvZIDKlJocVZh+gZ3JM0wa0Bg1uI7nj1kOXT3j35lbRts3RwYnjybUwn0f/J04eH7Wjpm3jbtLTeNPuM7alaYeu4zKqj1Ucuw8L9fmtitvl2JUxnTL31dQ0Xde0xFcffDaf2JDrtTx3CAik+j8iS/hh2Ap3YoutWeh71N7asDbRCGLW0aL/hApuS8l4P+PgqugmNxhtfWC0qJzBZb5DZNfIXq2XA6IQIkmqppBMLu/5/tlMEGRcQiykhCiKqklY5Pnq+Ozd8eWnHu1XOHRbKHvE0svrHzv78fFNs4etwBdR0lRVJpyEFiGuXrWUPuv7Xj6XMZMjPX7LkrEpob2R5fTTQ2tq9JBgaAC2zkxmWXl0FJALc5HfnpmOkThDi06VX3ex3dF36XTejgMqnXmZii/ip0iw73QXl3F+S/1f6STuQ1BPB67K97+Gn8dPwaEnilWK8BxRbXi4jeIx34OAr6I7Y2cy9qeDoDQ6Wno9UxQmSa+ffPJEuu588HjDYBiu+Pm877pt+RFtWVbVFdvencLUp+/rQfB6Sfox/Pp6N3wehsMrrivbeakthoiV89WAOxDYNwAN2GEJ0tAqcZAuYWC+aaWkuVCoY9LBsdZMeQwYL8Q+aGcfOK5e2KnYqZRd4ZbBTnxdfSC7pbaO8Y6LO1gMgiLm8wAcrTvOg3HYBWBPLldHUuUMqa04dihvMO7xAkeXHALKPT4uWha70jJOle6ydcYp+d2BCHJ/jQC2QYUyzMAhuBQWAWyUoq0Z3vFr+/6xVXIrVNolqRpSGcpjrwbfiXKwe6e1KlISCUrd26GiQJnXtdk6j8p8O+W8/GOAA7PfxWWSUJsCuOpW5a7AHbkuY8YPJKYEk6EbWJhZl8xxIg0dELzsGU0rkKQCko38bn+0HGFBkgKrM7+PMTzRnaerRoMiTQfJUfEEOUUZne2BnkfN7m/IWNuQPAam+SSR3Ju6GeADZDUgRK8+uAD8ao35z/i9bzOcFsMNHMMPZppYmwXIjyg5nBkQh4BuG4Ctnc2OkvHxXeOziucXbsV0F8fyOcTK4PT/9uF5pixrPlkVtYBH1JJXN9DFe2czk+c3Gw8Jul7FvH3TLWWxsHw83c7wvcFUMX9CUHse/Rl9Xs3ibeevX/wG7IFL74o1z7cg+yL0Qtams2xt+iWl5hA+YrXhs7xs2/NLJd/TFVVmVj4/PHw9bzFFURxkTLsR2pqM5NGazCYJP2uGv9+LqTBFdUwT0TQd9US5ZZrGgeI8AK+LuszA7fBcaAPYr1zEtDspfMKBwNgxbE+YjWHliOY0YDM0U9SBIcfgNAS9YUe7ROJUnovJ3QoRQ8LOCvQVgpWgVvKTI5qaGj50o4xV+h53b27mUq0wS9MRnfJeb1Ec75YT8xWMglRTNddOjyhKqeg7rqoMOylNc+xMjJBN61IuFxdLruvNch+baenZVIqXmJTq/cNlWracM0xVt31+B+pnvqN9Ttf1Hfp2lWDMOIxRFHeqHF7IqXNUxBh5dZsgi2QPCsJ+c+9rCBP2EJEceu3c3BzbTQThAO8vwcVwCq5ThyhM7ZsG1N1vIiDVHkVI/7i2t+Gj5w4/t2/T5E5Oyp6bNvc73rxzsN+8pnn50Pib8zSNWDAv4GGtXqIC7x+Yw3jvWxJ9xCEa0xnbYScsTLuJMsfOBCLQJugqTFCpfFPIJW/uvWAegHcUX7kmbIf9sHQHKpHYFOXuolOinF5SYQ5moZ+L9rZaZheOxizJVbzsUuNzfa0gJUnBcEMPXvUtP5NxCtKN5z7LXbjxQrXY+/1sAgN0ydaNtuUqr7/EgFxfKzM8OlaqrXClG9+i8JxdGrmk90qusq1+nTHlLzMJmy+zbQhn9MdwCK7YFk2bwlOChxGmyFCbt8TtABosLEDqq2nRshaxq47E+teM2zjFWcygM0MSJCMBVMhAlWZU3ddqipQoZmjtXcWBXC5TRulcTf4yMJFBqnTTWKLMNKuBQDm96XmowEaI4ZA5OBYjo2+as9B3z0crk1lQv2xJEDMNPXC2btHpJkm7A9CUviUp1rAbuKFuANgieQ36sAfjIz3OCdBtBoCg96Bej3cBJLyj9hrFz5UqJYuGUhSjOkAFh+czwjjGjgl+zQ8ja7HOfoGvlT02VlDjcoxGd57h01qasZxxUiSzLjjHMXLAuqvGOPw94WWCpgmxaFqM7WPMMsU4Zdt21cYgRcbMFCEpQrQskpQhKaZNRTPFW0w0ecZUVdV1w1bCPSlCUlOjVAAi7MNXQ30DUWn3P9JxTJFZ7dl9Srt/NP7CFBEq+bUUxTQkhRdUCUe1JuFFVddVVUcn0+0rwqcIAAXof47E+DVQYCvMwVG4FK6BswDo13wazUz3gNRtpLLrXvzwRBlS8YgyxupcYHW3C7QZ9svFiXZV8pPTOB+NwqFlFR7WxS/LK+EhPqUjRw5x3JsIaZVHWGp5/tkbPL8VICm3CGkCx2mtwlHx/tuiZI/Dj3Bc5WkH5cKjAr48PzII8ohjy12xYlRvDc0RWY64XjhiVG6tVnG5qUrSdeWWIhdeHFwyVBhZLBYQv3d1Q9CqfA9RVLmvHIz39ZcKBPBQTRH8uqfX0aNcVLg1zU6BAg4EdTIczd3xEO83Scxpun7bLtOxkT8nMVn97gkLTeymTPys4vRaOxIVo7cGZe5xkf+UojDpE2PMtmUEpqi74iwcEPbfR/l0GYnlYeSA1Aw6jXpi3XLrNBPhnyinmIxlplTelfmoN3UdibdkCaJSnP56dHoYkenh67a6dd87p1xwbM/s3XLjsFy+O/u6cXyUP+ERumcr/Ki2Ew9vLjfNhihYSx5BXVeLXWCoAEsMtxXK48/U2RqOEzZG3qJM92ykX5/tV1QERID+eQK4AiOwFebhTngZfBqgOfUjriaFuZVR0tRmWRLB3WHyuZOV55vAm63a8bsv1T4+U2AkZaxZ/Ja3LXHgI5rhAAID+Qj88h4R6U0lMVeV7mumoBnvNu6aentf5ILo3IX+X1R/EcSqp+F4Tuw2mb3bcb4+MqXeMlPccRQDGirBxsW0ecDa6wNdJk5URSjh2geS8MBXYvJ8SmnLhv9jtShzbnMYZnoJJr3EJZpuP2zrGnHxQ7qu9+5o3UK0lnoftEe2zcZjkLXgKmQHfhksmPQGEThuaAmfRFkLV5udXrL/DKu7Y6OX3/7bhC66ZRr/HXQ32jchJjaMG1GSNGHBMNLJdRyhlccNy1JVROUj+Q2L2dOUuNnCCS9qioJ/E6lqaUQ7GtJXPgDXwo1wl6Fhw44aysDzx4O5gvem+n3p1UKTEMwP1lMMU3VutJsLJ/NU4bofFkuODlfNSHCqoZb/q9sfJiLN+KYlV1yX24Zsi4pYK9kOkzR8jiYxxy7VHKpbGG7jXLciW6afoSiymU1VHZCJIBA5q1mKOtrQ/U3FOmGaZlB/fFrvultmjCsoSAQHsiGVZdXTRTHrocqRk5nBdkyTGJO0scHBzEnCqehlRVH3VFmmYXYAiSTgecwIQgZVxdJFUbcUtRUEQdINgm63mwQBjZZLihEcy2iHnYjo7bcItvRyWk2NzJf6WEiUaLdbnlhWoVAuV6OP3PXWIhvl3WXvJpcjJmm9u7Ykho/GQb+IHyLp4RiH+XzKslJdW5gEvbf2xjC0H57gvjhuywtxszf7lGMPUtcc5cvIAdxKfEqM55eUYE9pLQ+cBhBRk3LMrvwhm4E5OA6nAGy+nWvDSn6HVoVg8pluDVKve7W1F3+OYTZYaHT9OkrgfZxASAC5pG9JiitiZ3Ff0IchOcKktLygWQMQ6wuT/Ngi1GEr7IOFR1eAVJp4N4kZNGGhRHxxiuKTZ9mkxP0xU3L1OdATT4fNRZhASa/F726RC/BDENpEqSpLe+TVFqOxauC3TwP4/lP9L2Ifu1CACA7D5QCDFprEb7nQZPFU3QJthmYqY+DGmQg6u/iRs/FBg/+sEcH0Ly96FN+oqmp5W7PpfdOkIS/L+m2e+U3vccaYSA/7HO+jEXzXMAyvY9cN30ilhuxsxqmfsUNRZPmb9itXqfHZf9N0b9dkmauI5jf9c77vC8Q/REUW6ATv1nXd/2kX3clmnJptn2uzjTFViYGi/naw0F8tduDinXY4mU8QtCXA29R4o6rQ+0K+JJHSsGqmfubBc+575Wcbglw7hw4fnoO4YtsU0fQcKKJo1nhsYadJ84Sz9vUbRmZhC7wa3p7RXt9BCmmx6NPZwCDpD3psAl47U8M4lsej4HsYkllnhrE7mI//BoxjYRtsMOCczGYzDCUMmscpmhmfZXPQP+q3MnHmMnqMFvqaKAqirOiqaehS71maxCB53UhQNi3LlFGVMzJTmCRwcgZxnOQE6cu8yKbWyvNsDUlJK+plmMn4Hyti9wLSa+88VzAkQzedVMrQkFDUVSZpuHD7LlJ4juOVoiAZgqQahqmIhshHrVPFNAxVEnVJKKgcz3NqQZB0sV6B6mZDSV4wPnzxeTlT08xcztB1I2djASRt+fNSIQMTsBNuhneigmlKQymVCMFOcWSP5CYs2X9XFpZ6KOrbL/lCNQD+S4oerYoyg8SEgwTGAVYjWZbchAWX3snDjmVfvGMDAwO5uP6Ds3ehmLsDdI5Abo58/YhN0yHjiBqPvOHktEVU95nF1V5iQTctPBtPe156PLMElwW/sx4Q++fDhLjpkYkbBcR4MMsJvGDGV3wS201+caYUJBkc4wjhNMNQqEhETuRCjZBXjZw97RKZ5zhCmGyp3MViMnH02+ZkW6EwdtnCYTwRREkhBndFVOS7KIjG2TmZCQLheU7mdL05ihOIIEgK19VXr2+tc4ok8lxhyfQb0OZRUOaRCbA2NCf38b3YJoP3FEXGQmEioScKApcubBuevqNbmI3V6sxlIkkcEkIJ0SSGvCybui4RRETyeVlRsj4SgsiZqsoRwqmqySG2+NLwwlg+j++iiiTxkshElBgzeZUQQlTeZExCkYnXx0oKJcyyGKm9gdIZyeJkTnOWlBQoHVTFuow5X/2bEsrUgOnji0KYgp2v7wicgZvgLngxMzTK3PRdDS1DhEnaLulszco8m2n62tntylnPLMGDPG1UfshyabraxV2OGTcYM2717DcCTpY4xN0QLgkw7xNiEBAcQW/V4G68bFf0yz/DTwmECKIokws4WRRGFK7IKhVW5JRDqmbyD8Xitbli8nysonCzEupMFLF1Bs47tSgI1hM/Fv7BPkdAFETNC0NPE+VcddR/lz9azR2dXb8Xs5rzR4NRP1c90DLGYH9y87A5koERNJmxhudiGja+cFbM34ed1oaN/zzdl8wi4OvGF226YZ6xTvK88V/XaomHbDz9whddgxgujHG0IxVjMO0gbKSGsNfQrzyJYdYVkJEoRnEupG8/h+uNJkv0nU3pVZcSIqsVRZIGiGUBpRO9tTqCOtvBw8c/nyQ8wiyN3qtxNUZNGIiR0gx8/z9l2CoacoNk2/uBJNLvlA/dBh9a1OuJLGJyNd5b7XnKcp8nVlfr4NoO6SQJgBg1g78aP/QgPB2eCW+K4iCbPM4uypYqM1o81X9Ouzf5VFWselTU7ylB2RlLaiyDM12mXaSlOnHho7JODfgpWMmAI+eiG7QaX5MSd9ok5VoMhDnxfCo4vjlJgxWx61B53VUI9F3Gb+VuoiWMqLSSBDEcVju6jsfudEgY0XlMOCUu/ATCC1lGPIzQVoYObljcnMsMbnSwOYsuxjSisDdV5grzgmjioNuIKQppbZUVBUkSBmRdlwdqlSLzlyi3/fH7ajl2cxNPTNR9sn+FevebhGcSohyKYkFRCqIYyogS2iR4gcDIEmyHk/BMrGsrEouvRLNhEhnb0oXftIHvBW5qEe3Cn3kNO2IAGGhBcl5hR7xJbLs4RAvm2L2iJIkVUdzraiDtMM8NhcTb64ys3IcGq2i375zV2qqyLe5m8+D4MfNIg4eoiFHTGVD1nuZgCe6Bl8FbYQUASySId8uIEU4tBtUrOZ7MEiMmZazj/thsHenpuKJ0YSVqgIDuK2A8ufb/LdU0OhOjqvJMHJzvLmm9ZHjt7q21TvxBKZ3gnivFdCb7tgjny2h+ID3BczddpyjHvcisZ1TVtjLEZ/sQFJrRkW2x5M6LecfE7klPgAAcFeDZvzv07yt3tjwkKQTY7j8/6/RHsu+4/2D/E+TF+F0AkOAnMwjwPyVVkry1h/AUf99+EBPwuYUmSQBI/MWKKZAUsCsS5LNTHXgdEvlxln91iOUgx6Xy/V6+/1ih/4QIclumIeek7sxj15H3PbN/vIrksKIrye9LWvR/I4l90gcuO+g/xVgykNhyorvM+0fv//u2wZdxDv9NEvIdLs9z/DE+4b8imMJFwrOFn4vT/iPiT2ieXkjvoefoT6Sc9GrpCTa19gz2Ffmw/AMlo+xSlpQvqlX1J1qovUj7q75N/7ER7bzS9M1vWKdSQmp/6mWpx+0POLFzp/Nf9ydezjvtG/69/nfSl6R/kjmS+Vr2Xbkg96f8xusvz/+n8I7iQPH1QVwaBASAg/TZ4A6C5QBP/JEULgEOkGdhdgqgeBlCAFOXEZDg+GUcjMFll/EwAi+4TICr4aNfChGG0IOdcD0sw+1wA5yGp8Mi3AQBDMFVMAwBzM3dJeGtt8OtcA3cqM4zeueY75zccuajuIGZh3P71DkVnTOL7o7s6V394gQ+VZ1uVJ9LnrgIrlHTFacnaIrTLEc2YALqEMHs4EyqvhG6JNqJJwzgFknOJrtwGiagae6nDveo2e3A+Oo5eAcAAA==) format("woff2")}
`;export{e as body,a as css};
